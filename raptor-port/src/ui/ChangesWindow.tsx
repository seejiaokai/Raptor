/* THE ONE CHANGES WINDOW ([DRAFT-PENDING], 28 Sep 26).

   HIS WORDS: D168 — "One changes window makes sense": it replaces the published day's pending list (D99, D100), the
   unpublished day's list (D118) and the Edit history list (D116, D117). D167 — "an adjustable window that can be
   resized and moved around and the admin can still work on the schedule while referring to the changes … when the admin
   clicks on the item, it brings the background view to that area of change but keeps the window open … for the phone
   … see what u can forgo or keep". D170 — the app groups changes by person and sitting on its own; every line says who and
   when (its "new to you" is out: D4585). D169 (with
   D211) — members read it too, read only, medical changes in full. D171 — the doors (the day's count for everyone; the
   admin's top-bar clock, the week). D119 — "To go out" newest first. The design of record:
   docs/mock/changes-window.html, option A.

   The ALL AVAIL window's pattern (ui/floatwin.ts — where it sits, the grip, the corner, the phone's bottom panel): a
   third kind of surface, neither a Sheet nor a popup — it never closes on a tap outside it; it closes on ✕, a page
   change, a week change and a sign-in or sign-out (state/view.ts CHGWIN). While it is open, History mode is on (the
   bubbles on the board and the edit week).

   [CHG-BY-ITEM] / [HIST-PHONE-HIDE] (28 Sep 26 — D339, D340, D344, D345; the approved mock-ups
   docs/img/handpass/2026-09-28-draft-pending/byitem/ and …/histphone/): "Group by: Item / Who", Item first and the default
   — one group per item, the latest-changed on top, every line item-first; every group open until folded. On a phone
   "Hide ▾" beside ✕ sends the panel to the slim bar ("History on · N changes" · "Show ▴"), and where History draws its
   dots the panel says so in his words: "History on: Tap a gold dot on the schedule". */
import { useFloatWin, phoneLayout, useIsFront, openKey, BOARD_BAR } from './floatwin'
import { escRedraw, useEscWindow } from './sheetfocus'
import { bringForward, pressForward } from './winorder'
import { closeChanges } from './changesopen'
import { KeepWhole } from './KeepWhole'
import { chgDrawn } from './windrawn'
import { useVersion } from './useStore'
import { HOOKS } from '../engine/hooks'
import { notify } from '../state/store'
import { CHGWIN, CHGWIN_BOX, setChgWin, setChgWinBox, CHGFOLD, type ChgWin } from '../state/view'
import { linesFor, byWho, byItem, whoEntry, anyDot, type CLine, type Entry } from './changesmodel'
import { weekDates, elogWhen } from '../engine/editlog'
import { affectsSchedule } from '../engine/histclass'
import { CURWEEK } from '../engine/waves'
import { DAYS } from '../engine/data'
import { dayApproved, dayPendingItems, nextSeq } from '../engine/publish'
import { canEditSched } from '../state/auth'
import { pendListHTML, pendKeysFor } from './pendlist'
import { jumpToChange } from './interactions'
import { jumpOf, partReader } from './changesjump'
import { histJumpable, weekJumpable } from './histbubble'
import { SBDAY, CURPAGE, DPREV } from '../state/view'
import { Component, createRef, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { placeToast } from './toast'

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const dm = (iso: string) => { const [, m, d] = iso.split('-').map(Number); return `${d}/${m}` }

export { openChanges } from './changesopen'

/* a line with nowhere to go on THIS page is listed but is not a button (the old list's rule, kept — a tap that does
   nothing reads as a tap that did not register): no key and no input; a detail the board does not draw, while on the
   board (the area strip, the traffic — the in-times are drawn there since [BOARD-INTIME-JUMP]); the traffic on the week */
function canGo(l: CLine, j: { keys: string[] } | null): boolean {
  if (!j) return false
  if (l.iid) return true
  return SBDAY != null ? histJumpable(l.key) : weekJumpable(l.key)
}

/* an entry's line under its item — a jump goes to ITS place (a move's "moved out" entry to where he left) */
const lineOf = (e: Entry): CLine => ({ ...e.line, key: e.key, date: e.date, ...(e.iid ? { iid: e.iid } : {}) })

/* ONE ENTRY, item-first (D340): with `title` — a whole line, the item in bold over its change; without — a sub-line under
   its item's header, the change beside who and when. A detail (a seat, a field) is a tag before the change. */
/* the change itself — its detail's tag, its words, its from → to; drawn by EntryLine below exactly as it drew it inline
   (taken out so EntryLine stays short enough to follow — React Doctor's complexity check, 3 Nov 26) */
function EntryChange({ e }: { e: Entry }) {
  return (
    <>
      {e.detail ? <span className="cw-det">{e.detail}</span> : null}
      <KeepWhole text={e.text} />
      {/* a line with its own words AND a from → to (a warning hidden, [WARN-HIDE-KEPT]) keeps a gap between the two */}
      {e.text && (e.from || e.to) ? ' ' : null}
      {e.from || e.to ? <>{e.from ? <s><KeepWhole text={e.from} /></s> : null}{e.from && e.to ? ' → ' : ''}{e.to ? <b><KeepWhole text={e.to} /></b> : null}</> : null}
    </>
  )
}
/* A CHANGE IS KNOWN BY ITS OLDEST HISTORY NUMBER, whatever element draws it: alone it is one line, with another under its item it is drawn anew
   below their heading, and a man taken off one place is one line with his being put on the next. ListBox holds the line being read by it */
const lineId = (e: Entry) => `${Math.min(...e.line.seqs)}.${e.move || ''}`
function EntryLine({ e, title, onGo, go: may }: { e: Entry; title?: string; onGo: (e: Entry) => void; go: boolean }) {
  const who = <span className="cw-who">{[e.line.who, elogWhen(e.t)].filter(Boolean).join(' · ')}</span>
  const change = <EntryChange e={e} />
  /* the men of one filing, listed once under its line (D663 — ui/changesmodel.ts mergeFiled) */
  const names = e.names ? <span className="cw-names" data-testid="cw-names">{e.names.join(' · ')}</span> : null
  const body = title != null
    ? <><span className="cw-top"><b className="cw-what">{title}</b>{who}</span><span className="cw-txt">{change}</span>{names}</>
    : <><span className="cw-top cw-sub"><span className="cw-txt">{change}</span>{who}</span>{names}</>
  return may
    ? <button className="cw-l" data-cwline={lineId(e)} data-cwkey={e.key || undefined} onClick={() => onGo(e)} title="Go to this change">{body}</button>
    : <div className="cw-l still" data-cwline={lineId(e)} data-cwkey={e.key || undefined} title="This change has no place on this page to go to">{body}</div>
}

/* "AFFECTS SCHEDULE · EVERYTHING" — the two views of All changes (his D4204, D4293; the approved drawing D4295, its picture
   DR2). It filters this one list, its tab's number, "N entries this week" and the phone's bar, and nothing else: "N pending"
   and "To go out" are the same under either.
   One Tab stop on the side that is on; the arrows, Home and End move and switch, the keys going with them (the design
   guide's §2). A member has it too, read only as the whole window is for him. */
type AllView = NonNullable<ChgWin['view']>
const ALL_VIEWS: ReadonlyArray<readonly [AllView, string]> = [['sched', 'Affects schedule'], ['every', 'Everything']]
function ViewChoice({ view, onPick }: { view: AllView; onPick: (v: AllView) => void }) {
  const at = ALL_VIEWS.findIndex(([v]) => v === view), last = ALL_VIEWS.length - 1
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (at === last ? 0 : at + 1)
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (at === 0 ? last : at - 1)
      : e.key === 'Home' ? 0 : e.key === 'End' ? last : null
    if (to == null) return
    e.preventDefault()
    ;(e.currentTarget.parentElement!.children[to] as HTMLElement).focus()
    onPick(ALL_VIEWS[to]![0])
  }
  return (
    <div className="cw-view" role="radiogroup" aria-label="Which changes">
      {ALL_VIEWS.map(([v, words]) => (
        <button key={v} className={'fchip' + (v === view ? ' on' : '')} role="radio" aria-checked={v === view}
          tabIndex={v === view ? 0 : -1} onKeyDown={onKeyDown} onClick={() => onPick(v)}>{words}</button>
      ))}
    </div>
  )
}

/* THE LAYOUT FOLLOWS THE SCREEN, NOT ONLY THE DATA. Hide, the phone bar and the hint are read from the screen's width,
   and nothing in the app's data moves when a phone is turned sideways or a window is narrowed — so the window listens
   for the two widths it reads (the phone layout, and a tap raising a bubble) and redraws the moment either is crossed
   (Astra's final read, FR-02: Hide stayed missing, or the bar stayed, until some other change redrew). Re-armed when the
   window opens, so it listens to the screen as it is then. */
function useLayoutWatch(open: boolean) {
  const [, bump] = useState(0)
  // eslint-disable-next-line react-doctor/effect-needs-cleanup -- its cleanup takes off both listeners, by the same old-Safari-or-new path each was added (a ternary the check cannot follow)
  useEffect(() => {
    if (!open || typeof window === 'undefined' || !window.matchMedia) return
    const qs = ['(max-width:620px)', '(max-width:820px)'].map(q => window.matchMedia(q))
    const on = () => bump(n => n + 1)
    qs.forEach(m => m.addEventListener ? m.addEventListener('change', on) : (m as any).addListener(on))
    return () => qs.forEach(m => m.removeEventListener ? m.removeEventListener('change', on) : (m as any).removeListener(on))
  }, [open])
}

/* A CONTROL THAT GOES WITH ITS OWN PRESS LEAVES THE KEYS IN THE WINDOW. A day's button on "To go
   out" gives way to that day's list, Hide and Show trade places — and the keys on it were left nowhere, so the next Tab
   started again from the page's top, or on the Scheduler Board from the board's first button. They go to the tab that is on
   (the phone bar's one button), where the press has just shown its result. Only when the control the keys were on is gone
   and the keys went nowhere else: a press elsewhere, or a control that sent them on itself, is left alone. */
function useKeysStay(el: React.RefObject<HTMLDivElement | null>) {
  const on = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (!el.current) on.current = null   // closed: whatever took the keys in it is no concern of the next opening
    const had = on.current, now = document.activeElement
    if (!had || !el.current || (had.isConnected && !(had as HTMLButtonElement).disabled)) return
    on.current = null
    if (now && now !== document.body && now !== had) return
    el.current.querySelector<HTMLElement>('.win-tab.on, .cw-barbtn')?.focus({ preventScroll: true })
  })
  return {
    onFocusCapture: (e: React.FocusEvent) => { on.current = e.target as HTMLElement },
    /* the keys taken out of the window by a person: the control he left is still there, and live */
    onBlurCapture: (e: React.FocusEvent) => { const t = e.target as HTMLButtonElement; if (t.isConnected && !t.disabled) on.current = null },
  }
}

/* ANOTHER LIST STARTS AT ITS TOP; THE SAME LIST KEEPS THE LINES HE IS READING WHERE THEY STAND. The list's box is one box for
   every day, tab, view and grouping, so a new list stood where the last one was scrolled to, its newest changes out of sight (the
   walk of 25 Dec 26, scenario 12): `list` names what is listed, and when that changes the box goes to its top. The phone's slim
   bar takes the box away and leaves this standing (`bar`), so it puts the same list back where it was.
   A redraw under the reader ([CHANGES-LIST-JUMPS], 30 Dec 26): a change to a line already listed sends that line to the top as
   the newest, and the browser's own scroll anchoring, where there is any, follows it there. THE BROWSER HOLDS, ALWAYS, AND A REDRAW
   CORRECTS WHAT IS LEFT OVER (designed twice over, blind, 30 Dec 26, D4597): the box knows which line moved, looks where the line
   being read stands once the browser is done — its holding settles before a place asked for is given — and moves the list by the
   rest. The browser's holding switched off instead (the first build) lost the line at every resize, the words above it wrapping
   anew with no redraw. The places are read just before the page is changed, which is React's getSnapshotBeforeUpdate and so a
   class: the last redraw's would be stale, the window having been scrolled, or made taller, since. They are measured from the
   list's own top: a phone turned moves the whole list on the screen. At the very top nothing is held, so the newest shows.
   HOW FAR IT IS SCROLLED IS ASKED OF THE BOX ITSELF, NEVER OF A COPY (a fresh design, 30 Dec 26, after the first build failed one of its own tests
   on GitHub): the copy was written by the scroll event, which the browser sends with its next picture, so a change drawn before that read the list
   as standing at its top and held nothing. */
/* `id`: a change's own (lineId); a heading has none and is known by its element */
type Row = { e: Element; id: string | null; y: number; read: boolean; open: string | null }
type Stood = { top: number; order: { g: Element; last: string | null }[]; seen: { g: Element; rows: Row[] }[]; out: { id: string; y: number }[] }
/* less of a line than this in sight shows none of its words, so nobody is reading it: the top line's heading, scrolled away but
   for its edge, would hold itself and push every line under it down */
const READABLE = 12
const readable = (r: DOMRect, b: DOMRect) => r.bottom - b.top >= READABLE && b.bottom - r.top >= READABLE
/* where a line stands is where its words do: alone, its item's name stands over them, and under a heading it does not */
const wordsTop = (e: Element) => (e.querySelector('.cw-txt') ?? e).getBoundingClientRect().top
/* "To go out" is one string written anew, no element of it surviving, so its lines are known by their words: a line that changed is
   another line, and the next one holds. Lines of the same words are counted from the foot, a new one coming in on top.
   The week's is a button a day, known by its date */
const waiting = (box: HTMLElement) => {
  const days = [...box.querySelectorAll<HTMLElement>('.cw-outday')]
  if (days.length) return days.map(e => ({ e: e as Element, id: e.dataset.cwday! }))
  const n = new Map<string, number>()
  return [...box.querySelectorAll('.pl-item')].reverse().map(e => {
    const words = e.textContent || '', nth = n.get(words) ?? 0
    n.set(words, nth + 1)
    return { e, id: nth + ' ' + words }
  }).reverse()
}
type ListProps = { list: string; bar?: boolean; children?: React.ReactNode }
class ListBox extends Component<ListProps> {
  box = createRef<HTMLDivElement>()
  /** while the slim bar is up: the list it took away, and how far that was scrolled */
  kept: { list: string; top: number } | null = null
  getSnapshotBeforeUpdate(prev: ListProps): Stood | null {
    const box = this.box.current
    if (!box) return null   // the slim bar was up
    if (this.props.bar) { this.kept = { list: prev.list, top: box.scrollTop }; return null }
    const top = box.scrollTop
    if (prev.list !== this.props.list || top <= 0) return null
    /* nudged by less than a line's words is the top still: held there, the newest would come in out of sight */
    if (top < READABLE) return { top, order: [], seen: [], out: [] }
    const order = [...box.querySelectorAll(':scope > .cw-g')].map(g => ({ g, last: g.getAttribute('data-last') })), b = box.getBoundingClientRect(), seen: Stood['seen'] = []
    for (const { g } of order) {
      const at = g.getBoundingClientRect()
      if (at.bottom <= b.top) continue
      if (at.top >= b.bottom) break
      const rows: Row[] = []
      for (const e of g.querySelectorAll('.cw-gh, .cw-l')) {
        const r = e.getBoundingClientRect()
        if (r.bottom > b.top && r.top < b.bottom) rows.push({ e, id: e.getAttribute('data-cwline'), y: wordsTop(e) - b.top, read: readable(r, b), open: e.getAttribute('aria-expanded') })
      }
      seen.push({ g, rows })
    }
    const out = waiting(box).map(({ e, id }) => ({ id, r: e.getBoundingClientRect() })).filter(l => readable(l.r, b)).map(l => ({ id: l.id, y: l.r.top - b.top }))
    return { top, order, seen, out }
  }
  componentDidUpdate(prev: ListProps, _state: unknown, stood: Stood | null) {
    const { list } = this.props, box = this.box.current
    if (!box) return
    if (prev.bar) { if (this.kept?.list === list) box.scrollTop = this.kept.top; this.kept = null; return }
    if (prev.list !== list) { box.scrollTop = 0; return }
    if (!stood) return
    const now = stood.out.length ? new Map(waiting(box).map(l => [l.id, l.e])) : null, line = now && stood.out.find(l => now.has(l.id))
    const held = line ? { e: now.get(line.id)!, y: line.y } : heldLine(stood, [...box.children])
    /* WITH NO LINE KNOWN, THE BROWSER'S PLACE IS LEFT AS IT IS: put back where it was, what the browser had held was lost (the week's "To go out", the
       read's find 1, 30 Dec 26), so what this box does not know behaves as if the box were not there. Only the nudged top goes back to the top */
    const by = held ? wordsTop(held.e) - box.getBoundingClientRect().top - held.y : stood.top < READABLE ? stood.top - box.scrollTop : 0
    /* nothing moved, nothing written: a write may stop a finger's scroll that still runs */
    if (Math.abs(by) >= .5) box.scrollTop += by
  }
  render() {
    const { list, bar, children } = this.props
    return bar ? null : <div className="win-body cw-body" data-list={list} ref={this.box}>{children}</div>
  }
}
/* WHICH LINE STAYS. A heading just folded or opened by its press: it stays under the pointer. Else the first line in sight whose
   group did not itself move. The groups stand by their newest change (`data-last`), so only one whose newest change is another
   now, and which passed one that stayed, has moved — up by a change, down by an Undo; where every line passed only one other, their
   order alone could not say which of the two went. A line that is no longer there holds nothing, so the next one does; where none in
   sight is left, the scroll stays as the browser put it. */
function heldLine({ order, seen }: Stood, now: Element[]): { e: Element; y: number } | undefined {
  const folded = seen.flatMap(s => s.rows).find(r => r.open !== r.e.getAttribute('aria-expanded') && r.e.isConnected)
  if (folded) return folded
  const at = new Map(now.map((g, i) => [g, i])), was = new Map(order.map((o, i) => [o.g, i]))
  const same = (o: Stood['order'][number]) => o.last === o.g.getAttribute('data-last')
  const stayed = order.filter(o => at.has(o.g) && same(o)).map(o => o.g)
  const moved = (g: Element) => !stayed.includes(g) && stayed.some(o => (was.get(o)! < was.get(g)!) !== (at.get(o)! < at.get(g)!))
  const still = (gone: boolean) => {
    for (const s of seen) if (at.has(s.g) && moved(s.g) === gone) for (const r of s.rows) {
      const e = !r.read ? null : r.id != null ? s.g.querySelector(`[data-cwline="${r.id}"]`) : r.e.isConnected ? r.e : null
      if (e) return { e, y: r.y }
    }
  }
  return still(false) || still(true)   // a group that moved is held only where nothing else is in sight: one long sitting, being read
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- one window drawn three ways (the phone's slim bar, the item list, the who list) off one set of choices — the day, the tab, the grouping, the phone layout, History's dots — and the float-window hook; split, the hook would have to run above every early return of each part, and the window's keys, its raise over the ALL AVAIL window and its phone bar would be re-wired across parts — a rewrite with nothing for a person to gain, on a window ruled line by line (D167, D339, D345)
export function ChangesWindow() {
  useVersion()
  const w = CHGWIN
  useLayoutWatch(!!w)
  /* A NOTE ALREADY UP WHEN THE WINDOW OPENS MOVES OFF IT ([BUBBLE-SMALL-SEEN] (3) — an Undo's note still showing as the window
     opens on a phone sat over its first lines; the batch's check, 19 Oct 26). The shell's windows do it as they open
     (FloatWindow.tsx); a note raised while this one is up is placed by toast() itself. */
  const winUp = !!w
  useEffect(() => { if (winUp) placeToast() }, [winUp])   // as it opens — never as it closes: a note is not moved while it is read (the look-and-keys read, 21 Oct 26)
  /* the phone's slim bar sits where the stylesheet puts it — at the bottom — whatever height the panel was dragged to:
     it is there so the change behind can be seen, so it hands the box back for the bar and takes it again when the
     panel comes back ([DRAFT-PENDING], Fable P8 — the bar floated mid-screen at the dragged panel's top) */
  const { el, onBarDown, onBarMove, onBarUp } = useFloatWin({
    open: !!w, getBox: () => (CHGWIN && CHGWIN.bar && phoneLayout() ? null : CHGWIN_BOX), setBox: setChgWinBox,
    deps: [w ? 'open' : 'shut'],
    closeSel: '.win-x, .win-hide',            // a press on Hide never starts a drag of the panel
    ...BOARD_BAR,                             // never over the board's preview bar ([AVAILWIN-PREVIEW-BAR])
  })
  /* ESCAPE CLOSES IT WHEN IT WAS THE LAST THING OPENED OR PRESSED (his D2112, 17 Nov 26, [CHGWIN-ESCAPE]): as the ALL AVAIL
     window does (AvailWindow.tsx) — the phone's slim bar too, which is the same window hidden; History goes with it, as by
     its ✕. Over the board it is the newer, so the board stays (boardescape.ts overBoard). */
  const chgUp = chgDrawn()   // !!CHGWIN && isMember() — the one predicate the guard reads too (ui/windrawn.ts)
  useEscWindow(el, chgUp ? openKey('chg') : false, closeChanges, { id: 'chg' })
  const front = useIsFront('chg')
  /* the same window as a panel and as the phone's slim bar: the panel is numbered among the windows, the bar keeps its own place above them,
     so the list draws again as one becomes the other */
  const asBar = !!w?.bar && phoneLayout()
  useLayoutEffect(escRedraw, [asBar, chgUp])
  const keysStay = useKeysStay(el)
  if (!chgUp || !w) return <div className="chgwin" hidden />

  const days = weekDates(CURWEEK)
  const one = w.day !== 'week' && days.includes(w.day)
  const di = one ? days.indexOf(w.day) : -1
  const pick = one ? [w.day] : days
  const lines = linesFor(pick)
  /* the view of All changes: his choice while the window is open, else the page's own — "Affects schedule" on Edit Schedule
     and the Scheduler Board, "Everything" on View-only Sched (D4204, D4293 T1, T8). A line of several rows (one box
     typed in twice) is in it when any of them is */
  const view = w.view ?? (CURPAGE === 'viewsched' ? 'every' : 'sched')
  const inView = view === 'every' ? lines : lines.filter(l => l.rows.some(affectsSchedule))
  const published = one && dayApproved(di)
  const pend = published ? dayPendingItems(di).length : 0
  const outDays = days.map((d, i) => ({ d, i, n: dayApproved(i) ? dayPendingItems(i).length : 0 })).filter(x => dayApproved(x.i))
  const hasOut = one ? published : outDays.length > 0
  const tab = w.tab === 'out' && !hasOut ? 'all' : w.tab
  const phone = phoneLayout()
  const member = !canEditSched()   // the schedule in view: a View holder reads its member form (step A)
  /* where History draws its dots and answers a tap — the edit week and the live board (D116, D338 (3)). View-only draws
     none, and neither does the board while it shows an issued version (a look wears no dots — Astra's final read FR-05,
     Fable's F3): there the hidden bar reads "Changes", not "History on" */
  const histHere = CURPAGE === 'editsched' && (SBDAY == null || !DPREV.has(SBDAY))
  /* the hint promises gold dots, so only where there can be some: a change on this week that has a place on the schedule
     (a seat, a box, an input's row) — a week of publishes and day lines alone has none (Fable's final read, F3) */
  const anyDots = histHere && anyDot()

  const set = (patch: Partial<ChgWin>) => { setChgWin({ ...w, ...patch }); notify() }
  const close = closeChanges
  const go = (e: Entry) => {
    const l = lineOf(e)
    const j = jumpOf(l, days, one ? w.day : null)
    if (!j) return
    /* the window STAYS OPEN (D167); on a phone it shrinks to a slim bar so the change can be seen (D167 (2)) */
    if (phone) setChgWin({ ...w, bar: true })
    jumpToChange(j.keys, j.di)
  }
  const onOut = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement
    const pd = t.closest('[data-cwday]') as HTMLElement | null
    if (pd) { set({ day: pd.dataset.cwday!, tab: 'out' }); return }
    const keys = pendKeysFor(t)
    if (!keys) return
    if (phone) setChgWin({ ...w, bar: true })
    jumpToChange(keys, di)
  }

  /* THE PHONE BAR — after Hide ([HIST-PHONE-HIDE], D339, D345) or a tap that took the schedule to a change (D167 (2)): at
     the bottom, "History on · N changes" where History draws its dots ("Changes · N changes" where it draws none — View-only
     Sched), and "Show ▴" — the whole of it one button that brings the panel back; ✕ closes the window, History with it.
     A press on it raises it over the ALL AVAIL window (Astra 07). */
  const list = [w.day, tab, view, w.group].join(' ')
  if (asBar) {
    const n = inView.length
    return (
      // eslint-disable-next-line react-doctor/prefer-html-dialog -- the slim bar of the window below: a <dialog> opens in the browser's top layer, above the app's own stacking order, with its own backdrop, focus and Escape rules; this window floats beside the schedule without blocking it (D167), and raised over or under the ALL AVAIL window by a press (frontWin) — layered on purpose
      <div className={'chgwin bar' + (front ? ' front' : '')} ref={el} role="dialog" aria-label="Changes" {...keysStay}
        onPointerDownCapture={() => pressForward('chg')}>
        <button className="cw-barbtn" onClick={() => { set({ bar: false }); bringForward('chg') }} aria-label={`Show the changes — ${n} entr${n === 1 ? 'y' : 'ies'}`}>
          <span className="cw-barl">{histHere ? 'History on' : 'Changes'}</span><span className="cw-barn">{' · '}{n} entr{n === 1 ? 'y' : 'ies'}</span>
          <span className="cw-show">Show ▴</span>
        </button>
        <button className="win-x" onClick={close} title="Close — History off" aria-label="Close">&#10005;</button>
        <ListBox key="list" list={list} bar />
      </div>
    )
  }

  /* THE WINDOW'S OWN NUMBERS COUNT ITS LINES, SO THEY SAY "entries" (his H5, Fable's option A; chat 368's words round,
     docs/superpowers/briefs/2026-12-12-draft-count-words-round.md W3, W5–W7): a change and its put-back are two lines, so
     "4 changes this week" read wrong beside a net difference of 2 (the walk's F8). A published day's "waiting to go out"
     stays "changes" — those are counted as "N pending" is (W8); "Not yet published" stays (W9: "To publish" would call an
     unsigned day ready); "No changes this week yet." stays (W10). */
  const title = one ? `Changes · ${(DAYS as any)[di]?.dow || ''} ${dm(w.day)}` : `Changes · week of ${dm(days[0]!)}`
  const sub = one
    ? (published ? (pend ? `Published · ${pend} change${pend === 1 ? '' : 's'} waiting to go out as AL${nextSeq(di)}` : 'Published · nothing waiting to go out') : 'Not yet published')
    : `${inView.length} entr${inView.length === 1 ? 'y' : 'ies'} this week`

  const byItems = w.group !== 'who'
  const items = byItems ? byItem(inView, !one, pick) : []
  const whos = byItems ? [] : byWho(inView)
  /* EVERY GROUP OPEN until he folds it (D345 — "every group open by default"; the later word over D167 (4)'s "new opens,
     the rest fold", for Item and Who alike — Astra's plan read 06); a fold holds while the window is open */
  const isOpen = (key: string) => CHGFOLD.has(key) ? !!CHGFOLD.get(key) : true
  const fold = (key: string, open: boolean) => { CHGFOLD.set(key, !open); notify() }
  const partsOf = partReader()   // one for the draw: the history read once, not once a line
  const may = (e: Entry) => canGo(lineOf(e), jumpOf(lineOf(e), days, one ? w.day : null, partsOf))
  const hm = (t: number) => elogWhen(t).split(' ')[1]
  /* THE FOOT SAYS "TAP A CHANGE" ONLY WHERE A LINE DRAWN ON THIS TAB CAN BE TAPPED ([SCHED-MARKS-WALK-ODDS] 3 — chat 61's
     reproduction, 10 Nov 26: it stood under "No changes this week yet.", and on "To go out" under the list's own foot,
     which says the same — ui/pendlist.ts — or under a list of days). A line is drawn when its item was changed once, or
     its group is open; it can be tapped when it has somewhere to go on this page (may). On "To go out" the window says
     nothing: there the list speaks for itself. With nothing to say there is no foot at all, never an empty band. */
  const anyGo = tab === 'out' ? false : byItems
    ? items.some(g => (g.one || isOpen(g.key)) && g.entries.some(may))
    : whos.some(g => isOpen(g.key) && g.lines.some((l: CLine) => may(whoEntry(l, !one, pick))))

  return (
    <div
      className={'chgwin' + (front ? ' front' : '')}
      ref={el}
      /* eslint-disable-next-line react-doctor/prefer-html-dialog -- a <dialog> opens in the browser's top layer, above the app's own stacking order, with its own backdrop, focus and Escape rules; this window floats beside the schedule without blocking it (D167), and raised over or under the ALL AVAIL window by a press (frontWin) — layered on purpose */
      role="dialog"
      aria-label={title}
      {...keysStay}
      onPointerDownCapture={() => pressForward('chg')}
    >
      <div className="win-bar" onPointerDown={onBarDown} onPointerMove={onBarMove} onPointerUp={onBarUp} onPointerCancel={onBarUp}>
        {/* D40 — the app's own six-dot grip, "drag me" */}
        <span className="win-grip" aria-hidden="true">&#10303;</span>
        <span className="win-ttl">{title}<small>{sub}</small></span>
        {/* HIDE — the phone only (D345): the panel goes to the slim bar at the bottom, History stays on, the schedule shows */}
        {phone ? <button className="win-hide" onClick={() => set({ bar: true })} title="Hide the list — see the schedule" aria-label="Hide the list">Hide ▾</button> : null}
        <button className="win-x" onClick={close} title="Close" aria-label="Close">&#10005;</button>
      </div>
      {/* the hint, in his words (D344), where a TAP raises a bubble on a dotted detail (the bubble's own gesture test —
          Fable F5) and there are dots to tap */}
      {HOOKS.isPhone() && anyDots ? <div className="cw-hint">History on: Tap a gold dot on the schedule</div> : null}

      <div className="win-tabs" role="tablist">
        <button className={'win-tab' + (tab === 'all' ? ' on' : '')} role="tab" aria-selected={tab === 'all'} onClick={() => set({ tab: 'all' })}>
          All changes <span className="c">{inView.length}</span>
        </button>
        {hasOut ? (
          <button className={'win-tab' + (tab === 'out' ? ' on' : '')} role="tab" aria-selected={tab === 'out'} onClick={() => set({ tab: 'out' })}>
            To go out{one ? ` · AL${nextSeq(di)}` : ''} <span className="c">{one ? pend : outDays.reduce((a, x) => a + x.n, 0)}</span>
          </button>
        ) : null}
      </div>

      <div className="cw-days" role="group" aria-label="Which day">
        <button className={'cw-day' + (!one ? ' on' : '')} onClick={() => set({ day: 'week' })}>Week</button>
        {days.map((d, i) => <button key={d} className={'cw-day' + (w.day === d ? ' on' : '')} onClick={() => set({ day: d })}>{DOW[i]}</button>)}
      </div>

      {tab === 'all' ? <ViewChoice view={view} onPick={v => set({ view: v })} /> : null}

      {tab !== 'out' ? (
        <div className="cw-grp">
          <span className="cw-grpl">Group by</span>
          <button className={'cw-g-btn' + (byItems ? ' on' : '')} onClick={() => set({ group: 'item' })}>Item</button>
          <button className={'cw-g-btn' + (!byItems ? ' on' : '')} onClick={() => set({ group: 'who' })}>Who</button>
        </div>
      ) : null}

      <ListBox key="list" list={list}>
        {tab === 'out' ? (
          one
            /* eslint-disable-next-line react-doctor/click-events-have-key-events, react-doctor/no-static-element-interactions -- a box that hands on the press of a button drawn inside it (each day's button; each waiting change's own button, from the pending list's builder) — those buttons are the controls, each a Tab stop with Enter and Space; the box itself is no control */
            ? <div className="cw-out" onClick={onOut} dangerouslySetInnerHTML={{ __html: pendListHTML(di) }} />
            /* eslint-disable-next-line react-doctor/click-events-have-key-events, react-doctor/no-static-element-interactions -- a box that hands on the press of a button drawn inside it (each day's button; each waiting change's own button, from the pending list's builder) — those buttons are the controls, each a Tab stop with Enter and Space; the box itself is no control */
            : <div className="cw-out" onClick={onOut}>
                {outDays.map(x => <button key={x.d} className="cw-outday" data-cwday={x.d}><b>{(DAYS as any)[x.i]?.dow}</b> {x.n ? `${x.n} waiting to go out as AL${nextSeq(x.i)}` : 'nothing waiting'}</button>)}
              </div>
        ) : !(byItems ? items.length : whos.length) ? (
          /* changes there are, but none that affects the schedule (DR2): say so and offer the rest — the button goes with
             its own press, so the keys move to the side it switched to */
          lines.length ? (
            <div className="cw-none">
              {`No changes ${one ? `on ${(DAYS as any)[di]?.dow || 'this day'}` : 'this week'} affect the schedule. `}
              <button className="cw-g-btn" onClick={e => {
                (e.currentTarget.closest('.chgwin')!.querySelector('.cw-view')!.lastElementChild as HTMLElement).focus()
                set({ view: 'every' })
              }}>Show everything</button>
            </div>
          ) : <div className="cw-none">{one ? `No changes on ${(DAYS as any)[di]?.dow || 'this day'} yet.` : 'No changes this week yet.'}</div>
        ) : byItems ? items.map(g => {
          /* an item changed once is ONE line; more, a header and a line per change, newest first (D345) */
          if (g.one) return <div className="cw-g cw-one" key={g.key} data-last={g.seq}><EntryLine e={g.entries[0]!} title={g.title} onGo={go} go={may(g.entries[0]!)} /></div>
          const open = isOpen(g.key)
          return (
            <div className="cw-g" key={g.key} data-last={g.seq}>
              <button className="cw-gh" aria-expanded={open} onClick={() => fold(g.key, open)}>
                <span className="cw-caret" aria-hidden="true">{open ? '▾' : '▸'}</span>
                <span className="cw-ghname">{g.title} <span className="cw-ghn">· {g.entries.length}</span></span>
                <span className="cw-ghwhen">{hm(g.t)}</span>
              </button>
              {open ? <div className="cw-gl">{g.entries.map(e => <EntryLine key={`${e.seq}.${e.move || ''}`} e={e} onGo={go} go={may(e)} />)}</div> : null}
            </div>
          )
        }) : whos.map(g => {
          const open = isOpen(g.key)
          const when = g.from === g.to ? elogWhen(g.to) : `${elogWhen(g.from)}–${hm(g.to)}`
          return (
            <div className="cw-g" key={g.key} data-last={g.lines[0]!.seqs.join('.')}>
              <button className="cw-gh" aria-expanded={open} onClick={() => fold(g.key, open)}>
                <span className="cw-caret" aria-hidden="true">{open ? '▾' : '▸'}</span>
                <span className="cw-ghname">{g.who && `${g.who} · `}{g.lines.length} entr{g.lines.length === 1 ? 'y' : 'ies'}</span>
                <span className="cw-ghwhen">{when}</span>
              </button>
              {/* Who keeps its sittings, its lines item-first — a move once, under the item he reached (D345) */}
              {open ? <div className="cw-gl">{g.lines.map((l: CLine) => { const e = whoEntry(l, !one, pick); return <EntryLine key={l.seqs.join('.')} e={e} title={e.title} onGo={go} go={may(e)} /> })}</div> : null}
            </div>
          )
        })}
      </ListBox>

      {anyGo && !member ? (
        /* a member has no foot here: "Read only — every change…" went, the title being clear enough (his D4561, 25 Dec 26) */
        <div className="win-foot cw-foot"><span className="hint">Tap a change to go to it — the window stays open.</span></div>
      ) : null}
    </div>
  )
}
