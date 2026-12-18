// Chat 199, 28 Nov 26 — the day-window plan's step 9b (plan §8, "Drawn for him before they are built", items 1–12, and Q3):
// the states the approved drawings (../2026-11-28-what-we-build/) never showed, drawn on the REAL app (the build of this
// folder on 127.0.0.1:4181). The page's own parts are moved and cloned and its own classes used; nothing under
// raptor-port/src changes. The card shapes, the CSS and the transform are copied from the drawing of record,
// ../2026-11-28-what-we-build/draw-war-window.mjs (v1.1), and extended only where a state needs it (a frame's name, a
// line inside a card, the Auto-approve switch kept, the last row hidden, the several-day chips).
// "To review" on Edit Schedule's week (s08) follows ../2026-11-28-what-we-build/draw-to-review.mjs (the Board's).
// Run from raptor-port/ (for playwright), one size a process:
//   node <this file> --size d|p [--url http://127.0.0.1:4181/] [--only s01,s04-A-switch-shown,...]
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
const VERSION = 'draw-more v1.1 (29 Nov 26, chat 201: Q7b group set-hours frames)'
console.log(VERSION, '| pictures to', IMG)

/* ============================================================================================================
   EVERY WORD THESE DRAWINGS ADD — one table, so a reviewer changes words here and the script redraws.
   w-numbers are the plan's §6 drafts (docs/superpowers/plans/2026-11-28-lw-day-window-plan.md); "ruled" his;
   "app" words the app already prints today; "DRAFT" the drawing helper's own draft (chat 199), for Fable's review.
   ============================================================================================================ */
const W = {
  placedBy: 'Placed by',                       // w0, ruled D2927
  refusedBy: 'Refused by',                     // w0, ruled D2927
  stamp: 'Fri 27 Nov, 12:46',                  // the drawing of record's sample time
  stamp2: 'Fri 27 Nov, 14:05',                 // a later sample time (a refusal)
  headPending: 'Pending · Whole day',          // w2
  headApproved: 'Approved · Whole day',        // w2
  headRefused: 'Refused · Whole day',          // w2
  headHours: 'Approved · 10:00–15:00',         // w2's shape for a leave with set hours (w2 gives "09:00–14:00" on a non-leave card) — DRAFT
  headCourse: 'Whole day',                     // w2 (a non-leave card)
  allDays: 'All 5 days',                       // app (D1448, built: "All n days")
  dayChip: 'Wed 16',                           // app: today's chip reads the day this way ("Mon 7"); the brief wrote "Wed 16 Dec"
  w1: 'Only one kind of leave a day. Tap OL again to change this LL to OL.',   // w1 (drawn b3o1)
  w4: ['Change', '3 pax', 'Cutter'],           // w4, ruled D2784
  w5head: 'OIL award · a day',                 // w5 (drawn b6)
  w5sub: 'Weekend det · given by Saber',       // w5 (drawn b6)
  w8: 'This leave is for all 3. Use the pencil to change it.',  // w8, as a fresh Fable reworded it (28 Nov 26)
  w9closed: 'Bidding is closed on this day. Delete this leave here, or change it on the Inputs page.',   // w9, Fable's
  w9past: 'This day has passed. Delete this leave here, or change it on the Inputs page.',              // w9, Fable's
  q5Bclosed: 'Bidding is closed on this day. Change or delete this leave on the Inputs page.',   // DRAFT (Q5 answer B)
  q5Bpast: 'This day has passed. Change or delete this leave on the Inputs page.',               // DRAFT (Q5 answer B)
  w10: 'LL changed to OL',                     // w10
  w10pending: 'LL changed to OL, now pending', // w10 (pending after it), Fable's
  w11: 'Now LL (AM)',                          // w11, Fable's (the bell's own "Now LL (AM)" form, D2521)
  bellWho: 'Your leave',                       // app (the bell's own name for a war line)
  bellBy: 'Saber',                             // app (the bell line's "· Saber")
  w26: 'Approved leave deleted by Ranger',     // w26, in the "also" line's own shape ("Bid withdrawn by Ranger"); the
                                               // plan's draft text "Ranger deleted his approved LL · Thu 3 Dec" — its
                                               // day and kind are the line's own date link and box
  w26date: PHONE ? '3 Dec' : 'Thu 3 Dec',      // the line's date link, in the app's own form at each size ("Wed 2 Dec ›" / "2 Dec ›")
  s11head: 'OIL earned · a day',               // DRAFT (w5's shape; today's list says "OIL earned")
  s11sub: 'Worked 08:00–16:30 · from the published schedule',   // DRAFT (today: "…, worked 08:00–16:30" + "From the published schedule.")
  s12text: 'Cutter’s LL bid was replaced by CSE (Saber)',       // app (today's day list, word for word)
  s12seen: 'OK, seen',                         // app
  /* Q7 — his D2936 (29 Nov 26): a member's own set-hours leave keeps Move, Delete, Remarks · Document, the pencil and the
     Duration row; and his question, whether the custom hours can hint at the pencil — three proposals (A, B, C) */
  q7headA: 'Approved',                         // hintA: the hours stand in the chip, so the heading drops them — DRAFT (a reading)
  q7chip: '10:00–15:00',                       // hintA: the lit fourth Duration chip, with the pencil inside
  q7penLabel: 'Hours',                         // hintB: the small word beside the pencil (his coordinator's brief)
  /* Q8i — the replaced-bid notice, step by step (real screens; Ranger, the member who has a sign-in) */
  /* app's own, read from the real window (his own view says "Your"); only a leave or a medical replaces a bid — a CSE
     filed over one leaves it standing (`leavewar/inputgate.ts replaceBids`), so s12's "replaced by CSE" never happens today */
  q8iNotice: 'Your LL bid was replaced by OL (Saber)',
  q10warn: 'If you save this as Training, it won’t show on the Leave War.',   // Q10 B: the coordinator's words (round 2), under the Type box
  q8hlink: 'Show on the schedule ›',           // Q8h: the earned-OIL card's link (the coordinator's words)
  w16: 'To review',                            // w16, ruled D2883
  w17: 'none',                                 // w17 (drawn t1)
}

const BASE = '2026-12-31'
const PEN = '<svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)" fill="currentColor"><rect x="8.5" y="1" width="7" height="4.6" rx="2.4"/><rect x="8.5" y="6.4" width="7" height="12.2" rx=".3"/><path d="M8.5 19.4h7l-2.6 3.1a1.2 1.2 0 0 1-1.8 0Z"/></g></svg>'
const TICK = '<svg class="dk-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const CROSS = '<svg class="dk-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
const ACT = {
  approve: `<button class="dchip dk-b dk-a">${TICK}Approve</button>`, refuse: `<button class="dchip dk-b dk-r">${CROSS}Refuse</button>`,
  approved: `<button class="dchip dk-b dk-a on dk-ring">${TICK}Approved</button>`, refuseOff: `<button class="dchip dk-b dk-r dk-off">${CROSS}Refuse</button>`,
  approveOff: `<button class="dchip dk-b dk-a dk-off">${TICK}Approve</button>`, refused: `<button class="dchip dk-b dk-r on dk-ring">${CROSS}Refused</button>`,
  move: '<button class="dchip move"><span class="mvarr" aria-hidden="true">⇄</span>Move</button>', del: '<button class="dchip del">Delete</button>', edit: '<button class="dchip">Edit…</button>',
  seen: `<button class="dchip ack">${W.s12seen}</button>` }
/* hintC: a simple line clock (a circle and two hands) in the button's colour, the app's line-icon style, in the pencil's place */
const CLOCK = '<svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.2V12l3.4 2.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const PLACED = (who, by = W.placedBy) => `<span class="bp-placedline">${by} <b>${who}</b> · ${W.stamp}</span>`

/* the cards (each the drawing of record's shape; `line` a line of words inside the card, after its buttons; `chips` the
   several-day chips in place of Pick a range; `noBox` a card with no kind box, as today's notice line has none) */
const LL_PEND = { box: 'c k-ll s-w whole', t: 'LL', main: W.headPending, pucks: ['psy'], sub: PLACED('Saber'), acts: ['approve', 'refuse', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'Whole day' }
const B3 = { box: 'c k-ll s-a whole', t: 'LL', main: W.headApproved, pucks: ['psy'], sub: PLACED('Cutter'), acts: ['approved', 'refuseOff', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'Whole day' }
const RAN_APPR = (acts, extra = {}) => ({ box: 'c k-ll s-a whole', t: 'LL', main: W.headApproved, pucks: ['bane'], sub: PLACED('Saber'), acts, rmk: 'full', ...extra })
const CSE = { fromCell: true, t: 'CSE', main: W.headCourse, pucks: ['psy'], sub: PLACED('Cutter'), acts: ['move', 'del'], pen: true, rmk: 'full' }
const Q7 = (extra = {}) => ({ fromCell: true, t: 'LL', main: W.headHours, pucks: ['bane'], sub: PLACED('Ranger'), acts: ['move', 'del'], pen: true, rmk: 'full', durOnly: 'none', ...extra })

const FRAMES = [
  /* 1 — R4: a several-day leave; "All 5 days" · the day tapped where Pick a range stands (today's chips, cloned from the
     real window on Ghost's five approved days) */
  { id: 's01-several-days', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec',
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.headApproved, pucks: ['riddler'], sub: PLACED('Saber'), acts: ['approved', 'refuseOff', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'Whole day', chips: true,
      marks: [['.rd-chips', '1']] }] },
  /* 2 — R5: a leave with set hours. An admin: the pencil, Move, Delete, Remarks · Document; no Duration, leave buttons,
     Approve or Refuse */
  { id: 's02a-hours-admin', role: 'ad', who: CUT, iso: '2026-12-22', date: 'Tue 22 Dec',
    cards: [{ fromCell: true, t: 'LL', main: W.headHours, pucks: ['psy'], sub: PLACED('Cutter'), acts: ['move', 'del'], pen: true, rmk: 'full', marks: [['.ev-pen', '1'], ['.dl-acts .move', '2']] }] },
  /* 4 — Q4: an admin's approved leave (b3's card) with the Auto-approve switch in the title bar, beside it hidden */
  { id: 's04-A-switch-shown', role: 'ad', who: CUT, iso: '2026-12-09', date: 'Wed 9 Dec', keepSwitch: true, switchOff: true, cards: [B3], marks: [['[data-testid="bid-approve-tick"]', '1']] },
  { id: 's04-B-hidden', role: 'ad', who: CUT, iso: '2026-12-09', date: 'Wed 9 Dec', cards: [B3] },
  /* 5 — the group card until Q1 and Q2 are answered: its pucks and the pencil only (w8) */
  { id: 's05-group-meanwhile', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec',
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.headApproved, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: [], pen: true, line: W.w8, marks: [['.ev-pen', '1'], ['.rd-line', '2']] }] },
  /* 5 / Q2 — a group's course drawn as Q2's recommendation: the Change line, Move and Delete, as b7's group leave */
  { id: 's05-q2-group-course', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', add: { dur: 'Whole day' },
    cards: [{ ...CSE, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), change: W.w4.slice(1), marks: [['.dl-acts .move', '1'], ['.rd-change', '2']] }] },
  /* 10 — a refused bid: Approve grey, Refused lit (D2881), Move, Delete, its leave buttons (today's list gives the same) */
  { id: 's10-refused', role: 'ad', who: CUT, iso: '2026-12-23', date: 'Wed 23 Dec',
    cards: [{ fromCell: true, t: 'LL', main: W.headRefused, pucks: ['psy'], sub: `<span class="bp-placedline">${W.placedBy} <b>Saber</b> · ${W.stamp} · ${W.refusedBy} <b>Saber</b> · ${W.stamp2}</span>`,
      acts: ['approveOff', 'refused', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'Whole day', marks: [['.dl-acts .dk-r', '1', 't']] }] },
  /* 11 — an OIL the schedule earned (FO*): a card with no buttons (its box drawn into the grid's cell too) */
  { id: 's11-oil-earned', role: 'ad', who: CUT, iso: '2026-12-12', date: 'Sat 12 Dec', cellBox: { box: 'c k-oil s-a whole', t: 'FO*' },
    cards: [{ box: 'c k-oil s-a whole', t: 'FO*', main: W.s11head, pucks: ['psy'], sub: `<span class="bp-placedline">${W.s11sub}</span>`, acts: [], marks: [['CARD', '1']] }] },
  /* 12 — a replaced-bid notice as a card, under the course that replaced it (today's words; no box, as today's line) */
  { id: 's12-replaced-notice', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', add: { dur: 'Whole day' },
    cards: [CSE, { noBox: true, main: W.s12text, acts: ['seen'], marks: [['CARD', '1']] }] },
  /* Q3 — a pending bid (b2's card) after OL is tapped once: w1 just above the leave buttons, as b3o1 */
  { id: 's13-q3-pending-second-tap', role: 'ad', who: CUT, iso: '2026-12-02', date: 'Wed 2 Dec', cards: [{ ...LL_PEND, noteText: W.w1, marks: [['.rd-noteline', '1']] }] },

  /* ---- Ranger, a member (us / us). His window is opened on an empty open day of his (31 Dec) and drawn as the day's. */
  /* 2 — R5 for the leave's own member (step 7, rule 10): Delete, Remarks, Document and the pencil; no Move */
  { id: 's02b-hours-member', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec',
    cards: [{ fromCell: true, t: 'LL', main: W.headHours, pucks: ['bane'], sub: PLACED('Ranger'), acts: ['del'], pen: true, rmk: 'full', marks: [['.dl-acts .del', '1'], ['.ev-pen', '2']] }] },
  /* 3 — Q5: his approved leave on a day closed for bidding (30 Nov) and on a past day (20 Nov) — answers A, B and C */
  { id: 's03-A-closed', role: 'us', who: RAN, iso: '2026-11-30', date: 'Mon 30 Nov', cards: [RAN_APPR(['del'], { line: W.w9closed, marks: [['.dl-acts .del', '1'], ['.rd-line', '2']] })] },
  { id: 's03-A-past', role: 'us', who: RAN, iso: '2026-11-20', date: 'Fri 20 Nov', cards: [RAN_APPR(['del'], { line: W.w9past, marks: [['.dl-acts .del', '1'], ['.rd-line', '2']] })] },
  { id: 's03-B-closed', role: 'us', who: RAN, iso: '2026-11-30', date: 'Mon 30 Nov', cards: [RAN_APPR([], { line: W.q5Bclosed, marks: [['.rd-line', '1']] })] },
  { id: 's03-B-past', role: 'us', who: RAN, iso: '2026-11-20', date: 'Fri 20 Nov', cards: [RAN_APPR([], { line: W.q5Bpast, marks: [['.rd-line', '1']] })] },
  { id: 's03-C-closed', role: 'us', who: RAN, iso: '2026-11-30', date: 'Mon 30 Nov', cards: [RAN_APPR(['move', 'del'], { leave: 'LL', dur: 'Whole day', marks: [['.dl-acts .move', '1'], ['[aria-label="Which leave"]', '2']] })] },
  { id: 's03-C-past', role: 'us', who: RAN, iso: '2026-11-20', date: 'Fri 20 Nov', cards: [RAN_APPR(['move', 'del'], { leave: 'LL', dur: 'Whole day', marks: [['.dl-acts .move', '1'], ['[aria-label="Which leave"]', '2']] })] },
  /* 9 — a member looking at another man's day (Cutter, Fri 18 Dec: an OIL award and a pending bid): read-only cards,
     no buttons, no Remarks box, no leave buttons, no last row */
  { id: 's09-member-other-day', role: 'us', who: CUT, tapWho: RAN, name: 'Cutter', iso: '2026-12-18', date: 'Fri 18 Dec', noLast: true,
    cards: [{ box: 'c k-oil s-a whole', t: 'FO', main: W.w5head, pucks: ['psy'], sub: `<span class="bp-placedline">${W.w5sub}</span>`, acts: [], marks: [['CARD', '1']] },
      { ...LL_PEND, acts: [], rmk: null, leave: null, marks: [['CARD', '2']] }] },

  /* ---- Q7 (his D2936, 29 Nov 26): his own approved LL with set hours, 10:00–15:00, Tue 8 Dec — Move (keeps its hours),
     Delete, Remarks · Document, the pencil and the Duration row Whole day · AM · PM (nothing lit: the leave is neither);
     "Pick a range" left out — the brief's row is the three. Then three proposals for hinting that the hours are the
     pencil's: A a lit fourth chip with the pencil, B the hours in the heading and "Hours" beside the pencil, C a clock
     in the pencil's place. The last row stays the member's, as s02b. */
  { id: 'q7-card', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', cards: [Q7({ marks: [['.dl-acts .move', '1'], ['.bp-dur', '2']] })] },
  { id: 'q7-hintA', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', cards: [Q7({ main: W.q7headA, durOnly: 'chip', marks: [['.rd-hourchip', '1']] })] },
  { id: 'q7-hintB', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', cards: [Q7({ penLabel: W.q7penLabel, marks: [['.dl-main', '1'], ['.rd-penwrap', '2']] })] },
  { id: 'q7-hintC', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', cards: [Q7({ penIcon: 'clock', marks: [['.ev-pen', '1']] })] },
  /* …and C where he first saw it: the admin's card, as s02a (Cutter, Tue 22 Dec), with the same Duration row */
  { id: 'q7-hintC-admin', role: 'ad', who: CUT, iso: '2026-12-22', date: 'Tue 22 Dec',
    cards: [{ fromCell: true, t: 'LL', main: W.headHours, pucks: ['psy'], sub: PLACED('Cutter'), acts: ['move', 'del'], pen: true, penIcon: 'clock', rmk: 'full', durOnly: 'none', marks: [['.ev-pen', '1']] }] },
  /* ---- Q7b (chat 201, 29 Nov 26 — his question: "if I choose A, is there space for the buttons for multiple pax and
     single pax?"): a group LL with set hours, 10:00–15:00, for Cutter, Ghost and Dash, Mon 21 Dec, on a phone — b7's
     group card (the Change line 3 pax · Cutter on its own row, Move, Delete, Remarks "Family trip") under answer A: the
     heading "Approved", the hours a lit button in the Duration row, no corner pencil (Q9j). Two rows drawn: q7b-group-4,
     Whole day · AM · PM · the hours (Pick a range left out, as the member's Q7 card); q7b-group-5, all five, Pick a
     range kept after the hours. No Approve or Refuse, as s02a's set-hours card. */
  { id: 'q7b-group-4', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec',
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['move', 'del'], change: W.w4.slice(1), rmk: 'full', rmkText: 'Family trip', durOnly: 'chip',
      marks: [['.rd-change', '1'], ['.rd-hourchip', '2']] }] },
  { id: 'q7b-group-5', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec',
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['move', 'del'], change: W.w4.slice(1), rmk: 'full', rmkText: 'Family trip', durOnly: 'chip5',
      marks: [['.rd-change', '1'], ['.rd-hourchip', '2']] }] },
  /* ---- Q7c (chat 201, 29 Nov 26 — his "If 7B A is selected can u find ways to design it standardise and fit the spaces
     nicely?"): the Duration row put on the card's own four columns — the columns of the leave buttons and of CSE · OD ·
     Grant OIL · ⋯ — Whole day in column 1, AM and PM side by side in column 2, columns 3–4 one place for what sets the
     dates or hours: the hours (set hours), Pick a range (an ordinary leave), All 5 days · Wed 16 (several days, one a
     column). `guides` draws the four columns as faint lines down the card, for the before / after pair. */
  { id: 'q7c-before-guides', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', guides: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['move', 'del'], change: W.w4.slice(1), rmk: 'full', rmkText: 'Family trip', durOnly: 'chip' }] },
  { id: 'q7c-after-guides', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', guides: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['move', 'del'], change: W.w4.slice(1), rmk: 'full', rmkText: 'Family trip', durOnly: 'grid' }] },
  { id: 'q7c-after-group', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec',
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['move', 'del'], change: W.w4.slice(1), rmk: 'full', rmkText: 'Family trip', durOnly: 'grid',
      marks: [['.rd-durgrid', '1']] }] },
  { id: 'q7c-after-member', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', cards: [Q7({ main: W.q7headA, pen: false, durOnly: 'grid', marks: [['.rd-durgrid', '1']] })] },
  { id: 'q7c-after-ordinary', role: 'ad', who: CUT, iso: '2026-12-09', date: 'Wed 9 Dec', guides: true, cards: [{ ...B3, durGrid: 'range' }] },
  { id: 'q7c-after-several', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', guides: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.headApproved, pucks: ['riddler'], sub: PLACED('Saber'), acts: ['approved', 'refuseOff', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'Whole day', chips: true, durGrid: 'chips' }] },

  /* ---- Q7f (chat 201, 29 Nov 26 — his "That would change all kinds of leave war windows correct? Can u show me the
     mixture … 1 day vs multiple day inputs. 1 person vs multiple people. Input that comes from inputs. Pending vs
     approved. Multiple input combinations like OIL with OD"): every window holding a Duration row, each with Q7c's
     columns applied to every Duration row in it (`gridAll`) — the cards as the drawings of record draw them. Two
     windows draw the row: the one-day window (a tap) and the drag window (a drag across days or people). */
  { id: 'q7f-01-empty', role: 'ad', who: CUT, iso: '2026-12-01', date: 'Tue 1 Dec', gridAll: true, cards: [], add: { dur: 'Whole day' } },
  { id: 'q7f-02-pending', role: 'ad', who: CUT, iso: '2026-12-02', date: 'Wed 2 Dec', gridAll: true, cards: [LL_PEND] },
  { id: 'q7f-03-inputs', role: 'ad', who: CUT, iso: '2026-12-09', date: 'Wed 9 Dec', gridAll: true, cards: [B3] },
  { id: 'q7f-04-half', role: 'ad', who: CUT, iso: '2026-12-16', date: 'Wed 16 Dec', gridAll: true, add: { dur: 'PM' },
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: 'Approved · AM', pucks: ['psy'], sub: PLACED('Cutter'), acts: ['approved', 'refuseOff', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'AM' }] },
  { id: 'q7f-05-several', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', gridAll: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.headApproved, pucks: ['riddler'], sub: PLACED('Saber'), acts: ['approved', 'refuseOff', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'Whole day', chips: true }] },
  { id: 'q7f-06-group', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', gridAll: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.headApproved, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['approved', 'refuseOff', 'move', 'del'], change: W.w4.slice(1), rmk: 'full', rmkText: 'Family trip', leave: 'LL', dur: 'Whole day' }] },
  { id: 'q7f-07-group-hours', role: 'ad', who: CUT, iso: '2026-12-21', date: 'Mon 21 Dec', gridAll: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['psy', 'riddler', 'spaceman'], sub: PLACED('Saber'), acts: ['move', 'del'], change: W.w4.slice(1), rmk: 'full', rmkText: 'Family trip', durOnly: 'chip' }] },
  { id: 'q7f-08-member-hours', role: 'us', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', gridAll: true, cards: [Q7({ main: W.q7headA, pen: false, durOnly: 'chip' })] },
  { id: 'q7f-09-oil-bid', role: 'ad', who: CUT, iso: '2026-12-18', date: 'Fri 18 Dec', gridAll: true,
    cards: [{ box: 'c k-oil s-a whole', t: 'FO', main: W.w5head, pucks: ['psy'], sub: `<span class="bp-placedline">${W.w5sub}</span>`, acts: ['edit', 'del'] }, LL_PEND] },
  { id: 'q7f-10-course', role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', gridAll: true, add: { dur: 'Whole day' }, cards: [CSE] },
  /* OD with an OIL award (his example): an OIL award given on Cutter's OD day (moreWorld); the add part kept only if
     today's window offers leave over an OD (add: 'real') */
  { id: 'q7f-11-od-oil', role: 'ad', who: CUT, iso: '2026-12-11', date: 'Fri 11 Dec', gridAll: true, add: 'real',
    cards: [{ fromCell: true, t: 'OD', main: W.headCourse, pucks: ['psy'], sub: PLACED('Cutter'), acts: ['move', 'del'], pen: true, rmk: 'full' },
      { box: 'c k-oil s-a whole', t: 'FO', main: W.w5head, pucks: ['psy'], sub: `<span class="bp-placedline">${W.w5sub}</span>`, acts: ['edit', 'del'] }] },
  /* the drag window, as today's app opens it (nothing drawn into it): one man over three days; three men over three days */
  { id: 'q7f-12-drag-days', role: 'ad', who: DASH, iso: '2026-12-01', drag: [DASH, '2026-12-01', DASH, '2026-12-03'], gridAll: true, cards: [] },
  /* Q7h (chat 221, 29 Nov 26 — his "show pick a range as well as the hours … is this a either or"): an LL 10:00–15:00
     over five days, filed on the Inputs page, Ghost's Wed 16 Dec tapped — the hours across columns 3–4 and, on a row of
     their own under it, All 5 days in column 3 and Wed 16 in column 4 */
  { id: 'q7h-hours-several', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', gridAll: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['riddler'], sub: PLACED('Ghost'), acts: ['move', 'del'], rmk: 'full', durOnly: 'chip', chipsToo: true,
      marks: [['.rd-durgrid', '1']] }] },
  /* Q7i (chat 221, 29 Nov 26 — his "is there a better way to design it such that you can select the date range right
     beside the title"): a several-day leave's All N days · the day stand at the right of its card's heading line, so the
     Duration row keeps one line — Whole day, AM and PM, then the hours (set hours) or nothing in columns 3–4 */
  { id: 'q7i-hours-several', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', gridAll: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['riddler'], sub: PLACED('Ghost'), acts: ['move', 'del'], rmk: 'full', durOnly: 'chip', chipsInHead: true,
      marks: [['.rd-headchips', '1'], ['.rd-durgrid', '2']] }] },
  { id: 'q7i-several', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', gridAll: true,
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['riddler'], sub: PLACED('Saber'), acts: ['approved', 'refuseOff', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'Whole day', chips: true, chipsInHead: true,
      marks: [['.rd-headchips', '1'], ['.rd-durgrid', '2']] }] },
  /* Q7j (chat 221 — his "For the no manning row is amber or red. How does it look like if it's a few items amber/red?",
     beside his circle round the empty space right of that line): the same card on a day where three rows are amber or
     red, today's DayLine markup (Available P red first, then each turned row), Auto-approve kept as it shows there */
  { id: 'q7j-busy-line', role: 'ad', who: GHOST, iso: '2026-12-16', date: 'Wed 16 Dec', till: '18 Dec', gridAll: true, keepSwitch: true,
    dayPairs: [['Available P', '22.5', 'red'], ['IP', '2', 'amber'], ['WSO', '3', 'amber'], ['Flight lead', '4', 'amber']],
    cards: [{ box: 'c k-ll s-a whole', t: 'LL', main: W.q7headA, pucks: ['riddler'], sub: PLACED('Saber'), acts: ['approved', 'refuseOff', 'move', 'del'], rmk: 'full', leave: 'LL', dur: 'Whole day', chips: true, chipsInHead: true,
      marks: [['[data-testid="bid-dayline"]', '1'], ['.rd-headchips', '2']] }] },
  { id: 'q7f-13-drag-people', role: 'ad', who: DASH, iso: '2026-12-01', drag: [DASH, '2026-12-01', GHOST, '2026-12-03'], gridAll: true, cards: [] },
]

const CSS = `
.dk-ic{width:14px;height:14px;flex:none;margin-right:5px}
.dl-acts .dk-a,.dl-acts .dk-r{padding-left:6px !important;padding-right:6px !important;white-space:nowrap}
@media (max-width:600px){.dk-ic{width:12px;height:12px;margin-right:4px} .dl-acts .dk-a,.dl-acts .dk-r{font-size:.9em !important}}
.dl-acts .dk-b{display:inline-flex;align-items:center;justify-content:center}
.dk-a{color:#8FE0A8 !important} .dk-r{color:#FFA6AD !important}
.dl-acts .dk-b.dk-a{border-color:color-mix(in srgb, #8FE0A8 45%, transparent) !important}
.dl-acts .dk-b.dk-r{border-color:color-mix(in srgb, #FFA6AD 45%, transparent) !important}
.dl-acts .dk-b.dk-a.on{background:#57C97A !important;border-color:#57C97A !important;color:#0b1116 !important}
.dl-acts .dk-b.dk-r.on{background:#F0555F !important;border-color:#F0555F !important;color:#0b1116 !important}
.dl-acts .dchip.dk-ring{outline:2px solid var(--accent) !important;outline-offset:2px}
.dl-acts .dchip.dk-off{color:#7d8794 !important}
.dl-acts .dk-b.dk-off{border-color:var(--edge) !important}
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
.rd .rd-pucks{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0 2px;width:fit-content}
.rd .rd-change{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;align-items:center}
.rd .rd-change .note{padding-left:2px}
.rd .dl-head .ev-pen{margin-left:auto;align-self:center;width:30px;height:30px;border-radius:7px}
.rd .dl-head .ev-pen .pen-ic{width:15px;height:15px}
.rd .rd-doconly{justify-content:flex-end}
.rd .rd-card .rd-line{margin-top:8px}
.rd .rd-card .rd-line .note{flex:1 1 auto}
.rd-new{outline:2px dashed #FFD23F !important;outline-offset:2px}
.rd-tag{position:fixed;z-index:2147483647;background:#FFD23F;color:#15171c;font:800 11px/17px system-ui,sans-serif;padding:0 6px;border-radius:9px;pointer-events:none;box-shadow:0 0 0 1px #15171c;white-space:nowrap}
.rv-hide{display:none !important}
.rd .rd-hourchip{display:inline-flex;align-items:center;gap:0;white-space:nowrap}
.rd .rd-hourchip .pen-ic{width:13px;height:13px;margin-right:5px}
.rd .dl-head .rd-penwrap{margin-left:auto;align-self:center;display:inline-flex;align-items:center;gap:6px}
.rd .dl-head .rd-penwrap .ev-pen{margin-left:0}
.rd .rd-penlab{font-size:12px;font-weight:600;color:var(--muted)}
.rd .rd-card .rd-linkrow{margin-top:8px}
.rd .rd-link{background:none;border:0;padding:0;color:var(--accent);font:inherit;font-weight:600;cursor:pointer;text-align:left}
.rd-durgrid{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;flex-wrap:nowrap !important}
.rd-durgrid > *{margin:0 !important;min-width:0;width:auto !important}
.rd-durgrid > button{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
.rd-durgrid .rd-ampm{display:grid;grid-template-columns:1fr 1fr;gap:var(--rd-pairgap,6px)}
.rd-durgrid .rd-ampm > button{margin:0 !important;min-width:0;width:100%;padding-left:0 !important;padding-right:0 !important;display:inline-flex;align-items:center;justify-content:center}
.rd-durgrid .rd-span2{grid-column:3 / span 2}
.rd-durgrid .rd-hourchip{gap:0}
.rd .dl-head .dl-text{flex:1 1 auto;min-width:0}
.rd .dl-head .dl-main:has(.rd-headchips){display:flex;align-items:center;gap:8px}
.rd .dl-head .rd-headchips{margin-left:auto;display:inline-flex;gap:6px;flex:none}
.rd .dl-head .rd-headchips button{margin:0 !important}
.rd-guide{position:fixed;z-index:2147483646;width:0;border-left:1px dashed rgba(63,208,230,.7);pointer-events:none}`

/* the transform, in the page (the drawing of record's, extended): the window today's app opens on an empty day of the
   same man becomes the frame's */
function transform(f) {
  const vis = e => e && e.getBoundingClientRect().width > 0
  const sheet = ['bid-picker', 'raptor-sheet'].map(t => document.querySelector(`[data-testid="${t}"]`)).find(vis)
  if (!sheet) return { err: 'no window' }
  const held = f.cards.length > 0
  sheet.classList.add('rd')
  const hd = sheet.querySelector('.bidsheet-hd')
  hd.querySelector('.when, .dt').textContent = f.date
  /* another man's day (s09): the title's name is his */
  if (f.name) { const nm = [...hd.querySelectorAll('*')].find(e => !e.children.length && e.textContent.trim() && e.textContent.trim() !== f.date && !e.closest('button') && !/^\s*$/.test(e.textContent)); if (nm) nm.textContent = f.name }
  const tillOf = f.till || f.date.split(' ').slice(1).join(' ')
  const setTill = root => { const t = root.querySelector('[data-testid="bid-tilldate"]'); if (t) t.textContent = 'till ' + tillOf }
  setTill(sheet)
  const dayline = sheet.querySelector('[data-testid="bid-dayline"]'), rmk = sheet.querySelector('[data-testid="bid-rmk-row"]')
  const dur = sheet.querySelector('.bp-dur'), leave = sheet.querySelector('[aria-label="Which leave"]')
  /* Q7f: the add part kept only where today's window offers leave on this day */
  if (f.add === 'real') f.add = dur && vis(dur) ? { dur: 'Whole day' } : null
  if (held && dayline) dayline.querySelector('[data-testid="bid-dayline-calm"]').textContent = 'No manning row is amber or red'
  /* Q7j: a busy day — the calm line replaced by today's pairs, each its name and figure in its level's colour */
  if (f.dayPairs && dayline) { const pr = dayline.querySelector('.dl-pairs'); if (pr) pr.innerHTML = f.dayPairs.map(([n, v, l], i) => `<span class="dl-pairwrap">${i ? '<span class="dl-dot" aria-hidden="true">·</span>' : ''}<span class="dl-row dl-${l}"><span class="dl-name">${n}</span> <span class="dl-fig">${v}</span></span></span>`).join('') }
  sheet.querySelectorAll('[data-testid^="bid-"].lv.lit').forEach(b => b.classList.remove('lit'))
  const grant = sheet.querySelector('[data-testid="bid-oil"] .lv-code'); if (grant) grant.textContent = 'Grant OIL'
  const litDur = (row, word) => row.querySelectorAll('button').forEach(b => { const on = b.textContent.trim() === word; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false') })
  const puck = id => {
    const src = document.querySelector(`[data-testid="person-${id}"] .puck`); if (!src) return ''
    const copy = (a, b) => { const cs = getComputedStyle(a); for (const k of ['display', 'alignItems', 'gap', 'background', 'color', 'font', 'letterSpacing', 'padding', 'border', 'borderRadius', 'height', 'minWidth', 'lineHeight', 'boxShadow', 'overflow', 'whiteSpace', 'textShadow', 'margin', 'justifyContent', 'boxSizing', 'width']) b.style[k] = cs[k]; [...a.children].forEach((c, i) => copy(c, b.children[i])) }
    const c = src.cloneNode(true); copy(src, c); c.style.width = src.getBoundingClientRect().width + 'px'; c.style.flex = 'none'
    return c.outerHTML
  }
  /* Q7c: the Duration row on the card's four columns — the gap read off the last row (CSE · OD · Grant OIL · ⋯), so the
     row's edges are that row's edges; AM and PM share column 2; columns 3–4 hold the hours, Pick a range, or the
     several-day chips one a column */
  const exBtns = [...(sheet.querySelector('[data-testid="bid-extra-row"]')?.children || [])].filter(vis)
  const colGap = exBtns.length > 1 ? exBtns[1].getBoundingClientRect().left - exBtns[0].getBoundingClientRect().right : 8
  const gridDur = (row, mode) => {
    const all = [...row.querySelectorAll('button')], by = t => all.find(b => b.textContent.trim() === t)
    const whole = by('Whole day'), am = by('AM'), pm = by('PM'), pr = row.querySelector('[data-testid="span-range"]')
    if (!whole || !am || !pm) return
    const pair = document.createElement('span'); pair.className = 'rd-ampm'; pair.append(am, pm)
    let tail = []
    if (mode === 'hours') {
      const ch = pm.cloneNode(false); ch.removeAttribute('data-testid'); ch.classList.add('on', 'rd-hourchip', 'rd-span2'); ch.setAttribute('aria-pressed', 'true')
      ch.innerHTML = `${f.PEN}<span>${f.W.q7chip}</span>`; tail = [ch]
    } else if (mode === 'range' && pr) { pr.classList.add('rd-span2'); tail = [pr] }
    else if (mode === 'chips' && f.CHIPS) { const t = document.createElement('div'); t.innerHTML = f.CHIPS; tail = [...t.children] }
    row.replaceChildren(whole, pair, ...tail)
    row.classList.add('rd-durgrid'); row.style.columnGap = colGap + 'px'
  }
  let anchor = dayline || hd, n = 0
  for (const c of f.cards) {
    let box = c.box
    if (c.fromCell) { const g = document.querySelector(`[data-testid="cell-${f.who}-${f.iso}"] .c`); if (g) box = [...g.classList].filter(k => /^(c|k-|s-)$|^(c|k-|s-)/.test(k)).join(' ') + (c.box && /\bam\b/.test(c.box) ? '' : ' whole') }
    const card = document.createElement('div'); card.className = 'rd-card'; card.dataset.rd = ++n
    const pucks = c.pucks ? `<span class="rd-pucks">${c.pucks.map(puck).join('')}</span>` : ''
    const acts = c.acts.length ? `<div class="dl-acts bp-acts">${c.acts.map(a => f.ACT[a]).join('')}</div>` : ''
    const on = i => (c.changeOn || 0) === i ? ' on' : ''
    const change = c.change ? `<div class="rd-change"><span class="note">${f.W.w4[0]}</span><button class="pchip${on(0)}">${c.change[0]}</button><button class="pchip${on(1)}">${c.change[1]}</button></div>` : ''
    const penBtn = `<button type="button" class="ev-ctl ev-pen" title="Edit" aria-label="Edit ${c.t}, ${f.date}">${c.penIcon === 'clock' ? f.CLOCK : f.PEN}</button>`
    /* Q7 hintB: a small word beside the pencil */
    const pen = !c.pen ? '' : c.penLabel ? `<span class="rd-penwrap"><span class="rd-penlab">${c.penLabel}</span>${penBtn}</span>` : penBtn
    const boxHtml = c.noBox ? '' : `<span class="leg-box dl-box" aria-hidden="true"><span class="${box}">${c.t}</span></span>`
    const headChips = c.chipsInHead && f.CHIPS ? `<span class="rd-headchips">${f.CHIPS}</span>` : ''
    card.innerHTML = `<ul class="daylist flat"><li class="dl-line dl-card"><div class="dl-head">${boxHtml}<div class="dl-text"><span class="dl-main">${c.main}${headChips}</span>${pucks}${c.sub ? `<span class="dl-sub bp-placed">${c.sub}</span>` : ''}</div>${pen}</div>${acts}${change}</li></ul>`
    /* a line of words inside the card, after its buttons (w8, w9) — the window's own note look, plain, not the warning's */
    if (c.line) { const lr = document.createElement('div'); lr.className = 'bidsheet-row rd-line'; lr.innerHTML = `<span class="note">${c.line}</span>`; card.appendChild(lr) }
    /* Q8h: a link under the card, in the app's cyan link look (Approvals' date link, "3 Dec ›") */
    if (c.link) { const lr = document.createElement('div'); lr.className = 'bidsheet-row rd-linkrow'; lr.innerHTML = `<button type="button" class="rd-link">${c.link}</button>`; card.appendChild(lr) }
    if (c.rmk && rmk) {
      const row = rmk.cloneNode(true); setTill(row)
      if (c.rmk === 'doc') { row.querySelectorAll('textarea, input, label, [data-testid="bid-tilldate"]').forEach(e => e.remove()); [...row.children].forEach(ch => { if (!ch.querySelector('button') && ch.tagName !== 'BUTTON') ch.remove() }); row.classList.add('rd-doconly') }
      if (c.rmkText) row.querySelector('textarea').value = c.rmkText
      card.appendChild(row)
    }
    if (c.leave && dur && leave) {
      const d2 = dur.cloneNode(true), l2 = leave.cloneNode(true)
      litDur(d2, c.dur || 'Whole day'); l2.querySelector(`[data-testid="bid-${c.leave}"]`)?.classList.add('lit')
      /* R4 (s01): the several-day window's own two chips, cloned from the real window, where Pick a range stands */
      if (c.durGrid) gridDur(d2, c.durGrid)
      else if (c.chips && c.chipsInHead) d2.querySelector('[data-testid="span-range"]')?.remove()
      else if (c.chips && f.CHIPS) {
        const pr = d2.querySelector('[data-testid="span-range"]')
        if (pr) { const w = document.createElement('span'); w.className = 'rd-chips'; w.style.cssText = 'display:inline-flex;gap:inherit;margin-left:auto'; w.innerHTML = f.CHIPS; pr.replaceWith(w) }
      }
      card.appendChild(d2)
      /* D2897's line stands just above the leave buttons, where the below-zero line stands (D2031) */
      if (c.noteText) { const nr = document.createElement('div'); nr.className = 'bidsheet-row rd-noteline'; nr.innerHTML = `<span class="note warn">${c.noteText}</span>`; card.appendChild(nr) }
      card.appendChild(l2)
    }
    /* Q7: the Duration row alone (no leave buttons), Whole day · AM · PM with nothing lit; "Pick a range" left out, or
       (hintA) a lit fourth chip in its place — the hours, with the pencil inside */
    if (c.durOnly && dur) {
      const d2 = dur.cloneNode(true); litDur(d2, '')
      const pr = d2.querySelector('[data-testid="span-range"]')
      if (c.durOnly === 'grid') gridDur(d2, 'hours')
      else if ((c.durOnly === 'chip' || c.durOnly === 'chip5') && pr) {
        const proto = [...d2.querySelectorAll('button')].find(b => b.textContent.trim() === 'PM')
        const ch = proto.cloneNode(false); ch.removeAttribute('data-testid'); ch.classList.add('on', 'bp-range', 'rd-hourchip'); ch.setAttribute('aria-pressed', 'true')
        ch.innerHTML = `${f.PEN}<span>${f.W.q7chip}</span>`
        if (c.durOnly === 'chip5') pr.before(ch); else pr.replaceWith(ch)
        if (c.chipsToo && f.CHIPS) { const t = document.createElement('div'); t.innerHTML = f.CHIPS; ch.after(...t.children) }
      } else pr?.remove()
      card.appendChild(d2)
    }
    anchor.after(card); anchor = card
  }
  if (f.add) {
    if (dur) litDur(dur, f.add.dur)
    if (held) { const extra = sheet.querySelector('[data-testid="bid-extra-row"]'); rmk?.remove(); [dur, leave].forEach(e => e && extra.before(e)) }
  } else {
    rmk?.remove(); dur?.remove(); leave?.remove()
    if (!f.keepSwitch) sheet.querySelector('[data-testid="bid-approve-tick"]')?.remove()
  }
  if (f.noLast) sheet.querySelector('[data-testid="bid-extra-row"]')?.classList.add('rv-hide')
  document.querySelectorAll('td.selcell').forEach(td => td.classList.remove('selcell'))
  const cell = document.querySelector(`[data-testid="cell-${f.who}-${f.iso}"]`)
  cell?.classList.add('selcell')
  /* s11: the schedule's credit drawn into the grid's cell too (the world holds none) */
  if (f.cellBox && cell && !cell.querySelector('.rd-cellbox')) {
    const ref = document.querySelector(`[data-testid="cell-${f.who}-2026-12-17"] .c`)
    const s = document.createElement('span'); s.className = (ref ? [...ref.classList].join(' ') : f.cellBox.box) + ' rd-cellbox'; s.textContent = f.cellBox.t
    const host = ref?.parentElement ? ref.parentElement.cloneNode(false) : null
    if (host) { host.classList.add('rd-cellhost'); host.appendChild(s); cell.appendChild(host) } else cell.appendChild(s)
  }
  const over = el => el.scrollWidth - el.clientWidth
  return { ok: true, cell: !!cell, sheetOver: over(sheet), height: Math.round(sheet.getBoundingClientRect().height), top: Math.round(sheet.getBoundingClientRect().top),
    spill: [...sheet.querySelectorAll('button, .puck, .dl-main, .dl-sub, textarea, .note')].filter(e => vis(e) && (e.getBoundingClientRect().right > sheet.getBoundingClientRect().right - 1 || e.scrollWidth > e.clientWidth + 1)).map(e => (e.textContent || e.className).trim().slice(0, 24)) }
}
/* Q7f: Q7c's columns put on EVERY Duration row of the open window — a card's, the add part's, the drag window's.
   Whole day column 1; AM and PM column 2 (each in its own half, so a lone PM keeps the PM place); what is left — the
   hours, Pick a range, the several-day buttons, a note — across columns 3–4, two buttons one a column. The gap is the
   leave buttons' own. */
function gridAllPass() {
  const vis = e => e && e.getBoundingClientRect().width > 0
  const sheet = ['bid-picker', 'raptor-sheet', 'select-sheet'].map(t => document.querySelector(`[data-testid="${t}"]`)).find(vis)
  if (!sheet) return 'no window'
  /* the gap of the window's last row (CSE · OD · Grant OIL · ⋯), as Q7c measured it */
  const ex = [...(sheet.querySelector('[data-testid="bid-extra-row"], [data-testid="sel-extra-row"]')?.children || [])].filter(vis)
  const xb = ex.length > 1 ? ex : [...sheet.querySelectorAll('button')].filter(b => vis(b) && /^(CSE|OD)$/.test(b.textContent.trim()))
  const gap = xb.length > 1 ? xb[1].getBoundingClientRect().left - xb[0].getBoundingClientRect().right : 8
  const out = []
  for (const row of [...sheet.querySelectorAll('.bp-dur')].filter(vis)) {
    const kids = [...row.children].flatMap(k => k.classList.contains('rd-chips') ? [...k.children] : [k]).filter(k => k.tagName !== 'SCRIPT')
    const word = k => k.textContent.trim()
    const whole = kids.find(k => word(k) === 'Whole day'), am = kids.find(k => word(k) === 'AM'), pm = kids.find(k => word(k) === 'PM')
    const rest = kids.filter(k => k !== whole && k !== am && k !== pm && vis(k))
    row.replaceChildren(); row.classList.add('rd-durgrid'); row.style.columnGap = gap + 'px'
    if (whole) { whole.style.gridColumn = '1'; row.append(whole) }
    if (am || pm) {
      const pr = document.createElement('span'); pr.className = 'rd-ampm'; pr.style.gridColumn = '2'
      if (am) { am.style.gridColumn = '1'; pr.append(am) }
      if (pm) { pm.style.gridColumn = '2'; pr.append(pm) }
      row.append(pr)
    }
    if (rest.length === 1) { rest[0].style.gridColumn = '3 / span 2'; row.append(rest[0]) }
    else if (rest.length === 3) { rest[0].style.gridColumn = '3 / span 2'; rest[1].style.gridColumn = '3'; rest[2].style.gridColumn = '4'; row.append(...rest); row.style.rowGap = row.style.columnGap }
    else rest.forEach((k, i) => { k.style.gridColumn = String(Math.min(3 + i, 4)); row.append(k) })
    out.push(kids.map(word).join('|'))
  }
  return `gap ${gap.toFixed(1)}: ` + out.join(' / ')
}
/* Q7f: a drag across the grid, as a person does it — the mouse (desktop), or a touch held 250ms then moved (phone) */
async function dragSel(p, [w1, d1, w2, d2]) {
  await reach(p, w1, d1)
  const box = async (w, d) => (await p.locator(`[data-testid="cell-${w}-${d}"]`).first().boundingBox())
  const a = await box(w1, d1), b = await box(w2, d2)
  const A = { x: a.x + a.width / 2, y: a.y + a.height / 2 }, B = { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  const sheet = p.locator('[data-testid="select-sheet"]')
  if (!PHONE) {
    await p.mouse.move(A.x, A.y); await p.mouse.down(); await p.mouse.move(A.x + 8, A.y); await p.mouse.move(B.x, B.y, { steps: 8 }); await p.mouse.up()
  } else {
    const c = await p.context().newCDPSession(p)
    const t = (type, pt) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt.x, y: pt.y }] : [] })
    await t('touchStart', A); await sleep(300)
    for (let i = 1; i <= 10; i++) { await t('touchMove', { x: A.x + (B.x - A.x) * i / 10, y: A.y + (B.y - A.y) * i / 10 }); await sleep(30) }
    await t('touchEnd'); await c.detach()
  }
  await sheet.waitFor({ state: 'visible', timeout: 4000 })
  await sleep(500)
}
/* the marks: a dashed outline on the element, a numbered tag beside it (the drawing of record's look) */
async function markList(p, list) {
  return p.evaluate(list => {
    document.querySelectorAll('.rd-tag').forEach(t => t.remove()); document.querySelectorAll('.rd-new').forEach(e => e.classList.remove('rd-new'))
    const missing = []
    for (const [sel, text, side] of list) {
      const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) { missing.push(sel); continue }
      const before = e.getBoundingClientRect()
      e.classList.add('rd-new')
      if (/\.move$/.test(sel)) { const d = e.nextElementSibling; if (d) d.classList.add('rd-new') }
      const r = e.getBoundingClientRect(), t = document.createElement('span'); t.className = 'rd-tag'; t.textContent = text; document.body.appendChild(t)
      if (Math.abs(r.width - before.width) > 0.5 || Math.abs(r.top - before.top) > 0.5) missing.push('MOVED ' + sel)
      const tw = t.getBoundingClientRect().width
      /* 't': on the element's top-left corner, so it covers no neighbour's words */
      if (side === 't') { t.style.left = Math.max(2, r.left - tw / 2) + 'px'; t.style.top = Math.max(2, r.top - 9) + 'px'; continue }
      const right = side === 'r' || r.left - tw - 4 < 2
      t.style.left = (right ? Math.min(innerWidth - tw - 2, r.right + 4) : r.left - tw - 4) + 'px'
      t.style.top = Math.max(2, r.top + r.height / 2 - 9) + 'px'
    }
    return missing
  }, list)
}
const cardMarks = f => f.cards.flatMap((c, i) => (c.marks || []).map(([s, t, side]) => [s === 'CARD' ? `.rd-card[data-rd="${i + 1}"]` : s.startsWith('[aria') || s.startsWith('.') ? `.rd-card[data-rd="${i + 1}"] ${s}` : s, t, side])).concat(f.marks || [])
/* the crop: the given elements, the tags, padded, inside the screen */
async function clip(p, file, sels, maxH) {
  await sleep(300)
  const box = await p.evaluate(([sels, maxH]) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).concat([...document.querySelectorAll('.rd-tag')])
      .filter(e => e && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().bottom > 0 && e.getBoundingClientRect().top < innerHeight && getComputedStyle(e).visibility !== 'hidden')
    if (!els.length) return null
    const rs = els.map(e => e.getBoundingClientRect()), pad = 12
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - pad), y = Math.max(0, Math.min(...rs.map(r => r.top)) - pad)
    const bottom = Math.min(innerHeight, Math.max(...rs.map(r => r.bottom)) + pad, maxH ? y + maxH : 1e9)
    return { x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + pad) - x, height: bottom - y }
  }, [sels, maxH])
  const name = `${file}-${PHONE ? 'phone' : 'desktop'}.png`
  if (!box) { console.log('  NO PICTURE (nothing to crop)', name); return }
  await p.screenshot({ path: path.join(IMG, name), clip: box })
  console.log('  picture', name, Math.round(box.width) + 'x' + Math.round(box.height))
}
const winSels = f => ['[data-testid="bid-picker"]', '[data-testid="raptor-sheet"]', '[data-testid="select-sheet"]', `[data-testid="cell-${f.who}-${f.iso}"]`]
let CHIPS = null
async function draw(p, f0) {
  const f = { ...f0, ACT, PEN, CLOCK, W, CHIPS }
  try {
    if (f.drag) await dragSel(p, f.drag)
    else await tap(p, f.tapWho || f.who, f.base || BASE)
    /* Q4's example: Hex has turned Auto-approve off — pressed off for real in this window, turned back on after */
    if (f.switchOff) { const sw = p.locator('[data-testid="bid-approve-tick"]:visible').first(); if ((await sw.getAttribute('aria-checked')) === 'true') { await press(p, sw); await sleep(300) } console.log('  Auto-approve now', await sw.getAttribute('aria-checked')) }
    await reach(p, f.who, f.iso)
    const r = f.drag ? { ok: true, height: '-', top: '-', cell: true, sheetOver: 0, spill: [] } : await p.evaluate(transform, f)
    if (!r.ok) throw new Error(JSON.stringify(r))
    if (f.gridAll) console.log('  grid', await p.evaluate(gridAllPass))
    /* the tapped day kept in sight just above the window (a phone's sheet covers the middle of the grid) */
    const moved = await p.evaluate(f => {
      const cell = document.querySelector(`[data-testid="cell-${f.who}-${f.iso}"]`)
      const sheet = ['bid-picker', 'raptor-sheet'].map(t => document.querySelector(`[data-testid="${t}"]`)).find(e => e && e.getBoundingClientRect().width > 0)
      if (!cell || !sheet) return 'no cell'
      /* the window's visible frame: the sheet, or an ancestor drawn above it (its rounded card), never the whole screen */
      let frame = sheet
      for (let e = sheet.parentElement, i = 0; e && i < 5; e = e.parentElement, i++) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.top < frame.getBoundingClientRect().top - 0.5 && r.height < innerHeight - 20) frame = e }
      const fr = frame.getBoundingClientRect(), cr = cell.getBoundingClientRect()
      if (cr.right < fr.left || cr.left > fr.right) return 0
      const delta = Math.round(cr.bottom - (fr.top - 12))
      if (delta <= 0) return 0
      /* the page scrolled up by just that much, so the cell stands right above the window; where the page is already at
         its foot (a phone), room is added below it, out of every picture, so it can scroll on */
      if (!document.getElementById('rdSpacer')) { const s = document.createElement('div'); s.id = 'rdSpacer'; s.style.height = '700px'; document.body.appendChild(s) }
      scrollBy(0, delta)
      const after = cell.getBoundingClientRect().bottom - (frame.getBoundingClientRect().top - 12)
      const dbg = after > 0 ? ' ' + JSON.stringify({ cell: [Math.round(cell.getBoundingClientRect().top), Math.round(cell.getBoundingClientRect().bottom)], frame: Math.round(frame.getBoundingClientRect().top), sy: scrollY, sc: (() => { const o = []; for (let e = cell.parentElement; e; e = e.parentElement) { if (e.scrollHeight > e.clientHeight + 2) o.push([e.tagName + '.' + String(e.className).slice(0, 20), e.scrollTop, e.scrollHeight, e.clientHeight, getComputedStyle(e).overflowY]) } return o })() }) : ''
      return `${delta} (frame ${frame.className.toString().slice(0, 30)}; ${after > 0 ? 'still covered' : 'clear'})${dbg}`
    }, f)
    if (moved) console.log('  grid scrolled', moved)
    console.log(`${f.id}: window ${r.height}px tall, top ${r.top} · cell ${r.cell} · sideways ${r.sheetOver} · spills ${JSON.stringify(r.spill)}`)
    /* Q7c: the card's four columns drawn as faint lines, from the first card's top to the last row's foot */
    if (f.guides) console.log('  columns', await p.evaluate(() => {
      const vis = e => e && e.getBoundingClientRect().width > 0
      const ex = [...document.querySelectorAll('[data-testid="bid-extra-row"]')].find(vis), card = [...document.querySelectorAll('.rd-card')].find(vis)
      if (!ex || !card) return 'none'
      const top = card.getBoundingClientRect().top, bot = ex.getBoundingClientRect().bottom, xs = []
      for (const b of [...ex.children].filter(vis)) { const r = b.getBoundingClientRect(); xs.push(r.left, r.right - 1) }
      for (const x of xs) { const g = document.createElement('div'); g.className = 'rd-guide'; g.style.left = x + 'px'; g.style.top = top + 'px'; g.style.height = (bot - top) + 'px'; document.body.appendChild(g) }
      const d = [...document.querySelectorAll('.rd-durgrid, .bp-dur')].filter(vis).map(r => [...r.querySelectorAll('button')].filter(vis).map(b => { const q = b.getBoundingClientRect(); return `${b.textContent.trim()}:${Math.round(q.left)}-${Math.round(q.right)}` }).join(' '))
      return xs.map(Math.round).join(',') + ' | dur ' + d.join(' / ')
    }))
    const ml = cardMarks(f)
    if (ml.length) { const miss = await markList(p, ml); if (miss.length) console.log('  MARK MISSING', miss); await clip(p, f.id, winSels(f)); await markList(p, []) }
    await clip(p, f.id + '-clean', winSels(f))
  } catch (e) { console.log('  FAILED', f.id, String(e.message || e).split('\n')[0]) }
  /* a box drawn into a grid cell (s11) leaves with its frame */
  await p.evaluate(() => document.querySelectorAll('.rd-cellhost, .rd-cellbox, .rd-guide').forEach(e => e.remove()))
  await closeAll(p)
  if (f0.switchOff) {
    await tap(p, CUT, '2026-12-01')
    const sw = p.locator('[data-testid="bid-approve-tick"]:visible').first()
    if (await sw.count() && (await sw.getAttribute('aria-checked')) !== 'true') { await press(p, sw); await sleep(300) }
    console.log('  Auto-approve back', await sw.getAttribute('aria-checked')); await closeAll(p)
  }
}

/* ---- the world: the drawing of record's (setupWorld), plus what these states need ---- */
const fileIn = (p, o) => p.evaluate(o => window.fileInput(o), o)
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const md = iso => `${MON[+iso.slice(5, 7) - 1]} ${+iso.slice(8)}`
async function bidOn(p, who, iso, code, approve) {
  await tap(p, who, iso)
  const sw = p.locator('[data-testid="bid-approve-tick"]').first()
  if (await sw.count()) { const on = (await sw.getAttribute('aria-checked')) === 'true' || (await sw.getAttribute('aria-pressed')) === 'true'; if (on !== approve) { await press(p, sw); await sleep(250) } }
  await press(p, `[data-testid="bid-picker"] [data-testid="bid-${code}"]`); await sleep(800); await closeAll(p)
}
async function moreWorld(p) {
  /* s01: Ghost's five approved LL days, Mon 14 – Fri 18 Dec, placed on the war (the world's Cutter is busy that week) */
  for (const iso of ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']) await bidOn(p, GHOST, iso, 'LL', true)
  /* s02a / s02b: leave with set hours, 10:00–15:00, filed on the Inputs page */
  await fileIn(p, { person: CUT, date: md('2026-12-22'), yr: 2026, type: 'LL', remarks: '', allday: false, s: 600, e: 900 })
  await fileIn(p, { person: RAN, date: md('2026-12-08'), yr: 2026, type: 'LL', remarks: '', allday: false, s: 600, e: 900 })
  /* s03: Ranger's approved LL on a closed day (30 Nov) and a past day (20 Nov), filed on the Inputs page */
  await fileIn(p, { person: RAN, date: md('2026-11-30'), yr: 2026, type: 'LL', remarks: '', allday: true })
  await fileIn(p, { person: RAN, date: md('2026-11-20'), yr: 2026, type: 'LL', remarks: '', allday: true })
  await sleep(1200)
  /* s10: a bid placed pending, then refused by the window's own Refuse */
  await bidOn(p, CUT, '2026-12-23', 'LL', false)
  await tap(p, CUT, '2026-12-23')
  const rf = p.locator('[data-testid="decide-refuse"]:visible, [data-testid^="dl-refuse-"]:visible').first()
  if (await rf.count()) { await press(p, rf); await sleep(700) } else console.log('  (no Refuse found for 23 Dec)')
  await closeAll(p)
  /* Q7f: an OIL award given on Cutter's OD day, Fri 11 Dec (his "OIL with OD") */
  await tap(p, CUT, '2026-12-11')
  if (await p.locator('[data-testid="bid-oil"]:visible').count()) {
    await press(p, '[data-testid="bid-oil"]'); await sleep(300); await press(p, '[data-testid="oil-pick-fo"]'); await sleep(200)
    if (await p.locator('[data-testid="oil-why"]:visible').count()) await p.fill('[data-testid="oil-why"]', 'Weekend det')
    await press(p, '[data-testid="oil-give"]'); await sleep(600)
  } else console.log('  (no Grant OIL on the OD day)')
  await closeAll(p)
  /* the several-day chips, from the real window on Ghost's Wed 16 Dec */
  await tap(p, GHOST, '2026-12-16')
  CHIPS = await p.evaluate(() => {
    const all = [...document.querySelectorAll('[data-testid="bid-picker"] button')].find(b => /^All \d+ days$/.test(b.textContent.trim()))
    if (!all) return null
    const nx = all.nextElementSibling
    return all.outerHTML + (nx && nx.tagName === 'BUTTON' ? nx.outerHTML : '')
  })
  /* Auto-approve back on (the s10 bid turned it off; the switch is remembered), as the drawings of record show it */
  await closeAll(p); await tap(p, CUT, '2026-12-01')
  const sw = p.locator('[data-testid="bid-approve-tick"]').first()
  if (await sw.count() && (await sw.getAttribute('aria-checked')) !== 'true' && (await sw.getAttribute('aria-pressed')) !== 'true') { await press(p, sw); await sleep(250) }
  console.log('  Auto-approve:', await sw.getAttribute('aria-checked'), await sw.getAttribute('aria-pressed'))
  console.log('  several-day chips:', CHIPS ? CHIPS.replace(/<[^>]+>/g, '|').replace(/\|+/g, '|') : 'NOT FOUND')
  await closeAll(p)
}
/* what the world must show on screen before anything is drawn (the how-to's "each staged record asserted ON SCREEN") */
async function assertWorld(p) {
  const want = [[GHOST, '2026-12-16'], [CUT, '2026-12-22'], [CUT, '2026-12-23'], [CUT, '2026-12-09'], [CUT, '2026-12-21'], [CUT, '2026-12-14'], [CUT, '2026-12-02']]
  for (const [w, iso] of want) {
    await reach(p, w, iso)
    const t = await p.evaluate(s => document.querySelector(s)?.textContent.trim() || '', `[data-testid="cell-${w}-${iso}"]`)
    console.log(`  on screen ${w} ${iso}: "${t}"`)
  }
}

/* ---- s07: the bell's two new lines (w10, w11), cloned from his real war line, in the bell's own list ---- */
async function bell(p) {
  try {
    await press(p, '#notifyBell'); await sleep(900)
    const r = await p.evaluate(W => {
      const list = document.querySelector('[data-testid="bell-list"]'); if (!list) return 'no list'
      const src = [...list.querySelectorAll('.bl-line')].find(l => /added and approved/.test(l.textContent)) || list.querySelector('.bl-line')
      const mk = (day, what, n) => {
        const c = src.cloneNode(true); c.removeAttribute('data-testid'); c.classList.add('rd-bl' + n)
        c.querySelector('.bl-name').textContent = W.bellWho; c.querySelector('.bl-day').textContent = day
        c.querySelector('.bl-what').textContent = `${what} · ${W.bellBy}`; c.querySelector('.bl-ago').textContent = 'now'
        return c
      }
      const a = mk('Thu 3 Dec', W.w10, 1), b = mk('Wed 9 Dec', W.w11, 2), c = mk('Fri 4 Dec', W.w10pending, 3)
      src.parentElement.prepend(c); src.parentElement.prepend(b); src.parentElement.prepend(a)
      return [...list.querySelectorAll('.bl-line')].map(l => l.textContent.replace(/\s+/g, ' ').trim())
    }, W)
    console.log('s07 bell:', JSON.stringify(r))
    const miss = await markList(p, [['.rd-bl1', '1'], ['.rd-bl2', '2'], ['.rd-bl3', '3']])
    if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, 's07-bell-lines', ['[data-testid="bell-list"]', '#notifyBell']); await markList(p, [])
    await clip(p, 's07-bell-lines-clean', ['[data-testid="bell-list"]', '#notifyBell'])
  } catch (e) { console.log('  FAILED s07', String(e.message || e).split('\n')[0]) }
  await p.keyboard.press('Escape').catch(() => {}); await sleep(400)
}

/* ---- s06: Approvals' "Also since you last looked" with a member's deleted approved leave (w26). The real line first:
   Ranger withdraws his pending bid on Wed 2 Dec after Saber's last look; the new line is that line, cloned. ---- */
async function approvals(p) {
  try {
    await press(p, '[data-testid="lw-tab-approvals"]'); await sleep(1800)
    /* the "also" list stands under the New choice only (ApprovalsPage) */
    const nw = p.locator('button:visible').filter({ hasText: /^New/ }).first()
    if (await nw.count()) { await press(p, nw); await sleep(900) } else console.log('  (no New choice found)')
    const r = await p.evaluate(W => {
      const also = document.querySelector('[data-testid="appr-also"]'); if (!also) return 'no also list'
      const src = also.querySelector('[data-testid="appr-also-withdrawn"]') || also.querySelector('.appr-aline'); if (!src) return 'no line'
      const c = src.cloneNode(true); c.removeAttribute('data-testid'); c.classList.add('rd-also')
      const box = c.querySelector('.appr-box'); if (box) { box.textContent = 'LL'; box.className = box.className.replace(/\bs-\w\b/, 's-r') }
      const dl = c.querySelector('.appr-dlink'); if (dl) dl.textContent = W.w26date + ' ›'
      c.querySelector('.appr-awhat').textContent = W.w26
      src.before(c)
      also.scrollIntoView({ block: 'center' })
      return [...also.querySelectorAll('.appr-aline')].map(l => l.textContent.replace(/\s+/g, ' ').trim())
    }, W)
    console.log('s06 also:', JSON.stringify(r))
    await sleep(400)
    const miss = await markList(p, [['.rd-also .appr-awhat', '1']]); if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, 's06-also-since', ['[data-testid="appr-also"]']); await markList(p, [])
    await clip(p, 's06-also-since-clean', ['[data-testid="appr-also"]'])
  } catch (e) { console.log('  FAILED s06', String(e.message || e).split('\n')[0]) }
}
async function withdraw(p) {
  await tap(p, RAN, '2026-12-02')
  const del = p.locator('[data-testid="bid-clear"]:visible').first()
  if (await del.count()) { await press(p, del); await sleep(800) } else console.log('  (no Delete on his 2 Dec bid)')
  await closeAll(p)
}

/* ---- s08: "To review" on Edit Schedule's week (Q6), as the Board's drawing (t1, t2): Monday 13 Jul, the demo week.
   An ALL AVAIL Training is filed for Monday so the Common Programme holds a row that came from an input. ---- */
function t8([mode, W]) {
  const day = [...document.querySelectorAll('#eWeek .day[data-day="0"]')].find(d => d.getBoundingClientRect().width > 0); if (!day) return { err: 'no Monday' }
  document.querySelectorAll('#rvCommon, #rvGround, #rvReview').forEach(e => e.removeAttribute('id'))
  const cp = day.querySelector('.sec-prog'), gp = day.querySelector('.sec-grnd'), pi = day.querySelector('.sec-inp')
  if (!cp || !gp || !pi) return { err: 'no sections', cp: !!cp, gp: !!gp, pi: !!pi }
  cp.id = 'rvCommon'; gp.id = 'rvGround'; pi.id = 'rvReview'
  /* the line "To take an input off, press Reject on it in Personal Inputs below." goes (w19), hidden, never removed */
  day.querySelectorAll('.pl-inpnote').forEach(n => { if (!pi.contains(n)) n.classList.add('rv-hide') })
  const proto = pi.querySelector('.accb.undo')
  const lines = [...pi.querySelectorAll('.pl-row')]
  const names = lines.filter(r => r.querySelector('.accb.undo')).map(r => (r.querySelector('.inpedit')?.textContent || '').trim().toLowerCase())
  let ground = 0, common = 0
  const addRej = (row, cls) => {
    const ppl = row.querySelector('.ppl'); if (!ppl || !proto || ppl.querySelector('.rv-rej')) return false
    const b = proto.cloneNode(true); b.removeAttribute('data-acck'); b.classList.add('rv-rej', cls)
    Object.assign(b.style, { marginLeft: '8px', alignSelf: 'center', flex: 'none' })
    ppl.style.display = 'flex'; ppl.style.alignItems = 'center'; ppl.style.flexWrap = 'nowrap'
    /* the pucks keep their own width beside it (pucks never shrink or wrap) */
    ;[...ppl.children].forEach(ch => { ch.style.flex = 'none' })
    /* on a phone the people column has no room beside the puck: the button drops under the people, as the week already
       places an input's button on a phone where its puck's line is full (D947) */
    if (innerWidth < 600) { ppl.style.flexWrap = 'wrap'; ppl.style.rowGap = '4px'; b.style.marginLeft = '0' }
    const addz = ppl.querySelector('.addz'); if (addz) addz.before(b); else ppl.appendChild(b)
    return true
  }
  for (const row of gp.querySelectorAll('.pl-row.gr-frominput')) if (addRej(row, 'rv-g')) ground++
  for (const row of cp.querySelectorAll('.ah-row')) {
    const nm = (row.querySelector('.nm .ntx')?.textContent || '').trim().toLowerCase()
    if (names.includes(nm) && addRej(row, 'rv-c')) common++
  }
  /* Personal Inputs → "To review": only what is not placed stays */
  const head = pi.querySelector('.sub-h')
  for (const n of head.childNodes) if (n.nodeType === 3 && /Personal Inputs/.test(n.textContent)) n.textContent = W.w16
  head.querySelectorAll('span').forEach(s => { if (s.textContent.trim() === 'Personal Inputs') s.textContent = W.w16 })
  const waiting = lines.filter(r => !r.querySelector('.accb.undo'))
  lines.filter(r => r.querySelector('.accb.undo')).forEach(r => r.classList.add('rv-hide'))
  if (!waiting.length) {
    [...pi.children].forEach(ch => { if (ch !== head) ch.classList.add('rv-hide') })
    const hint = head.querySelector('.pl-hint'); if (hint) hint.textContent = W.w17
  }
  return { ground, common, waiting: waiting.length, names }
}
async function weekShots(p, mode) {
  const parts = [['common', '#rvCommon'], ['ground', '#rvGround'], ['review', '#rvReview']]
  const marks = { common: [['#rvCommon .rv-c', '3', 'r']], ground: [['#rvGround .rv-g', '2', 'r']], review: [['#rvReview > .sub-h', '1']] }
  for (const [part, sel] of parts) {
    await p.evaluate(s => { const e = document.querySelector(s); if (e) { e.style.scrollMarginTop = '150px'; e.scrollIntoView({ block: e.getBoundingClientRect().height < innerHeight - 200 ? 'center' : 'start' }) } }, sel); await sleep(500)
    const top = await p.evaluate(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + 20, Math.max(1, r.top + 4)); return { top: Math.round(r.top), h: Math.round(r.height), clear: !!at && e.contains(at) } }, sel)
    if (!top.clear) console.log(`  (${part}: something covers its top edge at ${top.top})`)
    const miss = await markList(p, marks[part])
    if (miss.length) console.log('  MARK MISSING', part, miss)
    await clip(p, `s08-${mode}-${part}`, [sel]); await markList(p, [])
    await clip(p, `s08-${mode}-${part}-clean`, [sel])
  }
}
async function week(p) {
  try {
    await fileIn(p, { people: [{ p: 'allavail' }], date: 'Jul 13', yr: 2026, type: 'Training', title: 'Survival refresher', remarks: '', allday: false, s: 780, e: 840 })
    if (!PHONE) await p.setViewportSize({ width: 1536, height: 1100 })
    await p.evaluate(() => window.go('editsched')); await sleep(2000)
    const openPI = async () => { await p.evaluate(() => { const d = [...document.querySelectorAll('#eWeek .day[data-day="0"]')].find(x => x.getBoundingClientRect().width > 0); if (d && !d.querySelector('.sec-inp .pl-row')) d.querySelector('.sec-inp [data-pitog]')?.click() }); await sleep(800) }
    await openPI()
    let r = await p.evaluate(t8, ['none', W]); console.log('s08 none', JSON.stringify(r))
    await weekShots(p, 'none')
    /* one rejected for real: the Meeting, by today's Reject under Personal Inputs — the page redrawn first */
    /* the first state's injected parts taken away again (the app keeps the day's markup across a page change) */
    await p.evaluate(W => {
      document.querySelectorAll('.rv-rej').forEach(b => b.remove())
      document.querySelectorAll('.rv-hide').forEach(e => e.classList.remove('rv-hide'))
      const pi = document.getElementById('rvReview'), head = pi?.querySelector('.sub-h')
      if (head) { for (const n of head.childNodes) if (n.nodeType === 3 && n.textContent.includes(W.w16)) n.textContent = 'Personal Inputs'; const h = head.querySelector('.pl-hint'); if (h && h.textContent === W.w17) h.textContent = '⌃' }
    }, W)
    await p.evaluate(() => window.go('inputs')); await sleep(800); await p.evaluate(() => window.go('editsched')); await sleep(1800)
    await openPI()
    /* the visible Monday's own Reject on the Meeting line, pressed (the week keeps hidden copies of its days) */
    const rej = p.locator('#eWeek .day[data-day="0"] .sec-inp .pl-row:visible').filter({ hasText: 'Meeting' }).locator('.accb.undo:visible').first()
    if (await rej.count()) { await rej.scrollIntoViewIfNeeded(); if (PHONE) await rej.tap(); else await rej.click(); await sleep(1000) } else console.log('  (no Meeting Reject found)')
    console.log('  Meeting still on the Ground Programme:', await p.evaluate(() => { const d = [...document.querySelectorAll('#eWeek .day[data-day="0"]')].find(x => x.getBoundingClientRect().width > 0); return [...d.querySelectorAll('.sec-grnd .pl-row')].some(r => /^MEETING$/i.test((r.querySelector('.nm .ntx')?.textContent || '').trim())) }))
    await openPI()
    r = await p.evaluate(t8, ['one', W]); console.log('s08 one', JSON.stringify(r))
    await weekShots(p, 'one')
  } catch (e) { console.log('  FAILED s08', String(e.message || e).split('\n')[0]) }
}

/* ---- Q8i, step by step, ALL REAL: a fresh world (a new browser context: the demo installs afresh). Ranger (us / us, the
   member with a sign-in — Cutter has none) places his own pending LL bids on Mon 14 and Tue 15 Dec; Saber files on the
   Inputs page a CSE for him on 14 Dec (the brief's case) and an OL on 15 Dec (a leave: the kind the app's clash rule lets
   replace a bid — a course never does, `leavewar/inputgate.ts replaceBids`). Then what each person's screens show. ---- */
const STAMPS = {}
const OLDAY = '2026-12-16'   // two days after the first bid, so the two bids stay two (next-door bids of one leave join)
const SHEETS8 = ['[data-testid="bid-picker"]', '[data-testid="raptor-sheet"]', '[data-testid="daylist-sheet"]', '[data-testid="remarks-sheet"]', '[data-testid="closed-sheet"]', '[data-testid="award-sheet"]']
const readWin = p => p.evaluate(ids => {
  const el = ids.map(s => document.querySelector(s)).find(e => e && e.getBoundingClientRect().width > 0)
  return el ? `${el.getAttribute('data-testid')}: ${el.textContent.replace(/\s+/g, ' ').trim().slice(0, 400)}` : 'NO WINDOW'
}, SHEETS8)
async function warShot(p, name, who, iso, marks = []) {
  await tap(p, who, iso)
  console.log(`  ${name}:`, await readWin(p))
  console.log('    cell:', await p.evaluate(s => document.querySelector(s)?.textContent.trim(), `[data-testid="cell-${who}-${iso}"]`))
  if (marks.length) { const miss = await markList(p, marks); if (miss.length) console.log('  MARK MISSING', miss); await clip(p, name, [...SHEETS8, `[data-testid="cell-${who}-${iso}"]`]); await markList(p, []) }
  await clip(p, name + '-clean', [...SHEETS8, `[data-testid="cell-${who}-${iso}"]`])
  await closeAll(p)
}
async function fileOnInputs(p, type, iso, shotName) {
  await p.evaluate(() => window.go('inputs')); await sleep(1500)
  if (await p.locator('#inListBtn:visible').count()) { await press(p, '#inListBtn'); await sleep(600) }
  await press(p, '#inNew'); await p.waitForSelector('#inpEditPop', { timeout: 8000 }); await sleep(400)
  await p.selectOption('#inpEditType', type); await sleep(300)
  await p.selectOption('#inpEditPerson', RAN); await sleep(300)
  const d = p.locator(`[data-testid="inpEdCal-day-${iso}"]`)
  for (let i = 0; i < 12 && !(await d.count()); i++) { await press(p, p.locator('#inpEditPop button[aria-label*="ext"], #inpEditPop button:has-text("›")').last()); await sleep(250) }
  if (await d.count()) { await press(p, d); await sleep(300) } else console.log(`  (${iso} not reached in the window's calendar)`)
  const ticked = await p.evaluate(() => {
    const pop = document.getElementById('inpEditPop')
    const t = [...pop.querySelectorAll('*')].find(e => e.children.length <= 1 && /^\s*all day\s*$/i.test(e.textContent))
    const box = t && (t.closest('label')?.querySelector('input[type=checkbox]') || t.parentElement?.querySelector('input[type=checkbox]'))
    if (!box) return 'no box'
    if (!box.checked) box.click()
    return box.checked
  })
  await sleep(400)
  /* the window's outer frame, for the crop */
  await p.evaluate(() => {
    document.querySelectorAll('[data-rdwin]').forEach(e => e.removeAttribute('data-rdwin'))
    const inner = document.getElementById('inpEditPop'); let w = inner
    for (let e = inner; e && e !== document.body; e = e.parentElement) { if (/airpop|dialog|modal/i.test(e.className || '') || e.getAttribute('role') === 'dialog') w = e }
    w.setAttribute('data-rdwin', '1')
  })
  console.log(`  ${shotName} (before Save): all day ${ticked} ·`, await p.evaluate(() => document.getElementById('inpEditPop').textContent.replace(/\s+/g, ' ').trim().slice(0, 300)))
  const miss = await markList(p, [['#inpEditType', '1'], ['#inpEditPerson', '2'], ['#inpEditSave', '3', 't']]); if (miss.length) console.log('  MARK MISSING', miss)
  await clip(p, shotName, ['[data-rdwin]']); await markList(p, [])
  await clip(p, shotName + '-clean', ['[data-rdwin]'])
  /* Save, for real; whatever the app says after it, read off the screen */
  const toasts = []
  const grab = async () => toasts.push(...(await p.evaluate(() => [...document.querySelectorAll('#toastEl')].filter(e => e.getBoundingClientRect().width > 0 && e.textContent.trim()).map(e => { e.setAttribute('data-rdtoast', '1'); return e.textContent.replace(/\s+/g, ' ').trim() }))))
  /* the filing's own time, in the app's placed-line form ("Sun 29 Nov, 00:50"), for the drawn card */
  STAMPS[shotName] = await p.evaluate(() => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]} ${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}, ${z(d.getHours())}:${z(d.getMinutes())}` })
  await press(p, '#inpEditSave'); await sleep(250); await grab(); await sleep(700); await grab()
  if (await p.locator('#inpEditPop:visible').count()) {
    console.log('  (the window is still open after Save:', await p.evaluate(() => document.getElementById('inpEditPop').textContent.replace(/\s+/g, ' ').trim().slice(0, 300)), ')')
    await p.screenshot({ path: path.join(IMG, `${shotName}-asks-${PHONE ? 'phone' : 'desktop'}.png`) })
    const ok = p.locator('#inpEditPop button:visible, [role="dialog"] button:visible, button:visible').filter({ hasText: /^(No document|Save anyway|Save|Yes|OK|Later|Skip|Not now)/ }).first()
    if (await ok.count()) { console.log('  pressing', await ok.textContent()); await press(p, ok); await sleep(800); await grab() }
  }
  console.log('  the app said:', JSON.stringify([...new Set(toasts)]))
  /* the passing note it leaves, pictured while it stands */
  await clip(p, shotName + '-saved-note', ['[data-rdtoast]'])
  await p.evaluate(() => document.querySelectorAll('[data-rdtoast]').forEach(e => e.removeAttribute('data-rdtoast')))
}
async function bellShot(p, name, re) {
  await press(p, '#notifyBell'); await sleep(900)
  const lines = await p.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => l.textContent.replace(/\s+/g, ' ').trim()))
  console.log(`  ${name} bell (${lines.length}):`, JSON.stringify(lines.slice(0, 8)))
  const hit = re ? await p.evaluate(src => { const re = new RegExp(src); const l = [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].find(x => re.test(x.textContent)); if (l) l.classList.add('rd-q8bl'); return !!l }, re.source) : false
  if (hit) { await markList(p, [['.rd-q8bl', '1']]); await clip(p, name, ['[data-testid="bell-list"]', '#notifyBell']); await markList(p, []) }
  if (re && !hit) console.log(`  (no bell line matches ${re})`)
  await clip(p, name + '-clean', ['[data-testid="bell-list"]', '#notifyBell'])
  await p.keyboard.press('Escape').catch(() => {}); await sleep(400)
  return lines
}
async function q8iFlow(browser) {
  const ctx = await browser.newContext(PHONE
    ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  try {
    console.log('\n===== Q8i: a fresh world =====')
    /* Saber opens December for bidding */
    const a1 = await ctx.newPage(); watch(a1)
    await signIn(a1, 'ad', 'a'); await toWar(a1)
    await press(a1, '[data-testid="open-chip"]'); await a1.waitForSelector('[data-testid="open-dates"]')
    if ((await a1.locator('[data-testid="od-month-2026-12"]').getAttribute('aria-pressed')) !== 'true') { await press(a1, '[data-testid="od-month-2026-12"]'); await sleep(500) }
    await press(a1, '[data-testid="open-dates-close"]'); await sleep(600); await a1.close()
    /* 1 — Ranger places his own LL bids, pending (a member's bid always is) */
    const m1 = await ctx.newPage(); watch(m1)
    await signIn(m1, 'us', 'us'); await toWar(m1); await m1.addStyleTag({ content: CSS })
    for (const iso of ['2026-12-14', OLDAY]) {
      await tap(m1, RAN, iso); await press(m1, `[data-testid="bid-picker"] [data-testid="bid-LL"]`); await sleep(900)
      console.log(`  bid ${iso}:`, await readWin(m1)); await closeAll(m1)
    }
    await warShot(m1, 'q8i-1-cse-day-before', RAN, '2026-12-14', [[`[data-testid="cell-${RAN}-2026-12-14"]`, '1']])
    await warShot(m1, 'q8i-1-ol-day-before', RAN, OLDAY, [[`[data-testid="cell-${RAN}-${OLDAY}"]`, '1']])
    await m1.close()
    /* 2 — Saber files them on the Inputs page, for real */
    const a2 = await ctx.newPage(); watch(a2)
    await signIn(a2, 'ad', 'a'); await a2.addStyleTag({ content: CSS })
    const adminBellBefore = await a2.evaluate(() => document.querySelector('#notifyBell')?.textContent.trim())
    await fileOnInputs(a2, 'CSE', '2026-12-14', 'q8i-2-cse-input')
    await fileOnInputs(a2, 'OL', OLDAY, 'q8i-2-ol-input')
    /* 5 — what Saber (the admin, the war's runner) is shown: his bell, then Approvals */
    console.log('  admin bell badge before / after:', adminBellBefore, '/', await a2.evaluate(() => document.querySelector('#notifyBell')?.textContent.trim()))
    await bellShot(a2, 'q8i-5-admin-bell', /Ranger|bid|replace/i)
    await toWar(a2)
    await press(a2, '[data-testid="lw-tab-approvals"]'); await sleep(1800)
    for (const ch of [/^All/, /^New/]) {
      const b = a2.locator('button:visible').filter({ hasText: ch }).first()
      if (await b.count()) { await press(a2, b); await sleep(900) }
      console.log(`  Approvals (${ch.source}):`, await a2.evaluate(() => (document.querySelector('#page-leavewar') || document.body).innerText.replace(/\s+/g, ' ').trim().slice(0, 900)))
    }
    /* Approvals under New: what is still pending, and the "also" list — cut from the tab row to the "also" list's foot */
    const abox = await a2.evaluate(() => {
      const also = document.querySelector('[data-testid="appr-also"]'), tab = document.querySelector('[data-testid="lw-tab-approvals"]')
      if (!tab) return null
      const top = Math.max(0, tab.getBoundingClientRect().top - 10), bottom = Math.min(innerHeight, (also || tab).getBoundingClientRect().bottom + 16)
      return { x: 0, y: top, width: innerWidth, height: bottom - top }
    })
    if (abox) await a2.screenshot({ path: path.join(IMG, `q8i-5-admin-approvals-${PHONE ? 'phone' : 'desktop'}.png`), clip: abox })
    await press(a2, a2.locator('[data-testid^="lw-tab-"]:visible').filter({ hasText: /Grid/ }).first()).catch(() => {}); await sleep(1500)
    /* 4 (admin) — the war's days after it */
    await warShot(a2, 'q8i-4-cse-day-admin', RAN, '2026-12-14')
    await warShot(a2, 'q8i-4-ol-day-admin', RAN, OLDAY, [['[data-testid^="dl-n-"]', '1']])
    await a2.close()
    /* 3 — Ranger's bell; 4 — his days after it */
    const m2 = await ctx.newPage(); watch(m2)
    await signIn(m2, 'us', 'us'); await m2.addStyleTag({ content: CSS })
    await bellShot(m2, 'q8i-3-ranger-bell', /replaces your/)
    await toWar(m2)
    await warShot(m2, 'q8i-4-cse-day', RAN, '2026-12-14')
    await warShot(m2, 'q8i-4-ol-day', RAN, OLDAY, [['[data-testid^="dl-n-"]', '1']])
    /* the notice's real words, for the drawn card */
    await tap(m2, RAN, OLDAY)
    const nt = await m2.evaluate(() => document.querySelector('[data-testid^="dl-n-"] .dl-main, [data-testid^="dl-n-"]')?.textContent.replace(/\s+/g, ' ').replace(/OK, seen.*$/, '').trim())
    console.log('  the notice reads:', JSON.stringify(nt)); await closeAll(m2)
    /* 4 drawn — the same day in the new day window (s12's shape): the OL card, then the notice card */
    /* placed when Saber filed it for real (step 2), after the bid it replaced */
    const olPlaced = `<span class="bp-placedline">${W.placedBy} <b>Saber</b> · ${STAMPS['q8i-2-ol-input'] || W.stamp}</span>`
    console.log('  the OL was filed', STAMPS['q8i-2-ol-input'])
    const ol = { fromCell: true, t: 'OL', main: W.headApproved, pucks: ['bane'], sub: olPlaced, acts: ['move', 'del'], rmk: 'full', leave: 'OL', dur: 'Whole day' }
    await draw(m2, { id: 'q8i-4-ol-card', role: 'us', who: RAN, iso: OLDAY, date: 'Wed 16 Dec',
      cards: [ol, { noBox: true, main: nt || W.q8iNotice, acts: ['seen'], marks: [['CARD', '1']] }] })
    await m2.close()
  } catch (e) { console.log('  FAILED q8i', String(e.message || e).split('\n')[0]) }
  finally { await ctx.close() }
}
/* Q8j (chat 200, 29 Nov 26 — his "what else was showing for the replaced bid? Currently in the app"): today's app, not a
   drawing — Ranger's LL bid carries a remark; Saber files OL over it on the Inputs page; what Ranger then meets on the war:
   the "!" on his day, the notice with the bid's remark kept and "Add to the OL", and "OK, seen" */
async function q8jFlow(browser) {
  const ctx = await browser.newContext(PHONE
    ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  try {
    console.log('\n===== Q8j: today\'s replaced-bid notice, with the bid\'s remark =====')
    const a1 = await ctx.newPage(); watch(a1)
    await signIn(a1, 'ad', 'a'); await toWar(a1)
    await press(a1, '[data-testid="open-chip"]'); await a1.waitForSelector('[data-testid="open-dates"]')
    if ((await a1.locator('[data-testid="od-month-2026-12"]').getAttribute('aria-pressed')) !== 'true') { await press(a1, '[data-testid="od-month-2026-12"]'); await sleep(500) }
    await press(a1, '[data-testid="open-dates-close"]'); await sleep(600); await a1.close()
    const m1 = await ctx.newPage(); watch(m1)
    await signIn(m1, 'us', 'us'); await toWar(m1); await m1.addStyleTag({ content: CSS })
    await tap(m1, RAN, OLDAY); await press(m1, '[data-testid="bid-picker"] [data-testid="bid-LL"]'); await sleep(900)
    /* the bid's own words box is on its line in the day's list (DayList's pending-bid row) — the day opened again */
    await closeAll(m1); await tap(m1, RAN, OLDAY); await sleep(700)
    const rm = m1.locator('textarea[data-testid="bid-remarks"]:visible').first()
    await rm.click(); await rm.fill('Family wedding in KL'); await rm.press('Enter'); await sleep(900)
    console.log('  bid:', await readWin(m1)); await closeAll(m1); await m1.close()
    const a2 = await ctx.newPage(); watch(a2)
    await signIn(a2, 'ad', 'a'); await a2.addStyleTag({ content: CSS })
    await fileOnInputs(a2, 'OL', OLDAY, 'q8j-2-ol-input'); await a2.close()
    const m2 = await ctx.newPage(); watch(m2)
    await signIn(m2, 'us', 'us'); await toWar(m2); await m2.addStyleTag({ content: CSS })
    await warShot(m2, 'q8j-ol-day-today', RAN, OLDAY, [[`[data-testid="cell-${RAN}-${OLDAY}"]`, '1'], ['[data-testid^="dl-n-"]', '2']])
    await m2.close()
  } catch (e) { console.log('  FAILED q8j', String(e.message || e).split('\n')[0]) }
  await ctx.close()
}

/* ---- Q10: the pencil on Cutter's course card opens the input's own window over the war (b9's way: the Inputs page's
   real window, filled as the course reads, laid over the war's day window, which waits dimmed under it). A: its Type
   locked — the app's disabled select (the board's frozen look, `select[disabled]{opacity:.55}`). B: Type changed to
   Training for real in the real window, and one amber line under the Type box. ---- */
async function q10(p, variant) {
  const HRS = variant === 'hours'
  const f = HRS
    ? { id: 'q7b-tap-hours', role: 'ad', who: RAN, iso: '2026-12-08', date: 'Tue 8 Dec', cards: [Q7({ main: W.q7headA, pen: false, durOnly: 'grid' })] }
    : { id: `q10-${variant}`, role: 'ad', who: CUT, iso: '2026-12-14', date: 'Mon 14 Dec', add: { dur: 'Whole day' }, cards: [CSE] }
  try {
    await p.evaluate(() => window.go('inputs')); await sleep(1500)
    if (await p.locator('#inListBtn:visible').count()) { await press(p, '#inListBtn'); await sleep(600) }
    await press(p, '#inNew'); await p.waitForSelector('#inpEditPop', { timeout: 8000 }); await sleep(400)
    await p.selectOption('#inpEditType', HRS ? 'LL' : 'CSE'); await sleep(300)
    await p.selectOption('#inpEditPerson', HRS ? RAN : CUT); await sleep(300)
    const d = p.locator(`[data-testid="inpEdCal-day-${f.iso}"]`)
    for (let i = 0; i < 12 && !(await d.count()); i++) { await press(p, p.locator('#inpEditPop button[aria-label*="ext"], #inpEditPop button:has-text("›")').last()); await sleep(250) }
    if (await d.count()) { await press(p, d); await sleep(300) }
    await p.evaluate(() => {
      const pop = document.getElementById('inpEditPop')
      const t = [...pop.querySelectorAll('*')].find(e => e.children.length <= 1 && /^\s*all day\s*$/i.test(e.textContent))
      const box = t && (t.closest('label')?.querySelector('input[type=checkbox]') || t.parentElement?.querySelector('input[type=checkbox]'))
      if (box && !box.checked) box.click()
    })
    await sleep(300)
    /* the hours: All day unticked for real, the leave's own 10:00 and 15:00 typed in */
    if (HRS) {
      /* a leave's window asks its length with the span buttons (Whole day · AM · PM · Custom), not a tick box: Custom pressed */
      await press(p, '#inpEditSpan [data-span="custom"]'); await sleep(400)
      await p.fill('#inpEditStart', '10:00'); await p.fill('#inpEditEnd', '15:00'); await sleep(300)
    }
    /* B: Training picked for real — the window redraws itself as a Training */
    if (variant === 'B-warning') {
      await p.selectOption('#inpEditType', 'Training'); await sleep(500)
      /* a brand-new add re-seeds All day for the new kind (Training opens timed); the course's own window, opened on a
         saved all-day course, keeps its All day — so it is ticked again, as that window would show it */
      await p.evaluate(() => {
        const pop = document.getElementById('inpEditPop')
        const t = [...pop.querySelectorAll('*')].find(e => e.children.length <= 1 && /^\s*all day\s*$/i.test(e.textContent))
        const box = t && (t.closest('label')?.querySelector('input[type=checkbox]') || t.parentElement?.querySelector('input[type=checkbox]'))
        if (box && !box.checked) box.click()
      })
      await sleep(400)
    }
    await p.evaluate(variant => {
      const inner = document.getElementById('inpEditPop')
      let w = inner; for (let e = inner; e && e !== document.body; e = e.parentElement) { if (/airpop|dialog|modal/i.test(e.className || '') || e.getAttribute('role') === 'dialog') w = e }
      const r = w.getBoundingClientRect(), s = getComputedStyle(w), si = getComputedStyle(inner)
      const look = s.backgroundColor !== 'rgba(0, 0, 0, 0)' ? s : si
      const sel = {}; w.querySelectorAll('select').forEach(x => { if (x.id) sel[x.id] = x.value })
      /* a box's ticked state and a field's value are properties, not in the copied markup — carried by position */
      const ins = [...w.querySelectorAll('input')].map(i => ({ c: i.checked, v: i.value }))
      window.__q10 = { html: w.outerHTML, ins, x: r.x, y: r.y, w: r.width, h: r.height, sel, look: { bg: look.backgroundColor, border: look.border, radius: look.borderRadius, shadow: look.boxShadow } }
    }, variant)
    await press(p, '#inpEditCancel').catch(() => p.keyboard.press('Escape')); await sleep(500)
    for (let i = 0; i < 3 && (await p.locator('#inpEditPop:visible').count()); i++) {
      const sure = p.locator('button:visible').filter({ hasText: /Close it|Lose|Discard|Yes/i }).first()
      if (await sure.count()) await press(p, sure); else await p.keyboard.press('Escape')
      await sleep(400)
    }
    await toWar(p)
    await tap(p, CUT, BASE); await reach(p, CUT, f.iso)
    const r0 = await p.evaluate(transform, { ...f, ACT, PEN, CLOCK, W, CHIPS })
    if (!r0.ok) throw new Error(JSON.stringify(r0))
    const got = await p.evaluate(([variant, note]) => {
      const c = window.__q10; if (!c) return null
      document.getElementById('dkEntry')?.remove()
      const host = document.createElement('div'); host.innerHTML = c.html
      const w = host.firstElementChild; w.id = 'dkEntry'
      const top = Math.max(60, Math.min(c.y, innerHeight - 200)), hgt = Math.min(c.h, innerHeight - top - 8)
      w.style.cssText += `;position:fixed;left:${c.x}px;top:${top}px;width:${c.w}px;height:${hgt}px;max-height:${hgt}px;z-index:9000;margin:0;display:flex;flex-direction:column;overflow:hidden`
      Object.assign(w.style, { backgroundColor: c.look.bg, border: c.look.border, borderRadius: c.look.radius, boxShadow: c.look.shadow })
      for (const [id, v] of Object.entries(c.sel)) { const s = w.querySelector('#' + id); if (s) s.value = v }
      ;[...w.querySelectorAll('input')].forEach((i, k) => { const s = c.ins[k]; if (s) { i.checked = s.c; if (i.type !== 'checkbox' && i.type !== 'radio' && i.type !== 'file') i.value = s.v } })
      w.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0 })
      const head = [...w.querySelectorAll('*')].find(e => e.children.length === 0 && /^New input/.test(e.textContent.trim())); if (head) head.textContent = variant === 'hours' ? 'LL · Ranger · Tue 8 Dec' : 'CSE · Cutter · Mon 14 Dec'
      const save = w.querySelector('#inpEditSave'); if (save) save.textContent = 'Save'
      const cancel = w.querySelector('#inpEditCancel'); if (cancel) { cancel.textContent = 'Delete'; cancel.style.color = '#ff8a8a' }
      const type = w.querySelector('#inpEditType')
      /* A: the Type box greyed and not changeable — the app's disabled select */
      /* dimmed to the app's dimmed-button strength (the locked form's tick boxes and buttons, .5) and a little past it, its
         words in the quiet ink, so it reads at once as out of use beside the live Person box */
      if (variant === 'A-type-locked' && type) { type.disabled = true; type.style.opacity = '.4'; type.style.color = 'var(--ink-3)'; type.style.cursor = 'not-allowed' }
      /* B: one amber line just under the Type box, in the app's amber note colour */
      if (variant === 'B-warning' && type) {
        const ln = document.createElement('div'); ln.className = 'rd-q10warn'; ln.textContent = note
        ln.style.cssText = 'color:var(--adv,#F2C879);font-size:12px;line-height:1.4;margin-top:6px'
        type.after(ln)
      }
      document.body.appendChild(w)
      const sh = document.querySelector('[data-testid="bid-picker"], [data-testid="raptor-sheet"]'); if (sh) sh.style.filter = 'brightness(.55)'
      return { type: type?.value, rows: [...w.querySelectorAll('.inped-k')].map(k => k.textContent.trim()).slice(0, 12) }
    }, [variant, W.q10warn])
    console.log(`${f.id}: over the war`, JSON.stringify(got))
    const marks = HRS ? [['#dkEntry #inpEditStart', '1'], ['#dkEntry #inpEditEnd', '2']] : variant === 'A-type-locked' ? [['#dkEntry #inpEditType', '1']] : [['#dkEntry .rd-q10warn', '1']]
    const miss = await markList(p, marks); if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, f.id, ['#dkEntry']); await markList(p, [])
    await clip(p, f.id + '-clean', ['#dkEntry'])
  } catch (e) { console.log('  FAILED', f.id, String(e.message || e).split('\n')[0]) }
  await p.evaluate(() => { document.getElementById('dkEntry')?.remove(); document.querySelectorAll('[data-testid="bid-picker"], [data-testid="raptor-sheet"]').forEach(s => { s.style.filter = '' }) })
  await closeAll(p)
}

/* ---- Q8h: the earned-OIL card with "Show on the schedule ›", and where it would land. The demo has no published day,
   so Saturday 18 Jul (the demo week's weekend, its duty crew on call) is published through the developer's bridge — its
   four sign-offs written and the day approved, as the e2e suites do — and the war then credits its OIL by itself. ---- */
async function q8h(p) {
  const DAY = '2026-07-18', DI = 5
  try {
    await p.evaluate(() => window.go('viewsched')); await sleep(1500)
    const pub = await p.evaluate(di => {
      const W = window, g = W.signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
      const r = W.setDayApproved(di, true); W.afterSchedMutate(); return String(r)
    }, DI)
    await sleep(1500)
    console.log('q8h publish:', pub, '·', await p.evaluate(di => [...document.querySelectorAll(`#vWeek .day[data-day="${di}"]`)].find(d => d.getBoundingClientRect().width > 0)?.textContent.replace(/\s+/g, ' ').trim().slice(0, 160), DI))
    const who = await p.evaluate(di => [...new Set([...document.querySelectorAll(`#vWeek .day[data-day="${di}"] .puck[data-person]`)].map(e => e.dataset.person))], DI)
    console.log('  on Saturday:', JSON.stringify(who))
    /* the war: whose Saturday now holds an OIL the schedule earned */
    await toWar(p)
    let pid = null, cellTxt = ''
    for (const w of who) { await reach(p, w, DAY); const t = await p.evaluate(s => document.querySelector(s)?.textContent.trim() || '', `[data-testid="cell-${w}-${DAY}"]`); if (/FO\*|HO\*/.test(t)) { pid = w; cellTxt = t; break } }
    console.log('  earned on the war:', pid, JSON.stringify(cellTxt))
    if (!pid) throw new Error('no FO* / HO* on 18 Jul')
    await tap(p, pid, DAY)
    const real = await readWin(p)
    console.log('  its real window:', real)
    await closeAll(p)
    const hours = (real.match(/(\d\d:\d\d)\s*[–-]\s*(\d\d:\d\d)/) || []).slice(1)
    const half = /HO\*/.test(cellTxt)
    /* the card is drawn on the man's real day; his window opened on a free day of his in July first */
    let base = null
    for (const d of ['2026-07-31', '2026-07-30', '2026-07-29', '2026-07-28', '2026-07-27']) { await reach(p, pid, d); if (!(await p.evaluate(s => document.querySelector(s)?.textContent.trim() || '', `[data-testid="cell-${pid}-${d}"]`))) { base = d; break } }
    const sub = `Worked ${hours.length ? hours.join('–') : '08:00–16:30'} · from the published schedule`
    await draw(p, { id: 'q8h-card', role: 'ad', who: pid, iso: DAY, date: 'Sat 18 Jul', base,
      cards: [{ fromCell: true, t: half ? 'HO*' : 'FO*', main: half ? 'OIL earned · half a day' : W.s11head, pucks: [pid], sub: `<span class="bp-placedline">${sub}</span>`, acts: [], link: W.q8hlink, marks: [['.rd-link', '1']] }] })
    /* the landing: View-only Sched, the day picked by the app's own "Jump to a date", his puck tapped */
    await p.evaluate(() => window.go('viewsched')); await sleep(1800)
    await press(p, p.locator('[aria-label="Jump to a date"]:visible').first()); await sleep(700)
    const day = p.locator(`[data-testid="wcal-day-${DAY}"]`)
    for (let i = 0; i < 3 && !(await day.count()); i++) { await sleep(400) }
    await press(p, day); await sleep(1500)
    const pk = p.locator(`#vWeek .day[data-day="${DI}"] .puck[data-person="${pid}"]:visible`).first()
    await press(p, pk); await sleep(900)
    const lit = await p.evaluate(([pid, di]) => {
      const all = [...document.querySelectorAll(`#vWeek .puck[data-person="${pid}"]`)].filter(e => e.getBoundingClientRect().width > 0)
      const d = [...document.querySelectorAll(`#vWeek .day[data-day="${di}"]`)].find(x => x.getBoundingClientRect().width > 0)
      d?.setAttribute('data-rdday', '1')
      const one = all.find(e => e.closest(`.day[data-day="${di}"]`)); one?.classList.add('rd-q8hpk')
      return { copies: all.length, cls: one ? one.className : '', dayLeft: d ? Math.round(d.getBoundingClientRect().left) : null }
    }, [pid, DI])
    console.log('  landing:', JSON.stringify(lit))
    const miss = await markList(p, [['.rd-q8hpk', '1', 'r']]); if (miss.length) console.log('  MARK MISSING', miss)
    await clip(p, 'q8h-landing', ['[data-rdday]'], PHONE ? 820 : 760); await markList(p, [])
    await clip(p, 'q8h-landing-clean', ['[data-rdday]'], PHONE ? 820 : 760)
  } catch (e) { console.log('  FAILED q8h', String(e.message || e).split('\n')[0]) }
}

const browser = await PW.chromium.launch()
const ctx = await browser.newContext(PHONE
  ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
  : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
const errs = []
const watch = p => { p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 160)) }) }
const pick = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null
const want = id => !pick || pick.some(k => id.startsWith(k))
const mainWanted = !pick || pick.some(k => !k.startsWith('q8i'))
try {
  if (mainWanted) {
  /* admin: the world, the admin's frames, then his first look at Approvals (so a later withdrawal is "since") */
  const p1 = await ctx.newPage(); watch(p1)
  await R.setupWorld(p1); await moreWorld(p1); await p1.addStyleTag({ content: CSS })
  await assertWorld(p1)
  for (const f of FRAMES.filter(f => f.role === 'ad' && want(f.id))) await draw(p1, f)
  if (want('q10')) { await q10(p1, 'A-type-locked'); await q10(p1, 'B-warning') }
  if (want('q7b-tap')) await q10(p1, 'hours')
  if (want('q8h')) { await q8h(p1); await toWar(p1) }
  await press(p1, '[data-testid="lw-tab-approvals"]'); await sleep(1500)
  await sleep(800); await p1.close()
  /* Ranger: his frames, his bell, then he withdraws his pending bid on Wed 2 Dec */
  const p2 = await ctx.newPage(); watch(p2)
  await signIn(p2, 'us', 'us'); await toWar(p2); await p2.addStyleTag({ content: CSS })
  for (const f of FRAMES.filter(f => f.role === 'us' && want(f.id))) await draw(p2, f)
  if (want('s07')) await bell(p2)
  await withdraw(p2)
  await sleep(800); await p2.close()
  /* Saber again: Approvals' "also" list, then Edit Schedule's week */
  const p3 = await ctx.newPage(); watch(p3)
  await signIn(p3, 'ad', 'a'); await toWar(p3); await p3.addStyleTag({ content: CSS })
  if (want('s06')) await approvals(p3)
  if (want('s08')) await week(p3)
  await p3.close()
  }
  if (want('q8i')) await q8iFlow(browser)
  if (want('q8j')) await q8jFlow(browser)
  console.log('DONE', VERSION)
} catch (e) { console.log('FAILED', e.message.split('\n')[0]) }
finally { console.log('errors:', errs.length, errs.slice(0, 8)); await browser.close() }
