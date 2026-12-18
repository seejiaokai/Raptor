/* [TRAFFIC-FROZEN] FULL walk, walker A (3 Dec 26, chat 240) — View-only Sched's faces; a version changing under an open
   window. Based on alw-lib.mjs (the AL-LOOK walk's driver). Every write goes through the app's own controls: traffic typed
   in the Traffic window on Edit Schedule (Add row, a line typed, ✕), Publish / Publish AL pressed after the four
   sign-offs, a wave added by the week's own control. Reads may use the page's globals.
   Settings from the first line (docs/walk-scripts.md §1): TFA_URL, TFA_OUT, TFA_TAG.
   Run from raptor-port/: node scripts/handpass/tf-walk-A-<n>.mjs */
import { createRequire } from 'node:module'
import { mkdirSync, existsSync, writeFileSync, appendFileSync } from 'node:fs'
import path from 'node:path'
const require = createRequire(process.cwd() + '/package.json')
const { chromium, webkit } = require('@playwright/test')

export const URL_ = process.env.TFA_URL || 'http://localhost:4194/'
export const OUT = process.env.TFA_OUT || path.resolve('docs/img/handpass/2026-12-03-traffic-frozen/A')
export const TAG = process.env.TFA_TAG || 'x'
mkdirSync(OUT, { recursive: true })
export const LOG = process.env.TFA_LOG || null
export const CLOCK = '2026-07-15T09:00:00'
export const SIZES = {
  D: { eng: chromium, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 } },
  P: { eng: webkit, opts: { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
}
export const wait = (p, ms) => p.waitForTimeout(ms)
export const clean = s => String(s == null ? '' : s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
export function log(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); if (LOG) appendFileSync(LOG, s + '\n') }

export const results = []
export function check(id, ok, what, seen, pic = '') {
  const r = { id, res: ok === true ? 'PASS' : ok === false ? 'FAIL' : String(ok), what, seen, pic }
  results.push(r); log(`[${r.res}] ${id} — ${what} :: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}${pic ? ' :: ' + pic : ''}`)
  return r
}
export function saveResults(file) { writeFileSync(file, JSON.stringify(results, null, 1)) }

export const allErrs = []
function watch(p, tag) {
  p.errs = []
  p.on('pageerror', e => { const s = `${tag} PAGE ${e.message}`; p.errs.push(s); allErrs.push(s); log('PAGE ERROR', s) })
  p.on('console', m => { if (m.type() === 'error') { const s = `${tag} CONSOLE ${m.text()}`; p.errs.push(s); allErrs.push(s); log('console error', s) } })
  p.on('response', r => { if (r.status() >= 400) { const s = `${tag} HTTP ${r.status()} ${r.url()}`; p.errs.push(s); allErrs.push(s); log(s) } })
  p.on('dialog', d => { log('dialog:', d.message()); d.accept() })
}
export const SCR = 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/tfa'
export const st = name => `${SCR}/${name}.json`
export async function world(size = 'D', state = null) {
  const sz = SIZES[size]
  const b = await sz.eng.launch({})
  const ctx = await b.newContext({ ...sz.opts, ...(state ? { storageState: state } : {}) })
  await ctx.clock.install({ time: new Date(CLOCK) })
  const p = await ctx.newPage()
  p.size = size; watch(p, size + '#1')
  return { b, ctx, p }
}
export async function tab2(ctx, size) { const p = await ctx.newPage(); p.size = size; watch(p, size + '#2'); return p }

export async function signIn(p, u = 'ad', pw = 'a') {
  await p.goto(URL_)
  await p.waitForSelector('#luser, #vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 })
  if (await p.locator('#luser').count() && await p.locator('#luser').isVisible()) {
    await p.fill('#luser', u); await p.fill('#lpass', pw)
    await p.click('#loginForm button[type=submit]')
  }
  await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 })
  await p.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await wait(p, 600)
}
export async function signOut(p) {
  await p.keyboard.press('Escape').catch(() => {})
  await p.evaluate(() => { const b = document.getElementById('logout'); b && b.click() }); await wait(p, 900)
}
export async function go(p, to) { await p.evaluate(t => window.go(t), to); await p.waitForFunction(t => window.CURPAGE === t, to); await wait(p, 600) }
export async function weekDay(p, di, page = 'editsched') {
  if (await p.evaluate(() => window.CURPAGE) !== page) await go(p, page)
  const w = page === 'editsched' ? 'e' : 'v'
  await p.evaluate(([di, w]) => { const d = document.querySelector(`#${w}Week .day[data-day="${di}"]`); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }, [di, w])
  await wait(p, 500)
}
export const dayState = (p, di) => p.evaluate(di => ({
  als: (window.SCHED.als || []).filter(a => +a.di === di).map(a => +a.seq),
  orig: !!(window.SCHED.orig || {})[di], pend: typeof window.pendCount === 'function' ? window.pendCount() : null,
}), di)
export async function signAll(p, di, pick = 1, root = '#eWeek') {
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const sel = p.locator(`${root} select[data-sign="${k}"][data-signday="${di}"]`).first()
    if (!(await sel.count())) continue
    const v = await sel.evaluate((s, pick) => { const o = [...s.options].filter(o => o.value); return (o[pick % o.length] || o[0] || {}).value }, pick)
    if (v) { await sel.selectOption(v); await wait(p, 200) }
  }
}
export const note = p => p.evaluate(() => { const t = document.getElementById('toastEl'); return t ? t.textContent.trim() : '' })
export async function publishDay(p, di, pick = 1) {
  await weekDay(p, di); await signAll(p, di, pick)
  let b = p.locator(`#eWeek [data-beak="${di}"]`).first()
  if (!(await b.count())) b = p.locator(`#eWeek [data-alpub="${di}"]`).first()
  if (!(await b.count())) return { err: 'no publish button' }
  await b.scrollIntoViewIfNeeded(); await b.click(); await wait(p, 900)
  return { st: await dayState(p, di), note: await note(p) }
}
export async function unpublish(p, di) {
  await weekDay(p, di)
  const b = p.locator(`#eWeek [data-unpub="${di}"]`).first(); if (!(await b.count())) return { err: 'no unpublish button' }
  await b.scrollIntoViewIfNeeded(); await b.click(); await wait(p, 700)
  const ok = p.locator('[role="dialog"] button, [role="alertdialog"] button').filter({ hasText: /^(Unpublish|Withdraw|Yes|Confirm)/ }).filter({ visible: true }).first()
  if (await ok.count()) { await ok.click(); await wait(p, 900) }
  return { st: await dayState(p, di), note: await note(p) }
}

/* the Traffic window, read as a person sees it */
export const airWin = p => p.evaluate(() => {
  const pop = document.getElementById('airpop')
  if (!pop || pop.hidden || pop.getBoundingClientRect().width === 0) return { open: false }
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const body = document.getElementById('airBody')
  const boxes = [...pop.querySelectorAll('[data-airi]')].filter(vis)
  const view = body ? [...body.querySelectorAll('.airview > div')].filter(vis).map(d => d.textContent.trim()) : []
  const empty = body ? (body.querySelector('.airview > span') || {}).textContent || (boxes.length ? '' : (body.textContent || '').trim()) : ''
  return {
    open: true,
    title: (document.getElementById('airTitle') || {}).textContent || '',
    lines: boxes.length ? boxes.map(b => b.value) : view,
    boxes: boxes.length,
    del: [...pop.querySelectorAll('[data-airdel]')].filter(vis).length,
    add: !!document.getElementById('airAdd'), done: !!document.getElementById('airDone'),
    empty: view.length || boxes.length ? '' : String(empty).trim(),
  }
})
/* the face of a day on View-only: the selector's chosen words, the day's head stamp */
export const vface = (p, di) => p.evaluate(di => {
  const day = document.querySelector(`#vWeek .day[data-day="${di}"]`); if (!day) return { none: true }
  const sel = day.querySelector('select[data-vwork]') || day.querySelector('select.dver')
  const bar = day.querySelector('.dprev-bar')
  const beak = day.querySelector('.dbeak')
  return {
    sel: sel ? sel.options[sel.selectedIndex].textContent.trim() : null,
    bar: bar ? bar.textContent.replace(/\s+/g, ' ').trim() : null,
    stamp: beak ? beak.textContent.replace(/\s+/g, ' ').trim() : null,
    head: ((day.querySelector('.dhead, header') || {}).textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160),
  }
}, di)
/* the Traffic buttons drawn on a day of a week (#vWeek or #eWeek), each with its wave label and version attribute */
export const airBtns = (p, di, w = 'v') => p.evaluate(([di, w]) => {
  const day = document.querySelector(`#${w}Week .day[data-day="${di}"]`); if (!day) return []
  return [...day.querySelectorAll('[data-air]')].map(b => {
    const wave = b.closest('[data-wave], .wave, .wv, .go')
    const r = b.getBoundingClientRect()
    return { air: b.dataset.air, ver: b.dataset.airver || null, vis: r.width > 0, alc: b.getAttribute('data-alc'), aln: b.getAttribute('data-aln'), alo: b.hasAttribute('data-alo') }
  })
}, [di, w])
/* the app's own record of what pending/undo/history look like — compared before and after a read-only window */
export const sigOf = p => p.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 0
  const u = document.getElementById('undoBtn')
  return {
    days: JSON.stringify(window.DAYS.map(d => d.waves.map(w => [w.label, w.traffic || []]))),
    pend: typeof window.pendCount === 'function' ? window.pendCount() : null,
    undo: u ? { dis: u.disabled, vis: vis(u) } : null,
    edits: (window.SCHED && window.SCHED.editLog) ? window.SCHED.editLog.length : (window.EDITLOG ? window.EDITLOG.length : null),
    store: Object.keys(localStorage).length,
    lsTotal: Object.values(localStorage).reduce((a, v) => a + v.length, 0),
  }
})

let n = 0
export function resetN() { n = 0 }
export async function pic(p, name, around = null, pad = 30) {
  const file = path.join(OUT, `${name}.png`)
  if (around) {
    const el = p.locator(around).filter({ visible: true }).first()
    if (await el.count()) {
      const b = await el.boundingBox()
      if (b) {
        const vw = p.viewportSize()
        const clip = { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad) }
        clip.width = Math.min(vw.width - clip.x, b.width + pad * 2); clip.height = Math.min(vw.height - clip.y, b.height + pad * 2)
        if (clip.width > 4 && clip.height > 4) { await p.screenshot({ path: file, clip }); return path.basename(file) }
      }
    }
  }
  await p.screenshot({ path: file }); return path.basename(file)
}
/* a press: on P a touch tap with a picture ~80ms after the lift and the settled one (D1281); on D a mouse click */
export async function press(p, loc, name) {
  const el = typeof loc === 'string' ? p.locator(loc).filter({ visible: true }).first() : loc
  /* centred, never at the screen's foot: the week's pinned scroll track lies over a button scrolled only "into view"
     (probe1, 3 Dec 26 — a press landed on the track and opened nothing) */
  await el.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })).catch(() => {})
  await wait(p, 250)
  const top = await el.evaluate(e => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t === e || e.contains(t) ? null : (t ? t.tagName + '.' + t.className : 'nothing') })
  if (top) log('press: something lies over the target:', top)
  const b = await el.boundingBox(); if (!b) throw new Error('no box ' + loc)
  const x = b.x + b.width / 2, y = b.y + b.height / 2
  let a = null
  if (p.size === 'D') await p.mouse.click(x, y)
  else { await p.touchscreen.tap(x, y); await wait(p, 60); if (name) a = await pic(p, name + '-tap') }
  await wait(p, 600)
  const s = name ? await pic(p, name) : null
  return a ? [a, s] : [s]
}
