// 1 Dec 26, chat 227 — his idea (Q29's picture): tiny coloured dots on the small calendar, so a person sees which days
// already hold something before picking dates over them; on the Leave War's "Pick a range" and in an input's own window on
// the Inputs page; a half day as half a dot (his "Why cant u do half a dot?").
// Drawn on the REAL app (this folder's build): the world is chat 226's (../2026-11-27-war-window-states/rollcall-today.mjs
// setupWorld — Cutter's December holds bids, leave, a medical, a course, an OD), plus a PM course beside his AM LL on 16 Dec.
// Nothing under raptor-port/src changes: the dots are added onto the app's own calendar (ui/DateCal.tsx, .dcal-d buttons),
// and each dot is READ from Cutter's real grid cell that day — its box's kind colour, half (whole / top / bot) and state
// (s-a approved, s-w pending) — so the dots say exactly what the grid says. Only what stops leave gets a dot: leave, OIL
// taken, a medical, a course, an overseas duty; an OIL award and a commitment (Other, a meeting) do not.
// Run from raptor-port/, one size a process:  node docs/mock/2026-12-01-calendar-dots/draw-dots.mjs --size p|d --url http://localhost:4231/
process.env.RC_LIB = '1'
import path from 'node:path'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const R = await import('../2026-11-27-war-window-states/rollcall-today.mjs')
const { PW, PHONE, sleep, press, tap, closeAll, CUT } = R
const IMG = path.join(HERE, 'img')
mkdirSync(IMG, { recursive: true })

const CSS = `
.dcal-d{position:relative}
.cd-dot{position:absolute;left:50%;bottom:3px;width:8px;height:8px;margin-left:-4px;border-radius:50%;overflow:hidden;pointer-events:none}
.cd-dot i{position:absolute;left:0;right:0;height:50%}
.cd-dot i.t{top:0} .cd-dot i.b{bottom:0}
.cd-dot::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1px var(--cd-ring)}
.cd-tag{position:fixed;z-index:99999;font:700 12px/18px system-ui,sans-serif;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#FFD60A;color:#000;text-align:center;box-sizing:border-box}
.cd-mark{outline:2px dashed #FFD60A !important;outline-offset:2px;border-radius:8px}
`

/* each December day's dot, read from Cutter's grid cells */
async function readDots(p, who) {
  return p.evaluate(who => {
    const BLOCK = ['ll', 'ol', 'oilt', 'care', 'med', 'cse', 'od']
    const out = {}
    for (let d = 1; d <= 31; d++) {
      const iso = `2026-12-${String(d).padStart(2, '0')}`
      const cell = document.querySelector(`[data-testid="cell-${who}-${iso}"]`)
      if (!cell) continue
      const halves = { t: null, b: null }
      for (const box of cell.querySelectorAll('.c')) {
        const cls = [...box.classList]
        const kind = (cls.find(c => c.startsWith('k-')) || '').slice(2)
        if (!BLOCK.includes(kind) || cls.includes('s-r')) continue
        /* the kind's own colour, the grid's --h — three numbers, "242,200,110" (ui/scheduler/00-foundation-login.css) */
        const col = `rgb(${getComputedStyle(box).getPropertyValue('--h').trim()})`
        const pend = cls.includes('s-w')
        const v = { col, pend }
        if (cls.includes('top')) halves.t = v
        else if (cls.includes('bot')) halves.b = v
        else { halves.t = v; halves.b = v }
      }
      if (halves.t || halves.b) out[iso] = halves
    }
    return out
  }, who)
}

/* the dots added onto every open small calendar */
async function putDots(p, dots) {
  return p.evaluate(dots => {
    const fade = c => c.replace(/rgba?\(([^)]+)\)/, (_, v) => { const [r, g, b] = v.split(',').map(s => s.trim()); return `rgba(${r}, ${g}, ${b}, .38)` })
    let n = 0
    for (const btn of document.querySelectorAll('.dcal-d[data-iso]')) {
      btn.querySelector('.cd-dot')?.remove()
      const h = dots[btn.dataset.iso]; if (!h) continue
      const dot = document.createElement('span'); dot.className = 'cd-dot'; dot.setAttribute('aria-hidden', 'true')
      const ring = (h.t || h.b).col
      dot.style.setProperty('--cd-ring', fade(ring))
      for (const [k, v] of [['t', h.t], ['b', h.b]]) {
        if (!v) continue
        const i = document.createElement('i'); i.className = k
        i.style.background = v.pend ? fade(v.col) : v.col
        dot.append(i)
      }
      btn.append(dot); n++
    }
    return n
  }, dots)
}

async function mark(p, list) {
  return p.evaluate(list => {
    document.querySelectorAll('.cd-tag').forEach(t => t.remove()); document.querySelectorAll('.cd-mark').forEach(e => e.classList.remove('cd-mark'))
    const miss = []
    for (const [sel, text] of list) {
      const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) { miss.push(sel); continue }
      e.classList.add('cd-mark')
      const r = e.getBoundingClientRect(), t = document.createElement('span'); t.className = 'cd-tag'; t.textContent = text; document.body.appendChild(t)
      t.style.left = Math.max(2, r.left - 8) + 'px'; t.style.top = Math.max(2, r.top - 8) + 'px'
    }
    return miss
  }, list)
}

async function clip(p, name, sel) {
  await sleep(300)
  const box = await p.evaluate(sel => {
    const els = [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 0).concat([...document.querySelectorAll('.cd-tag')])
    if (!els.length) return null
    const rs = els.map(e => e.getBoundingClientRect()), pad = 12
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - pad), y = Math.max(0, Math.min(...rs.map(r => r.top)) - pad)
    return { x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + pad) - x, height: Math.min(innerHeight, Math.max(...rs.map(r => r.bottom)) + pad) - y }
  }, sel)
  const file = `${name}-${PHONE ? 'phone' : 'desktop'}.png`
  if (!box) { console.log('  NO PICTURE', file); return }
  await p.screenshot({ path: path.join(IMG, file), clip: box })
  console.log('  picture', file, Math.round(box.width) + 'x' + Math.round(box.height))
}

/* the whole day marked, never the dot itself, so the mark hides nothing */
const MARKS = [['.dcal-d[data-iso="2026-12-10"]', '1'], ['.dcal-d[data-iso="2026-12-16"]', '2'], ['.dcal-d[data-iso="2026-12-02"]', '3'], ['.dcal-d[data-iso="2026-12-22"]', '4']]

const browser = await PW.chromium.launch()
const ctx = await browser.newContext(PHONE
  ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
  : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
const errs = []
try {
  const p = await ctx.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
  await R.setupWorld(p)
  /* a PM course beside his AM LL on Wed 16 Dec: one day, two halves, two colours */
  await p.evaluate(o => window.fileInput(o), { person: CUT, date: 'Dec 16', yr: 2026, type: 'CSE', remarks: '', allday: false, half: 'pm', s: 721, e: 1439 })
  /* an afternoon-only OL on Tue 22 Dec: half a dot, the top half left empty */
  await p.evaluate(o => window.fileInput(o), { person: CUT, date: 'Dec 22', yr: 2026, type: 'OL', remarks: '', allday: false, half: 'pm', s: 721, e: 1439 })
  await sleep(1500)
  await p.addStyleTag({ content: CSS })
  const dots = await readDots(p, CUT)
  console.log('dots:', JSON.stringify(Object.fromEntries(Object.entries(dots).map(([k, v]) => [k.slice(8), `${v.t ? (v.t.pend ? 'p' : 'a') : '-'}${v.b ? (v.b.pend ? 'p' : 'a') : '-'}`]))))

  /* 1 — the Leave War: Cutter's free Tue 1 Dec, Pick a range, 1 to 4 Dec picked (across his pending Wed 2 and approved Thu 3) */
  await tap(p, CUT, '2026-12-01')
  await press(p, p.locator('[data-testid="bid-picker"] button', { hasText: 'Pick a range' }).first()); await sleep(600)
  await press(p, '[data-testid="bid-picker"] .dcal-d[data-iso="2026-12-01"]'); await sleep(300)
  await press(p, '[data-testid="bid-picker"] .dcal-d[data-iso="2026-12-04"]'); await sleep(500)
  console.log('war dots:', await putDots(p, dots))
  for (const [nm, mk] of [['war-range-dots', MARKS], ['war-range-dots-clean', []]]) {
    const miss = await mark(p, mk); if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, nm, '[data-testid="bid-picker"] .dcal')
  }
  await mark(p, []); await closeAll(p)

  /* 2 — the Inputs page: "+ Input", Cutter, LL, December, 9 to 12 Dec picked (his picture's range) */
  await p.evaluate(() => window.go('inputs')); await sleep(1500)
  /* "+ Input" stands in the list's row */
  const list = p.locator('button:visible', { hasText: /^\s*List\s*$/ }).first()
  if (await list.count()) { await press(p, list); await sleep(700) }
  await press(p, p.locator('button:visible', { hasText: '+ Input' }).first()); await sleep(900)
  const dlg = p.locator('[role="dialog"]').filter({ hasText: 'Person' }).first()
  await dlg.locator('select').first().selectOption(CUT); await sleep(300)
  await dlg.locator('select').nth(1).selectOption('LL'); await sleep(300)
  for (let i = 0; i < 12; i++) {
    const m = await dlg.locator('.dcal').first().getAttribute('data-month'); if (m === '2026-12') break
    await press(p, dlg.locator('.dcal-nav').nth(m < '2026-12' ? 1 : 0)); await sleep(250)
  }
  await press(p, dlg.locator('.dcal-d[data-iso="2026-12-09"]')); await sleep(300)
  await press(p, dlg.locator('.dcal-d[data-iso="2026-12-12"]')); await sleep(500)
  console.log('inputs dots:', await putDots(p, dots))
  await dlg.locator('.dcal').first().scrollIntoViewIfNeeded()
  for (const [nm, mk] of [['inputs-window-dots', MARKS], ['inputs-window-dots-clean', []]]) {
    const miss = await mark(p, mk); if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, nm, '[role="dialog"] .dcal')
  }
  console.log('DONE')
} catch (e) { console.log('FAILED', String(e.message || e).split('\n')[0]) }
finally { console.log('errors:', errs.length, errs.slice(0, 6)); await browser.close() }
