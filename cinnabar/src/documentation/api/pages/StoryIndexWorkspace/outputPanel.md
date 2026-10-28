[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/outputPanel

# pages/StoryIndexWorkspace/outputPanel

## Functions

### default()

> **default**(): `Element`

Defined in: pages/StoryIndexWorkspace/outputPanel.tsx:23

Component (Output side). The Output panel: one card per import batch, newest first.

#### Returns

`Element`

#### Remarks

### Description
Title "Output" followed by a centered column of `EntriesCompiledBatch` cards. The panel scrolls when the cards exceed the view.

### Props
None.

### Relationships
- Used by: `StoryIndexWorkspace`
- Uses: `EntriesCompiledBatch`, `sortNewestFirst`, `outputBatches`

### Current limitations
- Scroll container only, no infinite scroll yet.
- Data comes from `mockData`.
