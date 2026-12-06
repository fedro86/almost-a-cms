<script setup lang="ts">
/**
 * COMPONENT (layer 2) — pure: props + emit only.
 * Showcased in src/design-system/tabs/ComponentsTab.vue.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md'

withDefaults(
  defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    disabled?: boolean
    type?: 'button' | 'submit' | 'reset'
  }>(),
  { variant: 'primary', size: 'md', disabled: false, type: 'button' },
)

const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    :type="type"
    class="base-button"
    :class="[`base-button--${variant}`, `base-button--${size}`]"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font: inherit;
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition:
    background var(--duration-fast) var(--easing-standard),
    border-color var(--duration-fast) var(--easing-standard);
}
.base-button:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}
.base-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.base-button--md {
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-md);
}
.base-button--sm {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-sm);
}
.base-button--primary {
  background: var(--color-primary);
  color: var(--color-on-primary);
}
.base-button--primary:not(:disabled):hover {
  background: var(--color-primary-hover);
}
.base-button--secondary {
  background: var(--color-secondary);
  color: var(--color-on-secondary);
}
.base-button--secondary:not(:disabled):hover {
  background: var(--color-secondary-hover);
}
.base-button--accent {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
.base-button--accent:not(:disabled):hover {
  background: var(--color-accent-hover);
}
.base-button--outline {
  background: var(--color-surface);
  border-color: var(--color-border);
  color: var(--color-text);
}
.base-button--outline:not(:disabled):hover {
  border-color: var(--color-primary);
}
.base-button--ghost {
  background: transparent;
  color: var(--color-primary);
}
.base-button--ghost:not(:disabled):hover {
  background: var(--color-surface);
}
.base-button--danger {
  background: var(--color-danger);
  color: var(--color-on-danger);
}
</style>
