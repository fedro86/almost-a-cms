/**
 * Registry of views previewed in the Views tab.
 * Add an entry whenever a new view/route is added.
 */
export const viewPreviews = [
  {
    name: 'DashboardView',
    path: '/',
    description: 'AppShellLayout + SearchBar + EmptyState + BaseBadge, fed by the stub items API.',
  },
  {
    name: 'SettingsView',
    path: '/settings',
    description: 'AppShellLayout + BaseInput + BaseButton + BaseBadge, fed by the settings store.',
  },
]
