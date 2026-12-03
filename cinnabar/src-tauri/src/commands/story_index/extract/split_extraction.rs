use super::extracted_entity::ExtractedEntity;

const MIN_CONFIDENCE: f64 = 0.5;
const TRAIT_LABELS: [&str; 2] = ["physical appearance", "personality trait"];

/// The parts of an extraction that are used. Quotes, places and the rest are left out.
pub struct SplitEntities<'a> {
    pub characters: Vec<&'a ExtractedEntity>,
    pub person_mentions: Vec<&'a ExtractedEntity>,
    pub traits: Vec<&'a ExtractedEntity>,
}

fn is_confident_trait(entity: &ExtractedEntity) -> bool {
    entity.confidence.unwrap_or(0.0) >= MIN_CONFIDENCE
        && entity.label.as_deref().is_some_and(|label| TRAIT_LABELS.contains(&label))
}

/// Separates BookNLP's characters and person mentions from GLiNER's traits (confidence 0.5 or more).
pub fn split_extraction(entities: &[ExtractedEntity]) -> SplitEntities<'_> {
    let mut split = SplitEntities { characters: Vec::new(), person_mentions: Vec::new(), traits: Vec::new() };
    for entity in entities {
        match entity.source.as_deref() {
            Some("booknlp_character") => split.characters.push(entity),
            Some("booknlp_mention") if entity.label.as_deref() == Some("PER") => split.person_mentions.push(entity),
            Some("gliner") if is_confident_trait(entity) => split.traits.push(entity),
            _ => {}
        }
    }
    split
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn entity(value: serde_json::Value) -> ExtractedEntity {
        serde_json::from_value(value).unwrap()
    }

    #[test]
    fn separates_engines_and_drops_low_confidence_traits() {
        let entities = vec![
            entity(json!({"source": "booknlp_character", "text": "Elias"})),
            entity(json!({"source": "booknlp_mention", "label": "PER", "text": "his"})),
            entity(json!({"source": "booknlp_mention", "label": "FAC", "text": "the square"})),
            entity(json!({"source": "booknlp_quote", "text": "hi"})),
            entity(json!({"source": "gliner", "label": "physical appearance", "confidence": 0.5, "text": "a"})),
            entity(json!({"source": "gliner", "label": "physical appearance", "confidence": 0.49, "text": "b"})),
        ];
        let split = split_extraction(&entities);
        assert_eq!((split.characters.len(), split.person_mentions.len(), split.traits.len()), (1, 1, 1));
    }
}