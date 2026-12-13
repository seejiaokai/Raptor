import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
  // Only the spawned walks below should affect their process exit code.
  desktopOnly(pw, () => {})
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
    for (const [opts, reason] of [[{ isMobile: true }, 'isMobile'], [{ hasTouch: true }, 'hasTouch'], [{ viewport: { width: 820 } }, '820']]) {
      await assert.rejects(browser.newContext(opts), refused(reason))
      await assert.rejects(browser.newPage(opts), refused(reason))
      await assert.rejects(engine.launchPersistentContext('dir', opts), refused(reason))
    }
    assert.deepEqual(pw.calls, ['launch'])
  })

  test(name + ' accepts desktop contexts above 820 CSS pixels', async () => {
    const browser = await fake()[name].launch()
    for (const width of [900, 821]) await browser.newContext({ viewport: { width, height: 700 } })
  })

  test(name + ' checks scaled windows only with a null viewport', async () => {
    const engine = fake()[name]
    const launch = width => engine.launch({ args: ['--force-device-scale-factor=1.25', '--window-size=' + width + ',800'] })
    for (const width of [1000, 822, 1536]) {
      const browser = await launch(width)
      await browser.newContext({ viewport: null })
      await browser.newPage({ viewport: null })
    }
    const narrow = await launch(820)
    await narrow.newContext({ viewport: { width: 1200, height: 700 } })
    await assert.rejects(narrow.newContext({ viewport: null }), refused('820 CSS px'))
    await assert.rejects(narrow.newPage({ viewport: null }), refused('820 CSS px'))
    const unscaled = await engine.launch({ args: ['--window-size=820,864'] })
    await assert.rejects(unscaled.newContext({ viewport: null }), refused('820'))
  })

  test(name + ' checks scaled persistent windows', async () => {
    const engine = fake()[name]
    const open = width => engine.launchPersistentContext('dir', {
      viewport: null, args: ['--force-device-scale-factor=1.25', '--window-size=' + width + ',864'],
    })
    await open(1536)
    await open(822)
    await open(1025)
    await assert.rejects(open(820), refused('820 CSS px'))
  })

  test(name + ' allows for the frame on headed windows', async () => {
    const engine = fake()[name]
    const options = width => ({ headless: false, args: ['--window-size=' + width + ',800'] })
    const open = async width => (await engine.launch(options(width))).newContext({ viewport: null })
    const persistent = width => engine.launchPersistentContext('dir', { ...options(width), viewport: null })
    for (const start of [open, persistent]) {
      await start(840)
      await assert.rejects(start(830), refused('814 CSS px'))
      await assert.rejects(start(836), refused('820 CSS px'))
      await start(837)
    }
  })

  test(name + ' protects resizing on direct, context and persistent pages', async () => {
    const pw = fake(), engine = pw[name], browser = await engine.launch()
    const size = { width: 900, height: 700 }
    const opts = { viewport: { width: 1000, height: 700 }, hasTouch: false, isMobile: false }
    const direct = await browser.newPage(opts)
    const ctx = await browser.newContext({ viewport: null })
    const persistent = await engine.launchPersistentContext('dir', opts)
    const pages = [direct, await ctx.newPage(), await persistent.newPage(), ...persistent.pages()]
    for (const p of pages) {
      await assert.rejects(p.setViewportSize({ width: 390, height: 844 }), refused('390'))
      await assert.rejects(p.setViewportSize({ width: 820, height: 700 }), refused('820'))
      await p.setViewportSize(size)
    }
    assert.deepEqual(pw.calls, ['launch', opts, { viewport: null }, 'dir', opts, ...pages.map(() => size)])
  })
}

function walkEnv(t) {
  const dir = mkdtempSync(join(tmpdir(), 'desktop-only-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  // Even without the guard the empty browser directory leaves no executable to start.
  return { ...process.env, HP_SHOTS: join(dir, 'shots'), PLAYWRIGHT_BROWSERS_PATH: dir,
    RAPTOR_GATE_LOCK: join(dir, 'lock'), RAPTOR_GATE_HISTORY: join(dir, 'history') }
}

test('the refusal marker names the running script once before its reasons', t => {
  const env = walkEnv(t)
  const cwd = env.PLAYWRIGHT_BROWSERS_PATH
  mkdirSync(join(cwd, 'walks'))
  writeFileSync(join(cwd, 'walks', 'child.mjs'), `
    import { webkit } from ${JSON.stringify(import.meta.resolve('playwright'))}
    try { await webkit.launch() } catch {}
    try { await webkit.launch() } catch {}
  `)
  const guard = new URL('./desktop-only.mjs', import.meta.url).href
  const r = spawnSync(process.execPath, ['--import', guard, 'walks/child.mjs'],
    { cwd, env, encoding: 'utf8', timeout: 20_000 })
  assert.equal(r.status, 4, r.stderr)
  assert.equal(readFileSync(join(env.HP_SHOTS, 'PHONE-REFUSED.txt'), 'utf8'),
    "script: walks/child.mjs\nwebkit.launch\nwebkit.launch\nwalk's own exit: 0\n")
})

for (const code of [0, 1]) {
  test('a caught WebKit refusal forces 4 and records own exit ' + code, t => {
    const env = walkEnv(t)
    const script = "import { webkit } from 'playwright'; try { await webkit.launch() } catch {}" + (code ? 'process.exit(1)' : '')
    const r = spawnSync(process.execPath, ['--import', './scripts/ci/desktop-only.mjs', '--input-type=module', '-e', script],
      { env, encoding: 'utf8', timeout: 20_000 })
    assert.equal(r.status, 4, r.stderr)
    assert.equal(r.stderr.trim(), 'a phone part was refused on GitHub — walk it on the PC (D3993)')
    assert.equal(readFileSync(join(env.HP_SHOTS, 'PHONE-REFUSED.txt'), 'utf8').trim(), "webkit.launch\nwalk's own exit: " + code)
  })
}

test('node preload stops WebKit through both Playwright imports', t => {
  const env = walkEnv(t)
  for (const pkg of ['playwright', '@playwright/test']) {
    const script = "import { webkit } from '" + pkg + "'; await webkit.launch()"
    const r = spawnSync(process.execPath, ['--import', './scripts/ci/desktop-only.mjs', '--input-type=module', '-e', script],
      { env, encoding: 'utf8', timeout: 20_000 })
    assert.equal(r.status, 4, r.stderr)
    assert.match(r.stderr, /Error: phone walks stay on the PC \(D3993\): webkit\.launch/)
  }
})
