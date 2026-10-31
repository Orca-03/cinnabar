[**cinnabar**](../index.md)

***

[cinnabar](../index.md) / components/loadImageUrl

# components/loadImageUrl

## Functions

### loadImageUrl()

> **loadImageUrl**(`path`): `Promise`\<`string`\>

Defined in: [components/loadImageUrl.ts:21](https://github.com/Orca-03/cinnabar/blob/72ffccafef5793ac1db0e5d7e0d3cf1184826f06/cinnabar/src/components/loadImageUrl.ts#L21)

Utility (Shared). Reads an image file from disk and returns a URL the page can display.

#### Parameters

##### path

`string`

The absolute path of the image file.

#### Returns

`Promise`\<`string`\>

A promise of an object URL for the image.

#### Remarks

Asks the Rust command `read_image` for the file's bytes and wraps them in a Blob. The caller must call `URL.revokeObjectURL` on the result when it is no longer needed.

### Relationships
- Used by: `ProjectBanner`
- Uses: `imageMimeType`

### Current limitations
- The Rust command only reads files with an image extension and refuses files over 10 MB. The returned promise rejects in those cases.
- The command reads any image on disk that the frontend asks for, so it is narrower than a general read permission, but not path-restricted.
