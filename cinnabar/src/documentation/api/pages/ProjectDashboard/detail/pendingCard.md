[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/detail/pendingCard

# pages/ProjectDashboard/detail/pendingCard

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: pages/ProjectDashboard/detail/pendingCard.tsx:29

Component (Dashboard, detail side). Card summarizing what is waiting to be accepted into the project.

#### Parameters

##### \_\_namedParameters

###### lastModified

`string`

###### pending

[`PendingSummary`](../shared/projectMockData.md#pendingsummary)

#### Returns

`Element`

#### Remarks

### Description
Shows the last modified date, a "Pending" heading and one row each for New, Updated and Merged.

### Props
- `lastModified`: the date the project was last modified (`YYYY-MM-DD`).
- `pending`: the pending summary of the project (`PendingSummary`).

### Implementation Logic
- `STATUS_ORDER` fixes the order of the rows, so the order does not depend on how the data was built.

### Relationships
- Used by: `ProjectDashboard`
- Uses: `PendingRow`, `formatLastModified`

### Current limitations
- The rows are not clickable.
