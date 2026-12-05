<script setup lang="ts">
import { useId } from 'vue'

/**
 * COMPONENT (layer 2) — pure: v-model (props + emit) only.
 * Showcased in src/design-system/tabs/ComponentsTab.vue.
 */
withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    disabled?: boolean
    error?: string
    type?: 'text' | 'search' | 'email' | 'password'
  }>(),
  { label: undefined, placeholder: '', disabled: false, error: undefined, type: 'text' },
)

const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ enter: [value: string] }>()
// Stable, SSR-safe id that links <label> and <input>.
const id = useId()
</script>

<template>
  <div class="base-input" :class="{ 'base-input--error': !!error }">
    <label v-if="label" :for="id" class="base-input__label">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      class="base-input__field"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="!!error"
      :aria-describedby="error ? `${id}-error` : undefined"
      @keydown.enter="emit('enter', model)"
    />
    <p v-if="error" :id="`${id}-error`" class="base-input__error">{{ error }}</p>
  </div>
</template>

<style scoped>
.base-input {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}
.base-input__label {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
}
.base-input__field {
  font: inherit;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text);
}
.base-input__field:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 1px;
}
.base-input__field:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.base-input--error .base-input__field {
  border-color: var(--color-danger);
}
.base-input__error {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-danger);
}
</style>
