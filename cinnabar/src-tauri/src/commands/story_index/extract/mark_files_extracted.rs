use crate::commands::story_index::import::batch::batch_record::{FileStagingState, ImportBatch};

/// Sets the listed staged files to extracted. Other files stay as they are.
pub fn mark_files_extracted(batch: &mut ImportBatch, extracted_paths: &[String]) {
    for file in batch.files.iter_mut() {
        if file.stage == FileStagingState::Staged && extracted_paths.contains(&file.path) {
            file.stage = FileStagingState::Extracted;
        }
    }
}