use serde::{Deserialize, Serialize};
use std::collections::HashSet;

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub enum DocKind {
    Entry,
    File,
}

/// One searchable thing. `terms` is what gets indexed. `files` is every file path it appears in.
pub struct Document {
    pub id: String,
    pub kind: DocKind,
    pub title: String,
    pub terms: Vec<String>,
    pub files: HashSet<String>,
}
