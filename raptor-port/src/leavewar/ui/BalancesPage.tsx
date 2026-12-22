/* THE BALANCES PAGE — EVERYONE'S LEAVE FIGURES AND GRADES (the Leave War overhaul's M5a, job 3 — D1230, D1242, D1245,
   D1482–D1488, D1233, D1236, D1249, D1254, D1255, D1220, D1247, D1486, D1490; the build spec
   docs/superpowers/plans/2026-10-28-lw-m5a-build-spec.md §2.2, §2.3; readings 9, 11, 13, 20, 23).

   Built to the drawings of record (D1424, D1478) — desktop `full/m5a/m5b-b1-desk` (admin), `m5c-c2-desk-open-cut` /
   `-desk-locked-cut` (a member, unlocked and locked), Days taken `m5b-b3-desk` / `-phone`, the phone `m5b-b2-rest` / `-slid` /
   `-pinch`, `m5c-c2-phones`, the lock `m5c-c3-lock` / `-lock-phone`, the grades `m5c-c1-grades` / `-picker` / `-nograde-cut`.
   Their markup, sizes and colours are `docs/mock/lw-overhaul/full-m5a-balances.mjs`'s own (round 14's page, round 15/16's
   phone, round 19b's read-only figures) — carried into `balances.css` under the same names with a `bp-` prefix.

   A tab's page in the grid card's place (LeaveWarPage.tsx), as Approvals' is. One row a person, in the grid's own order and
   groups (the store's `displayRoster` and the engine's `assignGroup`, the people of the View period — reading 9), each name
   the schedule's own puck (D1476, D1482 — `sync.ts puckHtml`, the one the drawing and the Approvals list draw). Every figure
   is the store's one engine (`leaveFiguresOf`, `daysTaken` — the spec §1.6), so this page, the person window, the grid,
   My leave and Approvals cannot disagree.

   WHO MAY TYPE is `balanceProblem` — the store's one rule, asked here only to decide whether a box is drawn: an admin any
   row; a member his own row while unlocked (D1242, D1487). The lock is read again when the box SAVES (the store refuses),
   so a box left open while an admin locks refuses with "Locked by admin" at the box (B6, §2.3).

   SPEED (docs/performance.md Part 1, §E): a row is memoised on its own figures (a signature string), so typing in one box
   repaints one box, and a save repaints the rows whose figures moved. The grid stays mounted and untouched behind it. */
import { lwPopCloses } from './lwescape'
import { memo, useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { HOOKS } from '../../engine/hooks'
import { warBand } from '../../state/typing-hold'
import { assignGroup, FIGURES, groupLabel, OTHER_ID, OTHER_LABEL, type Person } from '../engine'
import { BAL_KINDS, daysTaken, DAYS_TAKEN_COLS, type BalKind, type DaysTakenCol } from '../engine/leaveyear'
import {
  balanceProblem, balancesLocked, displayRoster, figureCtxOf, getState, gradeDaysNow, gradeOf, groupPriorityIds,
  groupsInOrder, leaveFiguresOf, leaveWorldOf, liveGrades, setBalanceLock, setPersonGrade, worldUnit,
} from '../state/store'
import { puckHtml } from '../sync'
import { wirePinch } from '../../ui/pinchzoom'
import { fixedOrigin } from '../../ui/kbscroll'
import { useSquadronChanged } from '../../ui/squadronchange'
import { askLw, balKeptFor, keepBal, setBalancesUp } from './lwnav'
import { LW_ZOOM_MAX, roundZoom } from './lwzoom'
import { rowInWindow } from './rowinwindow'
import { groupColorOf } from './groupColor'
import { GradesSheet } from './GradesSheet'
import { usePhone } from './phone'
import { fitToScreen } from './screenfit'
import { useVersion } from './useStore'
import './balances.css'

/** A figure as the page writes it: halves .5 (D1246), a minus sign, never a hyphen — the app's one helper, kept in the
 *  figure box's module so the grid and the bid windows write a figure through the same words (FigureCell.tsx). */
import { figWords } from './figwords'
import { BLOCKED, saveTypedFigure } from './balancefigs'
/** what a box's words read as a number — "−2", "-2", "17.5", "+3"; NaN for anything else (the store's refusal names it) */
const readFig = (t: string) => { const s = t.trim().replace(/^\+/, '').replace(/^[−–]/, '-'); return /^-?(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : NaN }

const OTHER = BAL_KINDS.filter(k => k !== 'LVE') as Exclude<BalKind, 'LVE'>[]
const OIL = FIGURES.find(f => f.id === 'oil')!

/* the drawing's own glyphs (round 14 — full-r14-bal.mjs MAG, LOCK, CHEV; the unlit open padlock, full-m5a-balances.mjs) */
function Mag() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
}
export function Lock({ open = false }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 14 16" width="12" height="14" aria-hidden="true">
      <rect x="2" y="7" width="10" height="7.5" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d={open ? 'M4.5 7V4a2.5 2.5 0 0 1 5 0' : 'M4.5 7V5a2.5 2.5 0 0 1 5 0v2'} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}
function Chev() {
  return <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

/* ------------------------------------------------------------------ a box a figure is typed in */

/** an emptied box's words, in the store's refusals' voice (balanceProblem) */
const EMPTY_WORDS = 'Type a figure'
/* the app's generic refusal — a figure typed while another squadron's war was on the page (FigBox, below) */
const NOT_SAVED = 'This change could not be saved.'
/** the person window's box: four figures' room ("16.5", "−2.5", "100") — longer ones are drawn smaller (fitFigure) */
const FIT_CH = 4
/** the smallest letters a long figure is drawn in. (the M5a browser tests, 29 Oct 26) 9 left "−998.5" — as long as the
 *  longest figure the store takes — cut in the 44-wide boxes (CCL, PL…): 2px over on the phone's box, 7px over in wider
 *  letters (GitHub's Linux machines, as an iPhone's). 7 holds it whole in both; a figure he would really type ("−12.5",
 *  "10.5") is drawn at 11.5px or more */
const FIG_MIN_PX = 7

/** A FIGURE LONGER THAN ITS BOX IS DRAWN SMALLER UNTIL IT FITS (the M5a walk's A-F3). The box's own letters come back the
 *  moment the figure fits again. Reads the box's measure once; writes only for a figure that overflows.
 *  `keepWidth` is the width of a box measured in its own letters (the person window's `calc(4ch + …)`): smaller letters
 *  would make its `ch` smaller and the box narrower, and the figures beside it would move as it is typed in (the M5a
 *  browser tests, 29 Oct 26 — "−12.5" drawn smaller narrowed the box, and "16.5" typed after it, at the box's own letters,
 *  pushed Pending 10.8px along). Its width at its own letters is held while the letters are smaller. */
function fitFigure(el: HTMLInputElement, keepWidth?: string): void {
  if (el.style.fontSize) el.style.fontSize = ''
  if (el.style.paddingRight) el.style.paddingRight = ''
  if (keepWidth && el.style.width !== keepWidth) el.style.width = keepWidth
  if (el.scrollWidth <= el.clientWidth) return
  const cs = getComputedStyle(el)
  if (keepWidth) el.style.width = cs.width
  const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)
  const base = parseFloat(cs.fontSize) || 13.5
  const room = el.clientWidth - pad, need = el.scrollWidth - pad
  let px = Math.max(FIG_MIN_PX, Math.floor((base * room) / Math.max(need, 1) * 2) / 2)
  el.style.fontSize = `${px}px`
  /* the letters' widths do not scale exactly with their size: a half point less until it fits, at most a few steps */
  const shrink = () => { for (let i = 0; i < 8 && px > FIG_MIN_PX && el.scrollWidth > el.clientWidth; i++) { px -= 0.5; el.style.fontSize = `${px}px` } }
  shrink()
  /* the last resort, for a figure near the longest the store takes in the narrowest box and the widest letters (the phone's
     44 column in an iPhone's letters, "−998.5"): the box gives up its extra right padding — the figure's right edge a few
     pixels nearer the box's edge — and tries its letters again from where they are */
  if (el.scrollWidth > el.clientWidth) { el.style.paddingRight = cs.paddingLeft; px = Math.min(base, px + 2); el.style.fontSize = `${px}px`; shrink() }
}

/** A REFUSAL'S WORDS MOVED SIDEWAYS INTO SIGHT (the M5a walk's B-F2/F3): inside the page's scroller, 4px off its edges,
 *  never past the screen's. Under the phone's pinch (CSS zoom on the rows) a screen pixel is not the words' own pixel, so
 *  the move is given in theirs. */
function keepInSight(e: HTMLElement): void {
  e.style.transform = ''
  const r = e.getBoundingClientRect()
  if (!r.width) return
  /* …or inside the war window the box stands in (the fresh read of the fixes, finding 6): the person window and Grades clip
     what runs past their edge, so a refusal under a box in the right-hand tiles was cut there */
  const area = e.closest('.bp-hs, .bp-scroll, .bidsheet')?.getBoundingClientRect()
  const L = Math.max(area ? area.left : 0, 0) + 4
  const Rt = Math.min(area ? area.right : window.innerWidth, window.innerWidth) - 4
  let dx = 0
  if (r.right > Rt) dx = Rt - r.right
  if (r.left + dx < L) dx = L - r.left
  if (!dx) return
  const s = e.offsetWidth ? r.width / e.offsetWidth : 1
  e.style.transform = `translateX(${Math.round(dx / (s || 1))}px)`
}

/** ONE BOX (the spec §1.1, D1080): saves on Enter or on leaving it, never on each key; Escape puts the old figure back; one
 *  tap then typing replaces it — the app's own arming for its figure boxes (ui/interactions.ts, `input.mth-in`). `save`
 *  answers the refusal's words, or null when it saved; the words stand at the box until it is next typed in. */
/* THE TAG UNDER A BOX (owner D1668, 6 Nov 26 — "B"; R1-figbox-r2grey-*.png, R2-grades-r2grey-*.png): a change the store
   refused reads "Blocked" in the app's plain grey note, a red "no entry" sign before it — never a red box, which means a
   change kept that clashes; every other refusal of the box keeps the red tag. Shared by the figure boxes, the Grades window
   and the person window. */
export function ErrWords({ err }: { err: string }) {
  return err === BLOCKED ? <><span className="bk-sign" aria-hidden="true" /><b>{BLOCKED}</b></> : <>{err}</>
}
const errCls = (err: string) => `bp-err${err === BLOCKED ? ' bp-blocked' : ''}`
/** what a box shows, and the figure an unchanged box holds: for a box never typed (`blank`, D2746) nothing, and no figure —
 *  so every number typed in it differs and saves, a 0 too */
const boxFigure = (value: number, plus: boolean | undefined, blank: boolean | undefined) =>
  blank ? { shown: '', held0: Number.NaN } : { shown: (plus ? '+' : '') + figWords(value), held0: value }
/** a box's classes: grey for a 0, "No grade"'s dashed amber edge for a box never typed (D2746 — balances.css .bp-bx.nt) */
const boxClass = (value: number, text: string | null, sm: boolean | undefined, blank: boolean | undefined, cls: string | undefined) =>
  `mth-in bp-bx${sm ? ' sm' : ''}${!blank && value === 0 && text === null ? ' z' : ''}${blank ? ' nt' : ''}${cls ? ` ${cls}` : ''}`
export function FigBox({ value, sm, label, testid, save, plus, cls, fit, blank }: {
  value: number
  /** NO FIGURE TYPED YET (D2746, question 11 A): the box stands empty, its edge "No grade"'s dashed amber, never showing the 0
   *  counted underneath; any figure typed in it saves — the figure underneath is no figure he typed, so a 0 typed is not
   *  "the same" (the fill's `value` is never compared) */
  blank?: boolean
  sm?: boolean
  label: string
  testid?: string
  save: (n: number) => string | null
  /** the grades' "+36" — written with its plus sign */
  plus?: boolean
  /** a class of the surface it stands on (the person window's tile box — PersonWindow.tsx, drawn by its own drawing) */
  cls?: string
  /** the person window's tile box (round 20d's `r17-box`): one width — four figures' room plus this many pixels of its own
   *  padding and edge — whatever it shows, so the figures beside it never move as it is typed in (the M5a walk's A-F3,
   *  29 Oct 26: hugging its figure, it widened 42 → 53 for "16.5" and pushed Pending and War bal 11px along) */
  fit?: number
}) {
  const { shown, held0 } = boxFigure(value, plus, blank)
  const [text, setText] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const skip = useRef(false)
  /* A FIGURE TYPED IN ONE MAN'S BOX SAVES TO THAT MAN (the M5a scenario designer's ★17): the door and the figure shown are
     taken when the box takes the keyboard, so whatever takes it next — another name, Days taken, Lock, Grades…, the top
     bar's Undo — the save is his, never the row's under the pointer. What is typed is kept beside it, so a box taken off the
     screen with words still in it (Days taken redraws the row without it) saves them as it goes. */
  /* …AND TO THE WAR IT WAS TYPED IN (the fix read of the reshape — fable-3 F3; his D2243 Q7: "typed words kept visible,
     nothing saved into either squadron"). This page is no window, so nothing holds the war's swap at the midnight of his
     own move: a figure typed while 142's war was on the page was saved, on leaving the box, into 149's. The box remembers
     the war's squadron as it takes the keyboard; a figure typed under another is not saved — the app's generic words (no
     ruling gives others), his figure left in the box until he types again. */
  /* …AND NEVER UNDER THE MIDNIGHT BAND (Astra's read of round 2, F3): a window — the person window — holds the war's swap,
     so the squadron has not changed and the check above passed: a balance typed in 142's person window across the midnight
     of his own move was saved there, under the band that says it can't be. The band up is refused the same way — leaving
     the box, Enter and the box leaving the screen all come through `commitText`. */
  const held =useRef<{ save: typeof save; value: number; shown: string; unit: string } | null>(null)
  const typed = useRef<string | null>(null)
  const swapped = useRef(false)
  const commitText = (t: string | null) => {
    const h = held.current ?? { save, value: held0, shown, unit: worldUnit() }
    if (t !== null && t !== h.shown && (h.unit !== worldUnit() || warBand())) { swapped.current = true; return NOT_SAVED }
    typed.current = null
    if (t === null || t === h.shown) return null
    /* AN EMPTIED BOX SAYS SO (the M5a walk's A-F1, 29 Oct 26): Enter, or leaving it, put the old figure back with nothing
       said, so a box he cleared to type a new figure read as saved. The old figure stays and the box says what it needs;
       Escape still puts it back silently (above) */
    if (t.trim() === '') return EMPTY_WORDS
    const n = readFig(t)
    if (n === h.value) return null
    return h.save(n)
  }
  /* nothing typed since the last save leaves the words where they are (the fresh read of the fixes, finding 7): leaving the
     box after Enter ran this again with nothing typed, and its "nothing to say" cleared the refusal Enter had just put up.
     Typing, Escape and `lw-revert` clear the words themselves */
  const commit = () => {
    const t = text
    /* (a figure the swap refused stays in the box and is not offered again by Enter or by leaving it: only typing anew is) */
    if (t === null || swapped.current) return
    const why = commitText(t)
    if (swapped.current) { typed.current = null; return setErr(why) }
    setText(null); setErr(why)
  }
  /* the box leaving the screen with an unsaved figure in it saves it — the browser raises no blur for a box removed */
  /* — and a refusal there (the lock landed while he typed, which takes his boxes away) is said in the app's passing note, the
     box being gone (D850: a refusal out of sight is told) */
  const labelNow = useRef(label)
  useLayoutEffect(() => { labelNow.current = label })
  useEffect(() => () => {
    /* a box taken away emptied was no save he asked for: nothing is said of it */
    if (typed.current === null || typed.current.trim() === '') return
    const why = commitText(typed.current)
    /* the grey refusal note, "Blocked:" first (owner D1667, D1668 — R3c-figbox-gone-r2grey-*.png: "Blocked: Dice LVE App
       bal. Locked by admin.") */
    if (why) HOOKS.toast(why === BLOCKED ? `${BLOCKED}: ${labelNow.current}.` : `${BLOCKED}: ${labelNow.current}. ${why.endsWith('.') ? why : `${why}.`}`, 'blocked')
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, as the box leaves the screen: what it saves comes from the refs set as he types (held, typed), never from this render's figures
  }, [])
  /* Escape inside a window (the Grades window — a Sheet, whose Escape closes it) puts the old figure back FIRST: the window
     asks for it with `lw-revert` before it closes (Sheet.tsx `onEscape`), so Escape closes what opened last */
  const boxRef = useRef<HTMLInputElement | null>(null)
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const revert = () => { typed.current = null; held.current = null; skip.current = false; swapped.current = false; setText(null); setErr(null) }
    el.addEventListener('lw-revert', revert)
    return () => el.removeEventListener('lw-revert', revert)
  }, [])
  /* THE WHOLE FIGURE, ALWAYS (the M5a walk's A-F3, 29 Oct 26): "10.5" in a CCL box and "−12.5" in App bal showed their
     last digit cut. The box keeps its drawn width — the columns and the figures beside it never move as it is typed in —
     and a figure longer than that width holds is drawn in smaller letters until it fits (−999.5, the longest the store
     takes, included). Measured only when the figure changes; a figure that fits is never touched. */
  const fitW = fit != null ? `calc(${FIT_CH}ch + ${fit}px)` : undefined
  useLayoutEffect(() => { const el = boxRef.current; if (el) fitFigure(el, fitW) }, [text, shown, fitW])
  /* A REFUSAL'S WORDS STAY ON THE SCREEN (the M5a walk's B-F2/F3, 29 Oct 26): set under the box's right edge, a long
     refusal under a box near the phone's left ran off the screen. They are moved sideways, never re-worded, to stand
     inside the sliding area (the page's scroller), or the screen where the box has none. */
  const errRef = useRef<HTMLSpanElement | null>(null)
  useLayoutEffect(() => { const e = errRef.current; if (e) keepInSight(e) }, [err])
  const key = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    /* saved and still his: the next figure typed here is read against the figure this save leaves */
    if (e.key === 'Enter') { e.preventDefault(); commit(); held.current = null }
    else if (e.key === 'Escape') {
      /* the old figure back, nothing saved; the box keeps the keyboard */
      e.preventDefault(); e.stopPropagation()
      skip.current = true
      typed.current = null
      swapped.current = false
      setText(null); setErr(null)
    }
  }
  /* a TEXT keypad, as the war's Required and Available point boxes have (CounterForm.tsx — the ★20 scenario): an iPhone's
     decimal keypad has no minus key, and a figure below zero may be typed (reading 10) */
  return (
    <span className={`bp-fb${err ? ' bad' : ''}`}>
      <input
        className={boxClass(value, text, sm, blank, cls)}
        style={fitW ? { width: fitW } : undefined}
        data-testid={testid}
        ref={boxRef}
        data-dirty={text !== null ? '1' : undefined}
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        aria-label={label}
        aria-invalid={err ? true : undefined}
        value={text ?? shown}
        onFocus={() => { skip.current = false; held.current = { save, value: held0, shown, unit: worldUnit() } }}
        /* typing again after an Escape is a new figure to save: the Escape's "leave without saving" mark goes with it (the
           re-walk's r1d, 29 Oct 26 — 22, Escape, 23, another box: the 23 was dropped with nothing said) */
        onChange={e => { skip.current = false; if (swapped.current) { swapped.current = false; held.current = null } held.current = held.current ?? { save, value: held0, shown, unit: worldUnit() }; setText(e.target.value); typed.current = e.target.value; if (err) setErr(null) }}
        /* ANY TYPING CLEARS THE WORDS, the same figure typed over itself too (his iPhone, 29 Oct 26 — "it says type a figure
           even tho I've typed 0"): one tap selects the 0, and a 0 typed over it leaves the box's text as it was, so React
           raises no onChange and the words stayed. The browser's own input event still comes, and it is enough to clear them */
        onInput={() => { if (err) setErr(null) }}
        onKeyDown={key}
        onBlur={() => { held.current = held.current ?? { save, value: held0, shown, unit: worldUnit() }; if (skip.current) { skip.current = false; typed.current = null; setText(null); return } commit(); held.current = null }}
      />
      {err && <span className={errCls(err)} ref={errRef} role="alert" data-testid={testid ? `${testid}-err` : undefined}><ErrWords err={err} /></span>}
    </span>
  )
}

/* ------------------------------------------------------------------ the rows */

/* `nt`: no figure typed for the kind (D2746 — engine/leaveyear.ts KindFigures.notTyped) */
interface Kind { app: number; pend: number; nt: boolean }
interface RowData {
  app: number; cf: number; pend: number; war: number; oil: number; nt: boolean
  other: Record<string, Kind>
  taken: Record<DaysTakenCol, number> | null
  /** his grade's name and "+ days" today; null for "No grade" */
  grade: { id: string; name: string; days: number } | null
}
interface RowProps {
  p: Person
  puck: string
  me: boolean
  /** a box is drawn on this row (balanceProblem's own answer) */
  boxes: boolean
  admin: boolean
  phone: boolean
  view: 'bal' | 'taken'
  sig: string
  d: RowData
  api: RowApi
}
interface RowApi {
  name: (pid: string) => void
  oil: (pid: string) => void
  grade: (pid: string, el: HTMLElement) => void
  save: (pid: string, kind: BalKind, n: number, part?: 'cf') => string | null
}

/** the figure read only — round 19b's (a member, or anyone's row but his own) */
function Ro({ v, sm, nt }: { v: number; sm?: boolean; nt?: boolean }) {
  /* a figure never typed, read only (D2746, narrowed for this page by D2820 — his answer "a" to question 28, 27 Nov 26:
     "not typed seems abit excessive"): no words and no dash here — an empty outline the size of the box a typeable row
     shows in this column, in the empty box's own amber dashed edge, so one look means "never typed" on the whole page */
  /* …named "Not typed" to a screen reader, so the outline never reads as a nothing (the words review, a fresh Fable, 27 Nov
     26 — D2441); no pointing hint (his D2823: "No Not typed anywhere") */
  if (nt) return <span className={`bp-ro nt${sm ? ' sm' : ''}`} role="img" aria-label="Not typed" />
  return <span className={`bp-ro${sm ? ' sm' : ''}${v === 0 ? ' z' : ''}`}>{figWords(v)}</span>
}
/* A PENDING FIGURE (his D2154, D2156 — option B, 17 Nov 26): never a minus, which some read as days taken this year; the
   grid's own look for a pending bid — hollow and dashed — in the amber every pending figure wears (D1251). LVE's stands in
   its own column, "PENDING APPROVAL"; another kind's is a small tag on its box's top right corner, so every column stays one
   box wide. Drawn: docs/mock/2026-11-17-lw-balances-align/ (options.mjs id b, img/desk-b-crop.png, img/phone-b-*.png). */
function KindBox({ k, pid, pend, children }: { k: BalKind; pid: string; pend: number; children: ReactNode }) {
  return (
    <span className="bp-kb">
      {children}
      {pend ? <span className="bp-opd" data-testid={`bal-opd-${k}-${pid}`} aria-label={`${figWords(pend)} pending approval`}>{figWords(pend)}</span> : null}
    </span>
  )
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- a grade box's four looks as drawn (a member's words or an admin's button, on a phone or a desktop) side by side; split, they could drift apart
function GradeBox({ pid, g, phone, admin, api }: { pid: string; g: RowData['grade']; phone: boolean; admin: boolean; api: RowApi }) {
  /* a member reads his grade as words with its "+36" (D1487); "No grade" in amber where a grade is set (D1249) */
  if (!admin) {
    if (phone) return <span className="bp-gd ro">{g ? `${g.name} · +${g.days}` : 'No grade'}</span>
    return <span className="bp-rogd">{g ? <>{g.name}<b>+{g.days}</b></> : 'No grade'}</span>
  }
  const open = (e: React.MouseEvent<HTMLButtonElement>) => { e.stopPropagation(); api.grade(pid, e.currentTarget) }
  if (phone) {
    return (
      <button type="button" className={`bp-gd${g ? '' : ' none'}`} data-testid={`bal-grade-${pid}`} aria-haspopup="menu" aria-label={`Grade: ${g ? `${g.name}, +${g.days}` : 'No grade'}`} onClick={open}>
        {g ? `${g.name} · +${g.days}` : 'No grade'}<Chev />
      </button>
    )
  }
  return (
    <button type="button" className={`bp-gr${g ? '' : ' none'}`} data-testid={`bal-grade-${pid}`} aria-haspopup="menu" aria-label={`Grade: ${g ? `${g.name}, +${g.days}` : 'No grade'}`} onClick={open}>
      {g ? g.name : 'No grade'}<span className="d">{g ? `+${g.days}` : '–'}</span><Chev />
    </button>
  )
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- the memoised row (docs/performance.md §E — one row repaints on its own figures); split, its memo boundary and what it compares would move
const Row = memo(function Row({ p, puck, me, boxes, admin, phone, view, d, api }: RowProps) {
  const pid = p.id
  const who = (
    <button type="button" className="bp-name" data-testid={`bal-name-${pid}`} aria-label={`${p.callsign}: open his leave`} onClick={() => api.name(pid)}>
      {/* react-doctor-disable-next-line react-doctor/dangerous-html-sink -- the schedule's own puck (sync.ts puckHtml, built by ui/html.ts puck), every callsign escaped at the builder; the security scan reads only this form */}
      <span className="bp-puck" dangerouslySetInnerHTML={{ __html: puck }} />
    </button>
  )
  /* "Official bal", never "App bal" — the screen reader's name for the box too (D2810) */
  const box = (k: BalKind, v: number, sm: boolean, nt: boolean, part?: 'cf') => boxes
    ? <FigBox value={v} blank={nt} sm={sm} testid={`bal-${part ?? k}-${pid}`} label={`${p.callsign} ${part === 'cf' ? 'LVE carried forward' : k === 'LVE' ? 'LVE Official bal' : k}`} save={n => api.save(pid, k, n, part)} />
    : <Ro v={v} sm={sm} nt={nt} />
  /* WAR BAL OF A BALANCE NEVER TYPED: on this page no words — an empty amber dashed outline where its figure stands, the
     LVE box's size (D2820, question 28 A, 27 Nov 26, narrowing D2746 here only — his person window, My leave and Approvals
     then kept "Not typed", gone too since D2823); named "Not typed" to a screen reader only — no pointing hint (D2823) */
  const war = d.nt ? <span className="bp-nto" role="img" aria-label="Not typed" /> : figWords(d.war)
  const oil = (
    <button type="button" className="bp-oil" data-testid={`bal-oil-${pid}`} aria-label={`${p.callsign} OIL ${figWords(d.oil)}: open his OIL`} onClick={() => api.oil(pid)}>
      {d.oil ? figWords(d.oil) : <span className="z">0</span>}<span className="ch" aria-hidden="true">›</span>
    </button>
  )
  const taken = (k: DaysTakenCol) => { const n = d.taken?.[k] ?? 0; return n ? figWords(n) : <span className="z">–</span> }
  const pend = d.pend ? <span className="bp-pdt">{figWords(d.pend)}</span> : <span className="z">–</span>
  if (phone) {
    return (
      <div className={`bp-row${me ? ' me' : ''}`} data-testid={`bal-row-${pid}`}>
        <span className="bp-who">{who}<GradeBox pid={pid} g={d.grade} phone admin={admin} api={api} /></span>
        {view === 'bal' ? (
          <>
            {box('LVE', d.app, false, d.nt)}
            {box('LVE', d.cf, true, d.nt, 'cf')}
            <span className={`bp-pend${d.pend ? ' pd' : ''}`} data-testid={`bal-pend-${pid}`}>{pend}</span>
            <span className={`bp-war${!d.nt && d.war < 0 ? ' neg' : ''}`} data-testid={`bal-war-${pid}`}>{war}</span>
            <span className="bp-oilc sep">{oil}</span>
            {OTHER.map((k, i) => (
              <span key={k} className={`bp-oc${i ? '' : ' sep'}`}><KindBox k={k} pid={pid} pend={d.other[k]!.pend}>{box(k, d.other[k]!.app, true, d.other[k]!.nt)}</KindBox></span>
            ))}
          </>
        ) : DAYS_TAKEN_COLS.map((k, i) => <span key={k} className={i ? '' : 'sep'} data-testid={`bal-taken-${k}-${pid}`}>{taken(k)}</span>)}
      </div>
    )
  }
  return (
    <tr className={me ? 'me' : undefined} data-testid={`bal-row-${pid}`}>
      <td className="l"><span className="bp-zwho">{who}</span></td>
      <td className="l">{<GradeBox pid={pid} g={d.grade} phone={false} admin={admin} api={api} />}</td>
      {view === 'bal' ? (
        <>
          <td className="sep">{box('LVE', d.app, false, d.nt)}</td>
          <td>{box('LVE', d.cf, true, d.nt, 'cf')}</td>
          <td className={`bp-pend${d.pend ? ' pd' : ''}`} data-testid={`bal-pend-${pid}`}>{pend}</td>
          <td className={`bp-war${!d.nt && d.war < 0 ? ' neg' : ''}`} data-testid={`bal-war-${pid}`}>{war}</td>
          {/* a plain table cell, its figure set right under OIL as every column's is (the M5a walk's A-F2: the phone's
              flex class on this cell took it out of the table, its figures left of the heading by 10–23px) */}
          <td className="sep">{oil}</td>
          {OTHER.map((k, i) => (
            <td key={k} className={i ? undefined : 'sep'}><KindBox k={k} pid={pid} pend={d.other[k]!.pend}>{box(k, d.other[k]!.app, true, d.other[k]!.nt)}</KindBox></td>
          ))}
        </>
      ) : DAYS_TAKEN_COLS.map((k, i) => <td key={k} className={i ? undefined : 'sep'} data-testid={`bal-taken-${k}-${pid}`}>{taken(k)}</td>)}
      <td />
    </tr>
  )
}, (a, b) => a.sig === b.sig && a.puck === b.puck && a.me === b.me && a.boxes === b.boxes && a.admin === b.admin
  && a.phone === b.phone && a.view === b.view && a.api === b.api && a.p === b.p)

/* ------------------------------------------------------------------ the grade list a row's box opens */

/** THE GRADE BOX'S LIST (D1486, D1233; drawn `m5c-c1-picker`): each grade with its "+ days", then "No grade". One tap sets
 *  his grade (counts from the next 1 Jan — D1490). A click-open popup: a press outside closes it, Escape closes it, the
 *  keyboard back on the box that opened it; the arrow keys move along it. */
function GradePick({ pid, anchor, phone, onClose }: { pid: string; anchor: HTMLElement; phone: boolean; onClose: (back: boolean) => void }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const cur = gradeOf(pid)?.id ?? null
  const list = liveGrades()
  const r = anchor.getBoundingClientRect()
  /* a press outside closes the list — read through an Effect Event, so the listener is not set up again for a new onClose */
  const closeOutside = useEffectEvent(() => onClose(false))
  const escape = useEffectEvent(() => onClose(true))
  useLayoutEffect(() => lwPopCloses(() => ref.current, () => escape(), anchor), [anchor])
  useEffect(() => {
    const items = () => [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
    ;(items().find(b => b.getAttribute('aria-checked') === 'true') ?? items()[0])?.focus()
    const down = (e: Event) => {
      const t = e.target as Node | null
      if (t && (ref.current?.contains(t) || anchor.contains(t))) return
      closeOutside()
    }
    document.addEventListener('pointerdown', down, true)
    return () => document.removeEventListener('pointerdown', down, true)
  }, [anchor])
  const key = (e: ReactKeyboardEvent) => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
    } else if (e.key === 'Tab') onClose(false)
  }
  const pick = (id: string | null) => { setPersonGrade(pid, id); onClose(true) }
  return (
    <div
      ref={ref}
      className={`bp-gm${phone ? ' ph' : ''}`}
      role="menu"
      aria-label="Grade"
      data-testid="bal-grade-list"
      /* its top in the screen's own measure, not the one the keys slid (his keyboard readout — ui/kbscroll.ts fixedOrigin) */
      style={{ left: Math.max(8, Math.min(r.left, window.innerWidth - (phone ? 228 : 212))), top: r.bottom - fixedOrigin().top + 4 }}
      onKeyDown={key}
    >
      {list.map(g => (
        <button key={g.id} type="button" role="menuitemradio" aria-checked={cur === g.id} className={cur === g.id ? 'on' : undefined} data-testid={`bal-grade-opt-${g.id}`} onClick={() => pick(g.id)}>
          {g.name}<span className="d">+{gradeDaysNow(g)}</span>
        </button>
      ))}
      <hr />
      <button type="button" role="menuitemradio" aria-checked={cur === null} className={`no${cur === null ? ' on' : ''}`} data-testid="bal-grade-opt-none" onClick={() => pick(null)}>
        No grade<span className="d">–</span>
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ the page */

interface Group { id: string; label: string; cls: string; color?: string; people: Person[] }

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the page's bar, rows, pinch and heading pins share one set of state and refs; split, its hooks and the order its layout effects run in would move (the measured fit of the page and its headings)
export function BalancesPage() {
  const version = useVersion()
  const phone = usePhone()
  const st = getState()
  const { period, role, viewer, qualCatalog, groupColors, spans } = st
  const admin = role === 'admin'
  const locked = balancesLocked()
  /* his D3610: what he left here comes back — kept in lwnav.ts, emptied of words typed under another squadron */
  const [kept] = useState(() => balKeptFor(worldUnit()))
  const [view, setView] = useState<'bal' | 'taken'>(kept.view)
  const [q, setQ] = useState(kept.q)
  const [searching, setSearching] = useState(kept.searching)
  useEffect(() => { keepBal({ unit: worldUnit(), view, q, searching }) }, [view, q, searching])
  /* A CHANGE OF THE SQUADRON THE WAR SHOWS EMPTIES "FIND A PERSON" (his D3316, 5 Dec 26 "each sqn is separated"; D3318's
     D: yes as drawn — docs/mock/2026-12-05-switch-clears-pages/ pictures 23 and 26): the box empties and, on a phone, folds
     away, as the magnifier pressed again does. Balances / Days taken stays as he left it (D3318's F: a way of looking,
     not a filter). The page is not remounted when the war's world is swapped for another squadron's, so the squadron is
     read here. Never kept per squadron (D3317). The grade list shuts with it: open on the old squadron's man, anchored to
     a row that is gone, its pick wrote that man's grade into the new squadron's war at a change nobody pressed (his own
     move at midnight — the code reads of 11 Dec 26, the fresh Opus reader's F2). */
  const [grades, setGrades] = useState(false)
  const [pick, setPick] = useState<{ pid: string; el: HTMLElement } | null>(null)
  if (useSquadronChanged(worldUnit())) { setQ(''); setSearching(false); setPick(null) }
  const gradesBtn = useRef<HTMLButtonElement | null>(null)
  const searchBtn = useRef<HTMLButtonElement | null>(null)
  /* the magnifier pressed on this page's life: the box then takes the keys as it is drawn — never when kept words draw it */
  const [openedByPress, setOpenedByPress] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const hsRef = useRef<HTMLDivElement | null>(null)
  const zoomBox = useRef<HTMLDivElement | null>(null)
  const [zoom, setZoom] = useState(1)
  const zoomRef = useRef(zoom)
  useLayoutEffect(() => { zoomRef.current = zoom })

  /* THE PEOPLE — the grid's own order and groups (reading 9: the people on the grid in the View period; a SANS man while
     SANS is off the war, and a man whose stints miss the period, are not on it). The heading's label and colour are the
     grid's (Matrix.tsx `labelOfGroup`, `groupClass`, `groupColorOf`); the count, the people listed. */
  /* `version` stands for what is read fresh from the store's module (the roster, the group list and its order) */
  const win = `${period.start.slice(0, 7)}|${period.end.slice(0, 7)}`
  const groups = useMemo<Group[]>(() => {
    const defs = groupsInOrder(), prio = groupPriorityIds()
    /* each group found once by its id (the first with it, as a search of the list would) */
    const defById = new Map<string, (typeof defs)[number]>()
    for (const d of defs) if (!defById.has(d.id)) defById.set(d.id, d)
    const needle = q.trim().toLowerCase()
    const out: Group[] = []
    for (const p of displayRoster()) {
      if (!rowInWindow(p, win, spans)) continue
      if (needle && !p.callsign.toLowerCase().includes(needle)) continue
      const g = assignGroup(p, defs, prio)
      let G = out[out.length - 1]
      if (!G || G.id !== g) {
        const d = defById.get(g)
        G = { id: g, label: g === OTHER_ID ? OTHER_LABEL : d ? groupLabel(d, qualCatalog) : g, cls: `g-${g.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, color: groupColorOf(g, groupColors), people: [] }
        out.push(G)
      }
      G.people.push(p)
    }
    return out
  }, [version, period.id, q, win, spans, qualCatalog, groupColors])

  /* EVERY ROW'S FIGURES — the store's one engine, worked out once per change of the war; a row's signature decides whether it
     repaints (its memo) */
  const rows = useMemo(() => {
    const ctx = figureCtxOf()
    const m = new Map<string, { d: RowData; sig: string; puck: string; boxes: boolean }>()
    for (const G of groups) for (const p of G.people) {
      const f = leaveFiguresOf(p.id)
      const L = f.kinds.LVE
      const other: Record<string, Kind> = {}
      for (const k of OTHER) other[k] = { app: f.kinds[k].app, pend: f.kinds[k].pending, nt: f.kinds[k].notTyped }
      let taken: RowData['taken'] = null
      if (view === 'taken') { const { world, days } = leaveWorldOf(p.id); taken = daysTaken(world, p.id, days, period.start, period.end) }
      const g = gradeOf(p.id)
      const d: RowData = { app: L.app, cf: L.cf, pend: L.pending, war: L.war, nt: L.notTyped, oil: OIL.value(ctx, p.id), other, taken, grade: g ? { id: g.id, name: g.name, days: gradeDaysNow(g) } : null }
      m.set(p.id, { d, sig: JSON.stringify(d), puck: puckHtml(p.id, p.callsign), boxes: balanceProblem(p.id, 'CCL', 0) === null })
    }
    return m
  }, [groups, version, view, period.id, period.start, period.end])

  /* the row's doors, stable for the page's life so a row's memo holds */
  const api = useMemo<RowApi>(() => ({
    /* a tap on a name opens his person window, as every tap on a person on the Leave War does (D1148; reading 23) */
    name: pid => askLw({ kind: 'person', id: pid }),
    /* OIL is read only here: "0 ›" opens his OIL tracker (D1255) — the OIL tab's page, on his row */
    /* the tracker is drawn over this page, which stays up under it, so its ✕ comes back here as he left it (D1503) */
    oil: pid => askLw({ kind: 'oil', id: pid }),
    grade: (pid, el) => setPick(cur => (cur && cur.pid === pid ? null : { pid, el })),
    /* A SAVE WRITES THE WHOLE ROW AFRESH (narrow read 2): for LVE the App bal box as it then shows and the carried-forward box
       as it then shows, clamped to 0 … the figure; "from" is the running figure shown before (the history line) */
    save: saveTypedFigure,
  }), [])

  /* THE PAGE FILLS THE SCREEN UNDER THE TAB ROW and scrolls inside itself (the drawing's page: its foot 8px off the screen's
     on a desktop, at the screen's foot on a phone), so its headings stay in sight and, on a phone, its names stay put */
  /* Fitted by the one rule the Approvals page shares (screenfit.ts — moved there whole, 13 Nov 26): its top read in the
     PAGE's measure (the M5a walk's B-F5), and the screen's TRUE height, not the browser's rounded one (his fault, 11 Nov
     26 — lesson 31). */
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const fit = () => fitToScreen(el)
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [phone])
  /* …AND THE WINDOW KEEPS NO PAD BELOW IT (the M5a browser tests, 29 Oct 26 — the walk's B-F5 still there): the page fitted
     the screen to the pixel and the document was still 120 taller — Raptor's body keeps a 120px bottom pad under every page
     (scheduler.css), so the whole window still scrolled by that much, the tab row under the top bar. While the page is up
     `body.lw-bal-on` (balances.css) drops it, as the Tracker's `body.tr-on` does; the page leaving takes it away. Since his D3606 the
     page stays mounted while he is away from the Leave War, so the war's own enter / leave effect takes the class off and
     puts it back too (LeaveWarPage.tsx — the fresh Opus read of [LW-RETURN-KEEPS-SEARCH], F1). */
  useLayoutEffect(() => {
    document.body.classList.add('lw-bal-on')
    return () => document.body.classList.remove('lw-bal-on')
  }, [])

  /* THE TWO HEADING LINES MEET (the M5a walk's A-F4, 29 Oct 26): the second pinned at the drawing's 30px while the first
     drew shorter, and a strip of the rows slid between them. The second pins where the first one ends, as measured — the
     same in every browser, whatever a table cell makes of its height and padding. */
  const tableRef = useRef<HTMLTableElement | null>(null)
  const noGroups = groups.length === 0
  useLayoutEffect(() => {
    const t = tableRef.current
    if (!t) return
    const pin = () => {
      const h = t.querySelector<HTMLElement>('tr.h1')?.offsetHeight ?? 0
      if (h > 0) t.querySelectorAll<HTMLElement>('tr.h2 th').forEach(th => { th.style.top = `${h}px` })
    }
    pin()
    window.addEventListener('resize', pin)
    return () => window.removeEventListener('resize', pin)
  }, [phone, view, noGroups])

  /* A TAPPED BOX COMES INTO SIGHT WITH ITS PENDING FIGURE (the M5a walk's B-F4, 29 Oct 26): the browser slides the phone's
     list only far enough for the box, and a kind's amber pending figure after it — the figure the typed number changes —
     was cut at the screen's edge. Once the browser has slid, the box's whole cell (box and pending figure) is brought
     inside the list, clear of the names held at its left. */
  const showCell = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement
    if (!(t instanceof HTMLInputElement)) return
    const hs = hsRef.current
    if (!hs) return
    const later = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (f: () => void) => setTimeout(f, 16)
    later(() => {
      if (!t.isConnected || document.activeElement !== t) return
      const cell = (t.closest('.bp-oc') as HTMLElement | null) ?? t
      const c = cell.getBoundingClientRect(), a = hs.getBoundingClientRect()
      /* option B's pending tag (D2156) stands on the box's corner, 12px past it and out of the cell's flow, so the cell's
         own box no longer holds it: its right edge is measured on its own (the two blind reads of chat 101, 17 Nov 26) */
      const tag = cell.querySelector<HTMLElement>('.bp-opd')?.getBoundingClientRect()
      const right = tag ? Math.max(c.right, tag.right) : c.right
      const names = t.closest('.bp-row')?.querySelector('.bp-who')?.getBoundingClientRect()
      const L = Math.max(a.left, names ? names.right : a.left) + 4, Rt = a.right - 4
      let dx = 0
      if (right > Rt) dx = right - Rt
      if (c.left - dx < L) dx = c.left - L
      if (dx) hs.scrollLeft += dx
    })
  }, [])

  /* PINCH ON A PHONE (D1483, D1236): the list zooms out until every column fits — the OIL tab's set-up (OilTracker.tsx), the
     app's one pinch body: CSS zoom, the headings held on their row and the names on their column while the fingers move,
     the Leave War's own zoom limits */
  useEffect(() => {
    if (!phone) return
    const root = rootRef.current, hs = hsRef.current
    if (!root || !hs) return
    return wirePinch({
      surface: root,
      target: () => zoomBox.current,
      get: () => zoomRef.current,
      max: LW_ZOOM_MAX,
      min: () => {
        const z = zoomRef.current, cols = zoomBox.current?.querySelector<HTMLElement>('.bp-cols')
        const w = cols ? cols.getBoundingClientRect().width / z : 0
        const fit = w > 0 ? Math.min(1, hs.clientWidth / w) : 1
        return Math.min(z, fit)
      },
      apply: z => { const v = roundZoom(z); zoomRef.current = v; flushSync(() => setZoom(v)) },
      blockTwo: () => true,
      pin: () => {
        const box = zoomBox.current; if (!box) return []
        const out: { el: HTMLElement; x: boolean; y: boolean }[] = []
        /* THE WHOLE STRIP IS HELD, not only its words (his recordings, 29 Oct 26 — D1504): with only the words held, the
           strip's dark fill went with the list, so mid-pinch the rows showed through the words and the strip, carried down,
           cut a row in two. The strip is held on its line (it still grows and shrinks, and slides sideways, with the
           figures); inside it, only the name heading is held on its column. */
        const strip = box.querySelector<HTMLElement>('.bp-cols')
        if (strip) {
          out.push({ el: strip, x: false, y: true })
          const name = strip.querySelector<HTMLElement>(':scope > span')
          if (name) out.push({ el: name, x: true, y: false })
        }
        box.querySelectorAll<HTMLElement>('.bp-row > .bp-who, .bp-grp .gl').forEach(el => out.push({ el, x: true, y: false }))
        return out
      },
      pinAt: () => {
        const h = zoomBox.current?.querySelector<HTMLElement>('.bp-cols')?.getBoundingClientRect()
        return { x: hs.getBoundingClientRect().left, y: h ? h.top : hs.getBoundingClientRect().top }
      },
      /* the spot under the fingers is a column and a row — the names and headings are pinned, so the element under the
         fingers would not say where the figures went */
      anchor: (x, y) => {
        const box = zoomBox.current; if (!box) return null
        let ax: Element | null = null, ay: Element | null = null
        const w = hs.getBoundingClientRect()
        const heads = [...box.querySelectorAll<HTMLElement>('.bp-cols > span')].slice(1)
        for (const c of heads) { const r = c.getBoundingClientRect(); if (x >= r.left && x < r.right) { ax = c; break } if (!ax && r.right > Math.max(x, w.left)) ax = c }
        for (const r0 of box.querySelectorAll<HTMLElement>('.bp-row')) { const r = r0.getBoundingClientRect(); if (y >= r.top && y < r.bottom) { ay = r0; break } if (!ay && r.bottom > Math.max(y, w.top)) ay = r0 }
        return { x: ax, y: ay }
      },
      edges: true,
    })
  }, [phone, view])

  /* the box the list opened from, read as it closes: the keyboard goes back to it outside the state update (React may run an
     update twice, and a focus is no part of working out the next state) */
  const pickNow = useRef(pick)
  useLayoutEffect(() => { pickNow.current = pick })
  const closePick = useCallback((back: boolean) => { const cur = pickNow.current; if (back && cur) cur.el.focus(); setPick(null) }, [])
  const closeGrades = useCallback(() => { setGrades(false); gradesBtn.current?.focus() }, [])

  const seg = (
    <span className="bp-seg" role="group" aria-label="Show">
      <button type="button" className={view === 'bal' ? 'on' : undefined} aria-pressed={view === 'bal'} data-testid="bal-view-bal" onClick={() => setView('bal')}>Balances</button>
      <button type="button" className={view === 'taken' ? 'on' : undefined} aria-pressed={view === 'taken'} data-testid="bal-view-taken" onClick={() => setView('taken')}>Days taken</button>
    </span>
  )
  const searchBox = (
    <label className="bp-srch">
      <Mag />
      <input
        type="search"
        data-testid="bal-search"
        placeholder="Find a person"
        aria-label="Find a person"
        value={q}
        /* the keys only when the magnifier opens the box (the fresh Opus read of the Q9 build, F1): his kept words draw it
           at once on the Balances tab (D3610), and a box that took the keys whenever it was drawn could open the phone's
           keys over the list he came back to read */
        autoFocus={phone && openedByPress}
        onChange={e => setQ(e.target.value)}
        onKeyDown={e => { if (e.key === 'Escape' && phone) { e.preventDefault(); setQ(''); setSearching(false); searchBtn.current?.focus() } }}
      />
    </label>
  )
  /* "Lock for members" (D1220, D1247, D1488): round 14's switch on a desktop; the padlock on a phone, open and unlit when off,
     closed and lit cyan when on. An admin's only (D1487) */
  const lock = admin && (phone ? (
    <button type="button" className={`bp-lk${locked ? '' : ' off'}`} role="switch" aria-checked={locked} data-testid="bal-lock" aria-label={locked ? 'Locked for members' : 'Lock for members: off'} title={locked ? 'Locked for members' : 'Lock for members'} onClick={() => setBalanceLock(!locked)}>
      <Lock open={!locked} />
    </button>
  ) : (
    <button type="button" className={`bp-lock${locked ? ' on' : ''}`} role="switch" aria-checked={locked} data-testid="bal-lock" onClick={() => setBalanceLock(!locked)}>
      <Lock />Lock for members<span className="sw" aria-hidden="true" />
    </button>
  ))
  const gradesButton = admin && (
    <button type="button" ref={gradesBtn} className="bp-btn" data-testid="bal-grades" aria-haspopup="dialog" aria-expanded={grades} onClick={() => setGrades(g => !g)}>
      {phone ? 'Grades' : 'Grades…'}
    </button>
  )
  /* a member, locked: everything read only with the padlock and "Locked by admin" — on a phone on a slim line under the bar */
  const lockedWords = !admin && locked && (
    <span className={phone ? 'bp-lk2' : 'bp-lkw'} data-testid="bal-locked"><Lock /><span>Locked by admin</span></span>
  )
  const bar = phone ? (
    <div className="bp-bar">
      {seg}
      <button type="button" ref={searchBtn} className={`bp-btn ic${searching || q ? ' on' : ''}`} data-testid="bal-search-open" aria-label="Find a person" aria-expanded={searching} onClick={() => { if (searching) { setQ(''); setSearching(false) } else { setOpenedByPress(true); setSearching(true) } }}>
        <Mag />
      </button>
      <span className="bp-sp" />
      {gradesButton}
      {lock}
    </div>
  ) : (
    <div className="bp-bar">
      {seg}
      {searchBox}
      <span className="bp-sp" />
      {lockedWords}
      {gradesButton}
      {lock}
    </div>
  )

  /* THE ONE LINE WHERE A BALANCE CAN BE TYPED (D2749, D2748, settled by D2812): once above the rows, phone and desktop,
     in the Balances view, whenever a box is drawn on any row — an admin always, a member while unlocked (his own row);
     no other instruction and no fold. Drawn: docs/img/handpass/2026-11-26-lw-postin-balance/marked/q16-final-*.png.
     ON A DESKTOP (his D2822, 27 Nov 26 — "the desktop gap is big, the phone's is right"): it sits close above the
     headings with the phone's small gap, in the heading block's empty top-left corner over NAME and GRADE — above the
     table it stood ~60px over those two, the block's two heading rows between; a phone keeps it above its one row */
  const postin = view === 'bal' && groups.length > 0 && [...rows.values()].some(r => r.boxes)
    ? <div className="bp-pi" data-testid="bal-postin">Only leave after post-in is deducted.</div> : null
  const span = view === 'bal' ? 13 : DAYS_TAKEN_COLS.length + 3
  const takenHead = `DAYS TAKEN IN ${period.name}`
  const body = phone ? (
    <div className="bp-hs" ref={hsRef} data-testid="bal-scroll" onFocus={showCell}>
      <div className={`bp-zoom ${view}`} ref={zoomBox} style={zoom !== 1 ? { zoom } : undefined}>
        <div className="bp-cols" role="presentation">
          <span>NAME · GRADE</span>
          {view === 'bal'
            ? <><span>OFFICIAL<br />BAL</span><span>CARRIED</span><span>PENDING<br />APPROVAL</span><span>WAR BAL</span><span className="sep">OIL</span>{OTHER.map((k, i) => <span key={k} className={i ? undefined : 'sep'}>{k}</span>)}</>
            : DAYS_TAKEN_COLS.map((k, i) => <span key={k} className={i ? undefined : 'sep'}>{k}</span>)}
        </div>
        {groups.map(G => (
          <div key={G.id}>
            <div className={`bp-grp grp ${G.cls}`}><span className="gl"><i className="gsw" style={G.color ? { background: G.color } : undefined} />{G.label}<em>{G.people.length}</em></span></div>
            {G.people.map(p => { const r = rows.get(p.id)!; return <Row key={p.id} p={p} puck={r.puck} me={p.id === viewer} boxes={r.boxes} admin={admin} phone view={view} sig={r.sig} d={r.d} api={api} /> })}
          </div>
        ))}
      </div>
    </div>
  ) : (
    <div className="bp-scroll" data-testid="bal-scroll">
      <table className={`bp-table ${view}`} ref={tableRef}>
        <thead>
          {view === 'bal' ? (
            <>
              <tr className="h1"><th className="l pic" colSpan={2}>{postin}</th><th className="span sep" colSpan={4}>LVE</th><th className="sep" /><th className="span sep" colSpan={5}>OTHER LEAVE</th><th /></tr>
              <tr className="h2">
                <th className="l">NAME</th><th className="l">GRADE · AUTO + LVE ON 1 JAN</th>
                <th className="sep w-app">OFFICIAL BAL</th><th className="w-cf">INCL. CARRIED FWD</th><th className="w-pd">PENDING APPROVAL</th><th className="w-war">WAR BAL</th><th className="sep w-oil">OIL</th>
                {OTHER.map((k, i) => <th key={k} className={`w-k${i ? '' : ' sep'}`}>{k}</th>)}
                <th className="fill" />
              </tr>
            </>
          ) : (
            <>
              <tr className="h1"><th className="l" colSpan={2} /><th className="span sep" colSpan={DAYS_TAKEN_COLS.length} data-testid="bal-taken-head">{takenHead}</th><th /></tr>
              <tr className="h2">
                <th className="l">NAME</th><th className="l">GRADE · AUTO + LVE ON 1 JAN</th>
                {DAYS_TAKEN_COLS.map((k, i) => <th key={k} className={`tk${i ? '' : ' sep'}`}>{k}</th>)}
                <th className="fill" />
              </tr>
            </>
          )}
        </thead>
        <tbody>
          {groups.map(G => [
            <tr key={`g-${G.id}`} className={`bp-grp grp ${G.cls}`}><td colSpan={span}><i className="gsw" style={G.color ? { background: G.color } : undefined} />{G.label}<em>{G.people.length}</em></td></tr>,
            ...G.people.map(p => { const r = rows.get(p.id)!; return <Row key={p.id} p={p} puck={r.puck} me={p.id === viewer} boxes={r.boxes} admin={admin} phone={false} view={view} sig={r.sig} d={r.d} api={api} /> }),
          ])}
        </tbody>
      </table>
    </div>
  )

  return (
    <section className={`bp${phone ? ' ph' : ''}`} ref={rootRef} data-testid="balances-page" aria-label="Balances">
      <div className="bp-card">
        {bar}
        {phone && lockedWords}
        {phone && (searching || q) && <div className="bp-srchline">{searchBox}</div>}
        {/* the one line (D2749 — `postin` above); on a desktop it stands in the headings' corner (D2822) */}
        {phone && postin}
        {groups.length === 0 ? <div className="bp-empty" role="status">{q.trim() ? 'No one by that name on the Leave War' : 'No one on the Leave War in this period'}</div> : body}
        <div className="bp-cutf" aria-hidden="true" />
      </div>
      {pick && admin && <GradePick key={pick.pid} pid={pick.pid} anchor={pick.el} phone={phone} onClose={closePick} />}
      {grades && admin && <GradesSheet anchor={gradesBtn.current} onClose={closeGrades} />}
    </section>
  )
}

