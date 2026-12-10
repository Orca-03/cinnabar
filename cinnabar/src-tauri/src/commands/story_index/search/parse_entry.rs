use std::collections::HashSet;

use super::document::{DocKind, Document};
use super::tokenize::{boosted_name_terms, tokenize};

/// Turns an entry's markdown (as `update_entry` writes it) into a document. Trait words are indexed
/// plain and with a field prefix (`physical:`, `personality:`).
pub fn parse_entry(name: &str, text: &str) -> Document {
    let mut terms = boosted_name_terms(name);
    let mut files = HashSet::new();
    let mut section = "";
    for line in text.lines() {
        if let Some(heading) = line.strip_prefix("## ") {
            section = heading.trim();
            continue;
        }
        let Some((path, rest)) = line.split_once(": ") else { continue };
        files.insert(path.to_string());
        let prefix = match section {
            "Appearance" => "physical",
            "Personality" => "personality",
            _ => continue,
        };
        let words = rest.split_once(' ').map_or("", |(_, words)| words);
        for word in tokenize(words) {
            terms.push(format!("{prefix}:{word}"));
            terms.push(word);
        }
    }
    Document { id: name.to_string(), kind: DocKind::Entry, title: name.to_string(), terms, files }
}

#[cfg(test)]
mod tests {
    use super::*;

    const ENTRY: &str = "# Elias\n\n## Sources\n\nTest.txt: 36-47\n\n## Appearance\n\nTest.txt: 202-216 hawk-like nose\n\n## Personality\n\nTest.txt: 761-770 Impulsive\n";

    #[test]
    fn reads_files_and_prefixed_traits() {
        let doc = parse_entry("Elias", ENTRY);
        assert!(doc.files.contains("Test.txt"));
        assert!(doc.terms.contains(&"physical:hawk".to_string()) && doc.terms.contains(&"hawk".to_string()));
        assert!(doc.terms.contains(&"personality:impulsive".to_string()));
        assert_eq!(doc.terms.iter().filter(|term| *term == "elias").count(), 3);
    }
}
