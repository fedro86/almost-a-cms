<script setup lang="ts">
/**
 * LAYOUT (layer 4) — spatial skeleton built with slots only. No business data.
 * Slots: header, sidebar, default (main), footer.
 * Showcased in src/design-system/tabs/LayoutsTab.vue.
 */
defineSlots<{
  header?: () => unknown
  sidebar?: () => unknown
  default?: () => unknown
  footer?: () => unknown
}>()
</script>

<template>
  <div class="app-shell">
    <header v-if="$slots.header" class="app-shell__header"><slot name="header" /></header>
    <aside v-if="$slots.sidebar" class="app-shell__sidebar"><slot name="sidebar" /></aside>
    <main class="app-shell__main"><slot /></main>
    <footer v-if="$slots.footer" class="app-shell__footer"><slot name="footer" /></footer>
  </div>
</template>

<style scoped>
.app-shell {
  display: grid;
  min-height: 100%;
  grid-template-columns: var(--size-sidebar) 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    'header header'
    'sidebar main'
    'footer footer';
}
.app-shell__header {
  grid-area: header;
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  padding: var(--space-3) var(--space-6);
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
}
.app-shell__sidebar {
  grid-area: sidebar;
  padding: var(--space-4);
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
}
.app-shell__main {
  grid-area: main;
  padding: var(--space-6);
  min-width: 0;
}
.app-shell__footer {
  grid-area: footer;
  padding: var(--space-3) var(--space-6);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
/* --bp-md */
@media (max-width: 768px) {
  .app-shell {
    grid-template-columns: 1fr;
    grid-template-areas:
      'header'
      'sidebar'
      'main'
      'footer';
  }
  .app-shell__sidebar {
    border-right: none;
    border-bottom: 1px solid var(--color-border);
  }
}
</style>
