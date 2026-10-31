[**cinnabar**](../../../index.md)

***

[cinnabar](../../../index.md) / pages/ProjectDashboard/detail/dashboardTab

# pages/ProjectDashboard/detail/dashboardTab

## Functions

### default()

> **default**(`__namedParameters`): `Element`

Defined in: pages/ProjectDashboard/detail/dashboardTab.tsx:23

Component (Dashboard, detail side). One tab in the dashboard tab bar.

#### Parameters

##### \_\_namedParameters

###### active

`boolean`

###### disabled

`boolean`

###### label

`string`

#### Returns

`Element`

#### Remarks

### Props
- `label`: the tab text.
- `active`: whether this is the selected tab.
- `disabled`: whether the tab is greyed out and cannot be clicked.

### Implementation Logic
- `TAB_STATE_CLASS` maps the three states (active, enabled, disabled) to styles, so there are no nested conditions.
- Disabled uses the native `disabled` attribute, so it cannot be focused or clicked.

### Relationships
- Used by: `DashboardTabs`
