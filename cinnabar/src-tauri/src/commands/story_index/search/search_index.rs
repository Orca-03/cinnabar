use std::collections::{HashMap, HashSet};

use serde::{Deserialize, Serialize};

use super::bm25::bm25;
use super::build_index::Index;
use super::document::{DocKind, Document};
use super::expand_term::expand_term;
use super::tokenize::tokenize_query;

const MAX_HITS: usize = 20;

type Matches = (f64, HashSet<String>);
type PersonFiles = Option<(String, HashSet<String>)>;

#[derive(Deserialize, Default)]
#[serde(rename_all = "camelCase", default)]
pub struct SearchFilter {
    pub kind: Option<DocKind>,
    pub appears_in: Option<String>,
    pub appears_with: Option<String>,
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct SearchHit {
    pub id: String,
    pub kind: DocKind,
    pub title: String,
    pub score: f64,
    pub matched_terms: Vec<String>,
    pub via_entries: Vec<String>,
}

/// The lowercase name and file set of the person in `appears_with`. An unknown person has no files.
pub fn files_of_person(index: &Index, filter: &SearchFilter) -> PersonFiles {
    let name = filter.appears_with.as_ref()?.to_lowercase();
    let files = index
        .docs
        .iter()
        .find(|doc| doc.kind == DocKind::Entry && doc.title.to_lowercase() == name)
        .map(|doc| doc.files.clone())
        .unwrap_or_default();
    Some((name, files))
}

fn passes_filter(doc: &Document, filter: &SearchFilter, with: &PersonFiles) -> bool {
    if filter.kind.is_some_and(|kind| kind != doc.kind) {
        return false;
    }
    if filter.appears_in.as_ref().is_some_and(|path| !doc.files.contains(path)) {
        return false;
    }
    match with {
        Some((name, files)) => {
            !doc.files.is_disjoint(files) && !(doc.kind == DocKind::Entry && doc.title.to_lowercase() == *name)
        }
        None => true,
    }
}

/// BM25 score per document: each query term is expanded to exact, prefix and typo matches, and each
/// match adds its weighted score.
pub fn score_documents(index: &Index, terms: &[String]) -> HashMap<usize, Matches> {
    let total = index.docs.len();
    let mut scores: HashMap<usize, Matches> = HashMap::new();
    for query_term in terms {
        for (term, weight) in expand_term(query_term, index.postings.keys()) {
            let postings = &index.postings[term];
            for &(doc_index, tf) in postings {
                let score = weight * bm25(tf, postings.len(), total, index.lengths[doc_index], index.average_length);
                let entry = scores.entry(doc_index).or_insert_with(|| (0.0, HashSet::new()));
                entry.0 += score;
                entry.1.insert(term.to_string());
            }
        }
    }
    scores
}

fn build_hit(doc: &Document, score: f64, matched: HashSet<String>) -> SearchHit {
    let mut matched_terms: Vec<String> = matched.into_iter().collect();
    matched_terms.sort();
// SearchHit { id: doc.id.clone(), kind: doc.kind, title: doc.title.clone(), score, matched_terms, via_entries }
    SearchHit { id: doc.id.clone(), kind: doc.kind, title: doc.title.clone(), score, matched_terms, via_entries: Vec::new() }
}

/// Ranks documents for a query. An empty query lists every document that passes an `appears_in` or
/// `appears_with` filter, and nothing otherwise.
pub fn search_index(index: &Index, query: &str, filter: &SearchFilter) -> Vec<SearchHit> {
    let terms = tokenize_query(query);
    let with = files_of_person(index, filter);
    let scored: HashMap<usize, Matches> = if terms.is_empty() {
        if filter.appears_in.is_none() && filter.appears_with.is_none() {
            return Vec::new();
        }
        (0..index.docs.len()).map(|i| (i, (0.0, HashSet::new()))).collect()
    } else {
        score_documents(index, &terms)
    };
    let mut hits: Vec<SearchHit> = scored
        .into_iter()
        .filter(|(i, _)| passes_filter(&index.docs[*i], filter, &with))
        .map(|(i, (score, matched))| build_hit(&index.docs[i], score, matched))
        .collect();
    // hits.sort_by(|a, b| {
    //     b.score.partial_cmp(&a.score).unwrap_or(std::cmp::Ordering::Equal).then_with(|| a.title.cmp(&b.title))
    // });
    // hits.truncate(MAX_HITS);
    // hits
    rank_hits(hits)

}

/// Highest score first, ties by title, at most 20.
pub(super) fn rank_hits(mut hits: Vec<SearchHit>) -> Vec<SearchHit> {
    hits.sort_by(|a, b| {
        b.score.partial_cmp(&a.score).unwrap_or(std::cmp::Ordering::Equal).then_with(|| a.title.cmp(&b.title))
    });
    hits.truncate(MAX_HITS);
    hits
}

#[cfg(test)]
mod tests {
    use super::super::build_index::build_index;
    use super::*;

    fn doc(title: &str, kind: DocKind, terms: &[&str], files: &[&str]) -> Document {
        Document {
            id: title.to_string(),
            kind,
            title: title.to_string(),
            terms: terms.iter().map(|t| t.to_string()).collect(),
            files: files.iter().map(|f| f.to_string()).collect(),
        }
    }

    fn index() -> Index {
        build_index(vec![
            doc("Elias", DocKind::Entry, &["elias", "elias", "elias", "physical:hair", "hair"], &["A.txt", "B.txt"]),
            doc("Clara", DocKind::Entry, &["clara", "clara", "clara", "hair"], &["B.txt"]),
            doc("A.txt", DocKind::File, &["elias", "story"], &["A.txt"]),
        ])
    }

    #[test]
    fn ranks_the_stronger_match_first() {
        let hits = search_index(&index(), "elias", &SearchFilter::default());
        assert_eq!(hits.len(), 2);
        assert_eq!(hits[0].title, "Elias");
    }

    #[test]
    fn finds_a_typo() {
        assert_eq!(search_index(&index(), "eliass", &SearchFilter::default())[0].title, "Elias");
    }

    #[test]
    fn a_field_prefix_only_matches_that_field() {
        let hits = search_index(&index(), "physical:hair", &SearchFilter::default());
        assert_eq!(hits.len(), 1);
        assert_eq!(hits[0].title, "Elias");
    }

    #[test]
    fn appears_with_keeps_documents_sharing_a_file() {
        let filter = SearchFilter { appears_with: Some("Elias".into()), ..Default::default() };
        let titles: Vec<String> = search_index(&index(), "clara", &filter).into_iter().map(|hit| hit.title).collect();
        assert_eq!(titles, vec!["Clara"]);
    }

    #[test]
    fn an_empty_query_with_no_filter_finds_nothing() {
        assert!(search_index(&index(), "", &SearchFilter::default()).is_empty());
    }
}
