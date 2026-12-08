use std::collections::HashSet;
use std::fs;
use std::path::Path;

use super::document::{DocKind, Document};
use super::parse_entry::parse_entry;
use super::tokenize::{boosted_name_terms, tokenize};

fn extension_of(path: &Path) -> String {
    path.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase()
}

fn collect_entries(project_folder: &Path) -> Vec<Document> {
    let Ok(read) = fs::read_dir(project_folder.join(".cinnabar").join("entries")) else {
        return Vec::new();
    };
    read.filter_map(|entry| entry.ok())
        .map(|entry| entry.path())
        .filter(|path| extension_of(path) == "md")
        .filter_map(|path| {
            let name = path.file_stem()?.to_string_lossy().into_owned();
            Some(parse_entry(&name, &fs::read_to_string(&path).ok()?))
        })
        .collect()
}

/// Adds every .txt and .md file under a folder. Hidden entries are skipped.
fn collect_text_files(folder: &Path, prefix: &str, out: &mut Vec<Document>) {
    let Ok(read) = fs::read_dir(folder) else { return };
    for entry in read.filter_map(|entry| entry.ok()) {
        let name = entry.file_name().to_string_lossy().into_owned();
        let path = entry.path();
        if name.starts_with('.') {
            continue;
        }
        let relative = if prefix.is_empty() { name } else { format!("{prefix}/{name}") };
        if path.is_dir() {
            collect_text_files(&path, &relative, out);
        } else if matches!(extension_of(&path).as_str(), "txt" | "md") {
            let Ok(text) = fs::read_to_string(&path) else { continue };
            let mut terms = boosted_name_terms(&relative);
            terms.extend(tokenize(&text));
            out.push(Document {
                id: relative.clone(),
                kind: DocKind::File,
                title: relative.clone(),
                terms,
                files: HashSet::from([relative]),
            });
        }
    }
}

/// Every entry and every imported text file of a project.
pub fn collect_documents(project_folder: &Path) -> Vec<Document> {
    let mut docs = collect_entries(project_folder);
    collect_text_files(&project_folder.join("files"), "", &mut docs);
    docs
}
