import { describe, expect, it } from 'vitest'
import { read } from '@/__tests__/helpers'
import { checkContrast } from './contrast'
import { declarations, resolveToken } from './foundations-css'
import {
  choicesFrom,
  tokensFor,
  type ChoiceGroup,
  type DesignChoices,
  type NeutralTint,
} from './generate'

const ALL: ChoiceGroup[] = [
  'brand',
  'neutral',
  'status',
  'fonts',
  'type',
  'radius',
  'density',
  'shadows',
]
const foundationCss = ['tokens.css', 'typography.css'].map((f) => read(`src/foundations/${f}`))
const declared = Object.assign({}, ...foundationCss.map((css) => declarations(css, () => true)))
const defaults = choicesFrom(declared)

describe('generate', () => {
  it('only produces tokens that already exist in src/foundations', () => {
    for (const name of Object.keys(tokensFor(ALL, defaults))) {
      expect(declared, `${name} is not declared in src/foundations`).toHaveProperty(name)
    }
  })

  it('reads back the current foundations as the starting choices', () => {
    expect(defaults).toMatchObject({
      brand: declared['--color-brand-500'],
      baseSize: 16,
      radius: 8,
      density: 'comfortable',
      shadows: 'soft',
    })
  })

  it('reproduces the current type, spacing and radius scales from those choices', () => {
    const generated = tokensFor(['density', 'radius'], defaults)
    for (const [name, value] of Object.entries(generated)) {
      expect(value, name).toBe(declared[name])
    }
  })

  const themesCss = read('src/foundations/themes.css')
  const tints: NeutralTint[] = ['neutral', 'cool', 'warm', 'brand']

  it.each(tints)('neutral tint "%s" keeps text readable in both themes', (neutralTint) => {
    const choices: DesignChoices = { ...defaults, neutralTint }
    const raw = { ...declared, ...tokensFor(['neutral'], choices) }
    for (const theme of ['light', 'dark']) {
      const tokens = {
        ...raw,
        ...declarations(themesCss, (sel) => sel.includes(`[data-theme='${theme}']`)),
      }
      const failing = checkContrast((t) => resolveToken(tokens, t))
        .filter((r) => r.fg.startsWith('--color-text') && !r.ok)
        .map((r) => `${theme}: ${r.fg} on ${r.bg} ${r.ratio.toFixed(2)}`)
      expect(failing).toEqual([])
    }
  })
})
