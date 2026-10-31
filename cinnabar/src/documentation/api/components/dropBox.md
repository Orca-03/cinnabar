[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/dropBox

# components/dropBox

## Functions

### default()

> **default**(): `Element`

Defined in: [components/dropBox.tsx:26](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/components/dropBox.tsx#L26)

Component (Import side). Dashed drop zone for dragging files or folders into the Import panel.

#### Returns

`Element`

#### Remarks

### Description
- Shows the text "Drag Files or Folders" and the accepted types (txt, epub, pdf).
- Highlights its border while something is dragged over it.

### Props
None.

### Implementation Logic
- `isDragging` state: true while a drag is over the box, used to switch the border style.
- `handleDragOver()`: prevents the default browser behavior so a drop is allowed, then sets `isDragging` to true.
- `handleDragLeave()`: sets `isDragging` to false.
- `handleDrop()`: prevents the default browser behavior and sets `isDragging` to false.

### Relationships
- Used by: `SourcePanel`

### Current limitations
- `handleDrop()` does not read or store the dropped files.
