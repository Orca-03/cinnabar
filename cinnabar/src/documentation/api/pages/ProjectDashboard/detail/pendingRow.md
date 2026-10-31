[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/detail/pendingRow

# pages/ProjectDashboard/detail/pendingRow

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: pages/ProjectDashboard/detail/pendingRow.tsx:23

Component (Dashboard, detail side). One line of the Pending card: a status, its count and a preview of names.

#### Parameters

##### \_\_namedParameters

###### group

[`PendingGroup`](../shared/projectMockData.md#pendinggroup)

###### status

[`EntityStatus`](../../StoryIndexWorkspace/mockData.md#entitystatus)

#### Returns

`Element`

#### Remarks

### Props
- `status`: `"New"`, `"Updated"` or `"Merged"`.
- `group`: the count and sample names for that status (`PendingGroup`).

### Implementation Logic
- The name preview comes from `formatNamePreview()`. A status with no names shows an empty preview.

### Relationships
- Used by: `PendingCard`
- Uses: `formatNamePreview`

### Current limitations
- Status labels are plain text, not colored like the Output panel tags.
