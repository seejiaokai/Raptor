// 29 Nov 26 — a fresh helper's from-scratch layout of the Leave War's day window and drag window, drawn on the REAL app
// (this folder's existing build served on 127.0.0.1:4188). Nothing under raptor-port/src changes: the real window is
// opened and its own parts are moved, cloned and re-ordered with the app's own classes — the approach of
// ../2026-11-28-day-window-more/draw-more.mjs (helpers copied from it, not imported: it draws on import).
// Run from raptor-port/, one size a process:  node docs/mock/2026-11-29-war-window-fresh/draw-fresh.mjs --size p|d --url http://127.0.0.1:4188/
process.env.RC_LIB = '1'
import path from 'node:path'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const R = await import('../2026-11-27-war-window-states/rollcall-today.mjs')
const { PW, PHONE, sleep, press, tap, reach, closeAll, signIn, toWar, CUT, RAN } = R
const GHOST = 'riddler', DASH = 'spaceman'
const IMG = path.join(HERE, 'img-final')
mkdirSync(IMG, { recursive: true })
const BASE = '2026-12-31'
const STAMP = 'Fri 27 Nov, 12:46'
const PEN = '<svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)" fill="currentColor"><rect x="8.5" y="1" width="7" height="4.6" rx="2.4"/><rect x="8.5" y="6.4" width="7" height="12.2" rx=".3"/><path d="M8.5 19.4h7l-2.6 3.1a1.2 1.2 0 0 1-1.8 0Z"/></g></svg>'
const TICK = '<svg class="dk-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const CROSS = '<svg class="dk-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
const ACT = {
  '': '<span class="fr-gap" aria-hidden="true"></span>',
  approve: `<button class="dchip dk-b dk-a">${TICK}Approve</button>`, refuse: `<button class="dchip dk-b dk-r">${CROSS}Refuse</button>`,
  approved: `<button class="dchip dk-b dk-a on dk-ring">${TICK}Approved</button>`, refuseOff: `<button class="dchip dk-b dk-r dk-off">${CROSS}Refuse</button>`,
  approveOff: `<button class="dchip dk-b dk-a dk-off">${TICK}Approve</button>`, refused: `<button class="dchip dk-b dk-r on dk-ring">${CROSS}Refused</button>`,
  move: '<button class="dchip move"><span class="mvarr" aria-hidden="true">⇄</span>Move</button>', del: '<button class="dchip del">Delete</button>', edit: '<button class="dchip">Edit…</button>' }
const PLACED = who => `<span class="bp-placedline">Placed by <b>${who}</b> · ${STAMP}</span>`
const OILSUB = '<span class="bp-placedline">Weekend det · given by Saber</span>'

const STAMP2 = 'Fri 27 Nov, 14:05'
const DECIDED = (who, word, by) => `<span class="bp-placedline">Placed by <b>${who}</b> · ${STAMP} · ${word} by <b>${by}</b> · ${STAMP2}</span>`
const LL = 'c k-ll s-a whole'
const ONE = { dur: 'Whole day', leave: 'LL', tail: 'range' }
const LL_PEND = { box: 'c k-ll s-w whole', t: 'LL', main: 'Pending · Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['approve', 'refuse', 'move', 'del'], rmk: true, edit: ONE }
const FO_AWARD = { box: 'c k-oil s-a whole', t: 'FO', main: 'OIL award · a day', pucks: ['psy'], sub: OILSUB, acts: ['', '', 'edit', 'del'] }
const HOURS = { dur: '', leave: 'LL', tail: 'hours' }
const BUSY = [['Available P', '22.5', 'red'], ['IP', '2', 'amber'], ['WSO', '3', 'amber'], ['Flight lead', '4', 'amber']]
const GHOST5 = { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['riddler'], sub: PLACED('Hex'), acts: ['approved', 'refuseOff', 'move', 'del'], rmk: true, scope: [['All 5 days', 1], ['Wed 16', 0]], edit: { dur: 'AM', leave: 'LL' } }

const FRAMES = [
  { id: 'd01-empty-day', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'p', add: { dur: 'Whole day', keepRmk: true }, cards: [], marks: [['.fr-addzone .rd-span2', '1', 't']] },
  { id: 'd02-pending', role: 'ad', who: CUT, iso: '2026-12-02', date: 'Wed 2 Dec', sizes: 'pd',
    cards: [{ ...LL_PEND, rmkText: 'Sister’s wedding' }], marks: [['[data-fr="rmk"]', '1', 't'], ['[data-fr="acts"]', '2', 't'], ['[data-fr="edit"]', '3', 't']] },
  { id: 'd03-inputs-leave', role: 'ad', who: CUT, iso: '2026-12-09', date: 'Wed 9 Dec', sizes: 'p',
    cards: [{ box: LL, t: 'LL', main: 'Approved · Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], rmk: true, edit: ONE }], marks: [['[data-fr="acts"]', '1', 't']] },
  { id: 'd04-morning-afternoon-free', role: 'ad', who: CUT, iso: '2026-12-16', date: 'Wed 16 Dec', sizes: 'pd', add: { dur: 'PM', amHeld: true },
    cards: [{ box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], rmk: true, edit: { dur: 'AM', leave: 'LL', tail: 'range' } }],
    marks: [['[data-fr="edit"]', '1', 't'], ['.fr-addzone', '2', 't']] },
  { id: 'd05-several-days', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', sizes: 'p',
    cards: [GHOST5], marks: [['[data-fr="scope"]', '1', 't'], ['[data-fr="edit"] .rd-durgrid', '2', 't']] },
  { id: 'd06-hours-several-days', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', sizes: 'p',
    cards: [{ box: LL, t: 'LL', main: 'Approved', pucks: ['riddler'], sub: PLACED('Ghost'), acts: ['', '', 'move', 'del'], rmk: true, scope: [['All 5 days', 1], ['Wed 16', 0]], edit: HOURS }],
    marks: [['[data-fr="scope"]', '1', 't'], ['.rd-hourchip', '2', 't']] },
  { id: 'd07-member-hours', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', sizes: 'p',
    cards: [{ box: LL, t: 'LL', main: 'Approved', pucks: ['bane'], sub: PLACED('Ranger'), acts: ['', '', 'move', 'del'], rmk: true, edit: HOURS }], marks: [['.rd-hourchip', '1', 't']] },
  { id: 'd08-admin-hours', role: 'ad', who: CUT, iso: '2026-12-22', date: 'Tue 22 Dec', sizes: 'p',
    cards: [{ box: LL, t: 'LL', main: 'Approved', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], rmk: true, edit: HOURS }], marks: [['.rd-hourchip', '1', 't']] },
  { id: 'd09-group', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', sizes: 'pd',
    cards: [{ box: LL, t: 'LL', main: 'Approved · Whole day', pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['', '', 'move', 'del'], pen: true, rmk: true, rmkText: 'Family trip', scope: [['3 pax', 1], ['Cutter', 0]], edit: ONE }],
    marks: [['[data-fr="scope"]', '1', 't'], ['[data-fr="pen"]', '2']] },
  { id: 'd10-group-hours-days', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', till: '23 Dec', sizes: 'p',
    cards: [{ box: LL, t: 'LL', main: 'Approved', pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['', '', 'move', 'del'], pen: true, rmk: true, rmkText: 'Family trip', scope: [['3 pax', 1], ['Cutter', 0], ['All 3 days', 1], ['Mon 21', 0]], edit: HOURS }],
    marks: [['[data-fr="scope"]', '1', 't'], ['.rd-hourchip', '2', 't']] },
  { id: 'd11-oil-and-bid', role: 'ad', who: CUT, iso: '2026-12-18', date: 'Fri 18 Dec', sizes: 'p',
    cards: [FO_AWARD, LL_PEND], marks: [['.rd-card[data-rd="1"] [data-fr="acts"]', '1', 't'], ['.rd-card[data-rd="2"] [data-fr="acts"]', '2', 't']] },
  { id: 'd12-od-and-oil', role: 'ad', who: CUT, iso: '2026-12-11', date: 'Fri 11 Dec', sizes: 'p', add: { dur: 'Whole day' },
    cards: [{ fromCell: true, t: 'OD', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }, FO_AWARD],
    marks: [['.rd-card[data-rd="1"] [data-fr="pen"]', '1']] },
  { id: 'd13-course-add', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'p', add: { dur: 'Whole day' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }],
    marks: [['[data-fr="pen"]', '1'], ['.fr-addzone', '2', 't']] },
  { id: 'd14-oil-earned', role: 'ad', who: CUT, iso: '2026-12-12', date: 'Sat 12 Dec', sizes: 'p',
    cards: [{ box: 'c k-oil s-a whole', t: 'FO*', main: 'OIL earned · a day', pucks: ['psy'], sub: '<span class="bp-placedline">Worked 08:00–16:30 · from the published schedule</span>', acts: [], link: 'Show on the schedule ›' }],
    marks: [['[data-fr="link"]', '1', 'r']] },
  { id: 'd15-refused', role: 'ad', who: CUT, iso: '2026-12-23', date: 'Wed 23 Dec', sizes: 'p',
    cards: [{ fromCell: true, box: 'c k-ll s-r whole', t: 'LL', main: 'Refused · Whole day', pucks: ['psy'], sub: DECIDED('Cutter', 'Refused', 'Hex'), acts: ['approveOff', 'refused', 'move', 'del'], rmk: true, edit: ONE }],
    marks: [['[data-fr="acts"]', '1', 't']] },
  { id: 'd16-busy-day', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', sizes: 'p', dayPairs: BUSY,
    cards: [GHOST5], marks: [['[data-testid="bid-dayline"]', '1', 't']] },
  { id: 'd17-drag-days', role: 'ad', who: GHOST, iso: '2026-12-14', drag: [GHOST, '2026-12-14', GHOST, '2026-12-16'], sizes: 'p', cards: [], marks: [['[data-testid="sel-actions"]', '1', 't']] },
  { id: 'd18-drag-people', role: 'ad', who: DASH, iso: '2026-12-14', drag: [DASH, '2026-12-14', GHOST, '2026-12-15'], sizes: 'pd', cards: [], marks: [['[data-testid="sel-actions"]', '1', 't']] },
  /* 30 Nov 26, chat 222 — his "draw add for pm" and "there can be more inputs, like 3": no block numbers; the add part
     alone gets a small heading naming its action, set apart from the cards (the recommendation put to him) */
  { id: 'd19-add-for-pm', role: 'ad', who: CUT, iso: '2026-12-16', date: 'Wed 16 Dec', sizes: 'pd', add: { dur: 'PM', amHeld: true, label: 'Add for PM' },
    cards: [{ box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], rmk: true, edit: { dur: 'AM', leave: 'LL', tail: 'range' } }],
    marks: [['.rd-addlbl', '1', 'r']] },
  { id: 'd20-three-entries', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', amHeld: true, label: 'Add for PM' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }, FO_AWARD,
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], rmk: true, edit: { dur: 'AM', leave: 'LL', tail: 'range' } }],
    marks: [['.rd-card[data-rd="1"] [data-fr="head"]', '1'], ['.rd-card[data-rd="2"] [data-fr="head"]', '2'], ['.rd-card[data-rd="3"] [data-fr="head"]', '3'], ['.rd-addlbl', '4', 'r']] },
  /* his "Then the other inputs buttons will be closed. until we click edit again." (30 Nov 26) — the reading put to him:
     a placed card's Duration row and leave buttons closed behind its pencil, only the add part's open */
  { id: 'd22-three-closed', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', amHeld: true, label: 'Add for PM' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }, FO_AWARD,
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }],
    marks: [['.rd-card[data-rd="3"] [data-fr="pen"]', '1'], ['.rd-addlbl', '2', 'r']] },
  { id: 'd23-am-closed', role: 'ad', who: CUT, iso: '2026-12-16', date: 'Wed 16 Dec', sizes: 'pd', add: { dur: 'PM', amHeld: true, label: 'Add for PM' },
    cards: [{ box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }],
    marks: [['[data-fr="pen"]', '1'], ['.rd-addlbl', '2', 'r']] },
  /* his idea, drawn: the add part folded on a day that holds entries (closed), then opened by a tap */
  { id: 'd24-add-folded', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }, FO_AWARD,
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }],
    marks: [['.rd-addbtn', '1', 't']] },
  { id: 'd25-add-opened', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'p', add: { dur: 'PM', label: 'Add', fold: 'open' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }, FO_AWARD,
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }],
    marks: [['.rd-addhead', '1', 't']] },
  /* his "Is it actually add for PM or just + Add … a full day input that doesnt clashes" — Whole day picked: only the leave
     buttons (they would clash with the morning's leave) are greyed; a course, OD, OIL award and the rest stay live */
  { id: 'd28-whole-day-picked', role: 'ad', who: CUT, iso: '2026-12-16', date: 'Wed 16 Dec', sizes: 'p', add: { dur: 'Whole day', label: 'Add', fold: 'open', leaveOff: true },
    cards: [{ box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }],
    marks: [['.fr-addzone [aria-label="Which leave"]', '1', 't'], ['[data-testid="bid-extra-row"]', '2', 't']] },
  /* his "What if i want to go back to LL to change the input?" (30 Nov 26) — its pencil opens its own buttons, lit; Add folds shut */
  { id: 'd29-change-ll', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }, FO_AWARD,
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, penOn: true, rmk: true, edit: { dur: 'AM', leave: 'LL', tail: 'range' } }],
    marks: [['.rd-card[data-rd="3"] [data-fr="pen"]', '1'], ['.rd-card[data-rd="3"] [data-fr="edit"]', '2', 't'], ['.rd-addbtn', '3', 't']] },
  /* his "that edit pencil is used to open up the inputs window … Should we have an edit button instead" (30 Nov 26):
     a plain leave's card carries an "Edit" word button (lit while open); the pencil stays for the entries whose own window it opens */
  { id: 'd30-edit-closed', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }, FO_AWARD,
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'off', rmk: true }],
    marks: [['.rd-card[data-rd="1"] [data-fr="pen"]', '1'], ['.rd-card[data-rd="3"] [data-fr="editbtn"]', '2']] },
  { id: 'd31-edit-open', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }, FO_AWARD,
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'on', rmk: true, edit: { dur: 'AM', leave: 'LL', tail: 'range' } }],
    marks: [['.rd-card[data-rd="3"] [data-fr="editbtn"]', '1'], ['.rd-card[data-rd="3"] [data-fr="edit"]', '2', 't'], ['.rd-addbtn', '3', 't']] },
  { id: 'd32-pending-edit', role: 'ad', who: CUT, iso: '2026-12-02', date: 'Wed 2 Dec', sizes: 'p', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ ...LL_PEND, main: 'Pending · AM', rmkText: 'Sister’s wedding', edit: undefined, editBtn: 'off' }],
    marks: [['[data-fr="editbtn"]', '1'], ['[data-fr="acts"]', '2', 't']] },
  /* his "Why would cse get the edit icon why LL has the edit text?" (30 Nov 26): one word, one place on every card —
     "Edit" opens the entry's buttons in place, "Edit…" opens its own window (the dots the OIL award's button already wears) */
  { id: 'd33-edit-same', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'win', rmk: true }, { ...FO_AWARD, editBtn: 'win', acts: ['', '', '', 'del'] },
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'off', rmk: true }],
    marks: [['.rd-card[data-rd="1"] [data-fr="editbtn"]', '1'], ['.rd-card[data-rd="2"] [data-fr="editbtn"]', '2'], ['.rd-card[data-rd="3"] [data-fr="editbtn"]', '3']] },
  { id: 'd34-edit-same-open', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'p', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'win', rmk: true }, { ...FO_AWARD, editBtn: 'win', acts: ['', '', '', 'del'] },
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'on', rmk: true, edit: { dur: 'AM', leave: 'LL', tail: 'range' } }],
    marks: [['.rd-card[data-rd="3"] [data-fr="editbtn"]', '1'], ['.rd-card[data-rd="3"] [data-fr="edit"]', '2', 't']] },
  /* his "So how would the app behave … The edit icon becomes edit?" (30 Nov 26): "＋ Add" opened — every card's Edit unchanged */
  { id: 'd35-edit-same-add-open', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'p', add: { dur: 'PM', label: 'Add', fold: 'open' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'win', rmk: true }, { ...FO_AWARD, editBtn: 'win', acts: ['', '', '', 'del'] },
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'off', rmk: true }],
    marks: [['.rd-addhead', '1', 't']] },
  /* his "I think u got edit... and edit function opposite?" (30 Nov 26): the dots dropped — a plain "Edit" opens the entry's
     own window; "Edit ⌄" (the arrow "＋ Add" wears) opens the leave's buttons right here, "Edit ⌃" lit while open */
  { id: 'd36-edit-arrow', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'win2', rmk: true }, { ...FO_AWARD, editBtn: 'win2', acts: ['', '', '', 'del'] },
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'off2', rmk: true }],
    marks: [['.rd-card[data-rd="1"] [data-fr="editbtn"]', '1'], ['.rd-card[data-rd="2"] [data-fr="editbtn"]', '2'], ['.rd-card[data-rd="3"] [data-fr="editbtn"]', '3'], ['.rd-addbtn', '4', 't']] },
  { id: 'd37-edit-arrow-open', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'win2', rmk: true }, { ...FO_AWARD, editBtn: 'win2', acts: ['', '', '', 'del'] },
      { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], editBtn: 'on2', rmk: true, edit: { dur: 'AM', leave: 'LL', tail: 'range' } }],
    marks: [['.rd-card[data-rd="3"] [data-fr="editbtn"]', '1'], ['.rd-card[data-rd="3"] [data-fr="edit"]', '2', 't']] },
  /* his "Why don't we have 2 icons instead? i for input then edit icon which is a pencil?" (30 Nov 26): two icons, each one
     job — the pencil opens a leave's buttons in place; the second icon opens the entry's own window. A: his ⓘ (already the
     schedule's "Info only" mark); B: a window icon. Set-hours leave carries both. */
  ...[['A', 'info'], ['B', 'win'], ['C', 'win3']].flatMap(([o, k]) => [
    { id: `d38${o}-two-icons`, role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
      cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: [k], rmk: true }, { ...FO_AWARD, icons: [k], acts: ['', '', '', 'del'] },
        { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: ['pen'], rmk: true }],
      marks: [['.rd-card[data-rd="1"] [data-fr="' + k + '"]', '1'], ['.rd-card[data-rd="2"] [data-fr="' + k + '"]', '2'], ['.rd-card[data-rd="3"] [data-fr="pen"]', '3']] },
    { id: `d39${o}-pencil-open`, role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'p', add: { dur: 'PM', label: 'Add', fold: 'closed' },
      cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: [k], rmk: true }, { ...FO_AWARD, icons: [k], acts: ['', '', '', 'del'] },
        { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: ['penOn'], rmk: true, edit: { dur: 'AM', leave: 'LL', tail: 'range' } }],
      marks: [['.rd-card[data-rd="3"] [data-fr="pen"]', '1'], ['.rd-card[data-rd="3"] [data-fr="edit"]', '2', 't']] },
    { id: `d40${o}-hours-both`, role: 'ad', who: CUT, iso: '2026-12-22', date: 'Tue 22 Dec', sizes: 'p', add: { dur: 'PM', label: 'Add', fold: 'closed' },
      cards: [{ box: LL, t: 'LL', main: 'Approved · 10:00–15:00', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: [k, 'pen'], rmk: true }],
      marks: [['[data-fr="' + k + '"]', '1'], ['[data-fr="pen"]', '2', 'r']] }]),
  /* his "show me what the app will display while walking through a short scenario … from single input to adding an input to
     clicking the 2 new input and edit icons" (30 Nov 26): one day, Cutter's Tue 1 Dec, step by step; "Tap" marks the next press */
  ...(() => {
    const D = { role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'p' }
    const ll = (on, kind = 'LL') => ({ box: `c k-${kind.toLowerCase()} s-a whole`, t: kind, main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: ['win3', on ? 'penOn' : 'pen'], rmk: true, ...(on ? { edit: { dur: 'AM', leave: kind, tail: 'range' } } : {}) })
    const cse = { box: 'c k-cse s-a whole', t: 'CSE', main: 'PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: ['win3', 'pen'], rmk: true } /* both icons on every card, his D2986 */
    return [
      { ...D, id: 's1-empty-day', add: { dur: 'AM', keepRmk: true, label: 'Add' }, cards: [], marks: [['.fr-addzone [data-testid="bid-LL"]', 'Tap', 't']] },
      { ...D, id: 's2-one-leave', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [ll(true)], marks: [['.rd-addbtn', 'Tap', 't']] },
      { ...D, id: 's3-add-open', add: { dur: 'PM', label: 'Add', fold: 'open' }, cards: [ll(false)], marks: [['[data-testid="bid-extra-row"]', 'Tap CSE', 't'], ['.rd-addhead', 'or Tap to hide', 'r']] },
      { ...D, id: 's4-two-entries', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [ll(false), cse], marks: [['.rd-card[data-rd="2"] [data-fr="win3"]', 'Tap', 'l']] },
      { ...D, id: 's6-pencil-open', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [ll(true), cse], marks: [['.rd-card[data-rd="1"] [data-testid="bid-OL"]', 'Tap OL', 't']] },
      { ...D, id: 's7-now-ol', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [ll(true, 'OL'), cse], marks: [['.rd-card[data-rd="1"] [data-fr="pen"]', 'Tap to close', 'l']] },
      { ...D, id: 's8-all-closed', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [ll(false, 'OL'), cse], marks: [] },
      /* his "would it make sense that we still have the CSE OD Grant OIL and ... buttons still there for the 1st input? Just
         incase we just want to replace that input?" (30 Nov 26): his version, then the add part opened beneath it */
      { ...D, id: 's12-card-extra', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [{ ...ll(true), edit: { dur: 'AM', leave: 'LL', tail: 'range', extra: true } }],
        marks: [['[data-fr="cardextra"]', '1', 't']] },
      { ...D, id: 's13-card-extra-add', add: { dur: 'PM', label: 'Add', fold: 'open' }, cards: [{ ...ll(true), edit: { dur: 'AM', leave: 'LL', tail: 'range', extra: true } }],
        marks: [['[data-fr="cardextra"]', '1', 't'], ['[data-testid="bid-extra-row"]', '2', 't']] },
      /* his "Do u think its better if we have a tap to replace function?" (30 Nov 26): in the add part a leave that clashes is
         not greyed — the first tap arms it and says what it replaces, the second replaces (the app's tap-again pattern) */
      { ...D, id: 's14-tap-to-replace', add: { dur: 'Whole day', label: 'Add', fold: 'open', arm: 'LL', note: 'Replaces Cutter’s morning LL with a whole day. Tap LL again to go ahead.' }, cards: [ll(false)],
        marks: [['.fr-addzone [data-testid="bid-LL"]', '1', 't'], ['[data-fr="armnote"]', '2', 't']] },
      /* his "replacing a leave with another leave but this person leave goes negative … click the new leave twice?" (30 Nov 26):
         one line names both — what it replaces and the balance it takes below zero — so it stays two taps */
      { ...D, id: 's15-replace-below-zero', add: { dur: 'PM', label: 'Add', fold: 'closed' },
        cards: [{ ...ll(true), edit: { dur: 'AM', leave: 'LL', tail: 'range', arm: 'OL', armFig: '0', note: 'Changes this LL to OL, and takes Cutter to −0.5 OL. Tap OL again to go ahead.' } }],
        marks: [['.rd-card [data-testid="bid-OL"]', '1', 't'], ['[data-fr="armnote"]', '2', 't']] },
      /* his red team (30 Nov 26): each card's pencil opens every button, and a tap there CHANGES that entry (two taps across
         kinds), "＋ Add" alone makes a new one; a clash with another card is flagged with its reason */
      { ...D, id: 's16-card-changes-kind', add: { dur: 'PM', label: 'Add', fold: 'closed' },
        cards: [ll(false), { ...cse, icons: ['win3', 'penOn'], edit: { dur: 'PM', leave: 'none', extra: true, arm: 'LL', note: 'Changes this course to LL (PM). Tap LL again to go ahead.' } }],
        marks: [['.rd-card[data-rd="2"] [data-testid="bid-LL"]', '1', 't'], ['[data-fr="armnote"]', '2', 't']] },
      { ...D, id: 's9-one-hidden', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [ll(false)], marks: [] },
      /* his "why would the 2 icons be different" (30 Nov 26): the same two icons on both cards — the window icon, everything
         in its own window; the pencil, the quick change in the card (a leave: Duration and leave buttons; a course: Duration only) */
      { ...D, id: 's10-both-icons', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [{ ...ll(false), icons: ['win3', 'pen'] }, { ...cse, icons: ['win3', 'pen'] }],
        marks: [['.rd-card[data-rd="1"] .rd-icons', '1', 'l'], ['.rd-card[data-rd="2"] .rd-icons', '2', 'l']] },
      { ...D, id: 's11-course-pencil', add: { dur: 'PM', label: 'Add', fold: 'closed' }, cards: [{ ...ll(false), icons: ['win3', 'pen'] }, { ...cse, icons: ['win3', 'penOn'], edit: { dur: 'PM' } }],
        marks: [['.rd-card[data-rd="2"] [data-fr="pen"]', '1', 'l'], ['.rd-card[data-rd="2"] [data-fr="edit"]', '2', 't']] },
    ]
  })(),
  { id: 'd26-am-folded', role: 'ad', who: CUT, iso: '2026-12-16', date: 'Wed 16 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], pen: true, rmk: true }],
    marks: [['.rd-addbtn', '1', 't']] },
  { id: 'd27-pending-folded', role: 'ad', who: CUT, iso: '2026-12-02', date: 'Wed 2 Dec', sizes: 'p', add: { dur: 'PM', label: 'Add', fold: 'closed' },
    cards: [{ ...LL_PEND, main: 'Pending · AM', rmkText: 'Sister’s wedding', edit: undefined, pen: true }],
    marks: [['[data-fr="acts"]', '1', 't'], ['.rd-addbtn', '2', 't']] },
  { id: 'd21-add-whole-day', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'p', add: { dur: 'Whole day', keepRmk: true, label: 'Add' }, cards: [],
    marks: [['.rd-addlbl', '1', 'r']] },
  /* 30 Nov 26, chat 223 — the drawings of record (d01–d16) redrawn to today's rulings: both icons on every card, the window
     icon then the pencil (D2984, D2986), an OIL award the window icon only and its Edit… gone from its buttons (D2995), earned
     OIL none; the pencil opens EVERY button, CSE · OD · Grant OIL · ⋯ too (D2991); a day of one leave opens with its pencil
     lit, more entries all closed, an empty day the add buttons at once, else "＋ Add" folded, one part open at a time (D2988).
     The drag window (d17, d18) is unchanged by them and keeps its pictures. */
  ...(() => {
    const W = ['win3', 'pen'], WON = ['win3', 'penOn'], A = { dur: 'PM', label: 'Add', fold: 'closed' }
    const AWARD = { ...FO_AWARD, icons: ['win3'], acts: ['', '', 'move', 'del'] } /* Move beside Delete, his D3021 (1 Dec 26) */
    const open = (c, edit) => ({ ...c, icons: WON, edit: { ...edit, extra: true } })
    const shut = c => { const { edit, ...rest } = c; return { ...rest, icons: W } }
    const AM_LL = { box: LL, t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], rmk: true }
    const NEWMK = [['.rd-icons', '1', 'l'], ['[data-fr="cardextra"]', '2', 't'], ['.rd-addbtn', '3', 't']]
    return [
      { id: 'r01-empty-day', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'pd', add: { dur: 'Whole day', keepRmk: true, label: 'Add' }, cards: [],
        marks: [['.rd-addlbl', '1', 'r']] },
      { id: 'r02-pending', role: 'ad', who: CUT, iso: '2026-12-02', date: 'Wed 2 Dec', sizes: 'pd', add: A,
        cards: [open({ ...LL_PEND, rmkText: 'Sister’s wedding' }, ONE)], marks: NEWMK },
      { id: 'r03-inputs-leave', role: 'ad', who: CUT, iso: '2026-12-09', date: 'Wed 9 Dec', sizes: 'p', add: A,
        cards: [open({ box: LL, t: 'LL', main: 'Approved · Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], rmk: true }, ONE)], marks: [['[data-fr="acts"]', '1', 't']] },
      { id: 'r04-morning-taken', role: 'ad', who: CUT, iso: '2026-12-16', date: 'Wed 16 Dec', sizes: 'pd', add: A,
        cards: [open(AM_LL, { dur: 'AM', leave: 'LL', tail: 'range' })], marks: [['.rd-addbtn', '1', 't']] },
      { id: 'r04b-afternoon-add-open', role: 'ad', who: CUT, iso: '2026-12-16', date: 'Wed 16 Dec', sizes: 'pd', add: { dur: 'PM', label: 'Add', fold: 'open' },
        cards: [{ ...AM_LL, icons: W }], marks: [['.rd-card [data-fr="pen"]', '1', 'l'], ['.fr-addzone .rd-durgrid', '2', 't']] },
      { id: 'r05-several-days', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', sizes: 'p', add: A,
        cards: [open(GHOST5, GHOST5.edit)], marks: [['[data-fr="scope"]', '1', 't']] },
      { id: 'r06-hours-several-days', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', sizes: 'p', add: A,
        cards: [open({ box: LL, t: 'LL', main: 'Approved', pucks: ['riddler'], sub: PLACED('Ghost'), acts: ['', '', 'move', 'del'], rmk: true, scope: [['All 5 days', 1], ['Wed 16', 0]] }, HOURS)],
        marks: [['.rd-hourchip', '1', 't']] },
      { id: 'r07-member-hours', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', sizes: 'p', add: A,
        cards: [open({ box: LL, t: 'LL', main: 'Approved', pucks: ['bane'], sub: PLACED('Ranger'), acts: ['', '', 'move', 'del'], rmk: true }, HOURS)], marks: [['.rd-hourchip', '1', 't']] },
      { id: 'r08-admin-hours', role: 'ad', who: CUT, iso: '2026-12-22', date: 'Tue 22 Dec', sizes: 'p', add: A,
        cards: [open({ box: LL, t: 'LL', main: 'Approved', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], rmk: true }, HOURS)], marks: [['.rd-hourchip', '1', 't']] },
      { id: 'r09-group', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', sizes: 'pd', add: A,
        cards: [open({ box: LL, t: 'LL', main: 'Approved · Whole day', pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['', '', 'move', 'del'], rmk: true, rmkText: 'Family trip', scope: [['3 pax', 1], ['Cutter', 0]] }, ONE)],
        marks: [['[data-fr="scope"]', '1', 't']] },
      { id: 'r10-group-hours-days', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', till: '23 Dec', sizes: 'p', add: A,
        cards: [open({ box: LL, t: 'LL', main: 'Approved', pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['', '', 'move', 'del'], rmk: true, rmkText: 'Family trip', scope: [['3 pax', 1], ['Cutter', 0], ['All 3 days', 1], ['Mon 21', 0]] }, HOURS)],
        marks: [['[data-fr="scope"]', '1', 't']] },
      { id: 'r11-oil-and-bid', role: 'ad', who: CUT, iso: '2026-12-18', date: 'Fri 18 Dec', sizes: 'pd', add: A,
        cards: [AWARD, shut(LL_PEND)], marks: [['.rd-card[data-rd="1"] .rd-icons', '1', 'l'], ['.rd-card[data-rd="1"] [data-fr="acts"]', '2', 't']] },
      { id: 'r12-od-and-oil', role: 'ad', who: CUT, iso: '2026-12-11', date: 'Fri 11 Dec', sizes: 'p', add: A,
        cards: [{ fromCell: true, t: 'OD', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: W, rmk: true }, AWARD], marks: [['.rd-addbtn', '1', 't']] },
      { id: 'r13-course', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'p', add: A,
        cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: W, rmk: true }], marks: [['.rd-icons', '1', 'l']] },
      { id: 'r13b-course-pencil', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', sizes: 'p', add: A,
        cards: [{ fromCell: true, t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: WON, rmk: true, edit: { dur: 'Whole day', leave: 'none', tail: 'range', extra: true } }],
        marks: [['.rd-card [data-fr="pen"]', '1', 'l'], ['.rd-card [aria-label="Which leave"]', '2', 't']] },
      { id: 'r14-oil-earned', role: 'ad', who: CUT, iso: '2026-12-12', date: 'Sat 12 Dec', sizes: 'p', add: A,
        cards: [{ box: 'c k-oil s-a whole', t: 'FO*', main: 'OIL earned · a day', pucks: ['psy'], sub: '<span class="bp-placedline">Worked 08:00–16:30 · from the published schedule</span>', acts: [], link: 'Show on the schedule ›' }],
        marks: [['[data-fr="link"]', '1', 'r']] },
      { id: 'r15-refused', role: 'ad', who: CUT, iso: '2026-12-23', date: 'Wed 23 Dec', sizes: 'p', add: A,
        cards: [open({ fromCell: true, box: 'c k-ll s-r whole', t: 'LL', main: 'Refused · Whole day', pucks: ['psy'], sub: DECIDED('Cutter', 'Refused', 'Hex'), acts: ['approveOff', 'refused', 'move', 'del'], rmk: true }, ONE)],
        marks: [['[data-fr="acts"]', '1', 't']] },
      { id: 'r16-busy-day', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', sizes: 'p', dayPairs: BUSY, add: A,
        cards: [open(GHOST5, GHOST5.edit)], marks: [['[data-testid="bid-dayline"]', '1', 't']] },
      { id: 'r19-two-closed', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'pd', add: A,
        cards: [{ ...AM_LL, icons: W }, { box: 'c k-cse s-a whole', t: 'CSE', main: 'PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: W, rmk: true }],
        marks: [['.rd-card[data-rd="1"] .rd-icons', '1', 'l'], ['.rd-card[data-rd="2"] .rd-icons', '2', 'l'], ['.rd-addbtn', '3', 't']] },
      /* the amber lines, in the words a fresh Fable adjusted (D2441, 30 Nov 26): "AM", never "morning"; "replaces" another
         card, "removes" remarks and Document, "takes … to" a balance; then the tap */
      { id: 'r20-add-replaces', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'pd',
        add: { dur: 'Whole day', label: 'Add', fold: 'open', arm: 'LL', note: 'Replaces Cutter’s AM LL with a whole-day LL. Tap LL again to go ahead.' },
        cards: [{ ...AM_LL, rmkText: 'Dentist', icons: W }], marks: [['.fr-addzone [data-testid="bid-LL"]', '1', 't'], ['[data-fr="armnote"]', '2', 't']] },
      { id: 'r21-change-below-zero', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'p', add: A,
        cards: [{ ...AM_LL, icons: WON, edit: { dur: 'AM', leave: 'LL', tail: 'range', extra: true, arm: 'OL', armFig: '0', note: 'Changes this LL to OL and takes Cutter to −0.5 OL. Tap OL again to go ahead.' } }],
        marks: [['.rd-card [data-testid="bid-OL"]', '1', 't'], ['[data-fr="armnote"]', '2', 't']] },
      { id: 'r22-course-to-leave', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'pd', add: A,
        cards: [{ ...AM_LL, icons: W }, { box: 'c k-cse s-a whole', t: 'CSE', main: 'PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: WON, rmk: true, rmkText: 'Sim refresher',
          edit: { dur: 'PM', leave: 'none', tail: 'range', extra: true, arm: 'LL', note: 'Changes this course to LL and removes its remarks. Tap LL again to go ahead.' } }],
        marks: [['.rd-card[data-rd="2"] [data-testid="bid-LL"]', '1', 't'], ['[data-fr="armnote"]', '2', 't']] },
      { id: 'r23-clash-other-card', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'p', add: A,
        cards: [{ ...AM_LL, icons: W }, { box: 'c k-cse s-a whole', t: 'CSE', main: 'PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: WON, rmk: true,
          edit: { dur: 'Whole day', leave: 'none', tail: 'range', extra: true, arm: 'OL', note: 'Whole-day OL replaces this course and Cutter’s AM LL. Tap OL again to go ahead.' } }],
        marks: [['.rd-card[data-rd="2"] [data-testid="bid-OL"]', '1', 't'], ['[data-fr="armnote"]', '2', 't']] },
      /* Q26 B, drawn for his look (1 Dec 26, chat 227, his "Q26 draw B for me first"): a card's ⋯ keeps Post out and Post in,
         a thin line setting them apart from Attach and Other — the two that replace the card's entry */
      { id: 'r24-card-more-line', role: 'ad', who: CUT, iso: '2026-12-02', date: 'Wed 2 Dec', sizes: 'pd', add: A,
        cards: [open({ ...LL_PEND, rmkText: 'Sister’s wedding' }, ONE)],
        more: ['Attach', 'Other', '|', 'Post out', 'Post in'],
        marks: [['[data-fr="cardextra"] .bp-more', '1', 't'], ['.rd-menuline', '2', 'l']] },
      /* his "Give me a mock up of these on how it looks" (1 Dec 26, chat 227): the three longest amber lines his D3037 can
         make — a change, what else it replaces, the remarks and Document removed, a balance below zero — at full length.
         The lines are the agent's, built from the shapes a fresh Fable approved (`2026-12-01-day-window-words-227.md`) */
      { id: 'r25-long-two-replaced', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', sizes: 'pd',
        add: { dur: 'Whole day', label: 'Add', fold: 'open', arm: 'CCL', armFig: '0', note: 'Replaces Cutter’s AM LL and PM OL with a whole-day CCL, removes their remarks and Documents, and takes Cutter to −1 CCL. Tap CCL again to go ahead.' },
        cards: [{ ...AM_LL, rmkText: 'Dentist', icons: W }, { box: 'c k-ol s-a whole', t: 'OL', main: 'Approved · PM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: W, rmk: true, rmkText: 'Flight 6pm' }],
        marks: [['[data-fr="armnote"]', '1', 't']] },
      { id: 'r26-long-member-swap', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', sizes: 'pd', add: A,
        cards: [open({ box: LL, t: 'LL', main: 'Approved · Whole day', pucks: ['bane'], sub: DECIDED('Ranger', 'Approved', 'Hex'), acts: ['', '', 'move', 'del'], rmk: true, rmkText: 'Wedding in KL' },
          { ...ONE, arm: 'CCL', armFig: '0', note: 'Changes this LL to CCL, sends it back to pending, removes its remarks and Document, and takes Ranger to −0.5 CCL. Tap CCL again to go ahead.' })],
        marks: [['[data-fr="armnote"]', '1', 't']] },
      { id: 'r27-long-course-days', role: 'ad', who: CUT, iso: '2026-12-07', date: 'Mon 7 Dec', till: '10 Dec', sizes: 'pd', add: A,
        cards: [{ box: 'c k-cse s-a whole', t: 'CSE', main: 'Whole day', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['', '', 'move', 'del'], icons: WON, rmk: true, rmkText: 'Sim refresher', scope: [['All 4 days', 1], ['Mon 7', 0]],
          edit: { dur: 'Whole day', leave: 'none', tail: 'range', extra: true, arm: 'LL', armFig: '2', note: 'Changes this course to LL on all 4 days, replaces Cutter’s AM CCL on Wed 9 Dec, removes their remarks and Documents, and takes Cutter to −2 LVE. Tap LL again to go ahead.' } }],
        marks: [['[data-fr="armnote"]', '1', 't']] },
    ]
  })(),
]
/* a card's ⋯ menu opened, drawn with the app's own menu parts (BidBits' MoreButton: .bp-menu, .dchip.bp-menu-item); '|' is
   the new thin line */
function openCardMore(items) {
  const wrap = document.querySelector('[data-fr="cardextra"] .bp-more-wrap')
  if (!wrap) return 'no card ⋯'
  wrap.querySelector('.bp-more')?.setAttribute('aria-expanded', 'true')
  const m = document.createElement('div'); m.className = 'bp-menu'; m.setAttribute('role', 'menu')
  for (const it of items) {
    if (it === '|') { const l = document.createElement('div'); l.className = 'rd-menuline'; l.setAttribute('role', 'separator'); m.append(l); continue }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'dchip bp-menu-item'; b.setAttribute('role', 'menuitem'); b.textContent = it; m.append(b)
  }
  wrap.append(m)
  return 'menu ' + items.join(' ')
}

const CSS = `
.bidsheet .bp-menu .rd-menuline{height:1px;margin:4px 8px;background:var(--edge-2);flex:none}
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
    if (f.add.arm) { const b = leave.querySelector(`[data-testid="bid-${f.add.arm}"]`); if (b) { b.classList.add('armed'); if (f.add.armFig) { const kids = [...b.children].filter(k => !k.classList.contains('lv-code')); if (kids.length) kids[kids.length - 1].textContent = f.add.armFig } } const n = document.createElement('span'); n.className = 'note warn'; n.dataset.fr = 'armnote'; n.textContent = f.add.note; n.style.display = 'block'; n.style.marginTop = '8px'; leave.after(n) }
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
/* the drag window: its own rows, re-ordered — what is already there is acted on from the row just above the last one */
function reorderDrag() {
  const sheet = document.querySelector('[data-testid="select-sheet"]'); if (!sheet) return 'no drag window'
  sheet.classList.add('rd')
  const acts = sheet.querySelector('[data-testid="sel-actions"]'), extra = sheet.querySelector('[data-testid="sel-extra-row"]')
  const grant = sheet.querySelector('[data-testid="sel-oil"] .lv-code, [data-testid="bid-oil"] .lv-code'); if (grant) grant.textContent = 'Grant OIL'
  if (!acts || !extra) return `acts ${!!acts} extra ${!!extra}`
  extra.before(acts)
  acts.classList.add('fr-acts'); acts.style.columnGap = '8px'
  const dr = sheet.querySelector('.bp-dur')
  if (dr) { const all = [...dr.querySelectorAll('button')], by = t => all.find(b => b.textContent.trim() === t), whole = by('Whole day'), am = by('AM'), pm = by('PM')
    const ex = [...extra.children].filter(e => e.getBoundingClientRect().width > 0), gap = ex.length > 1 ? ex[1].getBoundingClientRect().left - ex[0].getBoundingClientRect().right : 8
    if (whole && am && pm) { const pair = document.createElement('span'); pair.className = 'rd-ampm'; pair.append(am, pm); dr.replaceChildren(whole, pair); dr.classList.add('rd-durgrid'); dr.style.columnGap = gap + 'px'; acts.style.columnGap = gap + 'px' } }
  return 'rows: ' + [...sheet.children].map(e => e.getAttribute('data-testid') || e.getAttribute('aria-label') || String(e.className).slice(0, 24)).join(' | ') + ' // acts: ' + [...acts.querySelectorAll('button')].map(b => b.textContent.trim()).join(',')
}
async function dragSel(p, [w1, d1, w2, d2]) {
  await reach(p, w1, d1)
  const box = async (w, d) => (await p.locator(`[data-testid="cell-${w}-${d}"]`).first().boundingBox())
  const a = await box(w1, d1), b = await box(w2, d2)
  const A = { x: a.x + a.width / 2, y: a.y + a.height / 2 }, B = { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  if (!PHONE) { await p.mouse.move(A.x, A.y); await p.mouse.down(); await p.mouse.move(A.x + 8, A.y); await p.mouse.move(B.x, B.y, { steps: 8 }); await p.mouse.up() }
  else {
    const c = await p.context().newCDPSession(p)
    const t = (type, pt) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt.x, y: pt.y }] : [] })
    await t('touchStart', A); await sleep(300)
    for (let i = 1; i <= 10; i++) { await t('touchMove', { x: A.x + (B.x - A.x) * i / 10, y: A.y + (B.y - A.y) * i / 10 }); await sleep(30) }
    await t('touchEnd'); await c.detach()
  }
  await p.locator('[data-testid="select-sheet"]').waitFor({ state: 'visible', timeout: 4000 }); await sleep(500)
}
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
let CHIPS = null
async function draw(p, f0) {
  const f = { ...f0, ACT, PEN, CHIPS }
  try {
    let r
    if (f.drag) { await dragSel(p, f.drag); r = { height: '-', info: await p.evaluate(reorderDrag) } }
    else if (f.real) { await tap(p, f.who, f.iso); r = await p.evaluate(() => { const g = document.querySelector('[data-testid="bid-oil"] .lv-code'); if (g) g.textContent = 'Grant OIL'; const c = document.querySelector('[data-testid="bid-dayline-calm"]'); if (c) c.textContent = 'No manning row is amber or red'; return { height: Math.round(document.querySelector('[data-testid="bid-picker"]').getBoundingClientRect().height) } }) }
    else { await tap(p, f.who, BASE); await reach(p, f.who, f.iso); r = await p.evaluate(transform, f); if (!r.ok) throw new Error(JSON.stringify(r)); if (f.more) r.more = await p.evaluate(openCardMore, f.more) }
    /* the tapped day kept in sight just above the window */
    if (!f.drag) await p.evaluate(f => {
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
    console.log(`${f.id}:`, JSON.stringify(r))
    const sels = ['[data-testid="bid-picker"]', '[data-testid="raptor-sheet"]', '[data-testid="select-sheet"]', ...(f.drag ? [] : [`[data-testid="cell-${f.who}-${f.iso}"]`])]
    const miss = await markList(p, f.marks || []); if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, f.id, sels); await markList(p, [])
    await clip(p, f.id + '-clean', sels)
  } catch (e) { console.log('  FAILED', f.id, String(e.message || e).split('\n')[0]) }
  await closeAll(p)
}
const fileIn = (p, o) => p.evaluate(o => window.fileInput(o), o)
async function bidOn(p, who, iso, code, approve) {
  await tap(p, who, iso)
  const sw = p.locator('[data-testid="bid-approve-tick"]').first()
  if (await sw.count()) { const on = (await sw.getAttribute('aria-checked')) === 'true' || (await sw.getAttribute('aria-pressed')) === 'true'; if (on !== approve) { await press(p, sw); await sleep(250) } }
  await press(p, `[data-testid="bid-picker"] [data-testid="bid-${code}"]`); await sleep(800); await closeAll(p)
}
async function moreWorld(p) {
  for (const iso of ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']) await bidOn(p, GHOST, iso, 'LL', true)
  await fileIn(p, { person: CUT, date: 'Dec 22', yr: 2026, type: 'LL', remarks: '', allday: false, s: 600, e: 900 })
  await bidOn(p, CUT, '2026-12-23', 'LL', false)
  await tap(p, CUT, '2026-12-23')
  { const rf = p.locator('[data-testid="decide-refuse"]:visible, [data-testid^="dl-refuse-"]:visible').first(); if (await rf.count()) { await press(p, rf); await sleep(700) } await closeAll(p) }
  await fileIn(p, { person: RAN, date: 'Dec 8', yr: 2026, type: 'LL', remarks: '', allday: false, s: 600, e: 900 })
  await sleep(1200)
  await tap(p, CUT, '2026-12-11')
  if (await p.locator('[data-testid="bid-oil"]:visible').count()) {
    await press(p, '[data-testid="bid-oil"]'); await sleep(300); await press(p, '[data-testid="oil-pick-fo"]'); await sleep(200)
    if (await p.locator('[data-testid="oil-why"]:visible').count()) await p.fill('[data-testid="oil-why"]', 'Weekend det')
    await press(p, '[data-testid="oil-give"]'); await sleep(600)
  }
  await closeAll(p)
  await tap(p, GHOST, '2026-12-16')
  CHIPS = await p.evaluate(() => {
    const all = [...document.querySelectorAll('[data-testid="bid-picker"] button')].find(b => /^All \d+ days$/.test(b.textContent.trim()))
    if (!all) return null
    const nx = all.nextElementSibling
    return all.outerHTML + (nx && nx.tagName === 'BUTTON' ? nx.outerHTML : '')
  })
  await closeAll(p); await tap(p, CUT, '2026-12-01')
  const sw = p.locator('[data-testid="bid-approve-tick"]').first()
  if (await sw.count() && (await sw.getAttribute('aria-checked')) !== 'true' && (await sw.getAttribute('aria-pressed')) !== 'true') { await press(p, sw); await sleep(250) }
  console.log('  chips:', CHIPS ? CHIPS.slice(0, 300) : 'NOT FOUND')
  await closeAll(p)
}
const browser = await PW.chromium.launch()
const ctx = await browser.newContext(PHONE
  ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
  : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
const errs = []
const watch = p => { p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)) }
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null
const want = f => f.sizes.includes(PHONE ? 'p' : 'd') && (!ONLY || ONLY.some(k => f.id.startsWith(k)))
try {
  const p1 = await ctx.newPage(); watch(p1)
  await R.setupWorld(p1); await moreWorld(p1); await p1.addStyleTag({ content: CSS })
  for (const f of FRAMES.filter(f => f.role === 'ad' && want(f))) await draw(p1, f)
  await sleep(800); await p1.close()
  if (FRAMES.some(f => f.role === 'us' && want(f))) {
    const p2 = await ctx.newPage(); watch(p2)
    await signIn(p2, 'us', 'us'); await toWar(p2); await p2.addStyleTag({ content: CSS })
    for (const f of FRAMES.filter(f => f.role === 'us' && want(f))) await draw(p2, f)
    await p2.close()
  }
  console.log('DONE')
} catch (e) { console.log('FAILED', e.message.split('\n')[0]) }
finally { console.log('errors:', errs.length, errs.slice(0, 6)); await browser.close() }
