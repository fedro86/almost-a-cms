/**
 * Mock data for the Patterns tab (static, no services).
 */
import type { MenuUser, UserMenuAction } from '@/patterns/UserMenu.vue'
import type { NavItem } from '@/patterns/AppNav.vue'
export const mockSearchCorpus = [
  'Homepage hero',
  'Pricing table',
  'About us',
  'Team grid',
  'Contact form',
  'Blog index',
]

export const mockNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
  { id: 'settings', label: 'Settings', href: '#settings' },
  { id: 'billing', label: 'Billing', href: '#billing' },
]

export const mockUser: MenuUser = { name: 'Ada Lovelace', email: 'ada@example.com' }

export const mockUserActions: UserMenuAction[][] = [
  [
    { id: 'profile', label: 'Profile', icon: 'i-lucide-user' },
    { id: 'settings', label: 'Settings', icon: 'i-lucide-settings' },
  ],
  [{ id: 'sign-out', label: 'Sign out', icon: 'i-lucide-log-out', danger: true }],
]

export const mockAppFooter = {
  status: 'Demo data',
  note: 'A local stub API and an in-memory store, no backend yet.',
  links: [
    { label: 'Docs', href: '#docs' },
    { label: 'Changelog', href: '#changelog' },
  ],
}
