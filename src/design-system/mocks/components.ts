/**
 * Mock data for the Components tab.
 * Keep in sync with the props of src/components/*.vue.
 */
import type { ButtonVariant, ButtonSize } from '@/components/BaseButton.vue'
import type { BadgeTone } from '@/components/BaseBadge.vue'

export const buttonVariants: ButtonVariant[] = ['primary', 'secondary', 'ghost', 'danger']
export const buttonSizes: ButtonSize[] = ['md', 'sm']
export const badgeTones: BadgeTone[] = ['neutral', 'primary', 'success', 'warning', 'danger']
