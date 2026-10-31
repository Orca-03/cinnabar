[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/list/projectListItem

# pages/ProjectDashboard/list/projectListItem

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: pages/ProjectDashboard/list/projectListItem.tsx:30

Component (Dashboard, list side). One selectable project row.

#### Parameters

##### \_\_namedParameters

###### onSelect

() => `void`

###### project

[`ProjectData`](../shared/projectMockData.md#projectdata)

###### selected

`boolean`

#### Returns

`Element`

#### Remarks

### Description
Shows the project name with its last modified date and pending count. Clicking the text selects the project. The kebab (⋮) button sits beside it.

### Props
- `project`: the project data (`ProjectData`).
- `selected`: whether this row is the selected project.
- `onSelect`: function called when the row is clicked.

### Implementation Logic
- The select button and the kebab button are siblings, because a button cannot contain another button.
- `totalPending()` computes the pending number shown in `ProjectMeta`.
- The selected row has a lighter background and a primary-colored left border, so it stays distinct from a hovered row.

### Relationships
- Used by: `ProjectListPanel`
- Uses: `ProjectMeta`, `IconButton`, `totalPending`

### Current limitations
- The kebab button does nothing.
