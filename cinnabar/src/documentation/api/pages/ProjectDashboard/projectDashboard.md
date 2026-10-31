[**cinnabar**](../../index.md)

***

[cinnabar](../../index.md) / pages/ProjectDashboard/projectDashboard

# pages/ProjectDashboard/projectDashboard

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: [pages/ProjectDashboard/projectDashboard.tsx:37](https://github.com/Orca-03/cinnabar/blob/5cee9b16d4478173045239aea6efd4d6f9fd24b0/cinnabar/src/pages/ProjectDashboard/projectDashboard.tsx#L37)

Component (Dashboard, page root). The Projects page: a project list on the left and the selected project's overview on the right.

#### Parameters

##### \_\_namedParameters

###### onIndex

() => `void`

#### Returns

`Element`

#### Remarks

### Description
- Left: `ProjectListPanel`.
- Right: `ProjectBanner`, `DashboardTabs`, `PendingCard` and `IndexButton`, stacked.
- Holds the selected project, because both sides need it.

### Props
- `onIndex`: function called when the Index button is clicked. The parent decides where it leads.

### Implementation Logic
- `selectedPath` state: the folder path of the selected project. It starts as the first project's path.
- The selected project is looked up from `selectedPath` on each render, so there is one source of truth.
- `ProjectBanner` receives `key={selected.path}`, so its cover image resets when another project is selected.
- `onIndex` goes straight to `IndexButton`, because this page renders the button itself and no other component needs to forward it.

### Relationships
- Used by: `App` (when the Projects tab is active)
- Uses: `ProjectListPanel`, `ProjectBanner`, `DashboardTabs`, `PendingCard`, `IndexButton`, `projects`

### Current limitations
- Data comes from `projectMockData`.
- The selection and the cover image reset when the user leaves the Projects tab, because `App` unmounts the page.
- The selected project is not passed to the Import page yet.
