## Implementation Plan

Based on my analysis of the codebase, prototype image, considerations, and existing stubs, here's my plan to complete the UI implementation:

### 1. `src/App.tsx` — App Shell with Top Navigation
Convert the Tauri welcome page into the app shell:
- Dark header bar (`var(--bg-dark)`) with "Cinnabar" brand
- Top nav: **Projects | Import | Browse | Write** (Import active)
- Main content area renders `StoryIndexWorkspace` when Import is active
- Use App.css color variables only — no hardcoded colors

### 2. `src/pages/StoryIndexWorkspace/storyIndexWorkspace.tsx` — Flex Layout Root
Complete the broken stub (currently has duplicate `<Layout>` with undefined `layoutRef`/`model`/`factory`):
- Import `Layout`, `Model`, `DockLocation` from `flexlayout-react`
- Import theme CSS (`flexlayout-react/style/alpha_dark.css` to match dark theme)
- Define `IJsonModel` with 3 borders:
  - **Left border** → Import panel (`SourcePanel`)
  - **Center tabset** → Output panel (`PreviewPanel`)
  - **Right border** → Preview panel
- Single `layoutRef` + `model` + `factory` mapped to component names

### 3. `src/pages/StoryIndexWorkspace/sourcePanel.tsx` — Import Panel
- Drag & drop zone ("Drag Files or Folders", txt/epub/pdf)
- Import batch list with progress bars (Complete / Loading states)
- Folder tree (Sub-Folder → Chapter 1)
- Uses App.css variables

### 4. `src/pages/StoryIndexWorkspace/previewPanel.tsx` — Output / Preview Panel
- Output panel: "Import Batch 2026/09/12" header
- Entities grouped: Characters / Locations / Organizations (New/Merged/Updated tags)
- Preview panel (right): "Harry Potter" title, Summary, Mentions (chapter links)
- Infinite scroll container per the comment note

### 5. `src/pages/StoryIndexWorkspace/importBatch.tsx` — Import Batch Item
- Single import batch row with file/folder icon, name, progress bar, close (×)
- Child of SourcePanel

### 6. `src/pages/StoryIndexWorkspace/entriesCompiledBatch.tsx` — Output Items
- Entity list items with significance tags (New/Merged/Updated)
- Hover to show source file (per Considerations)

### 7. `src/pages/StoryIndexWorkspace/importContextMenu.tsx` — Right-Click Context Menu
- Reuses existing `components/contextMenu.tsx`
- Options: **omit file**, **show unaccepted files**, **copy path**
- Triggered on right-click of import batch items

### Design & Constraints Followed
- **flex-layout library** for all side panels (borders left/right)
- **App.css color variables** (`--bg`, `--bg-dark`, `--text`, `--primary`, etc.) — no hardcoded hex colors
- **Atomic, single-responsibility functions** with minimal parameters
- **UI only** — no complex logic, file handling, or Tauri command integration
- Context menu functions kept simple (no complex feature/file handling)

Ready to implement once you confirm this plan.