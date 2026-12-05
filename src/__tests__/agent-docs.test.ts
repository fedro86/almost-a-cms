/**
 * Guard: CLAUDE.md is the source of truth for agent rules. AGENTS.md and
 * .cursor/rules/design-system.mdc must restate its "Design System rules" word for word, and the
 * two restatements must share the same "In short" summary.
 */
import { describe, expect, it } from 'vitest'
import { read } from '@/__tests__/helpers'

const MIRRORS = ['AGENTS.md', '.cursor/rules/design-system.mdc']

/** The body of a `## heading` section, up to the next heading of level 2 or 3. */
function section(raw: string, heading: string): string {
  // Normalise CRLF checkouts (e.g. Windows with core.autocrlf) before matching headings.
  const markdown = raw.replace(/\r\n/g, '\n')
  const start = markdown.indexOf(`\n## ${heading}\n`)
  if (start === -1) return ''
  const body = markdown.slice(start + heading.length + 5)
  const end = body.search(/\n#{2,3} /)
  return (end === -1 ? body : body.slice(0, end)).trim()
}

const canonicalRules = section(read('CLAUDE.md'), 'Design System rules')

describe('agent rule files', () => {
  it('CLAUDE.md has a "Design System rules" section', () => {
    expect(canonicalRules).toMatch(/^1\. /)
  })

  it.each(MIRRORS)('%s restates the CLAUDE.md rules word for word', (file) => {
    expect(
      section(read(file), 'Design System rules'),
      `${file} is out of sync with CLAUDE.md. Copy the "## Design System rules" list from ` +
        'CLAUDE.md into it (CLAUDE.md wins).',
    ).toBe(canonicalRules)
  })

  it('AGENTS.md and the Cursor rule share the same "In short" summary', () => {
    const [agents, cursor] = MIRRORS.map((file) => section(read(file), 'In short'))
    expect(agents).not.toBe('')
    expect(cursor, 'Copy the "## In short" section of AGENTS.md into the Cursor rule.').toBe(agents)
  })
})
