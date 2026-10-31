[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/useDropZone

# components/useDropZone

## Functions

### useDropZone()

> **useDropZone**(`onFiles`): `object`

Defined in: components/useDropZone.ts:23

Hook (Shared). Makes an element accept dropped files and reports when a drag is over it.

#### Parameters

##### onFiles

(`files`) => `void`

Called with the files dropped on the element.

#### Returns

`object`

`isDragging` (whether a drag is over the element) and `dropProps` (the handlers to spread onto the element).

##### dropProps

> **dropProps**: `object`

###### dropProps.onDragLeave

> **onDragLeave**: (`e`) => `void` = `handleDragLeave`

###### Parameters

###### e

`DragEvent`\<`HTMLElement`\>

###### Returns

`void`

###### dropProps.onDragOver

> **onDragOver**: (`e`) => `void` = `handleDragOver`

###### Parameters

###### e

`DragEvent`\<`HTMLElement`\>

###### Returns

`void`

###### dropProps.onDrop

> **onDrop**: (`e`) => `void` = `handleDrop`

###### Parameters

###### e

`DragEvent`\<`HTMLElement`\>

###### Returns

`void`

##### isDragging

> **isDragging**: `boolean`

#### Remarks

### Implementation Logic
- `isDragging` state: true while a drag is over the element.
- `handleDragOver()`: prevents the default browser behavior so a drop is allowed, then sets `isDragging` to true.
- `handleDragLeave()`: sets `isDragging` to false, except when the pointer only moved onto a child of the element (this avoids flicker).
- `handleDrop()`: prevents the default behavior, sets `isDragging` to false and passes the dropped files to `onFiles`.

### Relationships
- Used by: `ProjectBanner`

### Current limitations
- Uses the browser's drag events and gives `File` objects, not file paths.
- Inside the Tauri window these events do not fire by default, because Tauri handles file drops natively. The hook's return shape is meant to stay the same if its internals switch to Tauri's drag-drop event.
