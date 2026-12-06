/**
 * Mock data for the Components tab: the Nuxt UI components the app uses, with our colors.
 * Every <U*> component used in src/ must be shown in ComponentsTab.vue (board-sync.test.ts),
 * and so must every component of our own in src/components/.
 */
import type { BadgeProps, ButtonProps } from '@nuxt/ui'

/** Our brand colors first, then neutral and the status colors. */
export const colors = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'success',
  'warning',
  'error',
] as const satisfies ButtonProps['color'][]

export const buttonVariants = [
  'solid',
  'outline',
  'soft',
  'subtle',
  'ghost',
  'link',
] as const satisfies ButtonProps['variant'][]

export const buttonSizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const satisfies ButtonProps['size'][]

export const badgeVariants = [
  'solid',
  'outline',
  'soft',
  'subtle',
] as const satisfies BadgeProps['variant'][]
