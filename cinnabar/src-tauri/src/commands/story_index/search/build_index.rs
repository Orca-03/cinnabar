use std::collections::HashMap;
use super::document::Document;

/// The inverted index: each term maps to the documents containing it, with a count.
pub struct Index {
    pub docs: Vec<Document>,
    pub postings: HashMap<String, Vec<(usize, u32)>>,
    pub lengths: Vec<usize>,
    pub average_length: f64,
}

pub fn build_index(docs: Vec<Document>) -> Index {
    let mut postings: HashMap<String, Vec<(usize, u32)>> = HashMap::new();
    let mut lengths = Vec::with_capacity(docs.len());
    for (doc_index, doc) in docs.iter().enumerate() {
        let mut counts: HashMap<&str, u32> = HashMap::new();
        for term in &doc.terms {
            *counts.entry(term.as_str()).or_insert(0) += 1;
        }
        for (term, count) in counts {
            postings.entry(term.to_string()).or_default().push((doc_index, count));
        }
        lengths.push(doc.terms.len());
    }
    let total: usize = lengths.iter().sum();
    let average_length = if docs.is_empty() { 0.0 } else { total as f64 / docs.len() as f64 };
    Index { docs, postings, lengths, average_length }
}
