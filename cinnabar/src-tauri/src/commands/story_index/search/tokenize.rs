const NAME_BOOST: usize = 3;
const FIELD_PREFIXES: [&str; 2] = ["physical", "personality"];

/// Lowercase words of letters and digits. One-letter words and all-digit words are dropped.
pub fn tokenize(text: &str) -> Vec<String> {
    text.to_lowercase()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|word| word.chars().count() >= 2 && !word.chars().all(|c| c.is_ascii_digit()))
        .map(str::to_string)
        .collect()
}

/// A name's words repeated three times, so a name match outweighs a body match.
pub fn boosted_name_terms(name: &str) -> Vec<String> {
    let words = tokenize(name);
    (0..NAME_BOOST).flat_map(|_| words.clone()).collect()
}

/// Like `tokenize`, but `physical:hair` stays one term so a query can target a trait field.
pub fn tokenize_query(query: &str) -> Vec<String> {
    let mut terms = Vec::new();
    for piece in query.split_whitespace() {
        let lower = piece.to_lowercase();
        match lower.split_once(':') {
            Some((prefix, rest)) if FIELD_PREFIXES.contains(&prefix) => {
                terms.extend(tokenize(rest).into_iter().map(|word| format!("{prefix}:{word}")));
            }
            _ => terms.extend(tokenize(&lower)),
        }
    }
    terms
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lowercases_and_splits() {
        assert_eq!(tokenize("Hawk-like NOSE, 62!"), vec!["hawk", "like", "nose"]);
    }

    #[test]
    fn drops_digits_and_single_letters() {
        assert_eq!(tokenize("a 12 b2 cat"), vec!["b2", "cat"]);
    }

    #[test]
    fn keeps_a_field_prefix_in_queries() {
        assert_eq!(tokenize_query("physical:Hair tall"), vec!["physical:hair", "tall"]);
    }
}
