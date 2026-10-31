[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/shared/projectMockData

# pages/ProjectDashboard/shared/projectMockData

Data (Dashboard). Placeholder projects and the types that describe them.

## Remarks

A project is a folder, and its identity is its `path`. There is no project id. The paths here are placeholders.

These types are the contract the Python engine output must match once the frontend is connected to real data. Changing a type here means changing the engine output (and the other way round).

All values in this file are placeholders to be replaced later.

## Type Aliases

### PendingGroup

> **PendingGroup** = `object`

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:17](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L17)

Pending entries of one status. `count` is the full count, and `names` is a short sample that may be shorter than the count.

#### Properties

##### count

> **count**: `number`

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:17](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L17)

##### names

> **names**: `string`[]

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:17](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L17)

***

### PendingSummary

> **PendingSummary** = `Record`\<[`EntityStatus`](../../StoryIndexWorkspace/mockData.md#entitystatus), [`PendingGroup`](#pendinggroup)\>

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:20](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L20)

Pending entries of a project, one group per status (`"New"`, `"Updated"` and `"Merged"`).

***

### ProjectData

> **ProjectData** = `object`

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:23](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L23)

One project (a folder). `lastModified` is a `YYYY-MM-DD` date.

#### Properties

##### lastModified

> **lastModified**: `string`

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:23](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L23)

##### name

> **name**: `string`

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:23](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L23)

##### path

> **path**: `string`

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:23](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L23)

##### pending

> **pending**: [`PendingSummary`](#pendingsummary)

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:23](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L23)

## Variables

### projects

> `const` **projects**: [`ProjectData`](#projectdata)[]

Defined in: [pages/ProjectDashboard/shared/projectMockData.ts:26](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/ProjectDashboard/shared/projectMockData.ts#L26)

Placeholder projects for the project list.
