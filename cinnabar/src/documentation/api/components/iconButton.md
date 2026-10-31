[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/iconButton

# components/iconButton

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: [components/iconButton.tsx:22](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/components/iconButton.tsx#L22)

Component (Shared). A button that shows only an icon.

#### Parameters

##### \_\_namedParameters

###### icon

[`IconName`](icon.md#iconname)

###### label

`string`

###### onClick?

() => `void`

#### Returns

`Element`

#### Remarks

### Description
Wraps `Icon` in a button with a hover state. The label is not visible, but it is announced to screen readers.

### Props
- `icon`: which icon to draw (`IconName`).
- `label`: accessible name of the button.
- `onClick`: optional function called on click.

### Relationships
- Used by: `ProjectListToolbar`, `ProjectListItem`
- Uses: `Icon`

### Current limitations
- Without `onClick` the button does nothing. Current callers rely on this as a stub.
