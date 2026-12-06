/**
 * Registry of views previewed in the Views tab.
 * Add an entry whenever a new view/route is added
 * (src/__tests__/board-sync.test.ts fails if a routed screen is missing here).
 */

/** Parent views: render the app chrome around child routes (no preview of their own). */
export const shellViews = [
  {
    name: 'ShellView',
    description:
      'Parent route of every screen: AppShellLayout + AppNav + theme toggle, wired to the router.',
  },
]

/** Routed screens, previewed in an iframe. */
export const viewPreviews = [
  {
    name: 'DashboardView',
    path: '/',
    description: 'SearchBar + EmptyState + UBadge inside ShellView, fed by the stub items API.',
  },
  {
    name: 'SettingsView',
    path: '/settings',
    description:
      'UFormField + UInput + USwitch + UButton inside ShellView, fed by the settings store.',
  },
  // @scaffold:views (keep this marker: `npm run new -- view` adds entries above it)
]
