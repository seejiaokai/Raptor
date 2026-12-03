/* [TRAFFIC-FROZEN] walker B (3 Dec 26, chat 240) — helpers over alw-lib.mjs (the [AL-LOOK] walk's driver).
   Settings from the first line (docs/walk-scripts.md §1): ALW_URL (the served frozen build, port 4195), ALW_OUT (B's
   picture folder). Every write goes through the app's own controls; reads may use the page's globals.
   D = 1536 x 864 at deviceScaleFactor 1.25, Chromium; P = 402 x 874, WebKit, touch. */
process.env.ALW_URL ||= 'http://localhost:4195/'
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-03-traffic-frozen/B'
const L = await import('./alw-lib.mjs')
import { appendFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
L.SIZES.D.opts.deviceScaleFactor = 1.25
export { L }
export const wait = L.wait
export const OUT = path.resolve(process.env.ALW_OUT)
mkdirSync(OUT, { recursive: true })
export const LOGF = process.env.TFB_LOG || 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/tfb-run.log'
export function log(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOGF, s + '\n') } catch {} }

/* one line a judgement: PASS / FAIL / RECORDED / NOT REACHED, with what was seen (the walker's conclusion is in the report) */
export const RESF = process.env.TFB_RES || 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/tfb-results.jsonl'
export function res(p, id, verdict, what, seen, pics = []) {
  const r = { id, size: p.size, verdict, what, seen, pics: [].concat(pics).filter(Boolean) }
  log(`[${verdict}] ${id} ${p.size} — ${what} :: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}${r.pics.length ? ' :: ' + r.pics.join(' ') : ''}`)
  try { appendFileSync(RESF, JSON.stringify(r) + '\n') } catch {}
  return r
}
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
export const ro = r => r.open && !r.boxes && !r.del && !r.add && !r.done
export const ed = r => r.open && r.add && r.done

/* pictures named <scenario>-<size>-<n>-<what>.png */
const counters = {}
export async function pic(p, scen, what, around = null, pad = 30) {
  const k = scen + '-' + p.size; counters[k] = (counters[k] || 0) + 1
  const file = path.join(OUT, `${scen}-${p.size}-${counters[k]}-${what}.png`)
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

/* the Traffic window, read the way a person reads it */
export const air = p => p.evaluate(() => {
  const pop = document.getElementById('airpop')
  const shown = !!pop && !pop.hidden && pop.getBoundingClientRect().width > 0 && getComputedStyle(pop).display !== 'none' && getComputedStyle(pop).visibility !== 'hidden'
  if (!shown) return { open: false }
  const boxes = [...pop.querySelectorAll('#airBody [data-airi]')]
  const lines = boxes.length ? boxes.map(b => b.value) : [...pop.querySelectorAll('#airBody .airview > div')].map(d => (d.textContent || '').trim())
  const vis = e => !!e && e.getBoundingClientRect().width > 0
  return {
    open: true,
    title: (document.getElementById('airTitle') || {}).textContent?.trim() || '',
    lines,
    body: (document.getElementById('airBody') || {}).innerText?.replace(/\s+/g, ' ').trim().slice(0, 300) || '',
    boxes: boxes.filter(vis).length,
    del: [...pop.querySelectorAll('[data-airdel]')].filter(vis).length,
    add: vis(document.getElementById('airAdd')),
    done: vis(document.getElementById('airDone')),
  }
})
/* everything that opening a read-only window must not change */
export const world = (p, di) => p.evaluate(di => {
  const d = window.DAYS[di]
  const S = window.SCHED || {}
  const undo = document.getElementById('undoBtn'), redo = document.getElementById('redoBtn')
  const pend = document.querySelector(`#eWeek section.day[data-day="${di}"] .dpend`)
  return {
    waves: (d.waves || []).map(w => `${w.label || ''}${w.sa ? '(sa)' : ''}=[${(w.traffic || []).join(' / ')}]`),
    pendText: pend ? pend.textContent.trim() : '',
    pendCount: typeof window.pendCount === 'function' ? window.pendCount() : null,
    als: (S.als || []).filter(a => +a.di === di).map(a => +a.seq),
    orig: !!(S.orig || {})[di],
    undo: undo ? !undo.disabled : null, redo: redo ? !redo.disabled : null,
    elog: window.ELOG && window.ELOG.rows ? window.ELOG.rows.length : null,
    hist: window.HIST ? window.HIST.stack.length + '@' + window.HIST.ix : null,
    sign: [...document.querySelectorAll(`#eWeek select[data-signday="${di}"]`)].map(s => s.value).join(',') || null,
    trs: [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [data-air]`)].map(e => e.getAttribute('data-air') + (e.hasAttribute('data-aln') ? ' wait' + e.getAttribute('data-aln') : e.hasAttribute('data-alo') ? ' old' + e.getAttribute('data-alc') : e.hasAttribute('data-alc') ? ' new' + e.getAttribute('data-alc') : '')).join(' ; '),
  }
}, di)
export const head = (p, di, w = 'e') => p.evaluate(([di, w]) => { const h = document.querySelector(`#${w}Week section.day[data-day="${di}"] .day-head`); return h ? h.innerText.replace(/\s+/g, ' ').trim().slice(0, 240) : '' }, [di, w])
export const btns = (p, di, w = 'e') => p.evaluate(([di, w]) => [...document.querySelectorAll(`#${w}Week section.day[data-day="${di}"] [data-air]`)].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-air') + ':' + e.tagName + ':' + e.textContent.trim()), [di, w])

/* press a Traffic button; returns what the window then shows */
export async function openAir(p, sel) {
  const el = p.locator(sel).filter({ visible: true }).first()
  if (!(await el.count())) return { open: false, why: 'no button ' + sel }
  /* the page to its top first, so the day's head stays in the picture where the button allows */
  await p.evaluate(() => window.scrollTo(0, 0)); await wait(p, 80)
  await el.scrollIntoViewIfNeeded()
  /* a button left at the foot of the screen sits under the passing note (a publish's note): bring it up to the middle */
  { const bb = await el.boundingBox(); const vh = p.viewportSize().height
    if (bb && bb.y > vh * 0.7) { await el.evaluate(e => e.scrollIntoView({ block: 'center' })); await wait(p, 250) } }
  const b = await el.boundingBox()
  const x = b.x + b.width / 2, y = b.y + b.height / 2
  if (p.size === 'P') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y)
  await wait(p, 120); p._lastTap = await pic(p, p._scen || 'x', 'tap')
  await wait(p, 500)
  return air(p)
}
export async function closeAir(p) {
  const x = p.locator('#airpop button').filter({ hasText: /✕|Close/ }).filter({ visible: true }).first()
  if (await x.count()) { await x.click(); await wait(p, 400); return 'x' }
  await p.keyboard.press('Escape'); await wait(p, 400); return 'esc'
}
export const dayAir = (di, gi, w = 'e') => `#${w}Week section.day[data-day="${di}"] [data-air="${di}|${gi}"]`

/* ---- writes, through the app's own controls ---- */
/* the Traffic window on Edit Schedule (or the board when it is up): every line removed by its ✕, then each line added by
   Add row, typed, and the window closed by Done. Returns what the working copy then holds. */
export async function setTraffic(p, di, gi, lines, { onBoard = null } = {}) {
  if (onBoard == null) onBoard = await L.boardUp(p)
  const sel = onBoard ? `#schedBoard [data-air="${di}|${gi}"]` : dayAir(di, gi)
  const r = await openAir(p, sel)
  if (!r.open || !r.add) return 'FAILED window not editable: ' + JSON.stringify(r)
  for (let k = 0; k < 20; k++) {
    const d = p.locator('#airpop [data-airdel]').filter({ visible: true }).first()
    if (!(await d.count())) break
    await d.click(); await wait(p, 250)
  }
  for (let i = 0; i < lines.length; i++) {
    await p.locator('#airAdd').click(); await wait(p, 250)
    const box = p.locator(`#airpop [data-airi="${i}"]`)
    /* Add row arrives holding the template "1 X … / … / … / …": select it all and type over it */
    await box.click(); await box.fill(''); await p.keyboard.type(lines[i], { delay: 4 }); await wait(p, 120)
  }
  await p.locator('#airDone').click(); await wait(p, 500)
  return p.evaluate(([di, gi]) => (window.DAYS[di].waves[gi] || {}).traffic, [di, gi])
}
export async function planMenu(p, di, w = 'e') {
  const root = (await L.boardUp(p)) ? '#schedBoard' : `#${w}Week`
  await p.locator(`${root} [data-planmenu="${di}"]`).filter({ visible: true }).first().click(); await wait(p, 450)
  return p.evaluate(() => [...document.querySelectorAll('.wavemenu button')].filter(e => e.getBoundingClientRect().width > 0).map(e => [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(',') + ' "' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) + '"'))
}
/* look at an issued version from the plans selector: name 'Original' / 'AL1' … */
export async function lookAt(p, di, name, w = 'e') {
  const items = await planMenu(p, di, w)
  if (p.size === 'P') await pic(p, p._scen || 'x', 'menu-open')
  const b = p.locator('.wavemenu [data-planpv]').filter({ visible: true }).filter({ hasText: new RegExp('^' + name + '(?![0-9])') }).first()
  if (!(await b.count())) { await p.keyboard.press('Escape'); await wait(p, 300); return 'FAILED no ' + name + ' in ' + JSON.stringify(items) }
  await b.click(); await wait(p, 700)
  return 'ok'
}
export async function backLive(p, di) {
  const root = (await L.boardUp(p)) ? '#schedBoard' : '#eWeek'
  const b = p.locator(`${root} [data-golive="${di}"]`).filter({ visible: true }).first()
  if (!(await b.count())) return 'no back button'
  await b.click(); await wait(p, 600); return 'ok'
}
export async function undo(p) {
  const id = (await L.boardUp(p)) ? '#sbUndo' : '#undoBtn'
  const b = p.locator(id).filter({ visible: true }).first()
  if (!(await b.count())) return 'no ' + id
  if (await b.isDisabled()) return 'disabled ' + id
  await b.click(); await wait(p, 600); return 'ok'
}
export async function redo(p) {
  const id = (await L.boardUp(p)) ? '#sbRedo' : '#redoBtn'
  const b = p.locator(id).filter({ visible: true }).first()
  if (!(await b.count())) return 'no ' + id
  if (await b.isDisabled()) return 'disabled ' + id
  await b.click(); await wait(p, 600); return 'ok'
}
/* ---- waves, through the Scheduler Board's own controls (+ Wave → Flying wave, the wave's title, ✕ Wave, the grip) ---- */
const nWaves = (p, di) => p.evaluate(di => window.DAYS[di].waves.length, di)
export async function addWave(p, di) {
  await L.openBoard(p, di)
  const n0 = await nWaves(p, di)
  const wv = p.locator(`#schedBoard [data-wvadd="${di}"]`).filter({ visible: true }).first()
  await wv.scrollIntoViewIfNeeded(); await wv.click(); await wait(p, 500)
  await p.locator('.wavemenu [data-wmkind=""]').filter({ visible: true }).first().click(); await wait(p, 800)
  const n1 = await nWaves(p, di)
  return n1 === n0 + 1 ? n0 : 'FAILED add wave ' + n0 + '->' + n1
}
export async function setTitle(p, di, gi, title) {
  await L.openBoard(p, di)
  const s = p.locator(`#schedBoard [data-wsel="${di}.${gi}"]`).filter({ visible: true }).first()
  await s.scrollIntoViewIfNeeded(); await s.selectOption(title); await wait(p, 600)
  return p.evaluate(([di, gi]) => window.DAYS[di].waves[gi].label, [di, gi])
}
export async function delWave(p, di, gi) {
  await L.openBoard(p, di)
  const n0 = await nWaves(p, di)
  const x = p.locator(`#schedBoard [data-gdel="${di}.${gi}"]`).filter({ visible: true }).first()
  await x.scrollIntoViewIfNeeded(); await x.click(); await wait(p, 600)
  /* a question, if the app asks one, answered inside its own dialog */
  const ok = p.locator('[role="dialog"] button, [role="alertdialog"] button, .wavemenu button').filter({ hasText: /^(Remove|Delete|Yes|Confirm)/ }).filter({ visible: true }).first()
  if (await ok.count()) { await ok.click(); await wait(p, 700) }
  const n1 = await nWaves(p, di)
  return n1 === n0 - 1 ? 'ok ' + (await L.note(p)) : 'FAILED delete ' + n0 + '->' + n1 + ' ' + (await L.note(p))
}
/* drag wave `from` by its grip onto the top edge of wave `to` (its measured box) */
export async function moveWave(p, di, from, to) {
  /* two waves apart do not fit one screen: move one place at a time, each step's target in sight */
  if (Math.abs(from - to) > 1) {
    const st = from > to ? -1 : 1
    let last
    for (let f = from; f !== to; f += st) { last = await moveWave(p, di, f, f + st); if (!last.moved) return last }
    return last
  }
  await L.openBoard(p, di)
  const order0 = await p.evaluate(di => window.DAYS[di].waves.map(w => w.rid), di)
  const grip = p.locator(`#schedBoard [data-move="mv:w.${di}.${from}"] .wvgrip`).filter({ visible: true }).first()
  const tgt = p.locator(`#schedBoard [data-move="mv:w.${di}.${to}"]`).filter({ visible: true }).first()
  /* the upper of the two blocks to the middle, so the grip and the landing edge are both on the screen */
  await (to < from ? tgt : p.locator(`#schedBoard [data-move="mv:w.${di}.${from}"]`).filter({ visible: true }).first()).evaluate(e => e.scrollIntoView({ block: 'center' }))
  await wait(p, 300)
  const g = await grip.boundingBox()
  const t0 = await tgt.boundingBox()
  if (!g || !t0) return 'FAILED no box'
  const x = g.x + g.width / 2, y = g.y + g.height / 2
  await p.mouse.move(x, y); await p.mouse.down(); await wait(p, 120)
  for (let i = 1; i <= 6; i++) { await p.mouse.move(x, y - 6 * i); await wait(p, 30) }
  const t = await tgt.boundingBox()
  const ty = (to < from ? t.y + 6 : t.y + t.height - 6)
  for (let i = 1; i <= 16; i++) { await p.mouse.move(x, y - 36 + (ty - (y - 36)) * i / 16); await wait(p, 30) }
  await wait(p, 120); await p.mouse.up(); await wait(p, 800)
  const order1 = await p.evaluate(di => window.DAYS[di].waves.map(w => w.rid), di)
  return { moved: JSON.stringify(order0) !== JSON.stringify(order1), labels: await p.evaluate(di => window.DAYS[di].waves.map(w => w.label), di), note: await L.note(p) }
}

/* the standard fixture (Astra's): WAVE 1 / WAVE 2 typed and published as the Original; WAVE 1 changed and published AL1,
   changed again and published AL2; then a line typed and left waiting */
export async function fixtureAL2(p, di = 0, { draft = 'DRAFT ONE' } = {}) {
  const out = []
  out.push(await setTraffic(p, di, 0, ['ORIG ONE'])); out.push(await setTraffic(p, di, 1, ['ORIG TWO']))
  out.push((await L.publishDay(p, di)).st)
  out.push(await setTraffic(p, di, 0, ['AL1 ONE'])); out.push((await L.publishAL(p, di)).st)
  out.push(await setTraffic(p, di, 0, ['AL2 ONE'])); out.push((await L.publishAL(p, di)).st)
  if (draft) out.push(await setTraffic(p, di, 0, [draft]))
  return out
}
