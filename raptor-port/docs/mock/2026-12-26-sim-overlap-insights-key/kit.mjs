/* [SIM-OVERLAP-WARN] and [INSIGHTS-STANDBY-KEY], chat 598, 26 Dec 26 — the drawings (his D2181 and D3309, drawn first by D1625).
   The real app, set up through its own controls (stage.mjs), then pictured (draw.mjs). From raptor-port/, the build made and served:
     HP_SHOTS=<folder> WALK_PORT=<port> WALK_BROWSERS=2 [STAGE=sim,key] [SIZE=desk,phone] [ONLY=sim,board,...] node --import ./scripts/pc-browser.mjs docs/mock/2026-12-26-sim-overlap-insights-key/run.mjs */
import { chromium, webkit } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { launchWalk, walkPreview, walkAddress, finishWalk } from '../../../scripts/handpass/walk-late.mjs'
import * as LIB from '../../../scripts/handpass/lib.mjs'
export { LIB, finishWalk }
export const SHOTS = process.env.HP_SHOTS, FRI = 4, SAT = 5
export const sleep = ms => new Promise(r => setTimeout(r, ms))
let bad = 0
export const check = (id, seen, want) => { const ok = JSON.stringify(seen) === JSON.stringify(want); if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${JSON.stringify(seen)}${ok ? '' : ` — wanted ${JSON.stringify(want)}`}`); return ok }
export const record = (id, v) => console.log(`RECORD ${id}: ${JSON.stringify(v)}`)
export const result = () => bad
export const engine = phone => launchWalk(walkPreview(), phone ? webkit : chromium, { headless: true })
/* his iPhone: 402 wide, by touch. His PC: 1536 wide at 125%, so 2.5 is twice what it draws */
export async function world(browser, { phone = false, state } = {}) {
  const ctx = await browser.newContext({ ...(phone ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2.5 }) })
  const page = await ctx.newPage(), errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => { errors.push('PAGEERROR ' + e.message); console.log('PAGEERROR', e.message) })
  /* a saved world is put back on an empty page of the same address and counted before the app opens: restored by Playwright's own way, WebKit let
     the app start on part of it, which read as a suspended sign-in */
  if (state) {
    const kept = JSON.parse(readFileSync(`${SHOTS}/${state}.json`, 'utf8')).origins[0].localStorage, url = walkAddress(browser) + '/mock-empty'
    await page.route(url, r => r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html>' })); await page.goto(url)
    await page.evaluate(kept => { localStorage.clear(); for (const { name, value } of kept) localStorage.setItem(name, value) }, kept); await sleep(800)
    check(`${state}: every saved record back`, await page.evaluate(() => localStorage.length), kept.length)
  }
  await page.goto(walkAddress(browser) + '/'); await page.addStyleTag({ content: '*{scroll-behavior:auto !important}#toastEl{display:none !important}' })
  await LIB.login(page, 'a').catch(async e => { await page.screenshot({ path: `${SHOTS}/stopped-login.png` }); console.log('LOGIN', e.message.slice(0, 200), errors, await page.evaluate(() => document.body.innerText.slice(0, 600))); await page.reload(); await page.addStyleTag({ content: '*{scroll-behavior:auto !important}#toastEl{display:none !important}' }); await LIB.login(page, 'a') })
  return { ctx, page, errors, phone }
}
