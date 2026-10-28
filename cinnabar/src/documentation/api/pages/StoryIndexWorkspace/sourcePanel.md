[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/sourcePanel

# pages/StoryIndexWorkspace/sourcePanel

## Functions

### default()

> **default**(): `Element`

Defined in: [pages/StoryIndexWorkspace/sourcePanel.tsx:31](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/sourcePanel.tsx#L31)

Component (Import side). The Import panel: header, drop zone and the list of import batches.

#### Returns

`Element`

#### Remarks

### Description
- Header with the title "Import" and an add (⊕) button.
- `DropBox` below the header.
- A scrollable list of `ImportBatch` cards, newest first.

### Props
None.

### Implementation Logic
- Sorts the batches with `sortNewestFirst()` before rendering.
- The batch list is the only scrolling area, so the header and drop zone stay in view.

### Relationships
- Used by: `StoryIndexWorkspace`
- Uses: `DropBox`, `ImportBatch`, `sortNewestFirst`, `importBatches`

### Current limitations
- The add (⊕) button does nothing.
- Scroll container only, no infinite scroll yet.
- Data comes from `mockData`.
