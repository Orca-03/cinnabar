// //! The commands behind the Import page.
// //!
// //! Importing happens in phases so that nothing is half-written:
// //!
// //! ```text
// //! 1. plan_import    examines the dropped files and writes nothing
// //! 2. (frontend)     asks the user about conflicts
// //! 3. execute_import  copies the files and records the batch          (step E2)
// //! ```

// /// The command that reports what an import would do. It writes nothing.
// pub mod plan_import;

// /// Decides what an import would do with each dropped file.
// mod classify_import_file;
// /// Fingerprints a file's content.
// mod hash_file_content;
// /// Reads the project's record of every version of every file.
// mod read_recorded_content_hashes;
// /// Finds every file inside a dropped file or folder.
// mod list_import_file;
// /// The data shapes sent to the frontend by the import_files command.
// mod classified_import_file;


// // Why is this here? only classify_import_files uses this.
// /// The file types that can be imported, as lowercase extensions without the dot.
// ///
// /// A file's extension is lowercased before it is compared, so `Chapter.TXT` is accepted. Anything not
// /// in this list is reported as not importable and skipped. This list is the only place that decides
// /// which types are accepted.
// ///
// /// Used by: `classify_import_file`

// story_index/mod.rs
pub mod import;
pub mod indexing;
pub mod extract;
pub mod output;
pub mod browse;
pub mod search;