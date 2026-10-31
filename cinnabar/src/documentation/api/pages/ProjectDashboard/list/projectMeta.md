[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/list/projectMeta

# pages/ProjectDashboard/list/projectMeta

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: pages/ProjectDashboard/list/projectMeta.tsx:19

Component (Dashboard, list side). The two small lines under a project name: last modified and pending.

#### Parameters

##### \_\_namedParameters

###### lastModified

`string`

###### pendingTotal

`number`

#### Returns

`Element`

#### Remarks

### Props
- `lastModified`: the date the project was last modified (`YYYY-MM-DD`).
- `pendingTotal`: the number of pending entries.

### Implementation Logic
- The date is formatted with `formatLastModified()`.
- The Pending line is left out when `pendingTotal` is 0.

### Relationships
- Used by: `ProjectListItem`
- Uses: `formatLastModified`
