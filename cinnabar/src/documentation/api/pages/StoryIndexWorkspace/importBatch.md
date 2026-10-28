[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/importBatch

# pages/StoryIndexWorkspace/importBatch

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/importBatch.tsx:31](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/importBatch.tsx#L31)

Component (Import side). Card for one import date. Not to be confused with `EntriesCompiledBatch`, which is the Output side.

#### Parameters

##### \_\_namedParameters

###### batch

[`ImportBatchData`](mockData.md#importbatchdata)

#### Returns

`Element`

#### Remarks

### Description
- Shows the batch name (for example "Import Batch 2026/09/12") and the files or folders imported that day.
- Only the first 3 items are shown. The "..." button reveals the rest.

### Props
- `batch`: the import batch data (`ImportBatchData`).

### Implementation Logic
- `formatBatchName()` builds the title from the batch date.
- `useTruncate()` limits the visible items to `VISIBLE_ITEMS` (3) and provides `expand`.

### Relationships
- Used by: `SourcePanel`
- Uses: `ImportItem`, `MoreButton`, `useTruncate`, `formatBatchName`

### Current limitations
- A new batch per day is not created here; batches come from `mockData`.
