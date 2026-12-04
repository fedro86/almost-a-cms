<script setup lang="ts">
/**
 * PATTERN (layer 3) — navigation list; props + emit only.
 * It renders plain links and emits `navigate`: the view decides what navigating means
 * (vue-router, analytics, ...). Modified clicks (cmd/ctrl/shift, middle button) keep the
 * browser default so "open in new tab" still works. Plain left-clicks are always
 * intercepted, so consumers must listen to `@navigate`: without a listener the links are inert.
 * Showcased in src/design-system/tabs/PatternsTab.vue.
 */
export interface NavItem {
  id: string
  label: string
  href: string
  active?: boolean
}

withDefaults(defineProps<{ items: NavItem[]; label?: string }>(), { label: 'Main' })

const emit = defineEmits<{ navigate: [id: string] }>()

function onClick(event: MouseEvent, item: NavItem) {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  emit('navigate', item.id)
}
</script>

<template>
  <nav class="app-nav" :aria-label="label">
    <a
      v-for="item in items"
      :key="item.id"
      :href="item.href"
      class="app-nav__link"
      :class="{ 'app-nav__link--active': item.active }"
      :aria-current="item.active ? 'page' : undefined"
      @click="onClick($event, item)"
    >
      {{ item.label }}
    </a>
  </nav>
</template>

<style scoped>
.app-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.app-nav__link {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text);
  text-decoration: none;
}
.app-nav__link:hover {
  background: var(--color-bg);
}
.app-nav__link:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}
.app-nav__link--active {
  color: var(--color-primary);
  font-weight: var(--weight-bold);
}
</style>
