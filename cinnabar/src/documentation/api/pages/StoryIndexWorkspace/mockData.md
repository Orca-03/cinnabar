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

Defined in: [pages/StoryIndexWorkspace/mockData.ts:28](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L28)

One compiled entity. Merged entities list several names. sourceIds are the ids of the ImportItemData it came from.

#### Properties

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:29](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L29)

##### names

> **names**: `string`[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:30](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L30)

##### sourceIds

> **sourceIds**: `string`[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:32](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L32)

##### status

> **status**: [`EntityStatus`](#entitystatus)

Defined in: [pages/StoryIndexWorkspace/mockData.ts:31](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L31)

***

### EntityGroupData

> **EntityGroupData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:36](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L36)

Entities of one type, for example "Characters".

#### Properties

##### entities

> **entities**: [`EntityData`](#entitydata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:36](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L36)

##### name

> **name**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:36](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L36)

***

### EntityStatus

> **EntityStatus** = `"New"` \| `"Merged"` \| `"Updated"`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:25](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L25)

How an entity changed in a batch: "New", "Merged" or "Updated".

***

### ImportBatchData

> **ImportBatchData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:22](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L22)

The files and folders imported on one date.

#### Properties

##### date

> **date**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:22](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L22)

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:22](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L22)

##### items

> **items**: [`ImportItemData`](#importitemdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:22](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L22)

***

### ImportItemData

> **ImportItemData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:13](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L13)

One file or folder in an import batch. Folders hold their files in children. progress is 0 to 100.

#### Properties

##### children?

> `optional` **children?**: [`ImportItemData`](#importitemdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:18](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L18)

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:14](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L14)

##### kind

> **kind**: `"file"` \| `"folder"`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:16](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L16)

##### name

> **name**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:15](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L15)

##### progress

> **progress**: `number`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:17](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L17)

***

### OutputBatchData

> **OutputBatchData** = `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:39](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L39)

The compiled entity groups of one import batch.

#### Properties

##### date

> **date**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:39](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L39)

##### groups

> **groups**: [`EntityGroupData`](#entitygroupdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:39](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L39)

##### id

> **id**: `string`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:39](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L39)

## Variables

### importBatches

> `const` **importBatches**: [`ImportBatchData`](#importbatchdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:42](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L42)

Placeholder import batches for the Import panel.

***

### outputBatches

> `const` **outputBatches**: [`OutputBatchData`](#outputbatchdata)[]

Defined in: [pages/StoryIndexWorkspace/mockData.ts:73](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L73)

Placeholder output batches for the Output panel.

***

### previewEntry

> `const` **previewEntry**: `object`

Defined in: [pages/StoryIndexWorkspace/mockData.ts:111](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/mockData.ts#L111)

Placeholder entry for the Preview panel.

#### Type Declaration

##### mentions

> **mentions**: `string`[]

##### name

> **name**: `string` = `"Harry Potter"`

##### summary

> **summary**: `string` = `"Placeholder summary of the selected entry."`
