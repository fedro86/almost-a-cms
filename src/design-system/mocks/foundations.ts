/**
 * Mock/reference data for the Foundations tab.
 * Keep in sync with src/foundations/*.css whenever a token is added, renamed, or removed.
 */
export const colorTokens = {
  palette: [
    '--color-neutral-0',
    '--color-neutral-50',
    '--color-neutral-100',
    '--color-neutral-300',
    '--color-neutral-500',
    '--color-neutral-700',
    '--color-neutral-900',
    '--color-brand-500',
    '--color-brand-600',
    '--color-success-500',
    '--color-warning-500',
    '--color-danger-500',
  ],
  semantic: [
    '--color-bg',
    '--color-surface',
    '--color-border',
    '--color-text',
    '--color-text-muted',
    '--color-primary',
    '--color-primary-hover',
    '--color-on-primary',
    '--color-success',
    '--color-warning',
    '--color-danger',
    '--color-focus-ring',
  ],
}

export const typeScale = [
  { token: '--text-xs', sample: 'Caption / badge' },
  { token: '--text-sm', sample: 'Secondary text' },
  { token: '--text-md', sample: 'Body text' },
  { token: '--text-lg', sample: 'Lead paragraph' },
  { token: '--text-xl', sample: 'Section title' },
  { token: '--text-2xl', sample: 'Page title' },
]

export const fontWeights = ['--weight-regular', '--weight-medium', '--weight-bold']

export const spacingTokens = [
  '--space-1',
  '--space-2',
  '--space-3',
  '--space-4',
  '--space-6',
  '--space-8',
  '--space-12',
]

export const radiusTokens = ['--radius-sm', '--radius-md', '--radius-lg', '--radius-full']

export const shadowTokens = ['--shadow-sm', '--shadow-md', '--shadow-lg']

export const themes = ['light', 'dark'] as const
