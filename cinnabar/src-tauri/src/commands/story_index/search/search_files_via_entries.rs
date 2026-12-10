use std::collections::{HashMap, HashSet};

use super::build_index::Index;
use super::document::DocKind;
use super::search_index::{files_of_person, rank_hits, score_documents, SearchFilter, SearchHit};
use super::tokenize::tokenize_query;

/// The summed score of the matching entries for one file, and those entries' titles.
type FileScore = (f64, Vec<String>);

/// Scores the entries for the query, then gives each entry's score to every file it appears in.
fn score_files_through_entries(index: &Index, terms: &[String]) -> HashMap<String, FileScore> {
    let mut files: HashMap<String, FileScore> = HashMap::new();
    for (doc_index, (score, _)) in score_documents(index, terms) {
        let doc = &index.docs[doc_index];
        if doc.kind != DocKind::Entry {
            continue;
        }
        for file in &doc.files {
            let slot = files.entry(file.clone()).or_insert((0.0, Vec::new()));
            slot.0 += score;
            slot.1.push(doc.title.clone());
        }
    }
    files
}

fn passes_file_filter(path: &str, filter: &SearchFilter, with: &Option<(String, HashSet<String>)>) -> bool {
    if filter.appears_in.as_ref().is_some_and(|wanted| wanted != path) {
        return false;
    }
    match with {
        Some((_, files)) => files.contains(path),
        None => true,
    }
}

/// Searches the entries for the query and returns the project files they appear in. An empty query
/// returns nothing. `appears_in` keeps one file, and `appears_with` keeps files the named person's
/// entry also lists. The `kind` filter is ignored, because results are always files.
pub fn search_files_via_entries(index: &Index, query: &str, filter: &SearchFilter) -> Vec<SearchHit> {
    let terms = tokenize_query(query);
    if terms.is_empty() {
        return Vec::new();
    }
    let with = files_of_person(index, filter);
    let hits = score_files_through_entries(index, &terms)
        .into_iter()
        .filter(|(path, _)| passes_file_filter(path, filter, &with))
        .map(|(path, (score, mut via_entries))| {
            via_entries.sort();
            SearchHit {
                id: path.clone(),
                kind: DocKind::File,
                title: path,
                score,
                matched_terms: Vec::new(),
                via_entries,
            }
        })
        .collect();
    rank_hits(hits)
}

#[cfg(test)]
mod tests {
    use super::super::build_index::build_index;
    use super::super::document::Document;
    use super::*;

    fn entry(title: &str, terms: &[&str], files: &[&str]) -> Document {
        Document {
            id: title.to_string(),
            kind: DocKind::Entry,
            title: title.to_string(),
            terms: terms.iter().map(|t| t.to_string()).collect(),
            files: files.iter().map(|f| f.to_string()).collect(),
        }
    }

    fn index() -> Index {
        build_index(vec![
            entry("Elias", &["elias", "elias", "hair"], &["A.txt", "B.txt"]),
            entry("Clara", &["clara", "clara", "hair"], &["B.txt", "C.txt"]),
        ])
    }

    #[test]
    fn returns_the_files_of_the_matching_entry() {
        let paths: Vec<String> = search_files_via_entries(&index(), "elias", &SearchFilter::default())
            .into_iter()
            .map(|hit| hit.title)
            .collect();
        assert_eq!(paths, vec!["A.txt", "B.txt"]);
    }

    #[test]
    fn a_file_in_two_matching_entries_scores_highest() {
        let hits = search_files_via_entries(&index(), "hair", &SearchFilter::default());
        assert_eq!(hits[0].title, "B.txt");
        assert_eq!(hits[0].via_entries, vec!["Clara", "Elias"]);
    }

    #[test]
    fn appears_with_keeps_files_the_person_is_in() {
        let filter = SearchFilter { appears_with: Some("Elias".into()), ..Default::default() };
        let paths: Vec<String> = search_files_via_entries(&index(), "clara", &filter)
            .into_iter()
            .map(|hit| hit.title)
            .collect();
        assert_eq!(paths, vec!["B.txt"]);
    }

    #[test]
    fn an_empty_query_finds_nothing() {
        assert!(search_files_via_entries(&index(), "", &SearchFilter::default()).is_empty());
    }
}