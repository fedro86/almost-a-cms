/**
 * Turns the few choices made in the Setup tab into concrete foundation tokens.
 * Every generated name already exists in src/foundations/*.css: the setup changes values,
 * never the token set, so components and the board keep working.
 */
import { hexToOklch, oklchToHex, shade } from './color'

export type NeutralTint = 'neutral' | 'cool' | 'warm' | 'brand'
export type Density = 'compact' | 'comfortable' | 'spacious'
export type ShadowStyle = 'flat' | 'soft' | 'strong'

export interface DesignChoices {
  brand: string
  neutralTint: NeutralTint
  success: string
  warning: string
  danger: string
  fontSans: string
  fontMono: string
  /** Body text size in px. */
  baseSize: number
  /** Ratio between two steps of the type scale. */
  scaleRatio: number
  /** --radius-md in px; sm and lg derive from it. */
  radius: number
  density: Density
  shadows: ShadowStyle
}

export type ChoiceGroup =
  'brand' | 'neutral' | 'status' | 'fonts' | 'type' | 'radius' | 'density' | 'shadows'

export type Tokens = Record<string, string>

export const FONT_PRESETS: { label: string; value: string }[] = [
  {
    label: 'System UI',
    value: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  },
  {
    label: 'Neo-grotesque',
    value: "Inter, Roboto, 'Helvetica Neue', 'Arial Nova', 'Nimbus Sans', Arial, sans-serif",
  },
  {
    label: 'Humanist',
    value: "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', source-sans-pro, sans-serif",
  },
  {
    label: 'Geometric',
    value: "Avenir, Montserrat, Corbel, 'URW Gothic', source-sans-pro, sans-serif",
  },
  {
    label: 'Rounded',
    value:
      "ui-rounded, 'Hiragino Maru Gothic ProN', Quicksand, Comfortaa, Manjari, 'Arial Rounded MT', Calibri, sans-serif",
  },
  {
    label: 'Transitional serif',
    value: "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, serif",
  },
  {
    label: 'Old-style serif',
    value: "'Iowan Old Style', 'Palatino Linotype', 'URW Palladio L', P052, serif",
  },
]

export const MONO_PRESETS: { label: string; value: string }[] = [
  { label: 'System mono', value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' },
  {
    label: 'Monospace code',
    value:
      "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, 'DejaVu Sans Mono', monospace",
  },
]

export const SCALE_RATIOS = [
  { label: 'Minor second (1.067)', value: 1.067 },
  { label: 'Major second (1.125)', value: 1.125 },
  { label: 'Minor third (1.2)', value: 1.2 },
  { label: 'Major third (1.25)', value: 1.25 },
  { label: 'Perfect fourth (1.333)', value: 1.333 },
]

/** OKLCH lightness of each neutral step (500 keeps muted text at AA on light surfaces). */
const NEUTRAL_STEPS: [step: number, lightness: number][] = [
  [50, 0.977],
  [100, 0.94],
  [300, 0.83],
  [500, 0.53],
  [700, 0.37],
  [900, 0.21],
]

const TINTS: Record<Exclude<NeutralTint, 'brand'>, { c: number; h: number }> = {
  neutral: { c: 0.004, h: 286 },
  cool: { c: 0.014, h: 250 },
  warm: { c: 0.012, h: 70 },
}

const round = (n: number, digits = 3) => Number(n.toFixed(digits))
const rem = (px: number) => `${round(px / 16)}rem`

export function neutralTokens(choices: DesignChoices): Tokens {
  const tint =
    choices.neutralTint === 'brand'
      ? { c: 0.016, h: hexToOklch(choices.brand).h }
      : TINTS[choices.neutralTint]
  const out: Tokens = { '--color-neutral-0': '#ffffff' }
  for (const [step, l] of NEUTRAL_STEPS) {
    out[`--color-neutral-${step}`] = oklchToHex({ l, c: tint.c, h: tint.h })
  }
  return out
}

export function brandTokens(choices: DesignChoices): Tokens {
  const seed = choices.brand
  return {
    '--color-brand-300': shade(seed, 0.2, 0.75),
    '--color-brand-400': shade(seed, 0.1, 0.9),
    '--color-brand-500': oklchToHex(hexToOklch(seed)),
    '--color-brand-600': shade(seed, -0.07),
  }
}

export function statusTokens(choices: DesignChoices): Tokens {
  const out: Tokens = {}
  for (const name of ['success', 'warning', 'danger'] as const) {
    const seed = choices[name]
    out[`--color-${name}-500`] = oklchToHex(hexToOklch(seed))
    out[`--color-${name}-400`] = shade(seed, 0.1, 0.9)
  }
  return out
}

export function typeTokens(choices: DesignChoices): Tokens {
  const { baseSize: base, scaleRatio: r } = choices
  return {
    '--text-xs': rem(base / r ** 2),
    '--text-sm': rem(base / r),
    '--text-md': rem(base),
    '--text-lg': rem(base * r),
    '--text-xl': rem(base * r ** 2),
    '--text-2xl': rem(base * r ** 3),
  }
}

export function radiusTokens(choices: DesignChoices): Tokens {
  const md = Math.max(0, Math.round(choices.radius))
  return {
    '--radius-sm': `${Math.round(md / 2)}px`,
    '--radius-md': `${md}px`,
    '--radius-lg': `${Math.round(md * 1.5)}px`,
  }
}

const DENSITY_FACTOR: Record<Density, number> = { compact: 0.875, comfortable: 1, spacious: 1.125 }

export function densityTokens(choices: DesignChoices): Tokens {
  const unit = 4 * DENSITY_FACTOR[choices.density]
  return Object.fromEntries(
    [1, 2, 3, 4, 6, 8, 12].map((step) => [`--space-${step}`, rem(unit * step)]),
  )
}

const SHADOW_FACTOR: Record<ShadowStyle, number> = { flat: 0, soft: 1, strong: 1.8 }

export function shadowTokens(choices: DesignChoices): Tokens {
  const f = SHADOW_FACTOR[choices.shadows]
  if (f === 0) return { '--shadow-sm': 'none', '--shadow-md': 'none', '--shadow-lg': 'none' }
  const a = (alpha: number) => round(alpha * f, 2)
  return {
    '--shadow-sm': `0 1px 2px rgb(0 0 0 / ${a(0.06)})`,
    '--shadow-md': `0 4px 12px rgb(0 0 0 / ${a(0.1)})`,
    '--shadow-lg': `0 12px 32px rgb(0 0 0 / ${a(0.16)})`,
  }
}

const GENERATORS: Record<ChoiceGroup, (choices: DesignChoices) => Tokens> = {
  brand: brandTokens,
  neutral: neutralTokens,
  status: statusTokens,
  fonts: (c) => ({ '--font-sans': c.fontSans, '--font-mono': c.fontMono }),
  type: typeTokens,
  radius: radiusTokens,
  density: densityTokens,
  shadows: shadowTokens,
}

/** Tokens for the given groups only: untouched groups keep their hand-written values. */
export function tokensFor(groups: Iterable<ChoiceGroup>, choices: DesignChoices): Tokens {
  const out: Tokens = {}
  for (const group of groups) Object.assign(out, GENERATORS[group](choices))
  return out
}

/** Best guess of the current choices from the resolved token values (used as the form's start). */
export function choicesFrom(current: Tokens): DesignChoices {
  const px = (value: string | undefined, fallback: number) => {
    if (!value) return fallback
    const n = parseFloat(value)
    return value.trim().endsWith('rem') ? n * 16 : Number.isFinite(n) ? n : fallback
  }
  const hex = (name: string, fallback: string) =>
    /^#[0-9a-f]{6}$/i.test(current[name] ?? '') ? current[name]!.toLowerCase() : fallback
  const space4 = px(current['--space-4'], 16)
  const density: Density = space4 < 15 ? 'compact' : space4 > 17 ? 'spacious' : 'comfortable'
  const md = current['--shadow-md'] ?? ''
  const shadows: ShadowStyle =
    md === 'none'
      ? 'flat'
      : Number(/\/\s*([\d.]+)\)/.exec(md)?.[1] ?? 0.1) > 0.14
        ? 'strong'
        : 'soft'
  const base = px(current['--text-md'], 16)
  const lg = px(current['--text-lg'], base * 1.125)
  const ratio = SCALE_RATIOS.reduce((best, r) =>
    Math.abs(r.value - lg / base) < Math.abs(best.value - lg / base) ? r : best,
  ).value
  return {
    brand: hex('--color-brand-500', '#4f46e5'),
    neutralTint: 'neutral',
    success: hex('--color-success-500', '#16a34a'),
    warning: hex('--color-warning-500', '#d97706'),
    danger: hex('--color-danger-500', '#dc2626'),
    fontSans: current['--font-sans'] || FONT_PRESETS[0]!.value,
    fontMono: current['--font-mono'] || MONO_PRESETS[0]!.value,
    baseSize: base,
    scaleRatio: ratio,
    radius: px(current['--radius-md'], 8),
    density,
    shadows,
  }
}
