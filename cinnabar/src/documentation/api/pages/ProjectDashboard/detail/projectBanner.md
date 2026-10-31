[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/detail/projectBanner

# pages/ProjectDashboard/detail/projectBanner

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: pages/ProjectDashboard/detail/projectBanner.tsx:31

Component (Dashboard, detail side). The banner at the top of the project: a dark header with the project title, and an optional cover image.

#### Parameters

##### \_\_namedParameters

###### title

`string`

#### Returns

`Element`

#### Remarks

### Description
- By default it is dark and shows only the title.
- Dropping an image on it sets the cover.

### Props
- `title`: the project name.

### Implementation Logic
- `coverUrl` state: an object URL for the dropped image, or null.
- `handleFiles()`: picks the first image with `pickImageFile()` and stores a URL for it.
- An effect revokes the previous URL when the cover changes and when the banner unmounts, so the browser does not keep old images in memory.
- `useDropZone()` supplies `isDragging` (used for the outline and the hint) and the drop handlers.

### Relationships
- Used by: `ProjectDashboard`
- Uses: `useDropZone`, `pickImageFile`

### Current limitations
- The cover is not saved. It is lost when the page unmounts or another project is selected (the parent gives the banner a new key per project).
- There is no click-to-choose alternative, so people who cannot drag cannot set a cover yet.
- Drop events depend on the Tauri drag-and-drop setting (see `useDropZone`).
