use serde_json::Value;

use super::extracted_entity::ExtractedEntity;
use super::split_extraction::SplitEntities;

const APPEARANCE_LABEL: &str = "physical appearance";

pub struct TraitLine {
    pub start: Option<u64>,
    pub end: Option<u64>,
    pub text: String,
}

/// A character with the traits found for it in one file.
pub struct CharacterEntry {
    pub name: String,
    pub start: Option<u64>,
    pub end: Option<u64>,
    pub appearance: Vec<TraitLine>,
    pub personality: Vec<TraitLine>,
}

/// The person mention that starts last at or before `position`, among mentions that have a coref id.
fn nearest_preceding_mention<'a>(
    mentions: &[&'a ExtractedEntity],
    position: u64,
) -> Option<&'a ExtractedEntity> {
    mentions
        .iter()
        .copied()
        .filter(|mention| mention.coref_id.is_some() && mention.start.is_some_and(|start| start <= position))
        .max_by_key(|mention| mention.start)
}

fn build_entry(character: &ExtractedEntity) -> Option<(Option<Value>, CharacterEntry)> {
    let name = character.text.as_deref().unwrap_or("").trim();
    if name.is_empty() {
        return None;
    }
    let entry = CharacterEntry {
        name: name.to_string(),
        start: character.start,
        end: character.end,
        appearance: Vec::new(),
        personality: Vec::new(),
    };
    Some((character.coref_id.clone(), entry))
}

/// Gives each trait to the character whose coref id the nearest earlier person mention has. A
/// trait with no earlier mention, or whose coref id matches no character, is dropped.
pub fn link_traits_to_characters(split: &SplitEntities) -> Vec<CharacterEntry> {
    let mut entries: Vec<(Option<Value>, CharacterEntry)> =
        split.characters.iter().filter_map(|character| build_entry(character)).collect();
    for item in &split.traits {
        let Some(position) = item.start else { continue };
        let Some(mention) = nearest_preceding_mention(&split.person_mentions, position) else { continue };
        let text = item.text.as_deref().unwrap_or("").trim();
        if text.is_empty() {
            continue;
        }
        let Some((_, entry)) = entries.iter_mut().find(|(coref_id, _)| *coref_id == mention.coref_id) else {
            continue;
        };
        let line = TraitLine { start: item.start, end: item.end, text: text.to_string() };
        if item.label.as_deref() == Some(APPEARANCE_LABEL) {
            entry.appearance.push(line);
        } else {
            entry.personality.push(line);
        }
    }
    entries.into_iter().map(|(_, entry)| entry).collect()
}

#[cfg(test)]
mod tests {
    use super::super::split_extraction::split_extraction;
    use super::*;
    use serde_json::json;

    fn entity(value: serde_json::Value) -> ExtractedEntity {
        serde_json::from_value(value).unwrap()
    }

    fn link(entities: Vec<ExtractedEntity>) -> Vec<CharacterEntry> {
        link_traits_to_characters(&split_extraction(&entities))
    }

    fn story() -> Vec<ExtractedEntity> {
        vec![
            entity(json!({"source": "booknlp_character", "text": "Elias", "coref_id": 1, "start": 36, "end": 47})),
            entity(json!({"source": "booknlp_character", "text": "Clara", "coref_id": 2, "start": 461, "end": 464})),
            entity(json!({"source": "booknlp_mention", "label": "PER", "text": "his", "coref_id": 1, "start": 65})),
            entity(json!({"source": "booknlp_mention", "label": "PER", "text": "She", "coref_id": 2, "start": 637})),
            entity(json!({"source": "gliner", "label": "physical appearance", "confidence": 0.6, "text": "hawk-like nose", "start": 202, "end": 216})),
            entity(json!({"source": "gliner", "label": "personality trait", "confidence": 0.6, "text": "Impulsive", "start": 761, "end": 770})),
        ]
    }

    #[test]
    fn traits_go_to_the_character_of_the_nearest_earlier_mention() {
        let entries = link(story());
        assert_eq!(entries[0].appearance.len(), 1);
        assert_eq!(entries[1].personality.len(), 1);
        assert!(entries[0].personality.is_empty());
    }

    #[test]
    fn a_trait_before_any_mention_is_dropped() {
        let mut entities = story();
        entities.push(entity(json!({"source": "gliner", "label": "physical appearance", "confidence": 0.9, "text": "tall", "start": 5})));
        assert_eq!(link(entities)[0].appearance.len(), 1);
    }

    #[test]
    fn a_trait_whose_coref_matches_no_character_is_dropped() {
        let mut entities = story();
        entities.push(entity(json!({"source": "booknlp_mention", "label": "PER", "text": "he", "coref_id": 9, "start": 900})));
        entities.push(entity(json!({"source": "gliner", "label": "personality trait", "confidence": 0.9, "text": "calm", "start": 950})));
        let entries = link(entities);
        assert_eq!((entries[0].personality.len(), entries[1].personality.len()), (0, 1));
    }
}