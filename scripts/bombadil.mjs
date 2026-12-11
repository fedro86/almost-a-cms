#!/usr/bin/env node
/**
 * `npm run test:ui` — property-based UI test of the production build with Bombadil.
 *
 * Builds the app, serves it with `vite preview`, runs `bombadil browser test` with
 * bombadil/spec.ts against it, stops the server and exits with Bombadil's code
 * (0 no violation, 2 property violated, 1 other error).
 *
 * Usage:
 *   npm run test:ui                      # 2 minutes, headless, stop at the first violation
 *   npm run test:ui -- --time-limit=10m  # any other flag goes to `bombadil browser test`
 *   npm run test:ui -- --no-build        # reuse the current dist/
 *   npm run test:ui -- --headed          # watch the browser explore
 *
 * The trace (with screenshots) lands in bombadil-output/trace.bin:
 *   npx bombadil browser inspect bombadil-output/trace.bin
 *   npx bombadil browser test --reproduce bombadil-output/trace.bin http://localhost:4173 bombadil/spec.ts
 *
 * Needs Chrome or Chromium; set CHROME to its path if Bombadil does not find it.
 * Bombadil ships binaries for macOS on Apple silicon and Linux (x64, arm64) only.
 */
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { arch, platform } from 'node:os'

const PORT = 4173
const ORIGIN = `http://localhost:${PORT}`
const SPEC = 'bombadil/spec.ts'
const OUTPUT = 'bombadil-output/trace.bin'
const SUPPORTED = ['darwin-arm64', 'linux-x64', 'linux-arm64']

const args = process.argv.slice(2)
const take = (flag) => {
  const i = args.indexOf(flag)
  if (i === -1) return false
  args.splice(i, 1)
  return true
}
const skipBuild = take('--no-build')
const headed = take('--headed')

if (!SUPPORTED.includes(`${platform()}-${arch()}`)) {
  console.error(
    `Bombadil has no binary for ${platform()}-${arch()} (supported: ${SUPPORTED.join(', ')}).\n` +
      'Run it in CI (.github/workflows/check.yml, job "ui") or in a Linux container.',
  )
  process.exit(1)
}

if (!skipBuild) {
  const build = spawnSync('npm', ['run', 'build'], { stdio: 'inherit' })
  if (build.status !== 0) process.exit(build.status ?? 1)
}

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
  stdio: ['ignore', 'inherit', 'inherit'],
  detached: true,
})
const stopServer = () => {
  try {
    process.kill(-server.pid, 'SIGTERM')
  } catch {
    // already gone
  }
}
process.on('SIGINT', () => {
  stopServer()
  process.exit(130)
})

async function waitForServer(timeoutMs = 30_000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    if (server.exitCode !== null) throw new Error('vite preview exited before serving the app')
    try {
      const res = await fetch(ORIGIN)
      if (res.ok) return
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`vite preview did not answer on ${ORIGIN} within ${timeoutMs / 1000}s`)
}

let code = 1
try {
  await waitForServer()
  mkdirSync('bombadil-output', { recursive: true })
  const hasTimeLimit = args.some((a) => a.startsWith('--time-limit'))
  const bombadilArgs = [
    'browser',
    'test',
    ...(headed ? [] : ['--headless']),
    ...(hasTimeLimit ? [] : ['--time-limit=2m']),
    '--exit-on-violation',
    `--output-path=${OUTPUT}`,
    '--output-path-overwrite',
    ...args,
    ORIGIN,
    SPEC,
  ]
  const run = spawnSync('npx', ['bombadil', ...bombadilArgs], { stdio: 'inherit' })
  code = run.status ?? 1
  if (code === 2) {
    console.error(
      `\nA property was violated. Inspect the trace: npx bombadil browser inspect ${OUTPUT}`,
    )
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
} finally {
  stopServer()
}
process.exit(code)
