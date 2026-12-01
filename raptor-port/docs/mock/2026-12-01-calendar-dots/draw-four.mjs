// 2 Dec 26, chat 227 — his D3043: "Fourth input u can do the double circle stacked". A day can hold four: a course and an
// overseas duty may overlap (only leave and medicals are refused over each other), so Wed 23 Dec carries a whole-day course,
// a whole-day overseas duty, a morning LL and an afternoon OL. D3041's row of three (C), the fourth input as a dot stacked
// just behind the third — the reading drawn: the back dot in the fourth input's own colour. Built from draw-three.mjs.
// Nothing under raptor-port/src changes. Run from raptor-port/, one size a process:
//   node docs/mock/2026-12-01-calendar-dots/draw-four.mjs --size p|d --url http://localhost:4231/
process.env.RC_LIB = '1'
import path from 'node:path'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const R = await import('../2026-11-27-war-window-states/rollcall-today.mjs')
const { PW, PHONE, sleep, press, tap, closeAll, CUT } = R
const IMG = path.join(HERE, 'img')
mkdirSync(IMG, { recursive: true })
const DAY = '2026-12-23'

const CSS = `
.dcal-d{position:relative}
.cd-dot{position:absolute;left:50%;bottom:3px;width:8px;height:8px;margin-left:-4px;border-radius:50%;overflow:hidden;pointer-events:none}
.cd-dot i{position:absolute;left:0;right:0;height:50%}
.cd-dot i.t{top:0} .cd-dot i.b{bottom:0}
.cd-dot::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1px var(--cd-ring)}
.cd-back{position:absolute;left:50%;bottom:5px;width:8px;height:8px;margin-left:-1px;border-radius:50%;background:rgba(150,160,175,.75);pointer-events:none}
.cd-row{position:absolute;left:50%;bottom:3px;transform:translateX(-50%);display:flex;gap:2px;pointer-events:none}
.cd-row .cd-dot{position:relative;left:auto;bottom:auto;margin:0;width:6px;height:6px}
.cd-pair{position:relative;width:6px;height:6px}
.cd-pair .cd-dot.back{position:absolute;left:2px;bottom:2px;margin:0;width:6px;height:6px}
.cd-pair .cd-dot.front{position:absolute;left:0;bottom:0;margin:0;width:6px;height:6px;box-shadow:0 0 0 1.5px var(--cd-gap)}
.cd-tag{position:fixed;z-index:99999;font:700 12px/18px system-ui,sans-serif;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#FFD60A;color:#000;text-align:center;box-sizing:border-box}
.cd-mark{outline:2px dashed #FFD60A !important;outline-offset:2px;border-radius:8px}
`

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
        const col = `rgb(${getComputedStyle(box).getPropertyValue('--h').trim()})`
        const v = { col, pend: cls.includes('s-w') }
        if (cls.includes('top')) halves.t = v
        else if (cls.includes('bot')) halves.b = v
        else { halves.t = v; halves.b = v }
      }
      if (halves.t || halves.b) out[iso] = [halves]
    }
    return out
  }, who)
}

/* a kind's colour as the grid draws it — a box of that kind put inside one of the grid's cells for a moment */
async function kindCol(p, who, kind) {
  return p.evaluate(([who, kind]) => {
    const cell = document.querySelector(`[data-testid="cell-${who}-2026-12-01"]`)
    const b = document.createElement('div'); b.className = `c k-${kind} s-a whole`; b.style.visibility = 'hidden'; cell.append(b)
    const v = getComputedStyle(b).getPropertyValue('--h').trim(); b.remove(); return `rgb(${v})`
  }, [who, kind])
}

/* style: 'A' one dot by halves; 'B' A plus a grey dot behind; 'C' a row, one per input.
   dots[iso] is a list of inputs, each { t, b } halves; every day but DAY has one, built from the grid. */
async function putDots(p, dots, style) {
  return p.evaluate(([dots, style, DAY]) => {
    const fade = c => c.replace(/rgba?\(([^)]+)\)/, (_, v) => { const [r, g, b] = v.split(',').map(s => s.trim()); return `rgba(${r}, ${g}, ${b}, .38)` })
    const dot = h => {
      const d = document.createElement('span'); d.className = 'cd-dot'
      d.style.setProperty('--cd-ring', fade((h.t || h.b).col))
      for (const [k, v] of [['t', h.t], ['b', h.b]]) { if (!v) continue; const i = document.createElement('i'); i.className = k; i.style.background = v.pend ? fade(v.col) : v.col; d.append(i) }
      return d
    }
    /* A's reading: per half, leave first, then whatever else holds it */
    const merged = list => { const pick = k => (list.find(x => x[k] && x.leave) || list.find(x => x[k]) || {})[k] || null; return { t: pick('t'), b: pick('b') } }
    let n = 0
    for (const btn of document.querySelectorAll('.dcal-d[data-iso]')) {
      btn.querySelectorAll('.cd-dot,.cd-back,.cd-row').forEach(e => e.remove())
      const list = dots[btn.dataset.iso]; if (!list) continue
      const many = btn.dataset.iso === DAY
      if (style === 'C' && many) {
        const row = document.createElement('span'); row.className = 'cd-row'
        for (const h of list.slice(0, 2)) row.append(dot(h))
        if (list.length > 3) {
          const pair = document.createElement('span'); pair.className = 'cd-pair'
          /* the gap between the two dots is the calendar's own background, so the front one reads as on top */
          let a = btn; while (a && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(a).backgroundColor)) a = a.parentElement
          pair.style.setProperty('--cd-gap', a ? getComputedStyle(a).backgroundColor : '#000')
          const fill = list[3].t || list[3].b, back = dot({ t: fill, b: fill }); back.classList.add('back') /* whole: only its top corner shows */; const front = dot(list[2]); front.classList.add('front')
          pair.append(back, front); row.append(pair)
        } else if (list[2]) row.append(dot(list[2]))
        btn.append(row)
      } else {
        if (style === 'B' && many) { const back = document.createElement('span'); back.className = 'cd-back'; btn.append(back) }
        btn.append(dot(merged(list)))
      }
      n++
    }
    return n
  }, [dots, style, DAY])
}

async function mark(p, list) {
  return p.evaluate(list => {
    document.querySelectorAll('.cd-tag').forEach(t => t.remove()); document.querySelectorAll('.cd-mark').forEach(e => e.classList.remove('cd-mark'))
    for (const [sel, text] of list) {
      const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) continue
      e.classList.add('cd-mark')
      const r = e.getBoundingClientRect(), t = document.createElement('span'); t.className = 'cd-tag'; t.textContent = text; document.body.appendChild(t)
      t.style.left = Math.max(2, r.left - 8) + 'px'; t.style.top = Math.max(2, r.top - 8) + 'px'
    }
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
/* a close-up of the one day, for the side-by-side */
async function zoom(p, name) {
  await mark(p, [])
  const box = await p.evaluate(DAY => { const e = [...document.querySelectorAll(`.dcal-d[data-iso="${DAY}"]`)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(), pad = 4; return { x: r.left - pad, y: r.top - pad, width: r.width + 2 * pad, height: r.height + 2 * pad } }, DAY)
  if (box) await p.screenshot({ path: path.join(IMG, `${name}-${PHONE ? 'phone' : 'desktop'}.png`), clip: box })
}

const MARK = [[`.dcal-d[data-iso="${DAY}"]`, '1']]

const browser = await PW.chromium.launch()
const ctx = await browser.newContext(PHONE
  ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
  : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
const errs = []
try {
  const p = await ctx.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
  await R.setupWorld(p)
  /* as draw-dots.mjs: a PM course beside his AM LL on 16 Dec, an afternoon OL on 22 Dec */
  await p.evaluate(o => window.fileInput(o), { person: CUT, date: 'Dec 16', yr: 2026, type: 'CSE', remarks: '', allday: false, half: 'pm', s: 721, e: 1439 })
  await p.evaluate(o => window.fileInput(o), { person: CUT, date: 'Dec 22', yr: 2026, type: 'OL', remarks: '', allday: false, half: 'pm', s: 721, e: 1439 })
  /* the three on Wed 23 Dec: a whole-day course, a morning LL and an afternoon OL over it */
  await p.evaluate(o => window.fileInput(o), { person: CUT, date: 'Dec 23', yr: 2026, type: 'CSE', remarks: '', allday: true })
  await p.evaluate(o => window.fileInput(o), { person: CUT, date: 'Dec 23', yr: 2026, type: 'OD', remarks: '', allday: true })
  await p.evaluate(o => window.fileInput(o), { person: CUT, date: 'Dec 23', yr: 2026, type: 'LL', remarks: '', allday: false, half: 'am', s: 0, e: 720 })
  await p.evaluate(o => window.fileInput(o), { person: CUT, date: 'Dec 23', yr: 2026, type: 'OL', remarks: '', allday: false, half: 'pm', s: 721, e: 1439 })
  await sleep(1500)
  await p.addStyleTag({ content: CSS })
  const grid23 = await p.evaluate(who => { const c = document.querySelector(`[data-testid="cell-${who}-2026-12-23"]`); return c ? { cls: c.className, boxes: [...c.querySelectorAll('.c')].map(b => b.className + ' ' + b.textContent.trim()) } : null }, CUT)
  console.log('23 Dec on the grid:', JSON.stringify(grid23))
  /* the grid cell itself, for the page */
  await p.locator(`[data-testid="cell-${CUT}-2026-12-23"]`).scrollIntoViewIfNeeded()
  const cellBox = await p.evaluate(who => { const c = document.querySelector(`[data-testid="cell-${who}-2026-12-23"]`); const r = c.getBoundingClientRect(); return { x: r.left - 30, y: r.top - 6, width: r.width + 60, height: r.height + 12 } }, CUT)
  await p.screenshot({ path: path.join(IMG, `four-grid-cell-${PHONE ? 'phone' : 'desktop'}.png`), clip: cellBox })
  const dots = await readDots(p, CUT)
  const ll = await kindCol(p, CUT, 'll'), ol = await kindCol(p, CUT, 'ol'), cse = await kindCol(p, CUT, 'cse'), od = await kindCol(p, CUT, 'od')
  const whole = col => ({ t: { col, pend: false }, b: { col, pend: false } })
  /* the day's order: the whole-day inputs (course, overseas duty), then the morning, then the afternoon — the afternoon stacked behind */
  const dotsC = { ...dots, [DAY]: [whole(cse), whole(od), { t: { col: ll, pend: false }, b: null, leave: true }, { t: null, b: { col: ol, pend: false }, leave: true }] }

  /* 1 — the Leave War: Cutter's free Tue 1 Dec, Pick a range */
  await tap(p, CUT, '2026-12-01')
  await press(p, p.locator('[data-testid="bid-picker"] button', { hasText: 'Pick a range' }).first()); await sleep(600)
  await press(p, '[data-testid="bid-picker"] .dcal-d[data-iso="2026-12-01"]'); await sleep(300)
  await press(p, '[data-testid="bid-picker"] .dcal-d[data-iso="2026-12-04"]'); await sleep(500)
  await putDots(p, dotsC, 'C')
  await mark(p, MARK); await clip(p, 'four-war', '[data-testid="bid-picker"] .dcal')
  await zoom(p, 'four-day')
  await mark(p, []); await closeAll(p)

  /* 2 — the Inputs page: "+ Input", Cutter, LL, December */
  await p.evaluate(() => window.go('inputs')); await sleep(1500)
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
  await dlg.locator('.dcal').first().scrollIntoViewIfNeeded()
  await putDots(p, dotsC, 'C')
  await mark(p, MARK); await clip(p, 'four-inputs', '[role="dialog"] .dcal')
  console.log('DONE')
} catch (e) { console.log('FAILED', String(e.message || e).split('\n')[0]) }
finally { console.log('errors:', errs.length, errs.slice(0, 6)); await browser.close() }
