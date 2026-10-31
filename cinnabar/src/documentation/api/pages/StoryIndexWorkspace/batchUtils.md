[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/batchUtils

# pages/StoryIndexWorkspace/batchUtils

Utility (Shared). Helpers for naming and ordering batches.

## Functions

### filterByProject()

> **filterByProject**\<`T`\>(`batches`, `projectId`): `T`[]

Defined in: [pages/StoryIndexWorkspace/batchUtils.ts:52](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/batchUtils.ts#L52)

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### batches

`T`[]

##### projectId

`string`

#### Returns

`T`[]

***

### formatBatchName()

> **formatBatchName**(`isoTimestamp`): `string`

Defined in: [pages/StoryIndexWorkspace/batchUtils.ts:32](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/batchUtils.ts#L32)

Utility. Builds the batch title from a date.

#### Parameters

##### isoTimestamp

`string`

#### Returns

`string`

The title, for example `"Import Batch 2026/09/12"`.

#### Remarks

The title is based on the batch date, because a new import batch starts on a new day.

### Relationships
- Used by: `ImportBatch`, `EntriesCompiledBatch`

***

### sortNewestFirst()

> **sortNewestFirst**\<`T`\>(`batches`): `T`[]

Defined in: [pages/StoryIndexWorkspace/batchUtils.ts:48](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/batchUtils.ts#L48)

Utility. Sorts batches by date, newest first.

### Relationships
- Used by: `SourcePanel`, `OutputPanel`

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### batches

`T`[]

Batches that each have a `date` in `YYYY-MM-DD` form.

#### Returns

`T`[]

A new sorted array. The input is not changed.
