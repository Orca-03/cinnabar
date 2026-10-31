[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/useDropZone

# components/useDropZone

## Functions

### useDropZone()

> **useDropZone**\<`T`\>(`onPaths`): `object`

Defined in: [components/useDropZone.ts:38](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/components/useDropZone.ts#L38)

Hook (Shared). Makes an element accept dropped files and reports when a drag is over it. Uses Tauri's native drag-and-drop event, so it works with absolute file paths.

#### Type Parameters

##### T

`T` *extends* `HTMLElement`

#### Parameters

##### onPaths

(`paths`) => `void`

Called with the absolute paths of the files dropped on the element.

#### Returns

`object`

`isDragging` (whether a drag is over the element) and `dropProps` (an object holding the `ref` to spread onto the element).

##### dropProps

> **dropProps**: `object`

###### dropProps.ref

> **ref**: `RefObject`\<`T` \| `null`\>

##### isDragging

> **isDragging**: `boolean`

#### Remarks

### Implementation Logic
- The hook is generic over the element type it is attached to.
- `ref`: attached to the element, used to find where it is on screen.
- `isDragging` state: true while a drag is over the element.
- `onPathsRef`: holds the latest `onPaths`, so the listener is registered once and not on every render.
- `toCssPixels()`: Tauri reports positions in physical pixels, so this divides by `window.devicePixelRatio` to match the element's measurements.
- `isInsideElement()`: tells whether a position falls inside the element's bounding box.
- An effect registers a listener for Tauri's drag-drop event. "enter" and "over" set `isDragging` from the position, "leave" clears it, and "drop" clears it and calls `onPaths` only if the drop landed on the element.
- Cleanup removes the listener. If the component unmounts before the listener is ready, it is removed as soon as it is.

### Relationships
- Used by: `ProjectBanner`

### Current limitations
- The Tauri event covers the whole window, so every instance receives every drop and checks the position itself.
- It needs Tauri's default file-drop handling (`dragDropEnabled` left on). In this mode the browser's drag events never fire, which may affect other drag features such as flexlayout tab dragging (to be tested).
- The hover highlight does not check the file type.
