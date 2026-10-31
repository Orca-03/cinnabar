[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/mockData

# pages/StoryIndexWorkspace/mockData

Data (Shared). Placeholder data and the types that describe it.

## Remarks

These types are the contract the Python engine output must match once the frontend is connected to real data. Changing a type here means changing the engine output (and the other way round).

All values in this file are placeholders to be replaced later.

## Type Aliases

### EntityData

> **EntityData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:32](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L32)

#### Properties

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:33](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L33)

##### names

> **names**: `string`[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:34](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L34)

##### sourceIds

> **sourceIds**: `string`[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:36](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L36)

##### status

> **status**: [`EntityStatus`](#entitystatus)

Defined in: [pages/StoryIndexWorkspace/mockData.ts:35](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L35)

***

### EntityGroupData

> **EntityGroupData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:39](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L39)

#### Properties

##### entities

> **entities**: [`EntityData`](#entitydata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:39](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L39)

##### name

> **name**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:39](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L39)

***

### EntityStatus

> **EntityStatus** = `"New"` \| `"Merged"` \| `"Updated"`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:30](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L30)

***

### ImportBatchData

> **ImportBatchData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:23](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L23)

#### Properties

##### createdAt

> **createdAt**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:26](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L26)

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:24](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L24)

##### items

> **items**: [`ImportItemData`](#importitemdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:27](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L27)

***

### ImportItemData

> **ImportItemData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:13](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L13)

One file or folder in an import batch. Folders hold their files in children. progress is 0 to 100.

#### Properties

##### children?

> `optional` **children?**: [`ImportItemData`](#importitemdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:18](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L18)

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:14](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L14)

##### kind

> **kind**: `"file"` \| `"folder"`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:16](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L16)

##### name

> **name**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:15](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L15)

##### progress

> **progress**: `number`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:17](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L17)

***

### OutputBatchData

> **OutputBatchData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:41](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L41)

#### Properties

##### createdAt

> **createdAt**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:44](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L44)

##### groups

> **groups**: [`EntityGroupData`](#entitygroupdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:45](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L45)

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:42](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L42)

##### projectId

> **projectId**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:43](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L43)

***

### ProjectData

> **ProjectData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:21](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L21)

#### Properties

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:21](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L21)

##### name

> **name**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:21](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L21)

## Variables

### activeProject

> `const` **activeProject**: [`ProjectData`](#projectdata)

Defined in: [pages/StoryIndexWorkspace/mockData.ts:48](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L48)

***

### importBatches

> `const` **importBatches**: [`ImportBatchData`](#importbatchdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:50](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L50)

***

### outputBatches

> `const` **outputBatches**: [`OutputBatchData`](#outputbatchdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:88](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L88)

***

### previewEntry

> `const` **previewEntry**: `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:138](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L138)

#### Type Declaration

##### mentions

> **mentions**: `string`[]

##### name

> **name**: `string` = `"Harry Potter"`

##### summary

> **summary**: `string` = `"Placeholder summary of the selected entry."`
