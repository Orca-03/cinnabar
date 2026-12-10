use serde::{Deserialize, Serialize};

/// Merged is not produced yet.
#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
#[allow(dead_code)]
pub enum EntityStatus {
    New,
    Updated,
    Merged,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct OutputEntity {
    pub id: String,
    pub names: Vec<String>,
    pub status: EntityStatus,
    pub source_ids: Vec<String>,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct OutputGroup {
    pub name: String,
    pub entities: Vec<OutputEntity>,
}

/// The Output panel's card for one batch (`.cinnabar/runs/<batchId>.json`).
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct OutputBatch {
    pub id: String,
    pub created_at: String,
    pub groups: Vec<OutputGroup>,
}