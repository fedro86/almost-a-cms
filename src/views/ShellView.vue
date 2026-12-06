<script setup lang="ts">
/**
 * VIEW (layer 5) — parent route of every app screen.
 * Wires the router and the theme composable into AppShellLayout + AppNav once, so child views
 * render only their own content inside <RouterView />.
 * Previewed in src/design-system/tabs/ViewsTab.vue.
 */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppShellLayout from '@/layouts/AppShellLayout.vue'
import AppNav, { type NavItem } from '@/patterns/AppNav.vue'
import { useTheme } from '@/composables/useTheme'

const route = useRoute()
const router = useRouter()
const { theme, toggleTheme } = useTheme()

/** Sidebar entries: `id` is the route name. */
const sections = [
  { id: 'dashboard', label: 'Dashboard', icon: 'i-lucide-layout-dashboard' },
  { id: 'settings', label: 'Settings', icon: 'i-lucide-settings' },
  // @scaffold:nav (keep this marker: `npm run new -- view` adds entries above it)
]

const navItems = computed<NavItem[]>(() =>
  sections.map((section) => ({
    ...section,
    href: router.resolve({ name: section.id }).href,
    active: route.name === section.id,
  })),
)

const title = computed(() => sections.find((s) => s.id === route.name)?.label ?? '')

function navigate(id: string) {
  void router.push({ name: id })
}
</script>

<template>
  <AppShellLayout>
    <template #brand><strong>almost-a-cms</strong></template>
    <template #sidebar>
      <AppNav :items="navItems" @navigate="navigate" />
    </template>

    <template #title>{{ title }}</template>
    <template #actions>
      <UButton
        color="neutral"
        variant="ghost"
        :icon="theme === 'dark' ? 'i-lucide-moon' : 'i-lucide-sun'"
        :aria-label="`Theme: ${theme}`"
        @click="toggleTheme"
      />
    </template>

    <RouterView />

    <template #footer>Demo data: a local stub API and an in-memory store, no backend.</template>
  </AppShellLayout>
</template>
