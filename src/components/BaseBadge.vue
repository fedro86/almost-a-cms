<script setup lang="ts">
/**
 * COMPONENT (layer 2) — pure: props only.
 * Showcased in src/design-system/tabs/ComponentsTab.vue.
 */
export type BadgeTone =
  'neutral' | 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger'

withDefaults(defineProps<{ tone?: BadgeTone }>(), { tone: 'neutral' })
</script>

<template>
  <span class="base-badge" :class="`base-badge--${tone}`"><slot /></span>
</template>

<style scoped>
.base-badge {
  display: inline-flex;
  align-items: center;
  padding: 0 var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  line-height: 1.6;
  border: 1px solid currentColor;
}
.base-badge--neutral {
  color: var(--color-text-muted);
}
.base-badge--primary {
  color: var(--color-primary);
}
.base-badge--secondary {
  color: var(--color-secondary);
}
.base-badge--accent {
  color: var(--color-accent);
}
.base-badge--success {
  color: var(--color-success);
}
.base-badge--warning {
  color: var(--color-warning);
}
.base-badge--danger {
  color: var(--color-danger);
}
</style>
