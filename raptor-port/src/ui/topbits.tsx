/* THE TOP BAR'S SHARED CONTROLS — the Sync chip, the bell and the Undo / Redo pair ([UNDO-TOPBAR], owner D347–D349,
   28 Sep 26). The scheduler board covers the whole screen, top bar included, so its own bar carries the SAME group —
   Undo · Redo · History · Sync · the bell — then ✓ Done (D349 (3)). Each control is ONE component, drawn in both bars,
   so the two can never drift (the plan's §11.10, Astra's red team 8): the Sync chip's state is module state (ui/topstate.ts), not
   a component's (a board chip set to "1 s" and a top-bar chip still reading "slow" would be two answers to one
   question), and the bell's tap is one body.

   The Undo / Redo pair (D347 — "all undo and redo buttons should be at the top bar … standardised … like how the edit
   schedule is") is presentational: it draws the two buttons in Edit Schedule's look and is handed an ENGINE — the one
   undo (every page but the Tracker) or the Tracker's own history through its no-import bridge — never both, so the
   Tracker's pair can never reach the one undo, nor the one undo's OIL Earn stop the Tracker (Astra's red team 3). */
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { notify } from '../state/store'
import { useStands } from './sheetfocus'
import { useMoreBelow } from './morebelow'
import { BELLLIST, BELLAT } from './pops'
import { discardIn } from './discard'
import { me } from '../state/perms'
import { noticesFor, noticeWords, noticeAge, type Notice } from '../state/notices'
import { isUnread, unreadFor, markAllNoticesRead } from '../state/noticeseen'
import { bellSquadrons, bellShows, setBellSquadron } from '../state/bellsqn'
import { lineSqn, lineHome, lineOtherSqn, type SqnMark } from '../state/belltap'
import { colourOf, cssRgb } from '../state/sqncolour'
import { useVersion } from './useStore'
import { SquadronMenu } from './SquadronMenu'
import { sqnNum } from './export'
import { holdPageScroll } from './floatwin'
import { fixedOrigin } from './kbscroll'
import { fastSync, toggleFastSync, bellOn, bellTap, closeBellList, noHover, openNotice, useBellVersion, type UndoEngine } from './topstate'

/* ---- the squadron's mark, with the number of the schedule in view (ui/export.ts sqnNum — never a written-in "142", the
   walk of 21 Nov 26). Read again whenever the store moves, so it follows his own move at midnight with no reload: the bar
   around it is drawn from a memo that does not. Whoever may read two squadrons or more gets the Schedules menu on it,
   "142 ▾" (ui/SquadronMenu.tsx; one squadron, the plain mark — D2132) ---- */
export function SqnMark() {
  useVersion()
  return <SquadronMenu num={sqnNum('schedule')} />
}

/* ---- the Sync chip (its one state for both bars, and its toggle: ui/topstate.ts) ---- */
export function SyncChip({ id, lblId }: { id: string; lblId: string }) {
  const on = fastSync()
  return (
    /* aria-pressed (round 2's blind read, 21 Oct 26): where only the dot shows (821–1599, D1126, D1130) its colour was the
       only sign of on / off — a screen reader is told too */
    <button className={'fastsync' + (on ? ' on' : '')} id={id} aria-pressed={on} title="Toggle 1-second sync (for publishing / meetings)"
      onClick={toggleFastSync}><span className="dot"></span><span id={lblId} className="synclbl">{on ? 'Sync · 1 s' : 'Sync · slow'}</span></button>
  )
}

/* D4258: moving through the page to reach a notice is not using the page (chat 481, 20 Dec 26). */
const passiveKeys = new Set(['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'OS', 'CapsLock', 'NumLock', 'ScrollLock', 'Fn'])
const bell = '.bell-list, .bellbtn'
const timing = '.floatwin[data-bystander], .timing-pill'
const pageOrBell = (t: Element) => t === document.body || t === document.documentElement || !!t.closest(bell)

/* ---- the bell (what a tap does, the list's open-state and the history of the four triggers: ui/topstate.ts) ---- */
export function BellList() {
  useVersion()
  useBellVersion()
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<{ top: number; right: number; wide: boolean } | null>(null)
  const open = BELLLIST
  /* under the bell that is on screen (the top bar's, or the board's); on a phone a panel as wide as the screen, under
     the bar — as drawn */
  useLayoutEffect(() => {
    if (!open) { setAt(null); return }
    const place = () => {
      const bell = (BELLAT ? document.getElementById(BELLAT) : null)
        || [...document.querySelectorAll<HTMLElement>('.bellbtn')].find(b => b.offsetParent !== null) || document.querySelector<HTMLElement>('.bellbtn')
      if (!bell) return
      /* in the screen's own measure, not the slid one (his keyboard readout — kbscroll.ts fixedOrigin) */
      const b = bell.getBoundingClientRect(), o = fixedOrigin()
      const wide = typeof window.matchMedia === 'function' && window.matchMedia('(max-width:820px)').matches
      setAt({ top: Math.round(b.bottom - o.top + 6), right: Math.max(8, Math.round(window.innerWidth - b.right)), wide })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open])
  /* Outside controls close the list first. On the page or bell wait to see if the app took the key (chat 481, 20 Dec 26). */
  useEffect(() => {
    if (!open) return
    let pressedInside = false
    const down = (e: PointerEvent) => {
      const inside = e.target instanceof Element && !!e.target.closest(bell)
      pressedInside = inside && e.button === 0 && e.isPrimary
      if (!inside && !discardIn(ref.current)) closeBellList()
    }
    const cancel = () => { pressedInside = false }
    /* (a question hung in it uses its own keys, End and the arrows for long names: the list they shut took it along unanswered, 1 Jan 27) */
    const used = (e: Event) => {
      const t = e.target
      if (discardIn(ref.current)) return
      if (!(t instanceof Element) || pageOrBell(t) || t.closest(timing)) return
      if (e instanceof KeyboardEvent && passiveKeys.has(e.key)) return
      closeBellList()
    }
    const taken = (e: KeyboardEvent) => {
      if (!e.defaultPrevented || e.repeat || passiveKeys.has(e.key) || discardIn(ref.current)) return
      if (e.target instanceof Element && pageOrBell(e.target)) closeBellList()
    }
    const click = (e: MouseEvent) => {
      const fromBell = pressedInside
      pressedInside = false
      if (fromBell || !(e.target instanceof Element) || discardIn(ref.current)) return
      if (!e.target.closest(`${bell}, ${timing}, a[download], input[type=file]`)) closeBellList()
    }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('pointercancel', cancel, true)
    window.addEventListener('keydown', used, true)
    window.addEventListener('keydown', taken)
    window.addEventListener('input', used, true)
    window.addEventListener('click', click, true)
    return () => {
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('pointercancel', cancel, true)
      window.removeEventListener('keydown', used, true)
      window.removeEventListener('keydown', taken)
      window.removeEventListener('input', used, true)
      window.removeEventListener('click', click, true)
    }
  }, [open])
  /* ESCAPE IN ITS TURN (D4258; ui/sheetfocus.ts): a question a line of it raised is the newer, then the list, then what is under it */
  useStands(ref, open, closeBellList)
  /* A FINGER ON THE BELL NEVER SCROLLS THE PAGE BEHIND IT (owner D686; the fixes' M8 — the re-walk's B-F1): its lines
     scroll inside it, but a finger that began on its foot ("↓ 3 more", Mark all read) and dragged moved the page behind
     it. The one body every window holds a finger with (floatwin.ts holdPageScroll), on the whole bell, its foot included. */
  const placed = !!at   // the list is drawn once it has a place: the element to hold is there from then on
  useEffect(() => {
    const n = ref.current
    if (!open || !n) return
    return holdPageScroll(n)
  }, [open, placed])
  /* A LONG LIST KEEPS ITS FOOT IN SIGHT AND SAYS WHAT IS BELOW (the walk's C-F4, 27 Oct 26): the lines scroll inside
     the list, "Mark all read" stands under them, and "↓ 3 more" counts the lines not wholly in view below — gone once the
     list is at its end. Since D1788 (8 Nov 26) the Leave War's day window says it the same way, with the same counter
     (`ui/morebelow.ts`): not pressable, a hairline above, small grey words at the left. */
  const scroller = useRef<HTMLDivElement>(null)
  const below = useMoreBelow(scroller, '.bl-line', open && !!at)
  if (!open) return null
  const mine = me()
  const list = noticesFor(mine)
  /* "Mark all read" while ANY of his is unread — not only among the thirty listed: an unread one older than those
     would otherwise keep the bell lit with no way to put it out (found by the older tests re-expressed, 12 Oct 26) */
  const unread = unreadFor(mine) > 0
  const now = Date.now()
  const sqns = mine ? bellSquadrons(String(mine)) : []
  const showRow = sqns.length > 1
  /* the squadron numbers this draw's lines wear (bellMarks, below — step BL1) */
  const marks = bellMarks(list, mine, sqns)
  return (
    <div className={'bell-list' + (at && at.wide ? ' wide' : '')} ref={ref} role="menu" aria-label="Notifications" data-testid="bell-list"
      style={at ? (at.wide ? { top: at.top } : { top: at.top, right: at.right }) : { visibility: 'hidden' }}>
      <div className="bl-scroll" ref={scroller}>
      {list.length === 0 && <div className="bl-empty" data-testid="bell-empty">Nothing new</div>}
      {list.map(n => <BellLine key={n.id} n={n} pid={mine} marks={marks} now={now} />)}
      </div>
      {(unread || below > 0 || showRow) && <div className="bl-foot">
        {showRow && <BellShowRow pid={String(mine)} sqns={sqns} last={below === 0} coloured={marks.coloured} />}
        {below > 0 && <span className="bl-more" data-testid="bell-more">↓ {below} more</span>}
        {unread && <button type="button" className="abtn sm ghost" data-testid="bell-markall"
          onClick={() => { markAllNoticesRead(); notify() }}>Mark all read</button>}
      </div>}
    </div>
  )
}
/* THE PREVIEW OF HIS OWN BELL ON ADMIN → DISPLAY (step BL2 — his D2639: "a live preview of how his bell will look"; D2652
   N2 c: it changes as he slides, before Save; the approved drawings e3g-d, e3g-p, e3g2-d, whose preview is "his REAL bell
   list … copied into the page"). The same lines the bell lists him — its newest `max` — drawn by the same line
   (BellLine) in the colours handed in (`over`, the sliders' colour for the squadron open and his saved or starting colour
   for the rest), and its Show row under them.
   Ruled D3400 (his card 130 A): every squadron Display lists is drawn as switched on here — its
   number on the lines, its Show button in its colour — whatever his Show buttons say, since the preview is there to show
   the colours (his switched-off squadron keeps its colours on Display — D2731 Q2); the lines are those his bell lists
   now, so a squadron switched off has no line here. A look, never a control: nothing in it can be pressed or reached by
   the keyboard (`inert`), and it is hidden from a screen reader as a copy of the bell (no new screen-reader words —
   D3071). */
export function BellPreview({ over, max = 5 }: { over: Readonly<Record<string, string>>; max?: number }) {
  useVersion()
  const mine = me()
  const pid = mine ? String(mine) : null
  const list = noticesFor(mine).slice(0, max)
  const sqns = pid ? bellSquadrons(pid) : []
  const marks = bellMarks(list, pid, sqns, true)
  const now = Date.now()
  return (
    <ColourOver.Provider value={over}>
      <div className="bell-list bl-preview" inert aria-hidden="true" data-testid="display-preview">
        <div className="bl-scroll">
          {list.length === 0 && <div className="bl-empty">Nothing new</div>}
          {list.map(n => <BellLine key={n.id} n={n} pid={pid} marks={marks} now={now} />)}
        </div>
        {pid && sqns.length > 1 && <div className="bl-foot"><BellShowRow pid={pid} sqns={sqns} last coloured allOn /></div>}
      </div>
    </ColourOver.Provider>
  )
}
/* ONE LINE OF THE LIST — a dot while unread · the bold name with its date · what happened and who under it · its age at
   the right (D769); a tap opens what the line is about (ui/topstate.ts openNotice). Lifted out of BellList whole at step
   BL1, when the title row gained its number column — the same markup, drawn by the list for each of its lines. */
function BellLine({ n, pid, marks, now }: { n: Notice; pid: string | null; marks: BellMarks; now: number }) {
  const w = noticeWords(n), fresh = isUnread(n, pid)
  /* DRAWN IN DISPLAY'S PREVIEW (a ColourOver given): a look, not the bell — it carries none of the real line's names, so
     nothing that finds "the bell's line" by them (the guard's "Blocked:" note, ui/guardnote.ts) finds the preview's copy,
     which stands earlier in the page (BL2's three code reads, chat 299 — V47) */
  const preview = useContext(ColourOver) !== null
  return (
    <button type="button" role={preview ? undefined : 'menuitem'} className={'bl-line' + (fresh ? ' unread' : '')} data-testid={preview ? undefined : `bell-line-${n.id}`}
      onClick={() => openNotice(n)}>
      <span className="bl-dot" aria-hidden="true" />
      <span className="bl-main">
        {/* (his SANS untick line taken back strikes its title — it was the line's own words, D1699, D2391) */}
        {/* (the line's own squadron's number first, in its column; after the name a man's home number — step BL1) */}
        <span className="bl-t"><NumCol marks={marks} id={n.id} pid={pid} /><b className="bl-name">{w.nameStruck ? <s className="bl-struck">{w.name}</s> : w.name}</b><AfterName marks={marks} id={n.id} pid={pid} />{w.day ? <i className="bl-day">{w.day}</i> : null}</span>
        {/* a taken-back line: what it took back, struck through, then "taken back · Saber" (his D1699); a SANS line
            that is its title alone has no second line (D2391's D) */}
        {w.struck || w.what || w.who ? <span className="bl-what">{w.struck ? <><s className="bl-struck">{w.struck}</s>{' · '}</> : null}{w.what}{w.who ? ` · ${w.who}` : ''}</span> : null}
        {/* …and what the change hid, a sentence of its own (D2341) */}
        {w.more ? <span className="bl-what" data-testid={preview ? undefined : 'bell-more-words'}>{w.more}</span> : null}
      </span>
      <span className="bl-ago">{noticeAge(n, now)}</span>
    </button>
  )
}
/* THE "SHOW" BUTTONS at the bell list's foot (batch 1's second half §7 item 3 — 8a, 8c; his D2198, D2202, D2321; the
   approved pictures p3a, p3c, f5a): whoever's bell may show lines of more than one squadron (state/bellsqn.ts
   bellSquadrons) gets "Show" and a button per squadron, the filter chip's own look (the no-glow rule's "a new on / off
   control takes the filter chip's on look", D887), on / off as his bell shows it. A press is his own saved choice, never
   an Undo step (setBellSquadron — `bell.squadrons`, undo/timeline.ts NOT_STEPS, §15 D6); the lines follow at once,
   through the one body that lists, counts and lights them (notices.ts noticeLive). One squadron: no row (the list draws
   none). Many: one row that slides sideways, never wrapping (D2321 — picture f5a). `last`: no "↓ 3 more" follows it, so
   the row takes the push to the left itself (two pushes would share the space between them).
   SINCE STEP BL1 (his D2730 Q1, D2638; the approved drawings e3d): the buttons read home squadron first, then by number
   (bellSquadrons — the one order); and while more than one squadron is switched on (`coloured`), a button switched ON
   wears its squadron's colour — the colour that squadron's number wears on the lines, from the one reader — in the
   switched-on recipe itself (.fchip.on: the colour, its edge at .6, its fill at .16). A button switched OFF keeps the
   plain grey chip (the step-0 read's F5: an off button's look was never shown to him — left out, put to him with this
   step's look). One squadron switched on: no colour anywhere, its button the app's own switched-on look. */
/* IN ADMIN → DISPLAY'S PREVIEW (`allOn`) THE BUTTONS WRAP (his D3443, card 155, 8 Dec 26 — Look only: [MSQ-S3-BELL]):
   the preview is a look (`inert`), never slid, so a row cut at its edge hid the colours past it (with eight squadrons,
   after 151 on a desktop and 150 on a phone). There the buttons sit in a box of their own beside "Show", which wraps
   them onto further lines, each starting under the first button (ui/scheduler/15-admin-help.css .bl-chips). The real
   bell keeps its one sliding row and its markup unchanged (D2321). Held by e2e/msq-s3-display-wrap.spec.ts. */
function BellShowRow({ pid, sqns, last, coloured, allOn = false }: { pid: string; sqns: { id: string; num: string }[]; last: boolean; coloured: boolean; allOn?: boolean }) {
  const over = useContext(ColourOver)
  const chips = sqns.map(s => {
    const shown = allOn || bellShows(pid, s.id)
    const c = coloured && shown ? colourOf(pid, s.id, over) : null
    return <button type="button" key={s.id} className={'fchip' + (shown ? ' on' : '') + (c ? ' sqc' : '')} aria-pressed={shown}
      style={c ? sqcStyle(c) : undefined} onClick={() => { setBellSquadron(s.id, !shown); notify() }}>{s.num}</button>
  })
  return (
    <span className={'bl-sqns' + (last ? ' last' : '')} role="group" aria-labelledby={allOn ? undefined : 'blShowLbl'} data-testid={allOn ? undefined : 'bell-show'}>
      <span className="bl-more" id={allOn ? undefined : 'blShowLbl'}>Show</span>
      {allOn ? <span className="bl-chips">{chips}</span> : chips}
    </span>
  )
}
/* A SQUADRON'S NUMBER IN ITS BOX, IN ITS COLOUR (step BL1 — his D2638: "each line's squadron number keeps its box and
   place but wears its squadron's colour, the same colour as that squadron's Show button"; D2652 N1 a: a man's home
   number after his name wears its colour too). The colour comes from the ONE reader (state/sqncolour.ts colourOf — his
   saved colour once step BL2 keeps one, else the squadron's starting colour) and rides the box as one value, `--sqc`;
   the stylesheet paints the number, the edge and the fill from it (.bl-sqn.sqc), read or unread alike. A squadron no
   longer in the store has no colour: the plain grey box. Drawn only where numbers show (BellList). */
const sqcStyle = (hex: string): CSSProperties => ({ ['--sqc' as string]: cssRgb(hex) })
/* COLOURS HANDED IN FOR A PREVIEW (step BL2 — Admin → Display's preview of his own bell, drawn from the sliders before
   Save, his D2639 / D2652 N2 c): squadron id → "#RRGGBB", handed to the one reader as its `over`. Null on the real bell. */
const ColourOver = createContext<Readonly<Record<string, string>> | null>(null)
function SqnBox({ m, pid }: { m: SqnMark; pid: string | null }) {
  const c = colourOf(pid, m.unit, useContext(ColourOver))
  return <span className={'bl-sqn' + (c ? ' sqc' : '')} style={c ? sqcStyle(c) : undefined}>{m.num}</span>
}
/* THE SQUADRON NUMBERS OF ONE DRAW OF THE LIST (step BL1 — his D2624, D2638, D2731; the approved drawings e3d, e3h;
   state/belltap.ts lineSqn, lineHome, lineOtherSqn). Worked out once for the whole list, since the column is one:
   - `sq` — while more than one squadron is switched on under Show, the line's own squadron's number: it stands in a
     number column at the start of the title row, after the unread dot, before the bold name; his own account's lines
     keep the column's place, empty (D2319), so every name starts in one column;
   - `widths` — the numbers that column shows in this list. The column is as wide as the widest of them: each line's
     column carries every one once, unseen (.bl-sqw), under the one it shows, so the browser sizes them all alike with
     nothing measured. None: no column at all — one squadron switched on (the bell as it was), or a list in which no line
     wears a number (a list of his own account's lines alone has no column to keep);
   - `home` — after the name, the home number of a man of another squadron than the line's ("149 · Hunter 142", e3d);
   - `other` — with one squadron switched on or none, with a Show row or without, the bell keeps the one mark it had:
     the grey number after the name of a line of another squadron than his home (D2202; D2624 "as today" — belltap.ts
     lineOtherSqn says why, and why it is handed the squadrons switched ON: fix round 1 of chat A282);
   - `coloured` — more than one squadron switched on: the Show buttons switched on wear their colours too. */
interface LineMarks { sq: SqnMark | null; home: SqnMark | null; other: SqnMark | null }
interface BellMarks { of: Map<string, LineMarks>; widths: string[]; coloured: boolean }
const NO_MARKS: LineMarks = { sq: null, home: null, other: null }
function bellMarks(list: readonly Notice[], pid: string | null, sqns: readonly { id: string; num: string }[], allOn = false): BellMarks {
  if (!pid) return { of: new Map(), widths: [], coloured: false }
  const shown = allOn ? [...sqns] : sqns.filter(s => bellShows(pid, s.id))
  const of = new Map(list.map(n => [n.id, { sq: lineSqn(n, pid, undefined, shown), home: lineHome(n, pid, undefined, shown), other: lineOtherSqn(n, pid, undefined, shown) }]))
  const nums = new Set<string>()
  for (const m of of.values()) if (m.sq) nums.add(m.sq.num)
  return { of, widths: [...nums].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })), coloured: shown.length > 1 }
}
/* the number column at the start of a line's title row (above); nothing where this list draws none */
function NumCol({ marks, id, pid }: { marks: BellMarks; id: string; pid: string | null }) {
  if (!marks.widths.length) return null
  const sq = (marks.of.get(id) ?? NO_MARKS).sq
  return <span className="bl-col">{marks.widths.map(x => <i key={x} className="bl-sqw" aria-hidden="true">{x}</i>)}{sq && <SqnBox m={sq} pid={pid} />}</span>
}
/* the number box straight after a line's bold name: a named man's home number in its colour, or — with one squadron
   switched on or none — the plain grey mark of a line from another squadron, as it was before step BL1 (above) */
function AfterName({ marks, id, pid }: { marks: BellMarks; id: string; pid: string | null }) {
  const m = marks.of.get(id) ?? NO_MARKS
  if (m.home) return <SqnBox m={m.home} pid={pid} />
  return m.other ? <span className="bl-sqn">{m.other.num}</span> : null
}
export function BellButton({ id }: { id: string }) {
  /* the bell redraws itself on every change — a bar that does not redraw must not leave it lit, or saying "closed",
     after the list was read (step 7's look: it stayed lit after "Mark all read") */
  useVersion()
  useBellVersion()
  return (
    <button className={'bellbtn' + (bellOn() ? ' on' : '')} id={id} data-own-leave aria-label="Notifications" title="Notifications" aria-haspopup="menu"
      onKeyDown={e => { if (e.key === 'Enter' && e.repeat) e.preventDefault() }}
      aria-expanded={BELLLIST && (!BELLAT || BELLAT === id)} onClick={e => bellTap(e.currentTarget)}>
      <svg className="bellglyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a6 6 0 0 0-6 6c0 3.5-1.2 5.4-2.2 6.5-.5.6-.1 1.5.7 1.5h15c.8 0 1.2-.9.7-1.5C19.2 13.4 18 11.5 18 8a6 6 0 0 0-6-6Zm0 20a2.6 2.6 0 0 0 2.5-2h-5a2.6 2.6 0 0 0 2.5 2Z" fill="currentColor" /></svg>
      <span className="belldot" aria-hidden="true"></span>
    </button>
  )
}

/* ---- the Undo / Redo pair (its two engines, the one undo's and the Tracker's: ui/topstate.ts) ---- */
/* aria-label (round 2's blind read, 21 Oct 26): from 821 to 1599 the word is hidden (D1126, D1130) and the button's
   name would be the arrow alone — "Undo" / "Redo" is said whatever the width; the title stays the hover's detail */
/* data-own-leave: the press leaves the box being typed in by offCaret (ui/topstate.ts), never by textedit.ts's click rule.
   The bell above wears it too: a tap on it leaves the caret and the words typed where they are (D4258) */
export function UndoPair({ eng, ids }: { eng: UndoEngine; ids: [string, string] }) {
  return (
    <>
      <PairButton eng={eng} dir="undo" id={ids[0]} />
      <PairButton eng={eng} dir="redo" id={ids[1]} />
    </>
  )
}
/* GREY, IT SAYS WHY (his D350, D4252). With a mouse it is truly disabled, its reason the hover's. A screen that cannot hover has no hover to read,
   so there it is greyed (`aria-disabled`) but hears the tap, which shows the reason. The second tap of a double tap says nothing: not the reason
   twice, nor over the note of the Undo the first one did (half a second, as the app's other double taps: ui/AskCard.tsx) */
function PairButton({ eng, dir, id }: { eng: UndoEngine; dir: 'undo' | 'redo'; id: string }) {
  const undo = dir === 'undo', word = undo ? 'Undo' : 'Redo'
  const lit = undo ? eng.canUndo : eng.canRedo, tells = !lit && noHover()
  const last = useRef(-Infinity)
  return (
    <button className="abtn hbtn" id={id} data-own-leave aria-label={word} title={undo ? eng.undoTitle : eng.redoTitle} disabled={!lit && !tells} aria-disabled={tells || undefined}
      onClick={e => { const twin = e.timeStamp - last.current < 500; last.current = e.timeStamp; if (lit) eng[dir](); else if (!twin) eng.grey(dir) }}>
      <span className="bi">{undo ? '↶' : '↷'}</span><span className="bl"> {word}</span></button>
  )
}
