[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/StoryIndexWorkspace/useTruncate

# pages/StoryIndexWorkspace/useTruncate

## Functions

### useTruncate()

> **useTruncate**\<`T`\>(`items`, `limit`): `object`

Defined in: [pages/StoryIndexWorkspace/useTruncate.ts:21](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/pages/StoryIndexWorkspace/useTruncate.ts#L21)

Hook (Shared). Limits a list to its first items and lets the caller reveal the rest.

#### Type Parameters

##### T

`T`

#### Parameters

##### items

`T`[]

The full list.

##### limit

`number`

How many items to show before truncating.

#### Returns

`object`

`visible` (items to render), `hasMore` (whether to show the "..." button) and `expand` (reveals all items).

##### expand

> **expand**: () => `void`

###### Returns

`void`

##### hasMore

> **hasMore**: `boolean`

##### visible

> **visible**: `T`[]

#### Remarks

### Implementation Logic
- `expanded` state starts false.
- `visible` is the first `limit` items until expanded, then all items.
- `hasMore` is true only while collapsed and the list is longer than `limit`.
- `expand()` sets `expanded` to true. There is no collapse.

### Relationships
- Used by: `ImportBatch`, `ImportItem`, `EntityGroup`
- Pairs with: `MoreButton`
