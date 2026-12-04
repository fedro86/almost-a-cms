/**
 * Guard: the /design-system board must show every token, component, pattern, layout and view
 * (CLAUDE.md > Keep the board in sync). Each failure message says exactly what to add where.
 * Tip: `npm run new -- <component|pattern|layout|view> <Name>` scaffolds a file already wired in.
 */
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildRoutes } from '@/router'
import { shellViews, viewPreviews } from '@/design-system/mocks/views'
import { ROOT, leafPaths, read, sfcNames } from '@/__tests__/helpers'

const LAYER_TABS = [
  { layer: 'components', tab: 'ComponentsTab.vue', mocks: 'src/design-system/mocks/components.ts' },
  { layer: 'patterns', tab: 'PatternsTab.vue', mocks: 'src/design-system/mocks/patterns.ts' },
  { layer: 'layouts', tab: 'LayoutsTab.vue', mocks: '(visible slot placeholders)' },
]

describe.each(LAYER_TABS)('board: $layer', ({ layer, tab, mocks }) => {
  const tabSource = read(`src/design-system/tabs/${tab}`)

  it.each(sfcNames(`src/${layer}`))('%s is showcased in the board', (name) => {
    expect(
      tabSource.includes(`@/${layer}/${name}.vue`) && tabSource.includes(`<${name}`),
      `src/${layer}/${name}.vue is not shown in the board. Import it in ` +
        `src/design-system/tabs/${tab} and render every variant and state, using ${mocks}.`,
    ).toBe(true)
  })
})

describe('board: foundations', () => {
  const mocks = read('src/design-system/mocks/foundations.ts')
  const declared = readdirSync(join(ROOT, 'src/foundations'))
    .filter((file) => file.endsWith('.css'))
    .flatMap((file) =>
      [...read(`src/foundations/${file}`).matchAll(/^\s*(--[\w-]+)\s*:/gm)].map(([, token]) => ({
        token: token!,
        file,
      })),
    )
  const unique = [...new Map(declared.map((d) => [d.token, d])).values()]

  it('finds tokens to check', () => {
    expect(unique.length).toBeGreaterThan(0)
  })

  it.each(unique)('$token is shown in the Foundations tab', ({ token, file }) => {
    expect(
      mocks.includes(`'${token}'`),
      `${token} (src/foundations/${file}) is missing from src/design-system/mocks/foundations.ts. ` +
        'Add it to the matching list so src/design-system/tabs/FoundationsTab.vue shows it.',
    ).toBe(true)
  })
})

describe('board: views', () => {
  const previewPaths = viewPreviews.map((view) => view.path)
  const registered = new Set([...viewPreviews, ...shellViews].map((view) => view.name))

  it.each(leafPaths(buildRoutes(false)))('route %s has a preview', (path) => {
    expect(
      previewPaths,
      `Route ${path} has no preview. Add an entry to viewPreviews in src/design-system/mocks/views.ts.`,
    ).toContain(path)
  })

  it.each(sfcNames('src/views'))('%s is listed in the Views tab', (name) => {
    expect(
      registered.has(name),
      `src/views/${name}.vue is not listed in src/design-system/mocks/views.ts ` +
        '(viewPreviews for routed screens, shellViews for parent views).',
    ).toBe(true)
  })
})
