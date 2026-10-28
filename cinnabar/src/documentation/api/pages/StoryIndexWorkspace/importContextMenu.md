[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/importContextMenu

# pages/StoryIndexWorkspace/importContextMenu

## Type Aliases

### ImportMenuAction

> **ImportMenuAction** = `"omit"` \| `"showUnaccepted"` \| `"copyPath"`

Defined in: [pages/StoryIndexWorkspace/importContextMenu.tsx:6](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/importContextMenu.tsx#L6)

Data. The actions the import context menu can trigger: `"omit"`, `"showUnaccepted"` or `"copyPath"`.

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/importContextMenu.tsx:46](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/importContextMenu.tsx#L46)

Component (Import side). The right-click menu for an import item.

#### Parameters

##### \_\_namedParameters

`Props`

#### Returns

`Element`

#### Remarks

### Description
Lists three options: "omit file", "show unaccepted files" and "copy path". It is a thin wrapper that supplies the options to the shared `ContextMenu`.

### Props
- `x`, `y`: screen position of the menu.
- `visible`: whether the menu is shown.
- `onClose`: function that closes the menu.
- `onSelect`: function called with the chosen `ImportMenuAction`.

### Implementation Logic
- `handleClick()`: calls `onSelect` with the chosen action, then calls `onClose`.
- The `OPTIONS` list defines each action and its label, so adding an option means adding one entry.

### Relationships
- Used by: `ImportItem`
- Uses: `ContextMenu`

### Current limitations
- "show unaccepted files" is not handled by `ImportItem` and does nothing.
