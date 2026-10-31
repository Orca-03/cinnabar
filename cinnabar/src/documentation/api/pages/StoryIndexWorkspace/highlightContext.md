[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/highlightContext

# pages/StoryIndexWorkspace/highlightContext

Shared. Holds the list of ids to highlight, so hovering an Output entity can light up its source files in the Import panel.
Contains `HighlightProvider` and `useHighlight`. See the highlight flow guide for the full sequence.

## Functions

### HighlightProvider()

> **HighlightProvider**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/highlightContext.tsx:33](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/pages/StoryIndexWorkspace/highlightContext.tsx#L33)

Context (Shared). Provides `highlightedIds` and `setHighlightedIds` to everything inside it.

#### Parameters

##### \_\_namedParameters

###### children

`ReactNode`

#### Returns

`Element`

#### Remarks

### Props
- `children`: the components that can read or write the highlight list.

### Implementation Logic
Keeps `highlightedIds` in state (starts as an empty list) and passes the state and setter through the context.

### Relationships
- Used by: `StoryIndexWorkspace`

***

### useHighlight()

> **useHighlight**(): `HighlightValue`

Defined in: [pages/StoryIndexWorkspace/highlightContext.tsx:54](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/pages/StoryIndexWorkspace/highlightContext.tsx#L54)

Hook (Shared). Reads the highlight state.

#### Returns

`HighlightValue`

`highlightedIds` (list of import item ids) and `setHighlightedIds` (function that replaces the list).

#### Remarks

Outside a `HighlightProvider` it returns an empty list and a setter that does nothing, so it never throws.

### Relationships
- Read by: `ImportItem`
- Written by: `EntityRow`
