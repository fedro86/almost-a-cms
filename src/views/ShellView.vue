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
import BaseButton from '@/components/BaseButton.vue'
import { useTheme } from '@/composables/useTheme'

const route = useRoute()
const router = useRouter()
const { theme, toggleTheme } = useTheme()

/** Sidebar entries: `id` is the route name. */
const sections = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'settings', label: 'Settings' },
  // @scaffold:nav (keep this marker: `npm run new -- view` adds entries above it)
]

const navItems = computed<NavItem[]>(() =>
  sections.map((section) => ({
    ...section,
    href: router.resolve({ name: section.id }).href,
    active: route.name === section.id,
  })),
)

function navigate(id: string) {
  void router.push({ name: id })
}
</script>

<template>
  <AppShellLayout>
    <template #header>
      <div class="shell-header">
        <strong>almost-a-cms</strong>
        <BaseButton variant="secondary" size="sm" @click="toggleTheme"
          >Theme: {{ theme }}</BaseButton
        >
      </div>
    </template>

    <template #sidebar>
      <AppNav :items="navItems" @navigate="navigate" />
    </template>

    <RouterView />

    <template #footer>Demo data: a local stub API and an in-memory store, no backend.</template>
  </AppShellLayout>
</template>

<style scoped>
.shell-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
