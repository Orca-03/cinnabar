[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/shared/projectUtils

# pages/ProjectDashboard/shared/projectUtils

Utility (Dashboard). Helpers that turn project data into display values.

## Functions

### formatLastModified()

> **formatLastModified**(`isoDate`): `string`

Defined in: [pages/ProjectDashboard/shared/projectUtils.ts:37](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/pages/ProjectDashboard/shared/projectUtils.ts#L37)

Utility. Formats a date for display.

#### Parameters

##### isoDate

`string`

A date in `YYYY-MM-DD` form.

#### Returns

`string`

The date in `YYYY/MM/DD` form, for example `"2020/12/12"`.

#### Remarks

Works on the text and does not create a `Date`, so the day cannot shift with the time zone. This assumes the backend sends a local `YYYY-MM-DD` date.

### Relationships
- Used by: `ProjectMeta`, `PendingCard`

***

### formatNamePreview()

> **formatNamePreview**(`names`): `string`

Defined in: [pages/ProjectDashboard/shared/projectUtils.ts:53](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/pages/ProjectDashboard/shared/projectUtils.ts#L53)

Utility. Builds a one-line preview of entry names.

#### Parameters

##### names

`string`[]

The names to preview.

#### Returns

`string`

The names joined with commas, for example `"Harry Potter, Dumbledore, Voldemort"`.

#### Remarks

Shows the first 3 names. When there are more, the line ends with an ellipsis.

### Relationships
- Used by: `PendingRow`

***

### totalPending()

> **totalPending**(`pending`): `number`

Defined in: [pages/ProjectDashboard/shared/projectUtils.ts:21](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/pages/ProjectDashboard/shared/projectUtils.ts#L21)

Utility. Adds up the pending counts of all statuses.

### Relationships
- Used by: `ProjectListItem`

#### Parameters

##### pending

[`PendingSummary`](projectMockData.md#pendingsummary)

The pending summary of a project.

#### Returns

`number`

The total number of pending entries.
