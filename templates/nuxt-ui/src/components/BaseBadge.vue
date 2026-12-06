<script setup lang="ts">
/**
 * COMPONENT (layer 2) — pure: props only. Built on Nuxt UI's UBadge.
 * Before changing it, look up UBadge's current API with the nuxt-ui MCP server.
 * Showcased in src/design-system/tabs/ComponentsTab.vue.
 */
import UBadge from '@nuxt/ui/components/Badge.vue'

export type BadgeTone =
  'neutral' | 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger'

withDefaults(defineProps<{ tone?: BadgeTone }>(), { tone: 'neutral' })

/** Our tones, expressed with Nuxt UI's semantic colors. */
const COLOR = {
  neutral: 'neutral',
  primary: 'primary',
  secondary: 'secondary',
  accent: 'accent',
  success: 'success',
  warning: 'warning',
  danger: 'error',
} as const
</script>

<template>
  <UBadge :color="COLOR[tone]" variant="outline" class="base-badge" :class="`base-badge--${tone}`">
    <slot />
  </UBadge>
</template>
