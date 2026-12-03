use serde::Deserialize;
use serde_json::Value;

/// One entry of the `entities` list in an extraction result.
#[derive(Deserialize, Clone, Debug)]
pub struct ExtractedEntity {
    pub source: Option<String>,
    pub label: Option<String>,
    pub text: Option<String>,
    pub start: Option<u64>,
    pub end: Option<u64>,
    pub confidence: Option<f64>,
    pub coref_id: Option<Value>,
}

#[derive(Deserialize)]
pub struct Extraction {
    #[serde(default)]
    pub entities: Vec<ExtractedEntity>,
}