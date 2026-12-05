/**
 * Vite plugin, dev server only (`apply: 'serve'`): lets the board's Setup tab save token values
 * into src/foundations/*.css. Production builds never include it.
 *
 *   GET  /__design-tokens  -> { tokens: { "--name": "value" } } for every :root token
 *   POST /__design-tokens  <- { tokens: { "--name": "value" } }  rewrites those values in place
 *
 * Only tokens already declared in a :root block can change, values are checked against a safe
 * character set, and requests must be same-origin JSON with the X-Design-Setup header.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'

export const ENDPOINT = '/__design-tokens'
export const EDITABLE_FILES = ['tokens.css', 'typography.css']

const NAME = /^--[a-z0-9-]+$/
/** Colors, lengths, font stacks, shadows, easings: no `;`, braces, `<`, `\`, `/*` or newlines. */
const VALUE = /^(?!.*\/\*)[\w\s#%.,()'"/+-]{1,300}$/

/** `--name: value;` declarations directly inside `:root { ... }` blocks. */
export function rootTokens(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [, selector, body] of withoutComments.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    if (selector!.trim() !== ':root') continue
    for (const [, name, value] of body!.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      out[name!] = value!.trim()
    }
  }
  return out
}

export function validate(updates: unknown): Record<string, string> {
  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
    throw new Error('Expected { tokens: { "--name": "value" } }')
  }
  const out: Record<string, string> = {}
  for (const [name, value] of Object.entries(updates)) {
    if (!NAME.test(name)) throw new Error(`Invalid token name: ${name}`)
    if (typeof value !== 'string' || !VALUE.test(value.trim()) || /[\r\n]/.test(value)) {
      throw new Error(`Invalid value for ${name}`)
    }
    out[name] = value.trim()
  }
  return out
}

/** Rewrites the values of tokens declared in `css`; returns the new text and the names it set. */
export function applyTokens(
  css: string,
  updates: Record<string, string>,
): { css: string; applied: string[] } {
  const declared = rootTokens(css)
  const applied: string[] = []
  let next = css
  for (const [name, value] of Object.entries(updates)) {
    if (!(name in declared)) continue
    const escaped = name.replace(/[-]/g, '\\-')
    next = next.replace(new RegExp(`(^\\s*${escaped}\\s*:\\s*)[^;]+(;)`, 'm'), `$1${value}$2`)
    applied.push(name)
  }
  return { css: next, applied }
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk: Buffer) => {
      data += chunk
      if (data.length > 64 * 1024) reject(new Error('Body too large'))
    })
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

export function designTokensPlugin(): Plugin {
  let root = process.cwd()
  const fileOf = (name: string) => join(root, 'src/foundations', name)

  return {
    name: 'almost-a-cms:design-tokens',
    apply: 'serve',
    configResolved(config) {
      root = config.root
    },
    configureServer(server) {
      server.middlewares.use(ENDPOINT, (req, res) => {
        void (async () => {
          try {
            if (req.method === 'GET') {
              const tokens = Object.assign(
                {},
                ...EDITABLE_FILES.map((f) => rootTokens(readFileSync(fileOf(f), 'utf8'))),
              )
              return send(res, 200, { tokens })
            }
            if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' })

            const origin = req.headers.origin
            if (origin && new URL(origin).host !== req.headers.host) {
              return send(res, 403, { error: 'Cross-origin request refused' })
            }
            if (
              req.headers['x-design-setup'] !== '1' ||
              !String(req.headers['content-type']).startsWith('application/json')
            ) {
              return send(res, 400, { error: 'Expected JSON with the X-Design-Setup header' })
            }

            const updates = validate(
              (JSON.parse(await readBody(req)) as { tokens?: unknown }).tokens,
            )
            // Compute every file first, write only if all tokens are known: all or nothing.
            const results = EDITABLE_FILES.map((file) => {
              const path = fileOf(file)
              const before = readFileSync(path, 'utf8')
              return { path, before, ...applyTokens(before, updates) }
            })
            const applied = results.flatMap((r) => r.applied)
            const unknown = Object.keys(updates).filter((n) => !applied.includes(n))
            if (unknown.length) {
              return send(res, 422, { error: `Not declared in :root: ${unknown.join(', ')}` })
            }
            for (const r of results) if (r.css !== r.before) writeFileSync(r.path, r.css)
            return send(res, 200, { applied })
          } catch (error) {
            return send(res, 400, { error: (error as Error).message })
          }
        })()
      })
    },
  }
}
