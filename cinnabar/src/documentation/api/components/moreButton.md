[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/moreButton

# components/moreButton

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: [components/moreButton.tsx:15](https://github.com/Orca-03/cinnabar/blob/5cee9b16d4478173045239aea6efd4d6f9fd24b0/cinnabar/src/components/moreButton.tsx#L15)

Component (Shared). The "..." button that expands a truncated list.

#### Parameters

##### \_\_namedParameters

###### onClick

() => `void`

#### Returns

`Element`

#### Remarks

### Description
Rendered at the end of a list that shows only its first items. Clicking it calls the parent's expand function.

### Props
- `onClick`: function called when the button is clicked.

### Relationships
- Used by: `ImportBatch`, `ImportItem`, `EntityGroup`
- Pairs with: `useTruncate`
