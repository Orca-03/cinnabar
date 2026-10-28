# Documentation Index

Generated reference: `../api/` (rebuilt by `npm run docs`, do not edit by hand).
Hand-written guides: this folder.

## Guides
- [Highlight flow](./highlight-flow.md)

## Component tree

```
App
└── StoryIndexWorkspace
    ├── SourcePanel (Import)
    │   ├── DropBox
    │   └── ImportBatch
    │       └── ImportItem (recursive for folder children)
    │           └── ImportContextMenu → ContextMenu
    ├── OutputPanel (Output)
    │   └── EntriesCompiledBatch
    │       └── EntityGroup
    │           └── EntityRow
    └── PreviewPanel (Preview)
```

## Shared pieces
- `MoreButton` and `useTruncate`: used by ImportBatch, ImportItem and EntityGroup
- `batchUtils`: used by SourcePanel, OutputPanel, ImportBatch and EntriesCompiledBatch
- `HighlightProvider` and `useHighlight`: used by StoryIndexWorkspace, ImportItem and EntityRow
- `mockData`: placeholder data and types

## Reference (generated)
- [components/contextMenu](../api/components/contextMenu.md)
- [components/dropBox](../api/components/dropBox.md)
- [components/moreButton](../api/components/moreButton.md)
- [storyIndexWorkspace](../api/pages/StoryIndexWorkspace/storyIndexWorkspace.md)
- [sourcePanel](../api/pages/StoryIndexWorkspace/sourcePanel.md)
- [importBatch](../api/pages/StoryIndexWorkspace/importBatch.md)
- [importItem](../api/pages/StoryIndexWorkspace/importItem.md)
- [importContextMenu](../api/pages/StoryIndexWorkspace/importContextMenu.md)
- [outputPanel](../api/pages/StoryIndexWorkspace/outputPanel.md)
- [entriesCompiledBatch](../api/pages/StoryIndexWorkspace/entriesCompiledBatch.md)
- [previewPanel](../api/pages/StoryIndexWorkspace/previewPanel.md)
- [highlightContext](../api/pages/StoryIndexWorkspace/highlightContext.md)
- [useTruncate](../api/pages/StoryIndexWorkspace/useTruncate.md)
- [batchUtils](../api/pages/StoryIndexWorkspace/batchUtils.md)
- [mockData](../api/pages/StoryIndexWorkspace/mockData.md)