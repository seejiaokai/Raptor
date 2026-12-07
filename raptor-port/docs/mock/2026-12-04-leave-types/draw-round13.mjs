// Round 13 (8 Dec 26, a fresh Fable's design read): his question on card Q4a — "what if we redesign Q4a window … into
// like a chart like with ticks and remarks?" The "?" card beside an input's Type, redrawn as a chart over the running
// app by changing the page in the browser; nothing in the app changed.
//   chart     one row a kind, four columns of marks (Fly · Sim, ground, duty · SC MAIN · Stand by), a short remark only
//             where a row needs one — phone and desktop
//   chart-C   one column of marks only, Stand by — the one thing that differs kind to kind — under one sentence for what
//             every kind shares; ATT B's and Meeting's differences as remarks — phone and desktop (the recommended shape)
//   chart-B   the same facts with each rule drawn once on its block (round 5's two blocks kept, D3209), marks in place
//             of the sentence — phone only
// Every cell is from the code (engine/inputs.ts INPUT_META, canSpare, canWork, shiftHardInput; engine/validate.ts): the
// table is in fable-r13-chart.md. The six new leave kinds as the round-12 plan has them (MAT, NPM, ADL cannot stand by).
// Run from a raptor-port/ that has its tools, against a built bundle on PORT (default 4311):
//   node draw-round13.mjs      (ONLY=p|d; OUT_DIR to write elsewhere)
// Pictures: img/r13-<p|d>-<name>.png, 2x.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = process.env.OUT_DIR || path.resolve(here, 'img')
const BASE = `http://localhost:${process.env.PORT || 4311}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })
const ONLY = process.env.ONLY || ''

async function open(phone) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 1700 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 1500 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  await page.goto(BASE + '/?fresh=1', { timeout: 45000 })
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  return { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
}
async function card(phone) {
  const w = await open(phone)
  await w.page.evaluate(() => window.go('inputs'))
  await w.page.waitForTimeout(900)
  await w.page.click('#inListBtn'); await w.page.waitForTimeout(300)
  await w.page.click('#inNew')
  await w.page.waitForSelector('#inTypeHelp')
  await w.page.locator('#inTypeHelp').scrollIntoViewIfNeeded()
  if (phone) await w.page.locator('#inTypeHelp').tap(); else await w.page.click('#inTypeHelp')
  await w.page.waitForSelector('#inTypePop')
  await w.page.waitForTimeout(300)
  return w
}

/* THE FACTS. y = no warning, n = a red warning, a = an amber advisory. Columns: fly, work (sim, ground, duty desk),
   SC MAIN, stand by (SC SPARE, an AVALON or BB seat). */
const STAY = 'nnny', AWAY = 'nnnn'
const GROUPS = [
  { t: 'Leave', blocks: [
    { m: STAY, rows: [['LL', 'local leave'], ['OIL', 'off in lieu'], ['CCL', 'childcare leave'], ['PL', 'paternity leave'], ['FCL', 'family care leave'], ['EL', 'embarkation leave'], ['CL', 'compassionate leave'], ['MRL', 'marriage leave'], ['SPL', 'shared parental leave'], ['OTL', 'other leave']] },
    { m: AWAY, rows: [['OL', 'overseas leave'], ['MAT', 'maternity leave'], ['NPM', 'no-pay maternity leave'], ['ADL', 'adoption leave']] } ] },
  { t: 'Medical', blocks: [
    { m: AWAY, rows: [['HL', 'hospitalisation leave'], ['OML', 'ordinary medical leave'], ['ATT C', 'medically down, cannot report to work']] },
    { m: 'nynn', rows: [['ATT B', 'medically down, no flying, may still work', 'May still take an AVALON or BB desk. SC MAIN may require him to fly.']] },
    { m: '', rows: [['Upchit', 'medically up, fit to fly again', 'Closes a medical-down period: records the date he is fit to fly again. Needs the medical document attached.']] } ] },
  { t: 'Duty & other commitments', blocks: [
    { m: STAY, rows: [['Training', ''], ['CSE', 'course']] },
    { m: 'nnay', rows: [['Meeting', '', 'On SC MAIN this is only an amber advisory.']] },
    { m: STAY, rows: [['Attach', 'attached to another squadron, a job or an exercise'], ['Personal', ''], ['Appointment', ''], ['Duty', ''], ['Event', '']] },
    { m: AWAY, rows: [['OD', 'overseas duty']] },
    { m: STAY, rows: [['Other', '']] },
    { m: '', rows: [['SANS Availability', '', 'The boxes ticked say which events he is available for, and when.']] } ] },
]

const draw = (w, shape) => w.page.evaluate(({ GROUPS, shape, phone }) => {
  const pop = document.querySelector('#inTypePop')
  const css = document.createElement('style')
  const MW = phone ? 37 : 46
  css.textContent = `
    #inTypePop .c13-key{display:flex;flex-wrap:wrap;gap:3px 12px;margin:0 0 3px;font-size:10px;color:var(--ink-3);line-height:1.5}
    #inTypePop .c13-key span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
    #inTypePop .c13-lead{font-size:10.5px;color:var(--ink-2);line-height:1.4;margin:0 0 2px}
    #inTypePop .c13-sub{font-size:7.5px;letter-spacing:0;text-transform:none;line-height:1.15;margin-top:1px}
    #inTypePop .c13-foot{font-size:10px;color:var(--ink-3);margin:0 0 2px;line-height:1.4}
    #inTypePop .c13-m{display:inline-block;width:12px;height:12px;vertical-align:middle;flex:none}
    #inTypePop .c13-g{display:grid;grid-template-columns:auto minmax(0,1fr) repeat(4,${MW}px);column-gap:0;align-items:start}
    #inTypePop .c13-gt{grid-column:1 / 3;align-self:end;font-size:9.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--ink-3);padding:12px 0 4px}
    #inTypePop .c13-ch{align-self:end;text-align:center;font-family:'Barlow Condensed','Inter Tight',sans-serif;font-size:${phone ? 8.5 : 9.5}px;line-height:1.1;text-transform:uppercase;letter-spacing:.03em;color:var(--ink-3);padding:12px 0 4px}
    #inTypePop .c13-rule{grid-column:1 / -1;height:1px;background:var(--edge);opacity:.7;margin-bottom:2px}
    #inTypePop .c13-gap{grid-column:1 / -1;height:7px}
    #inTypePop .c13-c{font-weight:800;color:var(--ink);font-size:10.5px;line-height:1.5;padding:2px 8px 2px 0;white-space:nowrap}
    #inTypePop .c13-c.wide{grid-column:1 / 3}
    #inTypePop .c13-n{color:var(--ink-2);font-size:11px;line-height:1.35;padding:2px 6px 2px 0}
    #inTypePop .c13-x{text-align:center;padding:2px 0;line-height:1.5;font-size:10.5px}
    #inTypePop .c13-na{grid-column:3 / -1;text-align:center;font-size:10px;color:var(--ink-3);padding:2px 0;line-height:1.6}
    #inTypePop .c13-r{grid-column:2 / -1;font-size:10px;color:var(--ink-3);line-height:1.35;padding:0 0 3px;margin-top:-1px}
    #inTypePop .c13-r.wide{grid-column:1 / -1}
    /* shape B: the rule drawn once on its block */
    #inTypePop .b13-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:2px 0 4px;border:1px solid var(--edge);border-radius:6px;background:var(--panel-2)}
    #inTypePop .b13-strip div{display:flex;align-items:center;justify-content:center;gap:5px;padding:4px 2px;font-family:'Barlow Condensed','Inter Tight',sans-serif;font-size:${phone ? 9 : 10}px;text-transform:uppercase;letter-spacing:.03em;color:var(--ink-2);line-height:1.1;text-align:center}
    #inTypePop .b13-strip div + div{border-left:1px solid var(--edge)}
    #inTypePop .b13-own{margin:1px 0 4px 74px}
    #inTypePop .b13-gap{height:8px}
  `
  document.head.append(css)
  const NS = 'http://www.w3.org/2000/svg'
  const mark = k => {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 12 12'); s.setAttribute('class', 'c13-m')
    const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round')
    if (k === 'y') { p.setAttribute('d', 'M2.2 6.4 L4.9 9 L9.8 3.2'); p.setAttribute('stroke', 'var(--ok)'); p.setAttribute('stroke-width', '1.9') }
    if (k === 'n') { p.setAttribute('d', 'M3 3 L9 9 M9 3 L3 9'); p.setAttribute('stroke', 'var(--hard)'); p.setAttribute('stroke-width', '1.9') }
    if (k === 'a') { p.setAttribute('d', 'M6 1.6 L11 10.2 H1 Z M6 4.9 V7.3 M6 8.75 V8.85'); p.setAttribute('stroke', 'var(--adv)'); p.setAttribute('stroke-width', '1.3') }
    s.append(p); return s
  }
  const el = (cls, txt) => { const d = document.createElement('div'); d.className = cls; if (txt != null) d.textContent = txt; return d }
  const COLS = [['Fly'], ['Sim', 'ground', 'duty'], ['SC', 'MAIN'], ['Stand', 'by']]   // the card is narrow on a desktop too (about 400 wide): the same stacked heads
  const head = pop.querySelector('.tylegend-h')
  ;[...pop.children].forEach(c => { if (c !== head) c.remove() })
  const key = el('c13-key')
  for (const [k, t] of [['y', 'no warning'], ['n', 'red warning if planned'], ['a', 'amber advisory']]) { const s = document.createElement('span'); s.append(mark(k), document.createTextNode(t)); key.append(s) }
  if (shape === 'lean') {
    /* ONE COLUMN: every kind raises a red warning on a flight, a sim, a ground or duty row and SC MAIN (ATT B and Meeting
       apart, said on their rows), so only Stand by is drawn as marks */
    key.remove()
    pop.append(el('c13-lead', 'Anyone on a type below gets a red warning on the schedule if planned to fly, on a sim, on a ground or duty row, or on SC MAIN, unless the line under the type says otherwise.'))
    const g = el('c13-g'); g.style.gridTemplateColumns = 'auto minmax(0,1fr) ' + (phone ? 74 : 84) + 'px'
    const RM = { 'ATT B': 'May still stand a duty, sit a sim, or take a ground slot or an AVALON or BB desk. Not SC MAIN, because it may require him to fly.', Meeting: 'On SC MAIN this is only an amber advisory.', Upchit: 'Not an absence. Closes a medical-down period: records the date he is fit to fly again. Needs the medical document attached.', 'SANS Availability': 'Not an absence. The boxes ticked say which events he is available for, and when.' }
    GROUPS.forEach((G, gi) => {
      g.append(el('c13-gt', G.t))
      const h = el('c13-ch'); h.append('Stand by'); if (!gi) h.append(el('c13-sub', 'SC SPARE, AVALON, BB')); g.append(h)
      g.append(el('c13-rule'))
      G.blocks.forEach((B, bi) => {
        if (G.t === 'Leave' && bi) g.append(el('c13-gap'))
        B.rows.forEach(([code, name]) => {
          g.append(el('c13-c' + (name ? '' : ' wide'), code)); if (name) g.append(el('c13-n', name))
          const x = el('c13-x'); if (B.m) x.append(mark(B.m[3])); g.append(x)
          if (RM[code]) g.append(el('c13-r' + (name ? '' : ' wide'), RM[code]))
        })
      })
    })
    pop.append(g)
    return 'ok'
  }
  pop.append(key, el('c13-foot', 'Stand by: SC SPARE, AVALON or BB.'))
  if (shape === 'grid') {
    const g = el('c13-g')
    GROUPS.forEach(G => {
      g.append(el('c13-gt', G.t))
      COLS.forEach(c => { const h = el('c13-ch'); c.forEach((ln, i) => { if (i) h.append(document.createElement('br')); h.append(ln) }); g.append(h) })
      g.append(el('c13-rule'))
      G.blocks.forEach((B, bi) => {
        /* round 5's two blocks of the Leave group stay two blocks: a small gap where the Stand by column turns */
        if (G.t === 'Leave' && bi) g.append(el('c13-gap'))
        B.rows.forEach(([code, name, rem]) => {
          const c = el('c13-c' + (name ? '' : ' wide'), code); g.append(c)
          if (name) g.append(el('c13-n', name))
          if (B.m) [...B.m].forEach(k => { const x = el('c13-x'); x.append(mark(k)); g.append(x) })
          else g.append(el('c13-na', 'not an absence'))
          if (rem) g.append(el('c13-r' + (name ? '' : ' wide'), rem))
        })
      })
    })
    pop.append(g)
  } else {
    const LAB = ['Fly', phone ? 'Sim · gnd · duty' : 'Sim, ground or duty', 'SC MAIN', 'Stand by']
    const strip = (m, own) => { const s = el('b13-strip' + (own ? ' b13-own' : '')); [...m].forEach((k, i) => { const d = document.createElement('div'); d.append(LAB[i], mark(k)); s.append(d) }); return s }
    const row = (code, name, rem) => { const r = el('tylegend-r'); const b = document.createElement('b'); b.textContent = code; const sp = document.createElement('span'); sp.textContent = name || ''; if (rem) { const i = document.createElement('i'); i.textContent = rem; sp.append(i) } r.append(b, sp); return r }
    GROUPS.forEach(G => {
      const g = el('tylegend-g'); g.append(el('tylegend-gt', G.t))
      /* blocks of one rule joined, each rule drawn once; a one-kind block is an exception and wears its own strip */
      const main = {}; G.blocks.forEach(B => { if (B.rows.length > 1 || G.t === 'Leave') (main[B.m] = main[B.m] || []).push(...B.rows) })
      const singles = G.blocks.filter(B => B.rows.length === 1 && G.t !== 'Leave')
      let first = true
      for (const m of Object.keys(main)) { if (!first) g.append(el('b13-gap')); first = false; g.append(strip(m)); main[m].forEach(r => g.append(row(...r))) }
      /* a lone kind whose rule a joined block already draws joins it; the rest follow, each with its own strip */
      singles.sort((x, y) => (main[y.m] && !y.rows[0][2] ? 1 : 0) - (main[x.m] && !x.rows[0][2] ? 1 : 0)).forEach(B => {
        const [code, name, rem] = B.rows[0]
        if (!B.m) { g.append(row(code, name, 'Not an absence. ' + rem)); return }
        if (main[B.m] && !rem) { const rows = [...g.querySelectorAll('.tylegend-r')]; const stripEl = [...g.querySelectorAll('.b13-strip')][Object.keys(main).indexOf(B.m)]; let at = stripEl; while (at.nextElementSibling && at.nextElementSibling.classList.contains('tylegend-r')) at = at.nextElementSibling; at.after(row(code, name)); return }
        g.append(row(code, name, rem)); g.append(strip(B.m, true))
      })
      pop.append(g)
    })
  }
  return 'ok'
}, { GROUPS, shape, phone: w.phone })

for (const phone of [true, false]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  for (const shape of phone ? ['grid', 'B', 'lean'] : ['grid', 'lean']) {
    const w = await card(phone)
    const r = await draw(w, shape)
    await w.page.waitForTimeout(400)
    const clip = await w.page.evaluate(() => {
      const p = document.querySelector('#inTypePop').getBoundingClientRect()
      const x = Math.max(0, p.left - 24), y = Math.max(0, p.top - 12)
      return { x, y, width: Math.min(p.width + 36, innerWidth - x), height: Math.min(p.height + 24, innerHeight - y) }
    })
    await w.page.screenshot({ path: path.join(OUT, `r13-${w.pre}-chart${shape === 'B' ? '-B' : shape === 'lean' ? '-C' : ''}.png`), clip })
    console.log(w.pre, shape, r, JSON.stringify(clip), w.errs.length ? w.errs : '')
    await w.ctx.close()
  }
}
await browser.close()
