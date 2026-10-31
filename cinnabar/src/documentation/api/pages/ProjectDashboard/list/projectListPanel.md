[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/list/projectListPanel

# pages/ProjectDashboard/list/projectListPanel

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: pages/ProjectDashboard/list/projectListPanel.tsx:30

Component (Dashboard, list side). The side panel with the project list.

#### Parameters

##### \_\_namedParameters

###### onSelect

(`path`) => `void`

###### projects

[`ProjectData`](../shared/projectMockData.md#projectdata)[]

###### selectedPath

`string`

#### Returns

`Element`

#### Remarks

### Description
A toolbar on top and a scrollable list of projects below it.

### Props
- `projects`: the projects to list (`ProjectData[]`).
- `selectedPath`: the path of the selected project.
- `onSelect`: function called with a project's path when it is clicked.

### Implementation Logic
- A row is marked selected when its path equals `selectedPath`.
- Each row's `onSelect` is bound to its own path, so rows do not need to know about paths.
- The list is the only scrolling area, so the toolbar stays in view.

### Relationships
- Used by: `ProjectDashboard`
- Uses: `ProjectListToolbar`, `ProjectListItem`

### Current limitations
- Scroll container only, no infinite scroll yet.
- No empty state when there are no projects.
