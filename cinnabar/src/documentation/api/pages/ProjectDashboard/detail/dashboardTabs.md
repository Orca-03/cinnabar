[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/detail/dashboardTabs

# pages/ProjectDashboard/detail/dashboardTabs

## Functions

### default()

> **default**(): `Element`

Defined in: pages/ProjectDashboard/detail/dashboardTabs.tsx:32

Component (Dashboard, detail side). The tab bar under the banner.

#### Returns

`Element`

#### Remarks

### Description
Shows Project Overview (selected), Import Overview and Entries. The last two are greyed out and disabled.

### Props
None.

### Implementation Logic
- `TABS` lists the labels and which ones are disabled. `ACTIVE_TAB` names the selected one.
- There is no state yet, because only one tab can be selected.

### Relationships
- Used by: `ProjectDashboard`
- Uses: `DashboardTab`

### Current limitations
- Import Overview and Entries have no content. They are placeholders.
