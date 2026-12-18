// Chat 292 — [PAGES-FOLLOWS-MAIN] WALK (his D3356: each GitHub link keeps its own saved data). The combined scenarios of
// Astra and Fable (D:/rr/292-*-scenarios.md): the main link M (/Raptor/) and two previews P1, P2 (/Raptor/pr/1/,
// /Raptor/pr/2/) on ONE local address — one browser store, as on his phone — in Chromium and WebKit, phone and desktop.
// Edits are made with the app's own controls (Edit Schedule's day note, typed); the raw store is read from a page on the
// same address that runs no app (the favicon), so what each link wrote is seen as the browser holds it.
//   node pfm-walk.mjs <site folder> <picture folder> [engine filter]
import { chromium, webkit } from '@playwright/test'
import { mkdirSync, rmSync, writeFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { startServer } from './pfm-serve.mjs'

const [site, shots, only] = process.argv.slice(2)
const PORT = 4294, ROOT = `http://localhost:${PORT}/Raptor/`
const LINKS = { M: ROOT, P1: ROOT + 'pr/1/', P2: ROOT + 'pr/2/' }
if (!only) rmSync(shots, { recursive: true, force: true })
const srv = await startServer(site, PORT)
const results = []
const ok = (run, step, pass, detail) => { results.push({ run, step, pass, detail }); console.log((pass === null ? 'RECORD' : pass ? 'PASS  ' : 'FAIL  ') + ' ' + run + ' · ' + step + (detail ? ' — ' + detail : '')) }

/* after a load: wait for the sign-in card or the week, whichever the page draws, then say whether it is the card */
async function vis(page) {
  await page.waitForSelector('#luser:visible, #vWeek .day', { state: 'attached', timeout: 20000 })
  return page.locator('#luser').isVisible()
}
async function signIn(page, who = 'ad') {
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', who); await page.fill('#lpass', who === 'ad' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 20000 })
  await page.waitForTimeout(600)
}
/* to Edit Schedule by its own name on the top bar (a desktop), or the side menu's (a phone) */
async function toEdit(page) {
  const bar = page.locator('button:visible, a:visible', { hasText: /^\s*Edit Schedule\s*$/ }).first()
  if (await bar.count()) await bar.click()
  else { await page.locator('#menuBtn, [aria-label="Menu"], .hamb').first().click(); await page.locator(':visible', { hasText: /^Edit Schedule$/ }).last().click() }
  await page.waitForFunction(() => window.CURPAGE === 'editsched', null, { timeout: 10000 })
  await page.waitForTimeout(400)
}
const NOTE = '#page-editsched [data-txt="dn:0.0"], [data-txt="dn:0.0"]:visible'
async function readNote(page) { return ((await page.locator(NOTE).first().textContent()) || '').trim() }
async function typeNote(page, text) {
  const box = page.locator(NOTE).first()
  await box.scrollIntoViewIfNeeded(); await box.click(); await page.waitForTimeout(300)
  await page.keyboard.press('Control+A'); await page.keyboard.type(text); await page.keyboard.press('Enter')
  await page.waitForTimeout(1200)            // past the 300 ms save coalesce
}
async function rawStore(ctx) {
  const p = await ctx.newPage(); await p.goto(ROOT + 'favicon.svg')
  const r = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k) } return o })
  await p.close(); return r
}
const sizeOf = (store, test) => Object.entries(store).filter(([k]) => test(k)).reduce((n, [k, v]) => n + k.length + v.length, 0)

for (const [engName, eng] of [['chromium', chromium], ['webkit', webkit]]) {
  if (only && only !== engName) continue
  for (const size of ['desk', 'phone']) {
    const run = engName + '-' + size
    const dir = join(shots, run); mkdirSync(dir, { recursive: true })
    const pic = (page, n) => page.screenshot({ path: join(dir, n + '.png') })
    const browser = await eng.launch()
    const ctx = await browser.newContext(size === 'phone' ? { viewport: { width: 402, height: 874 }, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: 1536, height: 860 } })
    const errors = []
    ctx.on('page', pg => { pg.on('pageerror', e => errors.push(pg.url() + ' ' + e.message)); pg.on('response', r => { if (r.status() >= 400 && !/favicon\.ico/.test(r.url())) errors.push(r.status() + ' ' + r.url()) }) })
    try {
      /* 1. M: sign in, type a note on Edit Schedule, reload — it stays */
      const m = await ctx.newPage(); await m.goto(LINKS.M); await signIn(m); await toEdit(m)
      const demo = await readNote(m)
      await typeNote(m, 'MAIN NOTE'); await pic(m, '01-M-typed')
      await m.reload(); const mSigned = await vis(m)
      if (mSigned) await signIn(m)
      await toEdit(m); ok(run, '1 M keeps its note over a reload', (await readNote(m)) === 'MAIN NOTE', JSON.stringify(await readNote(m)))
      /* 2. P1 in a new tab: the sign-in card (its own sign-in), then the demo note — nothing of M's */
      const p1 = await ctx.newPage(); await p1.goto(LINKS.P1)
      const p1Card = await vis(p1)
      ok(run, '2 P1 opens on its own sign-in card, not M\'s sign-in', p1Card)
      await pic(p1, '02-P1-first-open')
      await signIn(p1); await toEdit(p1)
      ok(run, '2 P1 opens on the demo data, not M\'s note', (await readNote(p1)) === demo, JSON.stringify(await readNote(p1)) + ' (demo ' + JSON.stringify(demo) + ')')
      await pic(p1, '03-P1-demo-note')
      await typeNote(p1, 'P1 NOTE'); await pic(p1, '04-P1-typed')
      /* 3. P2: neither */
      const p2 = await ctx.newPage(); await p2.goto(LINKS.P2); await signIn(p2); await toEdit(p2)
      ok(run, '3 P2 shows neither M\'s nor P1\'s note', (await readNote(p2)) === demo, JSON.stringify(await readNote(p2)))
      await pic(p2, '05-P2-demo-note')
      /* 4. reload M and P1: each its own */
      await m.reload(); if (await vis(m)) await signIn(m); await toEdit(m)
      ok(run, '4 M after P1 wrote: still MAIN NOTE', (await readNote(m)) === 'MAIN NOTE', JSON.stringify(await readNote(m)))
      await pic(m, '06-M-after-P1')
      await p1.reload(); if (await vis(p1)) await signIn(p1); await toEdit(p1)
      ok(run, '4 P1 after a reload: still P1 NOTE', (await readNote(p1)) === 'P1 NOTE', JSON.stringify(await readNote(p1)))
      /* 5. the same tab moved between links (Fable 2, Astra 5): M's tab to P1 and back */
      await m.goto(LINKS.P1); const card = await vis(m)
      if (card) await signIn(m); await toEdit(m)
      ok(run, '5 the same tab moved to P1 reads P1\'s note', (await readNote(m)) === 'P1 NOTE', 'sign-in card shown: ' + card)
      await m.goto(LINKS.M); if (await vis(m)) await signIn(m); await toEdit(m)
      ok(run, '5 and back to M reads M\'s note', (await readNote(m)) === 'MAIN NOTE')
      /* 6. the raw store: each link's records under its own name; M's untouched by the previews */
      const raw = await rawStore(ctx)
      const mainKeys = Object.keys(raw).filter(k => !k.startsWith('space:'))
      const p1Keys = Object.keys(raw).filter(k => k.startsWith('space:pr-1:'))
      const p2Keys = Object.keys(raw).filter(k => k.startsWith('space:pr-2:'))
      const holds = (keys, t) => keys.some(k => (raw[k] || '').includes(t))
      ok(run, '6 M\'s records hold MAIN NOTE and never P1 NOTE', holds(mainKeys, 'MAIN NOTE') && !holds(mainKeys, 'P1 NOTE'))
      ok(run, '6 P1\'s records hold P1 NOTE and never MAIN NOTE', holds(p1Keys, 'P1 NOTE') && !holds(p1Keys, 'MAIN NOTE'))
      ok(run, '6 P2\'s records hold neither', !holds(p2Keys, 'P1 NOTE') && !holds(p2Keys, 'MAIN NOTE') && p2Keys.length > 0)
      ok(run, '6 no other space or stray key', Object.keys(raw).every(k => !k.startsWith('space:') || /^space:pr-[12]:/.test(k)))
      const sz = { main: sizeOf(raw, k => !k.startsWith('space:')), p1: sizeOf(raw, k => k.startsWith('space:pr-1:')), p2: sizeOf(raw, k => k.startsWith('space:pr-2:')) }
      /* 7. the store's one allowance (Fable 1): fill a throwaway key until refused, then take it away */
      const fp = await ctx.newPage(); await fp.goto(ROOT + 'favicon.svg')
      const free = await fp.evaluate(() => {
        let lo = 0, hi = 50_000_000
        while (hi - lo > 4096) { const mid = (lo + hi) >> 1; try { localStorage.setItem('__walk_fill', 'x'.repeat(mid)); localStorage.removeItem('__walk_fill'); lo = mid } catch { hi = mid } }
        localStorage.removeItem('__walk_fill'); return lo
      })
      await fp.close()
      const cap = sz.main + sz.p1 + sz.p2 + free
      ok(run, '7 RECORD the store\'s allowance', null, `characters: M ${sz.main}, P1 ${sz.p1}, P2 ${sz.p2}, still free ${free}, allowance about ${cap} — room for about ${Math.floor(free / Math.max(sz.p1, 1))} more previews like P1`)
      writeFileSync(join(dir, 'sizes.json'), JSON.stringify({ ...sz, free, cap }, null, 1))
      /* 9. a closed preview's data goes (Fable 1's fix): P5 seeds its data, its folder leaves the site as a closed pull
         request's does, P1 is opened — after its start P5's keys are gone; M's and P2's untouched */
      const p5 = await ctx.newPage(); await p5.goto(ROOT + 'pr/5/'); await signIn(p5); await p5.close()
      const before = await rawStore(ctx)
      const had5 = Object.keys(before).some(k => k.startsWith('space:pr-5:'))
      renameSync(join(site, 'pr', '5'), join(site, 'pr-5-closed'))
      try {
        const again = await ctx.newPage(); await again.goto(LINKS.P1); await again.waitForTimeout(7000); await again.close()
        const after = await rawStore(ctx)
        ok(run, '9 a closed preview\'s data is taken away when another preview opens', had5 && !Object.keys(after).some(k => k.startsWith('space:pr-5:')), 'pr-5 keys before: ' + Object.keys(before).filter(k => k.startsWith('space:pr-5:')).length)
        ok(run, '9 the main link\'s and P2\'s data untouched by it', Object.keys(after).filter(k => !k.startsWith('space:')).length === Object.keys(before).filter(k => !k.startsWith('space:')).length && Object.keys(after).filter(k => k.startsWith('space:pr-2:')).length === Object.keys(before).filter(k => k.startsWith('space:pr-2:')).length)
      } finally { renameSync(join(site, 'pr-5-closed'), join(site, 'pr', '5')) }
      errors.splice(0, errors.length, ...errors.filter(e => !/pr\/5\/index\.html/.test(e)))   // the HEAD that found it gone
      ok(run, '8 no page error or failed download', errors.length === 0, errors.slice(0, 4).join(' | '))
    } catch (e) {
      ok(run, 'the run itself', false, String(e).slice(0, 300))
    } finally { await browser.close() }
  }
}
srv.close()
writeFileSync(join(shots, 'results' + (only ? '-' + only : '') + '.json'), JSON.stringify(results, null, 1))
console.log(results.filter(r => r.pass === false).length ? 'WALK: FAILS ABOVE' : 'WALK: every check passed')
