use super::edit_distance::edit_distance;

const MIN_FUZZY_LENGTH: usize = 3;
const PREFIX_WEIGHT: f64 = 0.8;
const EDIT_PENALTY: f64 = 0.5;

fn max_distance(term: &str) -> usize {
    if term.chars().count() <= 4 { 1 } else { 2 }
}

/// 1.0 for an exact match, 0.8 for a prefix, 0.5 per edit for a typo, otherwise nothing.
fn match_weight(query: &str, indexed: &str) -> Option<f64> {
    if query == indexed {
        return Some(1.0);
    }
    if query.chars().count() < MIN_FUZZY_LENGTH {
        return None;
    }
    if indexed.starts_with(query) {
        return Some(PREFIX_WEIGHT);
    }
    let distance = edit_distance(query, indexed);
    (distance <= max_distance(query)).then(|| EDIT_PENALTY.powi(distance as i32))
}

/// Every indexed term that matches a query term, with its weight.
pub fn expand_term<'a>(query: &str, vocabulary: impl Iterator<Item = &'a String>) -> Vec<(&'a str, f64)> {
    vocabulary
        .filter_map(|indexed| match_weight(query, indexed).map(|weight| (indexed.as_str(), weight)))
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn vocabulary() -> Vec<String> {
        ["elias", "eliot", "clara"].iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn exact_prefix_and_typo() {
        let words = vocabulary();
        let found = |query: &str| -> Vec<(String, f64)> {
            let mut list: Vec<_> = expand_term(query, words.iter()).into_iter().map(|(t, w)| (t.to_string(), w)).collect();
            list.sort_by(|a, b| a.0.cmp(&b.0));
            list
        };
        assert_eq!(found("elias"), vec![("elias".to_string(), 1.0)]);
        assert_eq!(found("eli").len(), 2);
        assert_eq!(found("eliass"), vec![("elias".to_string(), 0.5)]);
        assert!(found("zzzz").is_empty());
    }
}
