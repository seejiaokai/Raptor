/* Driver for walks of the In-time lines ([INTIME-GLUED-TIME], D4317, 22 Dec 26; first made for the stopped heights job): a wave's typed In-time lines, driven
   through the app's own controls on Edit Schedule and the Scheduler Board, at a desktop's width and a phone's by touch.
   The localhost bridge (window.DAYS and the like) is only READ here: what was saved beside what is drawn.
   Run from raptor-port/, the build made first:
     HP_SHOTS=<the walk's folder on D> WALK_PORT=auto node --import ./scripts/pc-browser.mjs scripts/handpass/<script>.mjs */
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { walkPreview, watchLateness, launchWalk, walkAddress, finishWalk } from './walk-late.mjs'
import * as LIB from './lib.mjs'
export { LIB, finishWalk }

const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
export const SHOTS = process.env.HP_SHOTS
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const bundle = () => readdirSync('dist/assets').filter(f => /^index-.*\.js$/.test(f)).join(' ')

/* one browser, one fresh world. phone: 402 wide, by touch. Several pages of one world share its storage (w.ctx.newPage()) */
export async function world({ phone = false, who = 'a', width, height, engine = chromium } = {}) {
  mkdirSync(SHOTS, { recursive: true })
  const base0 = walkPreview()
  const browser = await launchWalk(base0, engine, { headless: true, ...(engine === chromium && existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}) })
  const ctx = await browser.newContext(phone
    ? { viewport: { width: width || 402, height: height || 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: width || 1536, height: height || 864 }, deviceScaleFactor: 1.25 })
  await watchLateness(ctx)
  const page = await ctx.newPage(), errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push('HTTP ' + r.status() + ' ' + r.url()) })
  const base = walkAddress(browser)
  await page.goto(base + '/')
  const w = { browser, ctx, page, errors, base, phone }
  await calm(page); await LIB.login(page, who)
  return w
}
export const calm = page => page.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
/* wait for the write to land, then load the page again and sign in: what is read afterwards is what was SAVED */
export async function reload(w, who = 'a') {
  await w.page.waitForFunction(() => !/Saving/.test(document.body.innerText), null, { timeout: 15000 })
  await sleep(500)
  await w.page.reload(); await calm(w.page)
  if (await w.page.locator('#luser').isVisible().catch(() => false) || !(await w.page.locator('#vWeek .day').count())) await LIB.login(w.page, who)
  await sleep(500)
}

/* surf: 'week' (Edit Schedule) or 'board' */
const root = surf => surf === 'board' ? '#schedBoard' : '#eWeek'
export const lineSel = (surf, di, gi, i) => `${root(surf)} [data-itline="${di}|${gi}|${i}"]:visible`
export async function show(w, surf, di) {
  if (surf === 'board') return LIB.board(w.page, di)
  await LIB.closeBoard(w.page)
  if (await w.page.evaluate(() => window.CURPAGE) !== 'editsched') await LIB.go(w.page, 'editsched')
}
export const press = async (w, loc) => {
  await loc.waitFor({ state: 'visible', timeout: 8000 })
  await loc.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(150)
  if (w.phone) await loc.tap(); else await loc.click()
}
/* leave: Tab | Enter | Escape | away (a press elsewhere) | stay. text null: into the line and out again, nothing typed */
export async function typeLine(w, surf, di, gi, i, text, leave = 'Tab') {
  const el = w.page.locator(lineSel(surf, di, gi, i)).first()
  await press(w, el)
  if (text != null) { await w.page.keyboard.press('Control+A'); await w.page.keyboard.type(text, { delay: 10 }) }
  if (leave === 'away') {
    const t = w.page.locator(surf === 'board' ? '#schedBoard .sb-wtitle:visible, #schedBoard .sb-go-h:visible' : `#eWeek .day[data-day="${di}"] .go-tab:visible`).first()
    if (w.phone) await t.tap({ position: { x: 4, y: 4 } }); else await t.click({ position: { x: 4, y: 4 } })
  } else if (leave !== 'stay') await w.page.keyboard.press(leave)
  await sleep(450)
}
export async function addLine(w, surf, di, gi) {
  await press(w, w.page.locator(`${root(surf)} [data-itadd="${di}|${gi}"]:visible`).first()); await sleep(450)
}
export async function dropLine(w, surf, di, gi, i) {
  await press(w, w.page.locator(`${root(surf)} [data-itdel="${di}|${gi}|${i}"]:visible`).first()); await sleep(450)
}
/* what is stored, what is drawn, the red note under the lines, and the wave header's words, read together */
export const state = (w, surf, di, gi) => w.page.evaluate(([r, d, g]) => {
  const W = window.DAYS[d].waves[g], vis = e => !!e.getClientRects().length
  const lines = [...document.querySelectorAll(`${r} [data-itline^="${d}|${g}|"]`)].filter(vis)
  const blk = lines[0]?.closest('.intimes')
  return {
    stored: (W.intimes || []).slice(), drawn: lines.map(e => e.textContent), bold: lines.map(e => [...e.querySelectorAll('b')].map(b => b.textContent).find(t => /\d:\d\d/.test(t)) || ''), names: lines.map(e => [...e.querySelectorAll('b')].map(b => b.textContent).filter(t => !/\d:\d\d/.test(t))),
    mark: lines.map(e => { const c = getComputedStyle(e); return [e.getAttribute('data-alc') || '-', e.getAttribute('data-aln') || '-', c.textDecorationLine, c.textDecorationStyle, c.color].join(' ') }),
    note: (blk?.querySelector('[data-reporting-feedback]')?.textContent || '').trim(),
    head: (blk?.closest('.go, .sb-go')?.querySelector('.go-tab .asd, .sb-go-h')?.textContent || '').replace(/\s+/g, ' ').trim(),
  }
}, [root(surf), di, gi])
/* the published day's count and the warnings the app holds that name the wave's reporting */
export const day = (w, di) => w.page.evaluate(d => ({
  pending: [...document.querySelectorAll(`#eWeek .day[data-day="${d}"] button, #schedBoard button`)].map(b => b.textContent.trim()).filter(t => /pending|\bnew\b|changes?$/i.test(t))[0] || '',
  warn: (window.WARN?.[d]?.list || window.WARN?.[d] || []),
}), di)
export const shot = async (w, name, loc) => { const f = `${SHOTS}/${name}.png`; if (loc) await loc.screenshot({ path: f }); else await w.page.screenshot({ path: f }); return f }
/* the picture of one wave's lines and what is beside them */
export const waveShot = async (w, surf, di, gi, name) => {
  const l = w.page.locator(`${root(surf)} .intimes[data-intimes="${di}|${gi}"]:visible`).first()
  await l.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(150)
  const b = await l.boundingBox(), v = w.page.viewportSize()
  const y = Math.max(0, b.y - 90), h = Math.min(v.height - y, b.height + 220)
  await w.page.screenshot({ path: `${SHOTS}/${name}.png`, clip: { x: Math.max(0, b.x - 20), y, width: Math.min(v.width - Math.max(0, b.x - 20), Math.max(b.width + 60, 380)), height: h } })
}
/* the app's own Undo and Redo buttons: by the keys, a caret still in a box undoes the typing there instead */
const bar = async (w, a, b) => { await press(w, w.page.locator(`#${a}:visible, #${b}:visible`).last()); await sleep(500) }
export const undo = w => bar(w, 'undoBtn', 'sbUndo')
export const redo = w => bar(w, 'redoBtn', 'sbRedo')

/* a row of results: PASS only when what is seen equals what is expected, word for word */
let pass = 0, fail = 0
export function check(id, seen, want) {
  const a = JSON.stringify(seen), b = JSON.stringify(want), ok = a === b
  if (ok) pass++; else fail++
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id}${ok ? ` = ${a}` : `\n   seen   ${a}\n   wanted ${b}`}`)
  return ok
}
export const record = (id, seen) => console.log(`RECORD ${id}: ${JSON.stringify(seen)}`)
export const tally = () => { console.log(`TOTAL ${pass} PASS, ${fail} FAIL`); return fail ? 1 : 0 }
export { readFileSync }
