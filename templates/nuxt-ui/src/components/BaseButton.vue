<script setup lang="ts">
/**
 * COMPONENT (layer 2) — pure: props + emit only. Built on Nuxt UI's UButton.
 * Before changing it, look up UButton's current API with the nuxt-ui MCP server.
 * Showcased in src/design-system/tabs/ComponentsTab.vue.
 */
import UButton from '@nuxt/ui/components/Button.vue'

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

/** Our variants, expressed with Nuxt UI's color + variant props. */
const LOOK = {
  primary: { color: 'primary', variant: 'solid' },
  secondary: { color: 'secondary', variant: 'solid' },
  accent: { color: 'accent', variant: 'solid' },
  outline: { color: 'neutral', variant: 'outline' },
  ghost: { color: 'neutral', variant: 'ghost' },
  danger: { color: 'error', variant: 'solid' },
} as const
</script>

<template>
  <UButton
    :type="type"
    :color="LOOK[variant].color"
    :variant="LOOK[variant].variant"
    :size="size"
    :disabled="disabled"
    class="base-button"
    :class="[`base-button--${variant}`, `base-button--${size}`]"
    @click="emit('click', $event)"
  >
    <slot />
  </UButton>
</template>

<style scoped>
/* Nuxt UI gives every solid button one label color (--ui-text-inverted); ours differ per fill. */
.base-button--secondary {
  color: var(--color-on-secondary);
}
.base-button--accent {
  color: var(--color-on-accent);
}
.base-button--danger {
  color: var(--color-on-danger);
}
</style>
