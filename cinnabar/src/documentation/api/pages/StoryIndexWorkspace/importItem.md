[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/importItem

# pages/StoryIndexWorkspace/importItem

Import side. One row in an import batch: a file, or a folder with child rows.
Contains `ImportItem` (default export) and its helpers `ItemIcon` and `ProgressBar`.

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/importItem.tsx:94](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/importItem.tsx#L94)

Component (Import side). A single file or folder row with an icon, name, progress bar and remove button.

#### Parameters

##### \_\_namedParameters

###### item

[`ImportItemData`](mockData.md#importitemdata)

#### Returns

`Element`

#### Remarks

### Description
- Folders render their children as nested `ImportItem` rows (recursive). Only the first 3 children are shown, and "..." reveals the rest.
- Opens a context menu on right click.
- Its border lights up when its id is in the shared highlight list.

### Props
- `item`: the file or folder data (`ImportItemData`).

### Implementation Logic
- `menuPos` state: the menu position, or null when the menu is closed.
- `omitted` state: true when the item was omitted, which dims the row.
- `openMenu()`: prevents the browser menu, stops propagation (so a parent folder does not also open its menu) and stores the click position.
- `closeMenu()`: clears `menuPos`.
- `handleAction()`: "omit" toggles `omitted`, "copyPath" copies the name to the clipboard, other actions are ignored.

### Relationships
- Used by: `ImportBatch`, and `ImportItem` itself for folder children
- Uses: `ImportContextMenu`, `MoreButton`, `useTruncate`, `useHighlight`, `ItemIcon`, `ProgressBar`
- Shared state: reads `highlightedIds` (see the highlight flow guide)

### Current limitations
- "omit file" only dims the row.
- "copy path" copies the file name, not a real path.
- The remove (×) button does nothing.
- Children hidden by truncation are not rendered, so they cannot light up.

***

### ItemIcon()

> **ItemIcon**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/importItem.tsx:32](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/importItem.tsx#L32)

**`Internal`**

Component (Import side, internal). Placeholder icon for a file or a folder.

#### Parameters

##### \_\_namedParameters

###### kind

`"file"` \| `"folder"`

#### Returns

`Element`

#### Remarks

### Props
- `kind`: `"file"` or `"folder"`.

### Implementation Logic
Chooses a different inline SVG path depending on `kind`. Uses `currentColor`, so the icon follows the text color.

### Current limitations
- Placeholder icons, to be replaced with the final icon set.

***

### ProgressBar()

> **ProgressBar**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/importItem.tsx:53](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/importItem.tsx#L53)

**`Internal`**

Component (Import side, internal). Progress bar with a "Complete" or "Loading" label.

#### Parameters

##### \_\_namedParameters

###### value

`number`

#### Returns

`Element`

#### Remarks

### Props
- `value`: progress from 0 to 100.

### Implementation Logic
The fill width equals `value`. The label is "Complete" when `value` is 100 or more, otherwise "Loading".
