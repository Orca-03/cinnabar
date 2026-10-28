[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/storyIndexWorkspace

# pages/StoryIndexWorkspace/storyIndexWorkspace

## Functions

### default()

> **default**(): `Element`

Defined in: [pages/StoryIndexWorkspace/storyIndexWorkspace.tsx:70](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/storyIndexWorkspace.tsx#L70)

Component (Shared). Root of the Import page. Lays out the three panels with flexlayout-react.

#### Returns

`Element`

#### Remarks

### Description
- Import panel (`SourcePanel`) in the left border.
- Output panel (`OutputPanel`) in the center tabset.
- Preview panel (`PreviewPanel`) in the right border.
- The flexlayout model is created once at module level, not on every render.

### Implementation Logic
- `factory()`: receives a flexlayout tab node and returns the panel component matching its component name (`source`, `output` or `preview`).
- Wraps the layout in `HighlightProvider` so all three panels can share the highlight state.

### Relationships
- Used by: `App` (when the Import tab is active)
- Uses: `SourcePanel`, `OutputPanel`, `PreviewPanel`, `HighlightProvider`
