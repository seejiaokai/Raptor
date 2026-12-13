import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { desktopOnly } from './desktop-only.mjs'

const refused = reason => error => error.message.startsWith('phone walks stay on the PC (D3993):') && error.message.includes(reason)

function fake() {
  const calls = []
  const page = () => ({ async setViewportSize(size) { calls.push(size) } })
  const context = () => {
    const initial = page()
    return { pages: () => [initial], async newPage() { return page() } }
  }
  const engine = () => ({
    async launch() {
      calls.push('launch')
      return {
        async newContext(opts) { calls.push(opts); return context() },
        async newPage(opts) { calls.push(opts); return page() },
      }
    },
    async launchPersistentContext(dir, opts) { calls.push(dir, opts); return context() },
  })
  const pw = { chromium: engine(), firefox: engine(), webkit: engine() }
  desktopOnly(pw)
  return { ...pw, calls }
}

test('WebKit refuses both launches', async () => {
  const { webkit, calls } = fake()
  await assert.rejects(webkit.launch(), refused('webkit.launch'))
  await assert.rejects(webkit.launchPersistentContext('dir'), refused('webkit.launchPersistentContext'))
  assert.deepEqual(calls, [])
})

for (const name of ['chromium', 'firefox']) {
  test(name + ' refuses mobile, touch and narrow options before opening', async () => {
    const pw = fake(), engine = pw[name], browser = await engine.launch()
    for (const [opts, reason] of [[{ isMobile: true }, 'isMobile'], [{ hasTouch: true }, 'hasTouch'], [{ viewport: { width: 999 } }, '999']]) {
      await assert.rejects(browser.newContext(opts), refused(reason))
      await assert.rejects(browser.newPage(opts), refused(reason))
      await assert.rejects(engine.launchPersistentContext('dir', opts), refused(reason))
    }
    assert.deepEqual(pw.calls, ['launch'])
  })

  test(name + ' protects resizing on direct, context and persistent pages', async () => {
    const pw = fake(), engine = pw[name], browser = await engine.launch()
    const size = { width: 1000, height: 700 }
    const opts = { viewport: size, hasTouch: false, isMobile: false }
    const direct = await browser.newPage(opts)
    const ctx = await browser.newContext({ viewport: null })
    const persistent = await engine.launchPersistentContext('dir', opts)
    const pages = [direct, await ctx.newPage(), await persistent.newPage(), ...persistent.pages()]
    for (const p of pages) {
      await assert.rejects(p.setViewportSize({ width: 390, height: 844 }), refused('390'))
      await p.setViewportSize(size)
    }
    assert.deepEqual(pw.calls, ['launch', opts, { viewport: null }, 'dir', opts, ...pages.map(() => size)])
  })
}

test('node preload stops WebKit through both Playwright imports', t => {
  const dir = mkdtempSync(join(tmpdir(), 'desktop-only-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  // Even without the guard the empty browser directory leaves no executable to start.
  const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: dir, RAPTOR_GATE_LOCK: join(dir, 'lock'), RAPTOR_GATE_HISTORY: join(dir, 'history') }
  for (const pkg of ['playwright', '@playwright/test']) {
    const script = "import { webkit } from '" + pkg + "'; await webkit.launch()"
    const r = spawnSync(process.execPath, ['--import', './scripts/ci/desktop-only.mjs', '--input-type=module', '-e', script],
      { env, encoding: 'utf8', timeout: 20_000 })
    assert.equal(r.status, 1, r.stderr)
    assert.match(r.stderr, /Error: phone walks stay on the PC \(D3993\): webkit\.launch/)
  }
})
