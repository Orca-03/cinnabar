[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/moreButton

# components/moreButton

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: [components/moreButton.tsx:15](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/components/moreButton.tsx#L15)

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
