<script setup lang="ts">
/**
 * LAYOUT (layer 4) — spatial skeleton built with slots only. No business data.
 * Built on Nuxt UI's dashboard components: a sidebar (a slide-over on small screens, opened from
 * the navbar toggle) and a panel with a navbar, a scrolling body and a footer.
 * Slots: brand (sidebar top), sidebar, title (navbar), actions (navbar right), default, footer.
 * Showcased in src/design-system/tabs/LayoutsTab.vue.
 */
defineSlots<{
  brand?: () => unknown
  sidebar?: () => unknown
  title?: () => unknown
  actions?: () => unknown
  default?: () => unknown
  footer?: () => unknown
}>()
</script>

<template>
  <!-- relative h-full: fill the parent (the page, or a board frame) instead of the viewport.
       persistent=false: no sidebar size saved in cookies or storage (pure layer). -->
  <UDashboardGroup :persistent="false" class="relative h-full">
    <UDashboardSidebar v-if="$slots.sidebar">
      <template v-if="$slots.brand" #header><slot name="brand" /></template>
      <slot name="sidebar" />
    </UDashboardSidebar>

    <UDashboardPanel>
      <template #header>
        <UDashboardNavbar>
          <template #title><slot name="title" /></template>
          <template #right><slot name="actions" /></template>
        </UDashboardNavbar>
      </template>
      <template #body><slot /></template>
      <template v-if="$slots.footer" #footer>
        <div class="app-shell__footer"><slot name="footer" /></div>
      </template>
    </UDashboardPanel>
  </UDashboardGroup>
</template>

<style scoped>
.app-shell__footer {
  padding: var(--space-3) var(--space-6);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
</style>
