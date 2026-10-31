[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/icon

# components/icon

## Type Aliases

### IconName

> **IconName** = `"filter"` \| `"search"` \| `"plus"` \| `"kebab"`

Defined in: components/icon.tsx:2

Data. The icon names `Icon` can draw.

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: components/icon.tsx:33

Component (Shared). Inline SVG icon chosen by name.

#### Parameters

##### \_\_namedParameters

###### name

[`IconName`](#iconname)

#### Returns

`Element`

#### Remarks

### Description
Draws one of a small fixed set of icons: `filter`, `search`, `plus` or `kebab`. It uses `currentColor`, so an icon follows the text color of its parent.

### Props
- `name`: which icon to draw (`IconName`).

### Implementation Logic
- `ICON_PATHS` maps each name to its SVG markup, so adding an icon means adding one entry.

### Relationships
- Used by: `IconButton`

### Current limitations
- Placeholder drawings, to be replaced with the final icon set.
