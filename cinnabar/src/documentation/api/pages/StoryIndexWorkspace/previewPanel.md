[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/previewPanel

# pages/StoryIndexWorkspace/previewPanel

## Functions

### default()

> **default**(): `Element`

Defined in: [pages/StoryIndexWorkspace/previewPanel.tsx:22](https://github.com/Orca-03/cinnabar/blob/5cee9b16d4478173045239aea6efd4d6f9fd24b0/cinnabar/src/pages/StoryIndexWorkspace/previewPanel.tsx#L22)

Component (Preview side). The Preview panel showing one encyclopedia entry: name, summary and mentions.

#### Returns

`Element`

#### Remarks

### Description
Displays the entry in a dark card with a "Summary" section and a "Mentions" list of chapter links. The panel scrolls when its content exceeds the view.

### Props
None.

### Relationships
- Used by: `StoryIndexWorkspace`
- Uses: `previewEntry`

### Current limitations
- Shows a static entry and is not connected to the selection in the Output panel.
- The mention links do nothing.
- Scroll container only, no infinite scroll yet.
