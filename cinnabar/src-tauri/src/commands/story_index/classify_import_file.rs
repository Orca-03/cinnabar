//! Decides what an import would do with each dropped file.
//!
//! `classify_import_file` looks at one file at a time and follows a fixed order of checks. A
//! [`ImportContext `] remembers what earlier files in the same drop were planned to do, so
//! duplicates and path clashes inside one drop are caught as well. Nothing is written to disk here.


// I don't like how there are multiple functions with different purposes here.
// Some are for building the meta data of the imported file
// Some are for validating
// I think there needs to be further separation and atomization
// question: when does further atomization become a problem?
// also naming convention change they're no longer "commands"
// @ new impl ImportPianningState
// has_supported_file_extension -> check_has_supported_extension
// build_planned_file          -> build_import_file_plan
// build_skipped_file          -> build_skipped_file_plan
 


use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

use super::hash_file_content::hash_file_content;
use super::list_import_file::ImportCandidate;
use super::import_file_classified::{
    FileSizeAndTime, ImportContextResult, ClassifiedImportFile,
};
use super::SUPPORTED_FILE_EXTENSIONS;

// Why does this have the same data as the one found in import_file_classified.rs
// I mean one is data in what to do with the import file.
// THis is about preparing the import file. I don't like how they share too similar names though.
// Maybe change it to something about this being in the import/drop phase?
// Change name to ImportBatchState
/// Everything `classify_imported_candidate` needs to remember while it plans one drop.
pub struct ImportContext  {
    /// The project folder with links and `..` parts resolved. Used to recognise files that were
    /// dropped from inside the project.
    resolved_project_folder: PathBuf,
    /// The project's `files` folder, where imported files are placed.
    project_files_folder: PathBuf,
    /// Fingerprint to path, for files that already have hashes from version record.
    hashes_already_in_project: HashMap<String, String>,
    /// Fingerprint to relative path, for files also imported earlier in the same batch drop. Catches the same
    /// content dropped twice.
    hashes_planned_in_this_import: HashMap<String, String>,
    /// Lowercase relative path to the fingerprint and size and time of the file planned there earlier
    /// in this drop. Catches two files that would land on the same path. The key is lowercase because
    /// Windows treats `Chapter.txt` and `chapter.txt` as the same path. 
    /// Required since some files have different content but the same name. 
    destinations_planned_in_this_import: HashMap<String, (String, FileSizeAndTime)>,
}



// The contructor of this imp is just named new is that normal?
impl ImportContext {
    /// Starts planning a new drop.
    ///
    /// # Arguments
    /// * `project_folder` - The project folder.
    /// * `hashes_already_in_project` - The fingerprints the project already has, from
    ///   `read_recorded_content_hashes`.
    ///
    /// # Errors
    /// The system's error text if the project folder cannot be resolved.
    pub fn new(
        project_folder: &Path,
        hashes_already_in_project: HashMap<String, String>,
    ) -> Result<Self, String> {
        Ok(Self {
            resolved_project_folder: fs::canonicalize(project_folder).map_err(|e| e.to_string())?,
            project_files_folder: project_folder.join("files"),
            hashes_already_in_project,
            hashes_planned_in_this_import: HashMap::new(),
            destinations_planned_in_this_import: HashMap::new(),
        })
    }
}

/// Tells whether a file's extension is in the list of importable types, ignoring letter case.
///
/// A file with no extension is not supported.
///
/// # Arguments
/// * `path` - The file to check.
///
/// Used by: `classify_import_file`
fn has_supported_file_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|extension| extension.to_str())
        .map(|extension| SUPPORTED_FILE_EXTENSIONS.contains(&extension.to_lowercase().as_str()))
        .unwrap_or(false)
}

/// Tells whether a file lies inside the project folder.
///
/// Dropping a project's own files back onto the project would copy them onto themselves, so they are
/// refused. A file whose path cannot be resolved counts as not inside the project.
///
/// # Arguments
/// * `state` - The plan, which holds the resolved project folder.
/// * `source_path` - The dropped file.
///
/// Used by: `classify_import_file`
fn is_file_inside_project_folder(state: &ImportContext, source_path: &Path) -> bool {
    fs::canonicalize(source_path)
        .map(|resolved| resolved.starts_with(&state.resolved_project_folder))
        .unwrap_or(false)
}

/// Builds the result for one file.
///
/// # Arguments
/// * `file` - The dropped file.
/// * `context_result` - What the import would do with it.
/// * `skip_reason` - Why it is skipped, or `None`.
/// * `existing_file` - The size and time of the file already at the destination, for a path
///   conflict, or `None`.
///
/// # Returns
/// `ClassifiedImportFile` with the dropped file's own size and time filled in.
///
/// Used by: `build_skipped_file`, `classify_by_destination`
fn build_planned_file(
    file: &ImportCandidate,
    context_result: ImportContextResult,
    skip_reason: Option<String>,
    existing_file: Option<FileSizeAndTime>,
) -> ClassifiedImportFile {
    ClassifiedImportFile {
        source_path: file.source_path.to_string_lossy().into_owned(),
        relative_path_in_files: file.relative_path_in_files.clone(),
       context_result,
        skip_reason,
        incoming_file: FileSizeAndTime::read_from(&file.source_path),
        existing_file,
    }
}

/// Builds the result for a file that would be skipped.
///
/// # Arguments
/// * `file` - The dropped file.
/// * `context_result` - `AlreadyInProject` or `NotImportable`.
/// * `skip_reason` - The sentence shown to the user, such as "Unsupported file type".
///
/// Used by: `classify_import_file`, `classify_by_destination`
fn build_skipped_file(file: &ImportCandidate, context_result: ImportContextResult, skip_reason: String) -> ClassifiedImportFile {
    build_planned_file(file, context_result, Some(skip_reason), None)
}
/// Finds what already sits at a file's destination, on disk or earlier in this drop.
///
/// The disk is checked first. If the destination is free on disk, files planned earlier in the same
/// drop are checked, ignoring letter case.
///
/// # Arguments
/// * `state` - The plan so far.
/// * `file` - The dropped file whose destination is examined.
///
/// # Returns
/// The fingerprint and size and time of the file there, or `None` if the destination is free. If a
/// file on disk cannot be read, its fingerprint is empty, so it is treated as different content.
///
/// Used by: `classify_by_destination`
fn find_file_at_destination(
    state: &ImportContext ,
    file: &ImportCandidate,
) -> Option<(String, FileSizeAndTime)> {
    let destination = state.project_files_folder.join(&file.relative_path_in_files);
    if destination.is_file() {
        let hash = hash_file_content(&destination).unwrap_or_default();
        return Some((hash, FileSizeAndTime::read_from(&destination)));
    }
    state
        .destinations_planned_in_this_import
        .get(&file.relative_path_in_files.to_lowercase())
        .cloned()
}

/// Decides between new, already there and path conflict, for a file whose content is new to the project.
///
/// ```text
/// destination is free                    -> NewFile (remembered, so later files in this drop see it)
/// destination holds the same content     -> AlreadyInProject
/// destination holds different content    -> PathConflict
/// ```
///
/// # Arguments
/// * `file` - The dropped file.
/// * `hash` - The file's fingerprint.
/// * `state` - The plan, updated with what this file is planned to do.
///
/// Used by: `classify_import_file`

// ClassifiedImportFile
fn classify_by_destination(
    file: &ImportCandidate,
    hash: String,
    state: &mut ImportContext ,
) -> ClassifiedImportFile {
    match find_file_at_destination(state, file) {
        None => {
            state
                .hashes_planned_in_this_import
                .insert(hash.clone(), file.relative_path_in_files.clone());
            state.destinations_planned_in_this_import.insert(
                file.relative_path_in_files.to_lowercase(),
                (hash, FileSizeAndTime::read_from(&file.source_path)),
            );
            build_planned_file(file, ImportContextResult::NewFile, None, None)
        }
        Some((existing_hash, _)) if existing_hash == hash => build_skipped_file(
            file,
            ImportContextResult::AlreadyInProject,
            format!("Already in project at {}", file.relative_path_in_files),
        ),
        Some((_, existing_file)) => {
            state
                .hashes_planned_in_this_import
                .insert(hash, file.relative_path_in_files.clone());
            build_planned_file(file, ImportContextResult::PathConflict, None, Some(existing_file))
        }
    }
}

/// Decides what an import would do with one file, and remembers it for the rest of the drop.
///
/// The checks run in this order, and the first one that applies decides:
///
/// ```text
/// 1. The file is inside the project folder           -> NotImportable "Already inside the project"
/// 2. The extension is not supported                  -> NotImportable "Unsupported file type"
/// 3. The file cannot be read to fingerprint it       -> NotImportable "Could not read file: ..."
/// 4. The project already has this content            -> AlreadyInProject "Already in project at <path>"
/// 5. An earlier file in this drop has this content   -> AlreadyInProject "Already in this drop at <path>"
/// 6. Otherwise the destination decides               -> NewFile, AlreadyInProject or PathConflict
/// ```
///
/// Checks 4 and 5 look at content alone, so a file with the same content under a different name is
/// not imported twice.
///
/// # Arguments
/// * `file` - The dropped file.
/// * `state` - The plan so far. It is updated, so the order of calls matters.
//
/// # Returns
/// What the import would do with the file, and why if it is skipped.
///
/// Used by: `plan_files_to_import`
pub fn classify_import_file(file: &ImportCandidate, state: &mut ImportContext) -> ClassifiedImportFile {
    let source_path = file.source_path.as_path();
    if is_file_inside_project_folder(state, source_path) {
        return build_skipped_file(
            file,
            ImportContextResult::NotImportable,
            "Already inside the project".into(),
        );
    }
    if !has_supported_file_extension(source_path) {
        return build_skipped_file(file, ImportContextResult::NotImportable, "Unsupported file type".into());
    }
    let hash = match hash_file_content(source_path) {
        Ok(hash) => hash,
        Err(error) => {
            return build_skipped_file(
                file,
                ImportContextResult::NotImportable,
                format!("Could not read file: {error}"),
            )
        }
    };
    if let Some(path) = state.hashes_already_in_project.get(&hash) {
        return build_skipped_file(
            file,
            ImportContextResult::AlreadyInProject,
            format!("Already in project at {path}"),
        );
    }
    if let Some(path) = state.hashes_planned_in_this_import.get(&hash) {
        return build_skipped_file(
            file,
            ImportContextResult::AlreadyInProject,
            format!("Already in this drop at {path}"),
        );
    }
    classify_by_destination(file, hash, state)
}