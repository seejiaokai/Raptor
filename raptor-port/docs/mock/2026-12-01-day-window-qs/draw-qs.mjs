// 1 Dec 26, chat 226's night — the pictures the day-window questions page (../2026-11-28-day-window-more/body.html, Q21–Q33)
// still lacked, drawn on the REAL app (this folder's build served on 127.0.0.1:4189). Nothing under raptor-port/src changes:
// the real window is opened on each real day and its own parts are moved, cloned and re-ordered with the app's own classes —
// the approach of ../2026-11-29-war-window-fresh/draw-final.mjs, whose CSS, transform, marking and clipping are copied here
// verbatim (it draws on import, so it is not imported). Each case's entries are filed for real (the test bridge's Inputs
// writer), in two separate worlds, because the questions' own examples overlap on Cutter's December.
// Added here: a refusal drawn in the app's refusal look (the "Blocked" grey note with its red no-entry sign — ui/scheduler/
// 28-blocked.css, leavewar/ui/balances.css .bp-blocked); a Document chip in a card's remarks row (ui/InputWindow.tsx's chip);
// Q29 drawn from the real window after a real range write; Q33 a side-by-side of a refusal and an amber line.
// Run from raptor-port/, one size a process:  node docs/mock/2026-12-01-day-window-qs/draw-qs.mjs --size p|d --url http://127.0.0.1:4189/
process.env.RC_LIB = '1'
import path from 'node:path'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const R = await import('../2026-11-27-war-window-states/rollcall-today.mjs')
const { PW, PHONE, sleep, press, tap, reach, closeAll, signIn, toWar, CUT, RAN } = R
const GHOST = 'riddler', DASH = 'spaceman'
const IMG = path.join(HERE, 'img')
mkdirSync(IMG, { recursive: true })
const BASE = '2026-12-31'
const STAMP = 'Fri 27 Nov, 12:46'
const PEN = '<svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)" fill="currentColor"><rect x="8.5" y="1" width="7" height="4.6" rx="2.4"/><rect x="8.5" y="6.4" width="7" height="12.2" rx=".3"/><path d="M8.5 19.4h7l-2.6 3.1a1.2 1.2 0 0 1-1.8 0Z"/></g></svg>'
const ACT = {
  '': '<span class="fr-gap" aria-hidden="true"></span>',
  move: '<button class="dchip move"><span class="mvarr" aria-hidden="true">⇄</span>Move</button>', del: '<button class="dchip del">Delete</button>' }
const PLACED = who => `<span class="bp-placedline">Placed by <b>${who}</b> · ${STAMP}</span>`
const W = ['win3', 'pen'], WON = ['win3', 'penOn'], A = { dur: 'PM', label: 'Add', fold: 'closed' }
const MV = ['', '', 'move', 'del']

/* the lines: Q22 and Q28 in the words the second fresh Fable gave (2026-12-01-day-window-combinations-words.md), drawn in the
   refusal look (Q33's recommendation); Q27, Q30, Q31 its "keep" lines, amber; Q29 the app's own line, read off the real window */
/* (Q22's verb is the app's own "go over" — a fresh Fable's review, 1 Dec 26; the morning-only form: "OML (AM) holds 11 Nov, so leave can’t go over it") */
const L_OML = 'OML holds 11 Nov, so leave can’t go over it'
const L_SAME = 'Cutter already has a whole-day LL'
const L_TWO = 'Replaces Cutter’s AM LL and PM OL with a whole-day CCL. Tap CCL again to go ahead.'
const L_DAYS = 'Changes this course to LL on all 4 days and replaces Cutter’s AM CCL on Wed 9 Dec. Tap LL again to go ahead.'
const L_PAX = 'Changes this course to OL for 3 pax and replaces Ghost’s AM LL. Tap OL again to go ahead.'

const OML_CARD = { fromCell: true, t: 'OML', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: [], icons: ['win3'], rmk: true }
const FRAMES = [
  /* world 1 */
  { w: 1, id: 'q21-medical-card', role: 'ad', who: CUT, iso: '2026-11-11', date: 'Wed 11 Nov', add: A,
    cards: [OML_CARD], marks: [['.rd-card [data-fr="win3"]', '1', 'l']] },
  { w: 1, id: 'q22-leave-on-medical', role: 'ad', who: CUT, iso: '2026-11-11', date: 'Wed 11 Nov', add: { dur: 'Whole day', label: 'Add', fold: 'open', refuse: { at: 'LL', note: L_OML } },
    cards: [OML_CARD], marks: [['.fr-addzone [data-testid="bid-LL"]', '1', 't'], ['[data-fr="refnote"]', '2', 't']], part: 'refusal' },
  { w: 1, id: 'q27-one-replaces-two', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', add: { dur: 'Whole day', label: 'Add', fold: 'open', arm: 'CCL', note: L_TWO },
    cards: [{ fromCell: true, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Dentist' },
      { fromCell: true, t: 'OL', main: 'Approved · PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Flight 6pm', doc: 'Ticket.pdf' }],
    marks: [['.rd-card[data-rd="1"] [data-fr="head"]', '1', 'l'], ['.rd-card[data-rd="2"] [data-fr="head"]', '2', 'l'], ['.fr-addzone [data-testid="bid-CCL"]', '3', 't'], ['[data-fr="armnote"]', '4', 't']], part: 'amber' },
  /* his question of 1 Dec 26 (chat 227): how a long Document name shows on a card — the app's own chip, its name cut to
     its width with "…" (ui/scheduler/16-medical.css .docchip .docname) */
  { w: 1, id: 'q27c-long-doc-name', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', add: A,
    cards: [{ fromCell: true, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Dentist', doc: 'Leave approval Cutter 1 Dec 2026 dental appointment.pdf' },
      { fromCell: true, t: 'OL', main: 'Approved · PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Flight 6pm', doc: 'Ticket.pdf' }],
    marks: [['.rd-card[data-rd="1"] .docchip', '1', 't'], ['.rd-card[data-rd="2"] .docchip', '2', 't']] },
  /* his ask of 2 Dec 26 (chat 227), "Yes, draw them": a long Document name and several Documents on a leave card. The built
     window already moves a card's files to their own line under the Remarks box once it has any (leavewar/ui/bidpicker.css
     `.bp-words.has-docs`, round 3's FULL check) — q27c had left that class off. `ownLine` puts it on, as the app does. */
  { w: 1, id: 'q27d-long-doc-own-line', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', add: A, ownLine: true, midCut: true,
    cards: [{ fromCell: true, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Dentist', doc: 'Leave approval Cutter 1 Dec 2026 dental appointment.pdf' },
      { fromCell: true, t: 'OL', main: 'Approved · PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Flight 6pm', doc: 'Ticket.pdf' }],
    marks: [['.rd-card[data-rd="1"] textarea', '1', 'l'], ['.rd-card[data-rd="1"] .docchip', '2', 't']] },
  { w: 1, id: 'q27e-three-docs-chips', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', add: A, ownLine: true, midCut: true,
    cards: [{ fromCell: true, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Dentist',
      docs: ['Leave approval Cutter 1 Dec 2026 dental appointment.pdf', 'Dental clinic appointment slip.jpg', 'MC.pdf'] },
      { fromCell: true, t: 'OL', main: 'Approved · PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Flight 6pm', doc: 'Ticket.pdf' }],
    marks: [['.rd-card[data-rd="1"] .docfield', '1', 't']] },
  { w: 1, id: 'q27f-three-docs-count', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', add: A, ownLine: true, midCut: true,
    cards: [{ fromCell: true, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Dentist',
      docs: ['Leave approval Cutter 1 Dec 2026 dental appointment.pdf', 'Dental clinic appointment slip.jpg', 'MC.pdf'], docCount: true },
      { fromCell: true, t: 'OL', main: 'Approved · PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true, rmkText: 'Flight 6pm', doc: 'Ticket.pdf' }],
    marks: [['.rd-card[data-rd="1"] .docchip', '1', 't']] },
  { w: 1, id: 'q28-same-leave-again', role: 'ad', who: CUT, iso: '2026-12-08', date: 'Tue 8 Dec', add: { dur: 'Whole day', label: 'Add', fold: 'open', refuse: { at: 'LL', note: L_SAME } },
    cards: [{ fromCell: true, t: 'LL', main: 'Approved · Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: W, rmk: true }],
    marks: [['.fr-addzone [data-testid="bid-LL"]', '1', 't'], ['[data-fr="refnote"]', '2', 't']] },
  /* world 2 */
  { w: 2, id: 'q30-all-days-lands', role: 'ad', who: CUT, iso: '2026-12-07', date: 'Mon 7 Dec', till: '10 Dec', add: A,
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: MV, icons: WON, rmk: true, scope: [['All 4 days', 1], ['Mon 7', 0]],
      edit: { dur: 'Whole day', leave: 'none', tail: 'range', extra: true, arm: 'LL', note: L_DAYS } }],
    marks: [['[data-fr="scope"]', '1', 't'], ['.rd-card [data-testid="bid-LL"]', '2', 't'], ['[data-fr="armnote"]', '3', 't']] },
  { w: 2, id: 'q31-group-lands', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', add: A,
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Hex'), acts: MV, icons: WON, rmk: true, scope: [['3 pax', 1], ['Cutter', 0]],
      edit: { dur: 'Whole day', leave: 'none', tail: 'range', extra: true, arm: 'OL', note: L_PAX } }],
    marks: [['[data-fr="scope"]', '1', 't'], ['.rd-card [data-testid="bid-OL"]', '2', 't'], ['[data-fr="armnote"]', '3', 't']] },
  { w: 2, id: 'q32-two-short-leaves', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', add: A,
    cards: [{ fromCell: true, t: 'LL', main: 'Approved · 08:00–10:00', pucks: ['bane'], sub: PLACED('Ranger'), acts: MV, icons: W, rmk: true },
      /* (its box named: the grid's cell shows the LL and "+1", so the OL is not in the cell to copy) */
      { box: 'c k-ol s-a whole', t: 'OL', main: 'Approved · 10:00–11:00', pucks: ['bane'], sub: PLACED('Ranger'), acts: MV, icons: W, rmk: true }],
    marks: [['.rd-card[data-rd="1"] [data-fr="head"]', '1', 'l'], ['.rd-card[data-rd="2"] [data-fr="head"]', '2', 'l']] },
]

/* ---- copied verbatim from ../2026-11-29-war-window-fresh/draw-final.mjs: its CSS ---- */
const CSS = `
.dk-ic{width:14px;height:14px;flex:none;margin-right:5px}
@media (max-width:600px){.dk-ic{width:12px;height:12px;margin-right:4px} .fr-acts .dk-a,.fr-acts .dk-r{font-size:.9em !important}}
.fr-acts .dk-a,.fr-acts .dk-r{padding-left:6px !important;padding-right:6px !important;white-space:nowrap}
.fr-acts .dk-b{display:inline-flex;align-items:center;justify-content:center}
.dk-a{color:#8FE0A8 !important} .dk-r{color:#FFA6AD !important}
.fr-acts .dk-b.dk-a{border-color:color-mix(in srgb, #8FE0A8 45%, transparent) !important}
.fr-acts .dk-b.dk-r{border-color:color-mix(in srgb, #FFA6AD 45%, transparent) !important}
.fr-acts .dk-b.dk-a.on{background:#57C97A !important;border-color:#57C97A !important;color:#0b1116 !important}
.fr-acts .dk-b.dk-r.on{background:#F0555F !important;border-color:#F0555F !important;color:#0b1116 !important}
.rd .rd-hourchip{display:inline-flex !important;align-items:center;justify-content:center;gap:0;white-space:nowrap}
.rd .rd-hourchip .pen-ic{width:13px;height:13px;margin-right:5px}
.fr-acts .dchip.dk-ring{outline:2px solid var(--accent) !important;outline-offset:2px}
.fr-acts .dchip.dk-off{color:#7d8794 !important}
.fr-acts .dk-b.dk-off{border-color:var(--edge) !important}
.rd .bidsheet-hd{border-bottom:0 !important;margin-bottom:0 !important;padding-bottom:2px !important}
.rd .bidsheet-dayline{border-bottom:1px solid var(--edge) !important;padding:0 2px 8px !important;margin:0 0 8px !important}
.rd .rd-card{background:#1b2027;border-radius:11px;padding:8px 8px 9px;margin:0 -8px 8px}
.rd .rd-card + .rd-card{margin-top:-2px}
.rd .rd-card .daylist{margin:0;padding:0}
.rd .rd-card .dl-line.dl-card{padding:0 !important;gap:8px}
.rd .rd-card > .bidsheet-row{margin-top:8px}
.rd .rd-card > .bidsheet-row:last-child{margin-bottom:0}
.rd .rd-card .dchip:not(.on):not(.lit){background:#151a20}
.rd .rd-card .pchip:not(.on){background:#151a20}
.rd .rd-pucks{display:flex;flex-wrap:nowrap;gap:4px;margin:3px 0 2px;width:fit-content}
.rd .dl-head .ev-pen{margin-left:auto;align-self:center;width:30px;height:30px;border-radius:7px}
.rd .dl-head .ev-pen .pen-ic{width:15px;height:15px}
.rd .dl-head .ev-pen.fr-on{background:rgba(63,208,230,.14) !important;color:var(--accent) !important;border-color:var(--accent) !important}
.rd .dl-head .dl-text{flex:1 1 auto;min-width:0}
.rd .rd-link{background:none;border:0;padding:0;color:var(--accent);font:inherit;font-weight:600;cursor:pointer;text-align:left}
.rd .fr-acts,.rd .fr-scope{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch}
.rd .fr-acts > *,.rd .fr-scope > *{margin:0 !important;min-width:0;width:auto !important}
.rd .fr-scope > button{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
.rd .fr-scope.two > button{grid-column:span 2}
.rd .fr-scope + .fr-acts{margin-top:6px !important}
.rd .fr-edit{border-top:1px solid var(--edge);margin-top:9px;padding-top:1px}
.rd .fr-edit > .bidsheet-row{margin-top:8px}
.rd .fr-edit > .bidsheet-row:last-child{margin-bottom:0}
.rd-durgrid{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;flex-wrap:nowrap !important}
.rd-durgrid > *{margin:0 !important;min-width:0;width:auto !important}
.rd-durgrid > button{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
.rd-durgrid .rd-ampm{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.rd-durgrid .rd-ampm > button{margin:0 !important;min-width:0;width:100%;padding-left:0 !important;padding-right:0 !important;display:inline-flex;align-items:center;justify-content:center}
.rd-durgrid .rd-span2{grid-column:3 / span 2}
.rd .fr-addzone.rd-addset{border-top:1px solid var(--edge);padding-top:8px;margin-top:2px}
.rd .rd-addlbl{font-size:12px;font-weight:700;letter-spacing:.02em;color:var(--muted, #9aa4b0);margin:0 2px 2px;width:fit-content}
.rd .rd-addbtn{display:flex;align-items:center;justify-content:space-between;width:100%;padding:0 12px 0 14px;border-radius:10px;border:1px solid var(--edge);background:#1b2027;color:var(--accent);font:inherit;font-size:15px;font-weight:700;cursor:pointer;margin-top:2px}
.rd .rd-addbtn .rd-plus{margin-right:8px;font-weight:800}
.rd .rd-addhead{display:flex;align-items:center;justify-content:space-between;width:100%;background:none;border:0;padding:0 2px 4px;color:var(--muted, #9aa4b0);font:inherit;font-size:12px;font-weight:700;letter-spacing:.02em;cursor:pointer}
.rd .rd-chev{width:16px;height:16px;flex:none}
.rd .dl-head .rd-icons{margin-left:auto;align-self:center;display:flex;gap:8px;flex:none}
.rd .dl-head .rd-icons .ev-pen{margin:0 !important}
.rd .fr-addzone .armed,.rd .fr-edit .armed{background:var(--adv) !important;border-color:var(--adv) !important;color:#1d1405 !important}
.rd .fr-addzone .armed *,.rd .fr-edit .armed *{color:#1d1405 !important}
.rd .rd-chev-in{width:14px;height:14px;margin-left:6px}
.rd .dl-head .rd-editbtn{margin:0 0 0 auto !important;align-self:center;height:30px;min-height:0 !important;padding:0 14px !important;font-size:14px;flex:none;width:auto !important;display:inline-flex;align-items:center}
.rd .dl-head .rd-editbtn:not(.on){border:1px solid var(--edge) !important;box-shadow:none !important;background:#151a20 !important}
.rd .dl-head .rd-editbtn{justify-content:center;box-shadow:none !important}
.rd .dl-head .rd-editbtn.on{border:1px solid var(--accent) !important;background:rgba(63,208,230,.14) !important;color:var(--accent) !important;border-color:var(--accent) !important}
.rd-new{outline:2px dashed #FFD23F !important;outline-offset:2px}
.rd-tag{position:fixed;z-index:2147483647;background:#FFD23F;color:#15171c;font:800 11px/17px system-ui,sans-serif;padding:0 6px;border-radius:9px;pointer-events:none;box-shadow:0 0 0 1px #15171c;white-space:nowrap}`

/* ---- copied verbatim: its transform ---- */
function transform(f) {
  const vis = e => e && e.getBoundingClientRect().width > 0
  const sheet = ['bid-picker', 'raptor-sheet'].map(t => document.querySelector(`[data-testid="${t}"]`)).find(vis)
  if (!sheet) return { err: 'no window' }
  sheet.classList.add('rd')
  const hd = sheet.querySelector('.bidsheet-hd')
  hd.querySelector('.when, .dt').textContent = f.date
  const tillOf = f.till || f.date.split(' ').slice(1).join(' ')
  const setTill = root => { const t = root.querySelector('[data-testid="bid-tilldate"]'); if (t) t.textContent = 'till ' + tillOf }
  setTill(sheet)
  const dayline = sheet.querySelector('[data-testid="bid-dayline"]'), rmk = sheet.querySelector('[data-testid="bid-rmk-row"]')
  const dur = sheet.querySelector('.bp-dur'), leave = sheet.querySelector('[aria-label="Which leave"]'), extra = sheet.querySelector('[data-testid="bid-extra-row"]')
  const calm = dayline?.querySelector('[data-testid="bid-dayline-calm"]'); if (calm) calm.textContent = 'No manning row is amber or red'
  if (f.dayPairs && dayline) { const pr = dayline.querySelector('.dl-pairs'); if (pr) pr.innerHTML = f.dayPairs.map(([n, v, l], i) => `<span class="dl-pairwrap">${i ? '<span class="dl-dot" aria-hidden="true">·</span>' : ''}<span class="dl-row dl-${l}"><span class="dl-name">${n}</span> <span class="dl-fig">${v}</span></span></span>`).join('') }
  sheet.querySelectorAll('[data-testid^="bid-"].lv.lit').forEach(b => b.classList.remove('lit'))
  const grant = sheet.querySelector('[data-testid="bid-oil"] .lv-code'); if (grant) grant.textContent = 'Grant OIL'
  const exBtns = [...(extra?.children || [])].filter(vis)
  const colGap = exBtns.length > 1 ? exBtns[1].getBoundingClientRect().left - exBtns[0].getBoundingClientRect().right : 8
  const litDur = (row, word) => row.querySelectorAll('button').forEach(b => { const on = b.textContent.trim() === word; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false') })
  const gridDur = (row, tail) => {
    const all = [...row.querySelectorAll('button')], by = t => all.find(b => b.textContent.trim() === t)
    const whole = by('Whole day'), am = by('AM'), pm = by('PM'), pr = row.querySelector('[data-testid="span-range"]')
    if (!whole || !am || !pm) return
    const pair = document.createElement('span'); pair.className = 'rd-ampm'; pair.append(am, pm)
    if (tail === 'range' && pr) { pr.classList.add('rd-span2'); row.replaceChildren(whole, pair, pr) }
    else if (tail === 'hours') { const ch = pm.cloneNode(false); ch.removeAttribute('data-testid'); ch.disabled = false; ch.classList.add('on', 'rd-hourchip', 'rd-span2'); ch.setAttribute('aria-pressed', 'true'); ch.innerHTML = f.PEN + '<span>10:00–15:00</span>'; row.replaceChildren(whole, pair, ch) }
    else row.replaceChildren(whole, pair)
    row.classList.add('rd-durgrid'); row.style.columnGap = colGap + 'px'
  }
  const puck = id => {
    const src = document.querySelector(`[data-testid="person-${id}"] .puck`); if (!src) return ''
    const copy = (a, b) => { const cs = getComputedStyle(a); for (const k of ['display', 'alignItems', 'gap', 'background', 'color', 'font', 'letterSpacing', 'padding', 'border', 'borderRadius', 'height', 'minWidth', 'lineHeight', 'boxShadow', 'overflow', 'whiteSpace', 'textShadow', 'margin', 'justifyContent', 'boxSizing', 'width']) b.style[k] = cs[k]; [...a.children].forEach((c, i) => copy(c, b.children[i])) }
    const c = src.cloneNode(true); copy(src, c); c.style.width = src.getBoundingClientRect().width + 'px'; c.style.flex = 'none'
    return c.outerHTML
  }
  let anchor = dayline || hd, n = 0
  for (const c of f.cards) {
    let box = c.box
    if (c.fromCell) { const gs = [...document.querySelectorAll(`[data-testid="cell-${f.who}-${f.iso}"] .c`)], g = gs.find(x => x.textContent.trim() === c.t) || gs[0]; if (g) box = [...g.classList].filter(k => /^(c|k-|s-)/.test(k)).join(' ') + ' whole' }
    const card = document.createElement('div'); card.className = 'rd-card'; card.dataset.rd = ++n
    const pucks = c.pucks ? `<span class="rd-pucks">${c.pucks.map(puck).join('')}</span>` : ''
    const ICON = {
      info: '<svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.4" r="1.45" fill="currentColor"/></svg>',
      win: '<svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-8.5 8.5M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      win3: '<svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 3.5h7v7M20.5 3.5l-9 9M18.5 14v5.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1H10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' }
    const iconBtns = !c.icons ? '' : `<span class="rd-icons">${c.icons.map(k => k === 'pen' || k === 'penOn'
      ? `<button type="button" data-fr="pen" class="ev-ctl ev-pen${k === 'penOn' ? ' fr-on' : ''}" aria-label="Change ${c.t} here">${f.PEN}</button>`
      : `<button type="button" data-fr="${k}" class="ev-ctl ev-pen" aria-label="Open ${c.t}'s own window">${ICON[k]}</button>`).join('')}</span>`
    const pen = c.icons ? iconBtns : c.editBtn ? `<button type="button" data-fr="editbtn" class="dchip rd-editbtn${c.editBtn === 'on' || c.editBtn === 'on2' ? ' on' : ''}" aria-expanded="${c.editBtn === 'on'}">${c.editBtn === 'win' ? 'Edit…' : c.editBtn === 'win2' ? 'Edit' : (c.editBtn === 'on2' || c.editBtn === 'off2') ? `Edit<svg class="rd-chev rd-chev-in" viewBox="0 0 16 16" aria-hidden="true"><path d="${c.editBtn === 'on2' ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>` : 'Edit'}</button>` : !c.pen ? '' : `<button type="button" data-fr="pen" class="ev-ctl ev-pen${c.penOn ? ' fr-on' : ''}" title="Change" aria-label="Change ${c.t}">${f.PEN}</button>`
    card.innerHTML = `<ul class="daylist flat"><li class="dl-line dl-card"><div class="dl-head" data-fr="head"><span class="leg-box dl-box" aria-hidden="true"><span class="${box}">${c.t}</span></span><div class="dl-text"><span class="dl-main">${c.main}</span>${pucks}${c.sub ? `<span class="dl-sub bp-placed">${c.sub}</span>` : ''}</div>${pen}</div></li></ul>`
    /* 1 — its note and paperwork, straight under what it is */
    if (c.rmk && rmk) { const row = rmk.cloneNode(true); row.dataset.fr = 'rmk'; setTill(row); if (c.rmkText) row.querySelector('textarea').value = c.rmkText; card.appendChild(row) }
    if (c.link) { const lr = document.createElement('div'); lr.className = 'bidsheet-row'; lr.innerHTML = `<button type="button" class="rd-link" data-fr="link">${c.link}</button>`; card.appendChild(lr) }
    /* 2 — what the buttons act on (days, people), right above the buttons */
    if (c.scope && f.CHIPS) {
      const row = document.createElement('div'); row.className = 'bidsheet-row fr-scope' + (c.scope.length === 2 ? ' two' : ''); row.dataset.fr = 'scope'; row.style.columnGap = colGap + 'px'
      const t = document.createElement('div'); t.innerHTML = f.CHIPS; const proto = t.querySelector('button')
      for (const [word, on] of c.scope) { const b = proto.cloneNode(false); b.removeAttribute('data-testid'); b.textContent = word; b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); row.appendChild(b) }
      card.appendChild(row)
    }
    /* 3 — the card's last row: decide · decide · move · delete, each always in its own column */
    if (c.acts.length) { const row = document.createElement('div'); row.className = 'bidsheet-row dl-acts bp-acts fr-acts'; row.dataset.fr = 'acts'; row.style.columnGap = colGap + 'px'; row.innerHTML = c.acts.map(a => f.ACT[a]).join(''); card.appendChild(row) }
    /* 4 — opened by the pencil: how much of the day, which kind */
    if (c.edit && dur) {
      const ed = document.createElement('div'); ed.className = 'fr-edit'; ed.dataset.fr = 'edit'
      const d2 = dur.cloneNode(true); litDur(d2, c.edit.dur); gridDur(d2, c.edit.tail); ed.append(d2)
      if (c.edit.leave && leave) { const l2 = leave.cloneNode(true); l2.querySelector(`[data-testid="bid-${c.edit.leave}"]`)?.classList.add('lit'); ed.append(l2) }
      if (c.edit.arm) { const l2 = ed.querySelector('[aria-label="Which leave"]'), b = l2?.querySelector(`[data-testid="bid-${c.edit.arm}"]`)
        if (b) { b.classList.add('armed'); if (c.edit.armFig) { const kids = [...b.children].filter(k => !k.classList.contains('lv-code')); if (kids.length) kids[kids.length - 1].textContent = c.edit.armFig } }
        const n = document.createElement('span'); n.className = 'note warn'; n.dataset.fr = 'armnote'; n.textContent = c.edit.note; n.style.display = 'block'; n.style.marginTop = '8px'; l2?.after(n) }
      if (c.edit.extra && extra) { const x2 = extra.cloneNode(true); x2.removeAttribute('data-testid'); x2.dataset.fr = 'cardextra'; ed.append(x2) }
      card.appendChild(ed)
    }
    anchor.after(card); anchor = card
  }
  /* an "Edit" in the heading takes the width of the card's last column, so it stands over Delete */
  { const col = [...sheet.querySelectorAll('.fr-acts > *:last-child')].find(vis); if (col) sheet.querySelectorAll('.rd-editbtn').forEach(b => { b.style.setProperty('width', col.getBoundingClientRect().width + 'px', 'important') }) }
  if (f.add) {
    litDur(dur, f.add.dur); gridDur(dur, 'range')
    if (f.add.amHeld) { const am = [...dur.querySelectorAll('button')].find(b => b.textContent.trim() === 'AM'); if (am) am.disabled = true; const wh = [...dur.querySelectorAll('button')].find(b => b.textContent.trim() === 'Whole day'); if (wh) wh.disabled = true }
    const zone = document.createElement('div'); zone.className = 'fr-addzone'
    if (f.add.label) { if (f.cards.length) zone.classList.add('rd-addset'); const h = document.createElement('div'); h.className = 'rd-addlbl'; h.textContent = f.add.label; zone.append(h) }
    extra.before(zone); if (f.add.keepRmk && rmk) zone.append(rmk); else rmk?.remove(); zone.append(dur, leave)
    if (f.add.arm) { const b = leave.querySelector(`[data-testid="bid-${f.add.arm}"]`); if (b) b.classList.add('armed'); const n = document.createElement('span'); n.className = 'note warn'; n.dataset.fr = 'armnote'; n.textContent = f.add.note; n.style.display = 'block'; n.style.marginTop = '8px'; leave.after(n) }
    if (f.add.leaveOff) leave.querySelectorAll('button').forEach(b => { b.disabled = true; b.classList.remove('lit') })
    /* his idea (30 Nov 26, chat 222): on a day that already holds entries the add part folds to one button; a tap opens it */
    if (f.add.fold) {
      const CHEV = up => `<svg class="rd-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="${up ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
      const h = Math.round(sheet.querySelector('.fr-acts .dchip')?.getBoundingClientRect().height || 36)
      const lbl = zone.querySelector('.rd-addlbl')
      if (f.add.fold === 'closed') {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'rd-addbtn'; b.setAttribute('aria-expanded', 'false'); b.style.height = h + 'px'
        b.innerHTML = `<span><span class="rd-plus">＋</span>${f.add.label}</span>${CHEV(false)}`
        zone.replaceChildren(b); extra.style.display = 'none'
      } else if (lbl) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'rd-addhead'; b.setAttribute('aria-expanded', 'true')
        b.innerHTML = `<span>${f.add.label}</span>${CHEV(true)}`; lbl.replaceWith(b)
      }
    }
  } else { rmk?.remove(); dur?.remove(); leave?.remove() }
  /* Auto-approve (an admin's) only while leave buttons are on show */
  if ((!f.add || f.add.fold === 'closed') && !f.cards.some(c => c.edit && c.edit.leave)) sheet.querySelector('[data-testid="bid-approve-tick"]')?.remove()
  document.querySelectorAll('td.selcell').forEach(td => td.classList.remove('selcell'))
  const cell = document.querySelector(`[data-testid="cell-${f.who}-${f.iso}"]`); cell?.classList.add('selcell')
  const sr = sheet.getBoundingClientRect()
  return { ok: true, height: Math.round(sr.height), top: Math.round(sr.top), over: sheet.scrollWidth - sheet.clientWidth,
    spill: [...sheet.querySelectorAll('button, .puck, .dl-main, .dl-sub, textarea, .note')].filter(e => vis(e) && (e.getBoundingClientRect().right > sr.right - 1 || e.scrollWidth > e.clientWidth + 1)).map(e => (e.textContent || e.className).trim().slice(0, 24)) }
}

/* ---- copied verbatim: its marking and clipping ---- */
async function markList(p, list) {
  return p.evaluate(list => {
    document.querySelectorAll('.rd-tag').forEach(t => t.remove()); document.querySelectorAll('.rd-new').forEach(e => e.classList.remove('rd-new'))
    const missing = []
    for (const [sel, text, side] of list) {
      const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) { missing.push(sel); continue }
      e.classList.add('rd-new')
      const r = e.getBoundingClientRect(), t = document.createElement('span'); t.className = 'rd-tag'; t.textContent = text; document.body.appendChild(t)
      const tw = t.getBoundingClientRect().width
      if (side === 't') { t.style.left = Math.max(2, r.left - tw / 2) + 'px'; t.style.top = Math.max(2, r.top - 9) + 'px'; continue }
      const right = side === 'r' || r.left - tw - 4 < 2
      t.style.left = (right ? Math.min(innerWidth - tw - 2, r.right + 4) : r.left - tw - 4) + 'px'
      t.style.top = Math.max(2, r.top + r.height / 2 - 9) + 'px'
    }
    return missing
  }, list)
}
async function clip(p, file, sels) {
  await sleep(300)
  const box = await p.evaluate(sels => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).concat([...document.querySelectorAll('.rd-tag')])
      .filter(e => e && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().bottom > 0 && e.getBoundingClientRect().top < innerHeight)
    if (!els.length) return null
    const rs = els.map(e => e.getBoundingClientRect()), pad = 12
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - pad), y = Math.max(0, Math.min(...rs.map(r => r.top)) - pad)
    return { x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + pad) - x, height: Math.min(innerHeight, Math.max(...rs.map(r => r.bottom)) + pad) - y }
  }, sels)
  const name = `${file}-${PHONE ? 'phone' : 'desktop'}.png`
  if (!box) { console.log('  NO PICTURE', name); return }
  await p.screenshot({ path: path.join(IMG, name), clip: box })
  console.log('  picture', name, Math.round(box.width) + 'x' + Math.round(box.height))
}

/* added for this page: the app's refusal look in the day window — the "Blocked" note's grey panel, edge and words with only
   its drawn no-entry sign red (ui/scheduler/28-blocked.css .bk-sign; leavewar/ui/balances.css .bp-err.bp-blocked), set in the
   window's flow where the amber line stands, instead of hanging from a box */
const CSS2 = `
.rd .rd-refuse{display:flex;align-items:flex-start;gap:7px;margin-top:8px;padding:5px 8px;border-radius:7px;background:var(--panel-2, #1A1F26);border:1px solid var(--edge-2, #2F3742);color:var(--ink-2, #B6C0CB);font:600 12px/1.3 system-ui;text-align:left}
.rd .rd-refuse .bk-words{min-width:0}
.q33{display:flex;gap:28px;align-items:flex-start;padding:22px 16px 14px;background:#0b0f14;width:max-content}
.q33 figure{margin:0;display:flex;flex-direction:column;gap:8px}
.q33 .lbl{align-self:flex-start;background:#FFD23F;color:#15171c;font:800 12px/18px system-ui,sans-serif;padding:0 7px;border-radius:9px;box-shadow:0 0 0 1px #15171c}
.q33 img{display:block;border-radius:10px}`

/* after the copied transform: a refusal line under the add part's leave buttons, and a Document chip in a card's remarks row */
function extras(f) {
  const sheet = document.querySelector('[data-testid="bid-picker"].rd, [data-testid="raptor-sheet"].rd')
  if (!sheet) return 'no window'
  if (f.add && f.add.refuse) {
    const leave = sheet.querySelector('.fr-addzone [aria-label="Which leave"]')
    const n = document.createElement('div'); n.className = 'rd-refuse'; n.dataset.fr = 'refnote'; n.setAttribute('role', 'alert')
    const s = document.createElement('span'); s.className = 'bk-sign'; s.setAttribute('aria-hidden', 'true')
    const t = document.createElement('span'); t.className = 'bk-words'; t.textContent = f.add.refuse.note
    n.append(s, t); leave?.after(n)
  }
  f.cards.forEach((c, i) => {
    const list = c.docs || (c.doc ? [c.doc] : [])
    if (!list.length) return
    const row = sheet.querySelector(`.rd-card[data-rd="${i + 1}"] [data-fr="rmk"]`)
    const fld = row && row.querySelector('.docfield'); if (!fld) return
    /* the built window's own rule: with a file attached, the files take a line under the box (bidpicker.css .has-docs) */
    if (f.ownLine) { const w = row.matches('.bp-words') ? row : row.querySelector('.bp-words'); (w || row).classList.add('has-docs') }
    const btn = fld.querySelector('.docbtn')
    if (c.docCount) {
      /* one chip: the medical card's page drawing (MedicalView.tsx DocMark) and the number; a tap opens all of them */
      const chip = document.createElement('span'); chip.className = 'docchip'; chip.title = list.join(', ')
      chip.innerHTML = `<button type="button" class="docname docopen" style="display:inline-flex;align-items:center;gap:5px;max-width:none"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>${list.length} documents</button>`
      fld.insertBefore(chip, btn)
    } else {
      for (const d of list) {
        /* f.midCut: the name cut in its middle so its ending (".pdf", ".jpg") stays — the recommendation drawn */
        const dot = d.lastIndexOf('.'), ext = dot > 0 ? d.slice(dot) : ''
        const shown = f.midCut && d.length > 22 ? d.slice(0, 16).trimEnd() + '…' + d.slice(dot > 0 ? Math.max(dot - 4, 17) : -4) : d
        const chip = document.createElement('span'); chip.className = 'docchip'; chip.title = d
        chip.innerHTML = `<button type="button" class="docname docopen"${f.midCut ? ' style="max-width:none"' : ''}>${shown}</button><button type="button" class="docdel" aria-label="Remove ${d}">✕</button>`
        void ext
        fld.insertBefore(chip, btn)
      }
    }
    if (btn) { btn.classList.add('has'); const w = btn.querySelector('span'); if (w) w.textContent = 'Add' }
  })
  const sr = sheet.getBoundingClientRect(), vis = e => e && e.getBoundingClientRect().width > 0
  return 'spill: ' + JSON.stringify([...sheet.querySelectorAll('button, .dl-main, .dl-sub, textarea, .note, .rd-refuse, .docchip')].filter(e => vis(e) && (e.getBoundingClientRect().right > sr.right - 1 || e.scrollWidth > e.clientWidth + 1)).map(e => (e.textContent || e.className).trim().slice(0, 24)))
}
/* Q29 — the real window after a real range write; only its Duration row laid out as the drawings lay it (whole · AM PM · range) */
function restyleRange() {
  const sheet = document.querySelector('[data-testid="bid-picker"]'); if (!sheet) return 'no window'
  sheet.classList.add('rd')
  const row = sheet.querySelector('.bp-dur'), extra = sheet.querySelector('[data-testid="bid-extra-row"]')
  const ex = [...(extra?.children || [])].filter(e => e.getBoundingClientRect().width > 0)
  const gap = ex.length > 1 ? ex[1].getBoundingClientRect().left - ex[0].getBoundingClientRect().right : 8
  const all = [...row.querySelectorAll('button')], by = t => all.find(b => b.textContent.trim() === t)
  const whole = by('Whole day'), am = by('AM'), pm = by('PM'), pr = row.querySelector('[data-testid="span-range"]')
  if (whole && am && pm && pr) { const pair = document.createElement('span'); pair.className = 'rd-ampm'; pair.append(am, pm); pr.classList.add('rd-span2'); row.replaceChildren(whole, pair, pr); row.classList.add('rd-durgrid'); row.style.columnGap = gap + 'px' }
  return document.querySelector('[data-testid="span-note"]')?.textContent || 'NO LINE'
}
async function sight(p, f) {
  /* the tapped day kept in sight just above the window (draw-final's step) */
  await p.evaluate(f => {
    const cell = document.querySelector(`[data-testid="cell-${f.who}-${f.iso}"]`)
    const sheet = ['bid-picker', 'raptor-sheet'].map(t => document.querySelector(`[data-testid="${t}"]`)).find(e => e && e.getBoundingClientRect().width > 0)
    if (!cell || !sheet) return
    let frame = sheet
    for (let e = sheet.parentElement, i = 0; e && i < 5; e = e.parentElement, i++) { const q = e.getBoundingClientRect(); if (q.width > 0 && q.top < frame.getBoundingClientRect().top - 0.5 && q.height < innerHeight - 20) frame = e }
    const fr = frame.getBoundingClientRect(), cr = cell.getBoundingClientRect()
    if (cr.right < fr.left || cr.left > fr.right) return
    const delta = Math.round(cr.bottom - (fr.top - 12)); if (delta <= 0) return
    if (!document.getElementById('rdSpacer')) { const s = document.createElement('div'); s.id = 'rdSpacer'; s.style.height = '700px'; document.body.appendChild(s) }
    scrollBy(0, delta)
  }, f)
}
const PART = {}
async function partShot(p) {
  const box = await p.evaluate(() => {
    const els = ['.fr-addzone [aria-label="Which leave"]', '[data-fr="refnote"]', '[data-fr="armnote"]'].flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!els.length) return null
    const rs = els.map(e => e.getBoundingClientRect()), pad = 10, padY = 5
    const x = Math.min(...rs.map(r => r.left)) - pad, y = Math.min(...rs.map(r => r.top)) - padY
    return { x, y, width: Math.max(...rs.map(r => r.right)) + pad - x, height: Math.max(...rs.map(r => r.bottom)) + padY - y }
  })
  return box ? p.screenshot({ clip: box }) : null
}
let CHIPS = null
async function draw(p, f0) {
  const f = { ...f0, ACT, PEN, CHIPS }
  try {
    await tap(p, f.who, BASE); await reach(p, f.who, f.iso)
    const r = await p.evaluate(transform, f); if (!r.ok) throw new Error(JSON.stringify(r))
    const x = await p.evaluate(extras, f)
    await sight(p, f)
    console.log(`${f.id}:`, JSON.stringify(r), x)
    const sels = ['[data-testid="bid-picker"]', '[data-testid="raptor-sheet"]', `[data-testid="cell-${f.who}-${f.iso}"]`]
    const miss = await markList(p, f.marks || []); if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, f.id, sels); await markList(p, [])
    await clip(p, f.id + '-clean', sels)
    if (f.part) PART[f.part] = await partShot(p)
  } catch (e) { console.log('  FAILED', f.id, String(e.message || e).split('\n')[0]) }
  await closeAll(p)
}
async function q29(p) {
  try {
    await tap(p, CUT, '2026-12-09')
    await press(p, '[data-testid="span-range"]'); await sleep(600)
    await press(p, '[data-testid="span-day-2026-12-12"]'); await sleep(600)
    await press(p, '[data-testid="bid-picker"] [data-testid="bid-LL"]'); await sleep(1200)
    const said = await p.evaluate(restyleRange)
    console.log('q29-range-skips-day: the app said:', said)
    const sels = ['[data-testid="bid-picker"] .bp-dur', '[data-testid="bid-leave-grid"]']
    const miss = await markList(p, [['[data-testid="span-note"]', '1', 'r'], ['[data-testid="span-day-2026-12-10"]', '2', 't']]); if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, 'q29-range-skips-day', sels); await markList(p, [])
    await clip(p, 'q29-range-skips-day-clean', sels)
    /* and the row it wrote, read off the grid: which of 9–12 Dec now hold what */
    console.log('  grid:', await p.evaluate(() => ['09', '10', '11', '12'].map(d => d + ':' + (document.querySelector(`[data-testid="cell-psy-2026-12-${d}"]`)?.textContent.trim() || '-')).join(' ')))
  } catch (e) { console.log('  FAILED q29', String(e.message || e).split('\n')[0]) }
  await closeAll(p)
}
const pngW = b => b.readUInt32BE(16)
async function q33(browser) {
  if (!PART.refusal || !PART.amber) { console.log('  q33: a part is missing'); return }
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 })
  const p = await ctx.newPage()
  const fig = (lbl, b) => `<figure><span class="lbl">${lbl}</span><img src="data:image/png;base64,${b.toString('base64')}" style="width:${pngW(b) / 2}px"></figure>`
  await p.setContent(`<!doctype html><html><body style="margin:0;background:#0b0f14"><style>${CSS2}</style><div class="q33" id="q33">${fig('1 · Refused: no second tap', PART.refusal)}${fig('2 · Amber: tap again', PART.amber)}</div></body></html>`)
  await sleep(300)
  const name = `q33-refusal-beside-amber-${PHONE ? 'phone' : 'desktop'}.png`
  await p.locator('#q33').screenshot({ path: path.join(IMG, name) })
  console.log('  picture', name)
  await ctx.close()
}
const fileIn = (p, o) => p.evaluate(o => window.fileInput(o), o)
async function openDecember(p) {
  await press(p, '[data-testid="open-chip"]'); await p.waitForSelector('[data-testid="open-dates"]')
  if ((await p.locator('[data-testid="od-month-2026-12"]').getAttribute('aria-pressed')) !== 'true') { await press(p, '[data-testid="od-month-2026-12"]'); await sleep(500) }
  await press(p, '[data-testid="open-dates-close"]'); await sleep(400)
}
/* world 1: Q21, Q22 (Cutter's OML, Wed 11 Nov), Q27 (his AM LL "Dentist" and PM OL "Flight 6pm", Tue 1 Dec), Q28 (his
   whole-day LL, Tue 8 Dec), Q29 (his OL on Thu 10 Dec, a range 9–12 Dec picked on the Wednesday — drawn last: it writes) */
async function world1(p) {
  await signIn(p, 'ad', 'a'); await toWar(p); await openDecember(p)
  await fileIn(p, { person: CUT, date: 'Nov 11', yr: 2026, type: 'OML', remarks: '', allday: true })
  await fileIn(p, { person: CUT, date: 'Dec 1', yr: 2026, type: 'LL', remarks: 'Dentist', allday: false, half: 'am', s: 0, e: 720 })
  await fileIn(p, { person: CUT, date: 'Dec 1', yr: 2026, type: 'OL', remarks: 'Flight 6pm', allday: false, half: 'pm', s: 721, e: 1439 })
  await fileIn(p, { person: CUT, date: 'Dec 8', yr: 2026, type: 'LL', remarks: '', allday: true })
  await fileIn(p, { person: CUT, date: 'Dec 10', yr: 2026, type: 'OL', remarks: '', allday: true })
  await sleep(1500)
}
/* world 2: Q30 (Cutter's course Mon 7 – Thu 10 Dec, his AM CCL Wed 9 Dec), Q31 (a course for Cutter, Ghost and Dash on Mon
   21 Dec, Ghost's own AM LL that day), Q32 (Ranger's LL 08:00–10:00 and OL 10:00–11:00, Tue 8 Dec) */
async function world2(p) {
  await signIn(p, 'ad', 'a'); await toWar(p); await openDecember(p)
  await fileIn(p, { person: CUT, date: 'Dec 7', endDate: 'Dec 10', yr: 2026, type: 'CSE', remarks: '', allday: true })
  await fileIn(p, { person: CUT, date: 'Dec 9', yr: 2026, type: 'CCL', remarks: '', allday: false, half: 'am', s: 0, e: 720 })
  await fileIn(p, { person: GHOST, date: 'Dec 21', yr: 2026, type: 'LL', remarks: '', allday: false, half: 'am', s: 0, e: 720 })
  await fileIn(p, { people: [{ p: CUT }, { p: GHOST }, { p: DASH }], date: 'Dec 21', yr: 2026, type: 'CSE', remarks: '', allday: true })
  await fileIn(p, { person: RAN, date: 'Dec 8', yr: 2026, type: 'LL', remarks: '', allday: false, s: 480, e: 600 })
  await fileIn(p, { person: RAN, date: 'Dec 8', yr: 2026, type: 'OL', remarks: '', allday: false, s: 600, e: 660 })
  await sleep(1500)
  /* the day buttons' own look, from the real window of the course of several days */
  await tap(p, CUT, '2026-12-07')
  CHIPS = await p.evaluate(() => {
    const all = [...document.querySelectorAll('[data-testid="bid-picker"] button')].find(b => /^All \d+ days$/.test(b.textContent.trim()))
    if (!all) return null
    const nx = all.nextElementSibling
    return all.outerHTML + (nx && nx.tagName === 'BUTTON' ? nx.outerHTML : '')
  })
  console.log('  chips:', CHIPS ? CHIPS.slice(0, 200) : 'NOT FOUND')
  console.log('  cells:', await p.evaluate(() => ['cell-psy-2026-12-07', 'cell-psy-2026-12-09', 'cell-psy-2026-12-21', 'cell-riddler-2026-12-21', 'cell-bane-2026-12-08'].map(t => t + '=' + (document.querySelector(`[data-testid="${t}"]`)?.textContent.trim() || '-')).join(' ')))
  await closeAll(p)
}
const browser = await PW.chromium.launch()
const mk = () => browser.newContext(PHONE
  ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
  : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
const errs = []
const watch = p => { p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)) }
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null
const want = id => !ONLY || ONLY.some(k => id.startsWith(k))
try {
  if (FRAMES.some(f => f.w === 1 && want(f.id)) || want('q29') || want('q33')) {
    const ctx = await mk(); const p = await ctx.newPage(); watch(p)
    await world1(p); await p.addStyleTag({ content: CSS + CSS2 })
    console.log('  cells:', await p.evaluate(() => ['cell-psy-2026-11-11', 'cell-psy-2026-12-01', 'cell-psy-2026-12-08', 'cell-psy-2026-12-10'].map(t => t + '=' + (document.querySelector(`[data-testid="${t}"]`)?.textContent.trim() || '-')).join(' ')))
    for (const f of FRAMES.filter(f => f.w === 1 && (want(f.id) || (want('q33') && f.part)))) await draw(p, f)
    if (want('q29')) await q29(p)
    await ctx.close()
  }
  if (FRAMES.some(f => f.w === 2 && want(f.id))) {
    const ctx = await mk(); const p = await ctx.newPage(); watch(p)
    await world2(p); await p.addStyleTag({ content: CSS + CSS2 })
    for (const f of FRAMES.filter(f => f.w === 2 && f.role === 'ad' && want(f.id))) await draw(p, f)
    await p.close()
    if (FRAMES.some(f => f.w === 2 && f.role === 'us' && want(f.id))) {
      const p2 = await ctx.newPage(); watch(p2)
      await signIn(p2, 'us', 'us'); await toWar(p2); await p2.addStyleTag({ content: CSS + CSS2 })
      for (const f of FRAMES.filter(f => f.w === 2 && f.role === 'us' && want(f.id))) await draw(p2, f)
      await p2.close()
    }
    await ctx.close()
  }
  if (want('q33')) await q33(browser)
  console.log('DONE')
} catch (e) { console.log('FAILED', e.message.split('\n')[0]) }
finally { console.log('errors:', errs.length, errs.slice(0, 6)); await browser.close() }
