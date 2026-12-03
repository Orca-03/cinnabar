use super::output_card::{EntityStatus, OutputBatch, OutputEntity, OutputGroup};

const CHARACTERS_GROUP: &str = "Characters";

/// Adds one file's characters to the batch's card. An entity already on the card keeps its status
/// and gains the file as a source.
pub fn merge_output_card(
    existing: Option<OutputBatch>,
    batch_id: &str,
    created_at: &str,
    file_id: &str,
    characters: &[(String, EntityStatus)],
) -> OutputBatch {
    let mut card = existing.unwrap_or_else(|| OutputBatch {
        id: batch_id.to_string(),
        created_at: created_at.to_string(),
        groups: Vec::new(),
    });
    let index = match card.groups.iter().position(|group| group.name == CHARACTERS_GROUP) {
        Some(index) => index,
        None => {
            card.groups.push(OutputGroup { name: CHARACTERS_GROUP.into(), entities: Vec::new() });
            card.groups.len() - 1
        }
    };
    let group = &mut card.groups[index];
    for (name, status) in characters {
        let key = name.to_lowercase();
        match group.entities.iter().position(|entity| entity.id == key) {
            Some(i) => {
                let ids = &mut group.entities[i].source_ids;
                if !ids.iter().any(|id| id == file_id) {
                    ids.push(file_id.to_string());
                }
            }
            None => group.entities.push(OutputEntity {
                id: key,
                names: vec![name.clone()],
                status: *status,
                source_ids: vec![file_id.to_string()],
            }),
        }
    }
    card
}

#[cfg(test)]
mod tests {
    use super::*;

    fn elias(status: EntityStatus) -> Vec<(String, EntityStatus)> {
        vec![("Elias".to_string(), status)]
    }

    #[test]
    fn creates_the_group_and_entity() {
        let card = merge_output_card(None, "b1", "2026-12-03T10:00:00", "b1:A.txt", &elias(EntityStatus::New));
        assert_eq!(card.groups[0].entities[0].source_ids, vec!["b1:A.txt"]);
    }

    #[test]
    fn second_file_adds_a_source_and_keeps_the_status() {
        let first = merge_output_card(None, "b1", "t", "b1:A.txt", &elias(EntityStatus::New));
        let card = merge_output_card(Some(first), "b1", "t", "b1:B.txt", &elias(EntityStatus::Updated));
        let entity = &card.groups[0].entities[0];
        assert_eq!(entity.source_ids.len(), 2);
        assert_eq!(entity.status, EntityStatus::New);
    }

    #[test]
    fn same_file_twice_adds_one_source() {
        let first = merge_output_card(None, "b1", "t", "b1:A.txt", &elias(EntityStatus::New));
        let card = merge_output_card(Some(first), "b1", "t", "b1:A.txt", &elias(EntityStatus::Updated));
        assert_eq!(card.groups[0].entities[0].source_ids.len(), 1);
    }
}