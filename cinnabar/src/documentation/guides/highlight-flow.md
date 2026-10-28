# Highlight Flow

Hovering an entity in the Output panel lights up the border of its source files in the Import panel.

```mermaid
sequenceDiagram
    participant ER as EntityRow (Output)
    participant HP as HighlightProvider
    participant II as ImportItem (Import)

    ER->>HP: mouse enter: setHighlightedIds(entity.sourceIds)
    HP-->>II: highlightedIds updated (useHighlight)
    II->>II: id is in highlightedIds, so show the --primary border
    ER->>HP: mouse leave: setHighlightedIds([])
    HP-->>II: highlightedIds is empty
    II->>II: border returns to --text-more-muted
```

## Notes
- `entity.sourceIds` hold the `id` values of `ImportItemData`.
- Only rendered rows can light up. A source hidden by "..." truncation is not on screen, so it does not highlight until expanded.
- `ImportItem` only reads the list. `EntityRow` is the only writer.