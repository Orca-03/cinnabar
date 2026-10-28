[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/entriesCompiledBatch

# pages/StoryIndexWorkspace/entriesCompiledBatch

Output side. The compiled entries of one import batch, grouped by entity type.
Contains `EntriesCompiledBatch` (default export) and its helpers `sortBySignificance`, `EntityRow` and `EntityGroup`.

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/entriesCompiledBatch.tsx:129](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/entriesCompiledBatch.tsx#L129)

Component (Output side). Card with the compiled entries of one import batch. Not to be confused with `ImportBatch`, which is the Import side.

#### Parameters

##### \_\_namedParameters

###### batch

[`OutputBatchData`](mockData.md#outputbatchdata)

#### Returns

`Element`

#### Remarks

### Description
Shows the batch name and one `EntityGroup` per entity type that has at least one entity.

### Props
- `batch`: the output batch data (`OutputBatchData`).

### Implementation Logic
- Filters out groups with no entities, so empty groups (for example Organizations with nothing new) are hidden.
- `formatBatchName()` builds the title from the batch date.

### Relationships
- Used by: `OutputPanel`
- Uses: `EntityGroup`, `formatBatchName`

***

### EntityGroup()

> **EntityGroup**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/entriesCompiledBatch.tsx:94](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/entriesCompiledBatch.tsx#L94)

**`Internal`**

Component (Output side, internal). A titled list of entities, for example "Characters".

#### Parameters

##### \_\_namedParameters

###### group

[`EntityGroupData`](mockData.md#entitygroupdata)

#### Returns

`Element`

#### Remarks

### Props
- `group`: the group data (`EntityGroupData`).

### Implementation Logic
- Sorts the entities with `sortBySignificance()`.
- `useTruncate()` limits the visible rows to `VISIBLE_ENTITIES` (4). The "..." button reveals the rest.

### Relationships
- Used by: `EntriesCompiledBatch`
- Uses: `EntityRow`, `sortBySignificance`, `MoreButton`, `useTruncate`

***

### EntityRow()

> **EntityRow**(`__namedParameters`): `Element`

Defined in: [pages/StoryIndexWorkspace/entriesCompiledBatch.tsx:58](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/entriesCompiledBatch.tsx#L58)

**`Internal`**

Component (Output side, internal). One entity with its status tag and name or names.

#### Parameters

##### \_\_namedParameters

###### entity

[`EntityData`](mockData.md#entitydata)

#### Returns

`Element`

#### Remarks

### Props
- `entity`: the entity data (`EntityData`).

### Implementation Logic
- The status tag color comes from the `STATUS_CLASS` map (New, Merged and Updated each use a different App.css variable).
- Merged entities show all their names, one per line.
- On mouse enter it calls `setHighlightedIds(entity.sourceIds)`. On mouse leave it calls `setHighlightedIds([])`.

### Relationships
- Used by: `EntityGroup`
- Shared state: writes `highlightedIds` (see the highlight flow guide)

***

### sortBySignificance()

> **sortBySignificance**(`entities`): [`EntityData`](mockData.md#entitydata)[]

Defined in: [pages/StoryIndexWorkspace/entriesCompiledBatch.tsx:35](https://github.com/Orca-03/cinnabar/blob/24ca4ef9ec10a2e6ff732454a338db1722b72836/cinnabar/src/pages/StoryIndexWorkspace/entriesCompiledBatch.tsx#L35)

**`Internal`**

Utility (Output side, internal). Sorts entities by significance: New first, then Merged, then Updated.

#### Parameters

##### entities

[`EntityData`](mockData.md#entitydata)[]

The entities to sort.

#### Returns

[`EntityData`](mockData.md#entitydata)[]

A new sorted array. The input is not changed.
