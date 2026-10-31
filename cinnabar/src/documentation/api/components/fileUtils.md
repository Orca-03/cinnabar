[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/fileUtils

# components/fileUtils

Utility (Shared). Helpers for recognizing image files by their path.

## Functions

### imageMimeType()

> **imageMimeType**(`path`): `string`

Defined in: [components/fileUtils.ts:45](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/components/fileUtils.ts#L45)

Utility. Gives the MIME type for an image path.

### Relationships
- Used by: `loadImageUrl`

#### Parameters

##### path

`string`

A file path.

#### Returns

`string`

The MIME type, for example `"image/png"`, or an empty string if the extension is not a known image type.

***

### pickImagePath()

> **pickImagePath**(`paths`): `string` \| `null`

Defined in: [components/fileUtils.ts:32](https://github.com/Orca-03/cinnabar/blob/d16a086963c97f770422b7cfecbb8c1643c562c4/cinnabar/src/components/fileUtils.ts#L32)

Utility. Picks the first image path from a list of paths.

#### Parameters

##### paths

`string`[]

The file paths to search.

#### Returns

`string` \| `null`

The first path with an image extension, or `null` if there is none.

#### Remarks

Recognizes images by file extension (png, jpg, jpeg, webp, gif), because a path carries no type information. The Rust command `read_image` repeats this list, so keep the two in sync.

### Relationships
- Used by: `ProjectBanner`
