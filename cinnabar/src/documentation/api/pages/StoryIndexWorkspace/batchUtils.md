[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/batchUtils

# pages/StoryIndexWorkspace/batchUtils

Utility (Shared). Helpers for naming and ordering batches.

## Functions

### formatBatchName()

> **formatBatchName**(`isoDate`): `string`

Defined in: [pages/StoryIndexWorkspace/batchUtils.ts:23](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/batchUtils.ts#L23)

Utility. Builds the batch title from a date.

#### Parameters

##### isoDate

`string`

A date in `YYYY-MM-DD` form.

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

Defined in: [pages/StoryIndexWorkspace/batchUtils.ts:36](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/batchUtils.ts#L36)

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
