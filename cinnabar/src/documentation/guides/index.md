# Documentation Index

Generated reference: `../api/` (rebuilt by `npm run docs`, do not edit by hand).
Hand-written guides: this folder.

## Guides
- [Highlight flow](./highlight-flow.md)
- [Dashboard state](./dashboard-state.md)
- [Project list flow](./project-list-flow.md)
- [Project delete flow](./project-delete-flow.md)
- [Import plan flow](./import-plan-flow.md)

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
- [Dashboard state](./dashboard-state.md)

## Project Dashboard

```
App
└── ProjectDashboard
    ├── ProjectListPanel
    │   ├── ProjectListToolbar → IconButton → Icon
    │   └── ProjectListItem → ProjectMeta, IconButton, ProjectContextMenu
    ├── ProjectBanner → useDropZone, pickImagePath, loadImageUrl
    ├── DashboardTabs → DashboardTab
    ├── PendingCard → PendingRow
    ├── ConfirmDialog
    ├── useDeleteProject
    └── IndexButton
```

### Reference (generated)
- [components/icon](../api/components/icon.md)
- [components/iconButton](../api/components/iconButton.md)
- [components/useDropZone](../api/components/useDropZone.md)
- [components/fileUtils](../api/components/fileUtils.md)
- [components/loadImageUrl](../api/components/loadImageUrl.md)
- [projectDashboard](../api/pages/ProjectDashboard/projectDashboard.md)
- [confirmDialog](../api/components/confirmDialog.md)
- [useDeleteProject](../api/pages/ProjectDashboard/useDeleteProject.md)
- [useProjectsFromDisk](../api/pages/ProjectDashboard/useProjectsFromDisk.md)
- [useProjectDashboard](../api/pages/ProjectDashboard/useProjectDashboard.md)
- [projectMockData](../api/pages/ProjectDashboard/shared/projectMockData.md)
- [formatLocalDate](../api/shared/formatLocalDate.md)
- [projectData](../api/pages/ProjectDashboard/shared/projectData.md)
- [pending](../api/pages/ProjectDashboard/shared/pending.md)
- [entityStatus](../api/shared/entityStatus.md)
- [useContextMenuState](../api/shared/useContextMenuState.md)
- [projectListPanel](../api/pages/ProjectDashboard/list/projectListPanel.md)
- [projectContextMenu](../api/pages/ProjectDashboard/projectList/projectContextMenu.md)
- [projectListToolbar](../api/pages/ProjectDashboard/list/projectListToolbar.md)
- [projectListItem](../api/pages/ProjectDashboard/list/projectListItem.md)
- [projectMeta](../api/pages/ProjectDashboard/list/projectMeta.md)
- [projectBanner](../api/pages/ProjectDashboard/detail/projectBanner.md)
- [dashboardTabs](../api/pages/ProjectDashboard/detail/dashboardTabs.md)
- [dashboardTab](../api/pages/ProjectDashboard/detail/dashboardTab.md)
- [pendingCard](../api/pages/ProjectDashboard/detail/pendingCard.md)
- [pendingRow](../api/pages/ProjectDashboard/detail/pendingRow.md)
- [indexButton](../api/pages/ProjectDashboard/detail/indexButton.md)
