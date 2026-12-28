/* THE JUMPS ON ADMIN → USERS — A DESKTOP'S LIST UNDER "USERS" IN ADMIN'S LEFT COLUMN (S2's step U6, Pass B — its brief
   docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md, decisions 2 and 3, §3 R2, R5–R7, R10; his answers of 2 Dec 26:
   D3102 the top row stays under the top bar, D3103 the lit jump steps on at the page's end, D3104 the list stays under
   "Users" on every Admin page; Pass 0's report §8, the coordinator's answers). His D2651, D2652 way A, D2730.
   The small jumps part: it reads the page's one view (usersfilter-model.ts jumpsOf — never a second count) and owns only
   its own state — the hold, the place, the run and its white — so a change of the lit jump or of the white draws the
   list and one heading's mark, never the page's rows (decision 2). UsersPanel draws it into the Users entry's card
   through a portal, at a desktop's width only, on every Admin page (D3104).
   ON A PHONE (Pass C1 — the brief's §5 Pass C1, decision 6, R4; his D3302, card 70) the same part draws its other look:
   the row of jumps under the search, inside the top row's wrapper (UsersPanel), while Users is on his screen; its look
   chosen from the widths it measures (usersfilter-model.ts phoneLook — never a screen width, decision 5). PINNED (Pass
   C2 — R8): the search row and the row of jumps stay under the top bar (postout.css), counted once in the root's pad
   (usePinnedTop, below). */
import { useEffect, useInsertionEffect, useLayoutEffect, useRef, useState } from 'react'
import { HOOKS } from '../engine/hooks'
import { eatAnswerTwin } from './AskCard'
import { litByPlace, litJump, holdStands, phoneLook, STOP_GAP, type Jump, type JumpKey, type PhoneLook } from './usersfilter-model'

/* each jump's heading — R5's and R7's one element a group: "People · n"'s own heading and the three folding headings
   (UsersPanel's GroupHead) */
const JUMP_HEAD: Readonly<Record<JumpKey, string>> = { people: 'accPeopleHead', outgoing: 'accOutHead', incoming: 'accInHead', others: 'accOtherHead' }
/* "AT REST" — 120ms with no scroll, the app's own (leavewar/ui/Matrix.tsx; `scrollend` is patchy on Safari), and the white
   never later than 1.5s after the press, so a press that moves nothing still marks; the white stands a second, then fades
   in 0.3s (R5; the film, taken by D2730). (U6 fix round 3 — the clocks turn the heading white; they end no run that is
   moving: see `quiet` and `late` below.) */
const REST_MS = 120, LATEST_MS = 1500, WHITE_MS = 1000, FADE_MS = 300
/* THE STUCK TOP ROW ON A DESKTOP (his D3102; Pass 0 §8 answer 1): its box sticks 12 under the bar (15-admin-help.css
   #accTop), its fill reaching 16 above it — so a few pixels up under the bar — and 12 under it, then the hairline: the band
   below the bar is the row + 25 (61 at the row's 36, as card A drew it). */
const STUCK_AT = 12, BAND_EXTRA = 25
/* THE PINNED ROWS ON A PHONE (Pass C2 — the brief's R8; Pass 0 §8 answer 1): the wrapper (the search row and the row of
   jumps) sticks 10 under the bar (postout.css #accTop>.od-topwrap), its fill reaching 16 above it — so 6 up under the bar —
   and 10 under it, then the hairline: the band below the bar is the wrapper + 21 (93 at its 72, as j6-p-mid draws it). */
const STUCK_AT_PHONE = 10, BAND_EXTRA_PHONE = 21

/* a desktop's width — from 821px, the page's own breakpoint (R2): drawn again as the window is drawn across it */
export function useWide(): boolean {
  const [wide, setWide] = useState(() => !HOOKS.isPhone())
  useEffect(() => {
    const on = () => setWide(!HOOKS.isPhone())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return wide
}
const calm = (): boolean => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const barOf = (): number => parseFloat(document.documentElement.style.getPropertyValue('--topbar-h')) || 0
const rowOf = (): number => document.getElementById('accTop')?.getBoundingClientRect().height ?? 0
/* the phone's pinned part — the top row's wrapper (on a phone the top row itself is no box: postout.css) */
const wrapEl = (): HTMLElement | null => document.querySelector<HTMLElement>('#accTop > .od-topwrap')
const wrapOf = (): number => wrapEl()?.getBoundingClientRect().height ?? 0
/* THE BAND UNDER THE BAR — what is pinned below the top bar: on a desktop the stuck top row's band, on a phone (`row`) the
   pinned search and jumps' rows (Pass C2) */
const bandOf = (row: boolean): number => (row ? wrapOf() + BAND_EXTRA_PHONE : rowOf() + BAND_EXTRA)
/* THE FOOT OF WHAT IS PINNED (R5) — the top bar and the band under it; one number, read where it is needed, so R5's
   stopping line (the root's pad + a heading's G) and R7's line are the same line, on both devices */
const pinFoot = (row: boolean): number => barOf() + bandOf(row)

/* THE PHONE'S LOOK, MEASURED (R4, decision 5; his D3302): each jump's width with its count and without, as the row draws
   the app's chip — read off a hidden measuring copy of the row, each jump at its own words' width — and the row's own
   width. None while the row has no width (the page hidden): the look stands as it was. */
function measureRow(el: HTMLElement): { full: number[]; bare: number[]; row: number; gap: number } | null {
  const row = el.getBoundingClientRect().width
  if (!(row > 0)) return null
  const full: number[] = [], bare: number[] = []
  for (const c of el.querySelectorAll<HTMLElement>('[data-probe]')) {
    const w = c.getBoundingClientRect().width
    const n = c.querySelector<HTMLElement>('.od-jump-n')?.getBoundingClientRect().width ?? 0
    const between = parseFloat(getComputedStyle(c).columnGap) || 0
    full.push(w); bare.push(w - n - between)
  }
  return { full, bare, row, gap: parseFloat(getComputedStyle(el).columnGap) || 6 }
}

/* THE PAGE'S OWN PLACES WHILE ADMIN → USERS IS ON HIS SCREEN (R5, R8; his D3102; Pass 0 §8 answers 1 and 2) — on a
   desktop (`wide`) the stuck top row, on a phone the pinned search and jumps' rows (Pass C2):
   - THE ROOT'S PAD AND THE BAND — the bar on the root element as its pad, the band under it as --pin-band, which the
     Users page's own parts carry as their scroll margin (15-admin-help.css #admUsers *), so the run, the bell's landing,
     a row reached by Tab and the keys' lift on a phone (kbscroll.ts, the two added) all stop under what is pinned, and a
     heading carries the band + G. The bar's part is the bar's own variable, so a band appearing in the bar moves the pad
     with it; the band is measured on each draw, and again whenever the pinned part's own height changes with no draw of
     the page (on a phone the row of jumps turning two rows of two as the page is zoomed — its own watcher). Set only while
     Users is on his screen; gone with it.
     WHY TWO PARTS (U6 fix round 1 — walker D's F1, F2, F5 on his PC): with the whole band in the root's pad, the pinned
     part itself stood inside the pad, so the browser took it for hidden — it scrolled the page to bring the search box's
     caret into view at every key typed (F1) and each stuck control Tab reached (F2), and its scroll anchoring, which reads
     the pad, chose a row below one pressed half under the band, so that row opened ~300px off, its editor above the band
     (F5). The pinned part carries no margin (the stylesheet), so the browser sees it in plain sight. Every stop stays on
     the same line — R5's one number.
   - THE HAIRLINE UNDER THE PINNED PART, ONLY WHILE STUCK — one IntersectionObserver on a 1px mark above it, its line the
     bar + where its box sticks (12 on a desktop, 10 on a phone): read once a crossing, never on scroll; built again when
     the bar's height changes. Nothing at rest moves (D3006's 18px and the drawing checks' top-row box).
   - THE FOOT OF WHAT HE CAN SEE, for the Filter panel's room (R8; [MSQ-S2-FILTER-CLIPPED]): the visible screen's foot in
     the layout's measure (the keys up shorten it), handed to the stylesheet on the top row as --od-vis. */
const BAR_PAD = 'var(--topbar-h, 0px)'
export function usePinnedTop(on: boolean, wide: boolean): void {
  const setPad = () => {
    const root = document.documentElement.style, band = `${bandOf(!wide)}px`
    if (root.getPropertyValue('scroll-padding-top') !== BAR_PAD) root.setProperty('scroll-padding-top', BAR_PAD)
    if (root.getPropertyValue('--pin-band') !== band) root.setProperty('--pin-band', band)
  }
  /* (measured after every draw, written only when it differs; taken off when Users leaves the screen or the page goes) */
  useLayoutEffect(() => { if (on) setPad() })
  useLayoutEffect(() => {
    if (!on) return
    return () => { const root = document.documentElement.style; root.removeProperty('scroll-padding-top'); root.removeProperty('--pin-band') }
  }, [on])
  useEffect(() => {
    if (!on) return
    const part = wide ? document.getElementById('accTop') : wrapEl()
    const ro = part && typeof ResizeObserver === 'function' ? new ResizeObserver(() => setPad()) : null
    if (part) ro?.observe(part)
    const off = watchStuck(wide ? STUCK_AT : STUCK_AT_PHONE)
    const unvis = watchVisible()
    return () => { ro?.disconnect(); off?.(); unvis() }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- set up once a device and a page: setPad reads the page alone
  }, [on, wide])
}
/* THE LIST MADE AGAIN FROM THE PINNED ROW KEEPS THE PAGE WHERE IT STANDS (U6 fix round 2 — walker Q's F-Q1: a phone in
   its taller pinned looks, mid-list; a Filter tick shrank the list to one man and the page fell to its foot; the tick
   taken off — or "Clear all" — and the page was thrown 2,400–11,000px away, to that one man's old neighbourhood).
   PROVEN (scripts/handpass/n235/fix2/fix2-q1-probe.mjs): the browser's own scroll anchoring. It keeps one part of the
   page where it stands while the page changes around it, and it chose a part hidden behind the top bar and the pinned
   rows — the one man's row — so when the list came back above him it scrolled the page by everything that came back.
   With anchoring switched off for the probe the page stayed where it stood (448 → 448, 600 → 600). The browser cannot
   know what the pinned rows hide, and when the search or the Filter — the controls that stay in reach mid-list — make the
   list again there is no place in the old list to keep: so for that one draw its anchoring is off on the root, and back
   two frames on (the draw's own layout done by then). A row opened, a fold, a jump: the list is not made again, and the
   anchoring stays the browser's own. `q` and `filt` are the two the page's list is made from (UsersPanel). */
export function useListRemade(q: string, filt: unknown): void {
  const first = useRef(true)
  /* (before the draw's own changes reach the browser's layout: an insertion effect runs ahead of every layout effect,
     the first things to measure the page) */
  useInsertionEffect(() => {
    if (first.current) { first.current = false; return }
    const root = document.documentElement.style
    root.setProperty('overflow-anchor', 'none')
    let f2 = 0
    const f1 = nextFrame(() => { f2 = nextFrame(() => root.removeProperty('overflow-anchor')) })
    return () => { noFrame(f1); if (f2) noFrame(f2); root.removeProperty('overflow-anchor') }
  }, [q, filt])
}
/* the visible screen's foot, kept on the top row while Users is on his screen (usePinnedTop, above) */
function watchVisible(): () => void {
  const top = document.getElementById('accTop')
  if (!top) return () => {}
  const vv = window.visualViewport
  const put = () => {
    const foot = vv ? vv.offsetTop + vv.height : window.innerHeight
    top.style.setProperty('--od-vis', `${Math.round(foot)}px`)
  }
  put()
  vv?.addEventListener('resize', put); vv?.addEventListener('scroll', put); window.addEventListener('resize', put)
  return () => {
    vv?.removeEventListener('resize', put); vv?.removeEventListener('scroll', put); window.removeEventListener('resize', put)
    top.style.removeProperty('--od-vis')
  }
}
/* the hairline's one watcher (usePinnedTop, above): on, it returns the function that takes it off */
function watchStuck(stuckAt: number): (() => void) | undefined {
  const mark = document.getElementById('accStuckMark'), top = document.getElementById('accTop')
  if (typeof window.IntersectionObserver !== 'function' || !mark || !top) return undefined
  let io: IntersectionObserver | null = null, bar = -1
  const build = () => {
    const now = barOf()
    if (io && now === bar) return
    bar = now
    io?.disconnect()
    const line = now + stuckAt
    io = new window.IntersectionObserver(es => {
      for (const e of es) {
        const stuck = !e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? line)
        if (stuck) top.dataset.stuck = ''
        else delete top.dataset.stuck
      }
    }, { rootMargin: `-${line}px 0px 0px 0px` })
    io.observe(mark)
  }
  build()
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(build) : null
  mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
  return () => { io?.disconnect(); mo?.disconnect(); delete top.dataset.stuck }
}

/* where the keys go after a press by the keys (R10): a folding group's fold button, "People"'s heading itself */
const keysAt = (k: JumpKey): HTMLElement | null =>
  k === 'people' ? document.getElementById(JUMP_HEAD.people) : document.querySelector<HTMLElement>(`#${JUMP_HEAD[k]} button.od-fold`)
/* THE LIT JUMP BY PLACE, READ FROM THE PAGE AS IT STANDS (R7 point 3 — usersfilter-model.ts litByPlace, the interim of
   his question B as he answered it, D3103): the live jumps' headings, the pinned foot, the window's height and the travel */
function placeNow(jumps: Jump[], row: boolean): JumpKey | null {
  const heads = jumps.filter(j => j.onPage && j.shows).flatMap(j => {
    const el = document.getElementById(JUMP_HEAD[j.key])
    const r = el?.getBoundingClientRect()
    return r && r.height > 0 ? [{ key: j.key, top: r.top }] : []
  })
  const screen = window.innerHeight
  const travel = Math.max(0, document.documentElement.scrollHeight - screen)
  return litByPlace({ heads, pinFoot: pinFoot(row), screen, left: Math.max(0, travel - window.scrollY), travel })
}
/* HAS THE HEADING ANYWHERE TO GO (U6 fix round 4 — R4-3; the narrow read's Astra 2, Fable 2, Opus 2): measured where the
   run's scroll is asked, before it is asked — the heading's top against R5's stopping line (the pinned foot + G, the one
   line the browser stops it on), and the page's travel left that way. Already on the line (within 2px — a display's own
   rounding), or below it with the page at its end, or above it with the page at its top: the browser's scroll to it
   moves nothing. Judged "nowhere" where it is close: a run so judged that moves after all still has its scrolls taken
   as its own, each inside 120ms of the last — the clock as it was before fix round 3. */
const ON_LINE = 2
function hasWay(el: HTMLElement, row: boolean): boolean {
  const d = el.getBoundingClientRect().top - (pinFoot(row) + STOP_GAP)
  if (Math.abs(d) < ON_LINE) return false
  const end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  return d > 0 ? window.scrollY < end - 1 : window.scrollY > 1
}
/* A ROW OPENED HALF UNDER THE PINNED ROWS SLIDES JUST ENOUGH THAT HIS NAME SHOWS (his D3222, 3 Dec 26 — card 81's A, the
   builder's call; drawn c81-other-d): his name's top against the pinned foot — the bar, then the stuck top row on a
   desktop (#accTop + 25) or the pinned search row and jumps on a phone (the wrapper + 21), the same line the root's pad
   stops a scroll on — and, where it is above it, the page brought down by exactly that much, at once; where it already
   shows, nothing moves. U6's fix round 1 (F5) keeps the row opening where it stood; this is the one move after it.
   Asked by the page (UsersPanel's `toggle` writes the man pressed into `want`): after the draw that opened his row,
   before it is painted, once — only while Users is on his screen (`on`); `row` the phone's look. */
function nameInSight(name: HTMLElement | null, row: boolean): void {
  if (!name) return
  const d = name.getBoundingClientRect().top - pinFoot(row)
  if (d >= 0) return
  window.scrollBy(0, Math.floor(d))
  const mark = { y: window.scrollY }
  slid = mark
  nextFrame(() => nextFrame(() => { if (slid === mark) slid = null }))
}
/* THE SLIDE'S OWN SCROLL IS NEITHER A RUN'S MOVE NOR HIS (the FULL check's F-1 c, chat 248 — the walk's F86): the slide
   moves the page at once, but the browser tells of it — its scroll and its scrollend — on its next frame. A jump pressed
   in that same frame began its run first, so the slide's scroll was taken for the run's own move and its scrollend put
   the run at rest before its glide began; the glide's first scroll was then "his" and ended the hold — the page went to
   Incoming with "From other squadrons" lit (f-s6 F86 c on the frozen build). So the place the slide left: a scroll or
   scrollend that finds the page still standing there, until the second frame after the slide, is the slide's, and the
   jumps let it pass; any other scroll forgets it. Counted in frames, never milliseconds — a slow draw delays the frame
   that tells of it (the narrow read's O-1 A); and a scrollend that escapes this is no run's end unless its heading has
   arrived (onEnd — O-1 B). */
let slid: { y: number } | null = null
const slideEvent = (): boolean => {
  if (!slid) return false
  if (Math.abs(window.scrollY - slid.y) < 0.5) return true
  slid = null
  return false
}
export function useNameInSight(want: { current: string | null }, open: string | null, on: boolean, row: boolean): void {
  useLayoutEffect(() => {
    const pid = want.current
    if (!pid || open !== pid) return
    want.current = null
    if (on) nameInSight(document.querySelector<HTMLElement>(`.acc-row.od-row-on[data-person="${CSS.escape(pid)}"] .acc-name`), row)
  })
}
/* a turn of the wheel, a finger dragged or a key that scrolls, aimed at the page itself — not inside the Filter panel, the
   left column or a box he is typing in (R7 point 2) */
const SCROLL_KEYS = new Set(['PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp', ' '])
// eslint-disable-next-line react-doctor/only-export-components -- the page's squadron pick reads the jumps' one rule for "his own scroll" (chat 248); a second copy of it would drift
export const atPage = (t: EventTarget | null): boolean => !(t instanceof Element && t.closest('.od-fpanel, .adm-rail'))
/* A KEY IS AIMED AT WHAT IT SCROLLS (U6 fix round 1 — walker D's F3): the keys standing in the Filter panel or the left
   column scroll that box only where it scrolls itself (taller than its room — R3); where it fits, as the column does on
   his PC, a key that scrolls moves the page, and is his own scroll of the page. Judged by where the keys stood, a Page Up
   with the keys on a jump left the hold standing while the page moved under it, and the cut run turned its heading white
   off screen. (A wheel stays judged by where it is turned — R7's words, and the walk's J08 e.) */
const keysOnPage = (t: EventTarget | null): boolean => {
  const box = t instanceof Element ? t.closest('.od-fpanel, .adm-rail') : null
  return !box || box.scrollHeight <= box.clientHeight + 1
}
// eslint-disable-next-line react-doctor/only-export-components -- the page's squadron pick reads the jumps' one rule for "his own scroll" (chat 248); a second copy of it would drift
export const keyScrolls = (e: KeyboardEvent): boolean => {
  if (!SCROLL_KEYS.has(e.key) || !keysOnPage(e.target)) return false
  const t = e.target instanceof Element ? e.target : null
  if (t && t.closest('input, textarea, select, [contenteditable="true"]')) return false
  return !(e.key === ' ' && t && t.closest('button, [role="button"], summary, a'))
}

/* ONE RUN — a press, or a landing: `seq` the newest, so every delayed piece checks it is still the newest before it runs
   (R5: the newest supersedes everything unfinished of the one before — its waiting white, its white already showing, its
   fade, its move of the keys); `phase` — running (the run's own scrolls), at rest, or ended by his own scroll; `white` —
   whether its heading turns white at rest (a press; never a landing, never once his own scroll has ended the hold);
   `marked` — its white already begun (so it begins once); `moved` — a scroll of its own has come (U6 fix round 3);
   `still` — its heading had nowhere to go when its scroll was asked, so no scroll of its own is to come; `own` — when
   his wheel, finger or scrolling key was last noted DURING THIS RUN (U6 fix round 4: each run's own, begun clean);
   `press` — a press's run, not a landing's (chat 248: a scrollend rests a press's run only once its heading has arrived) */
type Run = {
  seq: number; key: JumpKey | null; phase: 'run' | 'rest' | 'done'; white: boolean; marked: boolean; moved: boolean
  still: boolean; press: boolean; own: number; rest: number; latest: number; timers: number[]; whiteEl: HTMLElement | null
}
const NO_RUN: Run = {
  seq: 0, key: null, phase: 'done', white: false, marked: false, moved: false, still: false, press: false, own: -Infinity, rest: 0, latest: 0, timers: [], whiteEl: null,
}
/* one read of the page's place a frame at most (a timer of a frame where the browser has no frames to give) */
const nextFrame = (f: () => void): number => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : window.setTimeout(f, 16))
const noFrame = (n: number): void => { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(n); else clearTimeout(n) }

/* THE RUNS AND THEIR CLOCKS, ONE A JUMPS PART (`current` the newest run; `onUsers` — is Users on his screen now). Kept
   outside the part so the part stays readable (U6 fix round 3); every piece reads only the run it is handed and
   `current`, never a draw's values. */
type RunClock = {
  current: Run
  stopClock: (r: Run) => void; drop: (r: Run) => void; restIn: (r: Run) => void; toRest: (r: Run) => void
  begin: (key: JumpKey | null, white: boolean, asked: boolean) => Run; whiteOn: (r: Run, k: JumpKey) => void
}
function runClock(onUsers: () => boolean): RunClock {
  const c: RunClock = {
    current: { ...NO_RUN, timers: [] },
    stopClock: r => { clearTimeout(r.rest); clearTimeout(r.latest); r.rest = 0; r.latest = 0 },
    drop: r => {
      c.stopClock(r)
      for (const t of r.timers) clearTimeout(t)
      r.timers = []
      if (r.whiteEl) { delete r.whiteEl.dataset.jumpwhite; r.whiteEl = null }
    },
    /* THE RUN'S CLOCKS TURN ITS HEADING WHITE; THEY NEVER END A RUN THAT IS MOVING (U6 fix round 3 — the fresh Fable
       read's F3; R7: the hold "never ends because the run has finished", only his own scroll ends it). Before, the 1.5s
       clock put the run at rest while the page was still on its way, and the 120ms clock, started at the press, could do
       the same to a run whose first scroll came late (a slow draw of the fold it opened): its next scroll, its own, was
       then taken for his and ended the hold — in the page's last screenful a later group lit in place of the one he
       pressed. Now: the 120ms clock starts where the scroll is ASKED (the part's ask effect; a landing's at its start)
       and again at every scroll of the run, and at 120ms with no scroll it turns the heading white and puts at rest only a
       run that has moved — one whose own scroll has yet to come is still the run's; the 1.5s clock turns it white, and
       puts at rest only a run that has moved nothing at all in that time (the heading already there: a later scroll is
       his).
       A RUN WITH NOWHERE TO GO COMES TO REST AT 120ms; ONE WITH SOMEWHERE TO GO TURNS WHITE AT REST, NEVER BEFORE IT MOVES
       (U6 fix round 4 — R4-3: the narrow read's Astra 2, Fable 2, Opus 2 and 2b). Round 3's clocks could not tell "my
       first scroll is late" from "I have nowhere to go": a press that moved nothing stayed the run's for the whole 1.5s,
       so his scrollbar dragged in that time (no wheel, finger or key before its scroll), or a Tab that scrolled, was
       taken for the run's own and the pressed jump stayed lit over another part of the page; and a run whose first
       scroll came after 120ms had its white begun — and so spent — before the page moved. Now the ask measures whether
       the heading has anywhere to go (`hasWay`, above; the run's `still`): with nowhere, the 120ms clock puts the run
       at rest and turns its heading white, as before round 3, and every later scroll is his; with somewhere, a run
       whose own scroll has yet to come is left alone at 120ms — the late first scroll is still the run's — and its
       white comes at its rest, or at the 1.5s clock. */
    restIn: r => { clearTimeout(r.rest); r.rest = window.setTimeout(() => quiet(r), REST_MS) },
    toRest: r => { c.stopClock(r); r.phase = 'rest'; mark(r) },
    /* the newest run: everything unfinished of the one before let go; `asked` — its scroll asked now (a landing: the
       page's own scroll to his row), else the clock to rest waits for the ask */
    begin: (key, white, asked) => {
      c.drop(c.current)
      const r: Run = { ...NO_RUN, seq: c.current.seq + 1, key, phase: 'run', white, press: !asked, timers: [] }
      c.current = r
      if (asked) c.restIn(r)
      r.latest = window.setTimeout(() => late(r), LATEST_MS)
      return r
    },
    /* THE HEADING REACHED STANDS WHITE ABOUT A SECOND, THEN GREY AGAIN OVER 0.3s (D2652 N13 b; the film): a mark on the
       heading itself (15-admin-help.css [data-jumpwhite]) — never a class React draws, so the page's rows are not drawn
       for it; only while this run is the newest and its heading is on the Users page in sight */
    whiteOn: (r, k) => {
      const el = document.getElementById(JUMP_HEAD[k])
      if (c.current !== r || !onUsers() || !el) return
      el.dataset.jumpwhite = 'on'
      r.whiteEl = el
      r.timers.push(window.setTimeout(() => {
        if (c.current !== r) return
        if (calm()) { delete el.dataset.jumpwhite; r.whiteEl = null; return }
        el.dataset.jumpwhite = 'fade'
        r.timers.push(window.setTimeout(() => { if (c.current === r) { delete el.dataset.jumpwhite; r.whiteEl = null } }, FADE_MS))
      }, WHITE_MS))
    },
  }
  const mark = (r: Run) => {
    if (r.marked) return
    r.marked = true
    if (r.white && r.key) c.whiteOn(r, r.key)
  }
  const quiet = (r: Run) => {
    if (c.current !== r || r.phase !== 'run') return
    if (r.moved || r.still) c.toRest(r)
  }
  const late = (r: Run) => {
    if (c.current !== r || r.phase !== 'run') return
    if (!r.moved) c.toRest(r)
    else mark(r)
  }
  return c
}

export function UsersJumps(p: {
  jumps: Jump[]; onUsers: boolean; openUsers?: () => void; openFold: (k: JumpKey) => void
  landing: { seq: number; key: JumpKey | null } | null
  /* the phone's look — the row under the search (Pass C1) — in place of the desktop's list */
  row?: boolean
  /* the squadron in view (his D3222 — card 75's A, D3103: a pick of another squadron lets go of the jump held, the lit
     jump then the place's) and the search put back to nothing (his D3169 — card 82's A: a press from another Admin page
     opens Users with the search cleared) */
  unit?: string
  /* (…and, his D3305 — card 86's B, the jump pressed handed over: the page lets go of Filter ticks that hide everyone in
     its group) */
  clearFind?: (k: JumpKey) => void
}) {
  const drawn = p.jumps.filter(j => j.onPage)
  const row = !!p.row
  const [hold, setHoldState] = useState<JumpKey | null>(null)
  const [place, setPlace] = useState<JumpKey | null>(null)
  const [, setAsked] = useState(0)
  /* what the window's listeners and the timers read, kept as the last draw left it */
  const now = useRef({ jumps: p.jumps, onUsers: p.onUsers, hold: null as JumpKey | null, row })
  const [run] = useState(() => runClock(() => now.current.onUsers))
  /* a press's run, asked of the page once it is drawn (the fold it opened) — never a scroll of a page still hidden */
  const ask = useRef<{ seq: number; key: JumpKey; keys: boolean } | null>(null)
  /* a press made while another Admin page is open (D3104): Users opened, the run asked once Users is shown */
  const want = useRef<{ key: JumpKey; keys: boolean } | null>(null)
  /* how the jump in hand was pressed — by the keys or by a pointer (R10) */
  const via = useRef<'keys' | 'pointer' | null>(null)
  const frame = useRef(0)

  const setHold = (k: JumpKey | null) => { now.current.hold = k; setHoldState(k) }
  /* his own scroll ends the hold: during the run at once (and the white not yet begun with it), after rest by any scroll */
  const endHold = () => {
    const r = run.current
    if (r.phase === 'run') { run.stopClock(r); r.phase = 'done' }
    setHold(null)
  }

  /* A PRESS (R5, R6): a jump not live does nothing (R9); from another Admin page, Users is opened and the run waits for it
     (D3104); else lit at the press, its fold opened as his own press of the heading would (R6), and its run asked once the
     page is drawn.
     FROM ANOTHER ADMIN PAGE EVERY JUMP CAN BE PRESSED (his D3169, 3 Dec 26 — card 82's A): a search left typed in Users
     never greys them there; the press puts the search back to nothing first (`clearFind` — the page's own clearing, as
     emptying the box does), so its group is on the page again by the time Users is shown and its run is asked */
  const go = (key: JumpKey, keys: boolean) => {
    const r = run.begin(key, !calm(), false)
    setHold(key)
    ask.current = { seq: r.seq, key, keys }
    p.openFold(key)
    setAsked(n => n + 1)
  }
  const press = (key: JumpKey, keys: boolean) => {
    const j = p.jumps.find(x => x.key === key)
    if (!j || !j.onPage) return
    if (!p.onUsers) { p.clearFind?.(key); want.current = { key, keys }; p.openUsers?.(); return }
    if (!j.shows) return
    /* (the page glides under the finger: the second half of a double press opened the man passing there, the walk of 29 Dec 26. The jump itself
       is spared, as a heading is, ui/UsersPanel.tsx pressHead; a key's press has no second half) */
    if (!keys) eatAnswerTwin(e => e.target instanceof Element && e.target.closest<HTMLElement>('[data-jump]')?.dataset.jump === key)
    go(key, keys)
  }

  /* A HOLD WHOSE JUMP STOPS BEING LIVE ENDS FOR GOOD (R7 point 2) — a search hides its group; clearing it brings nothing
     back. USERS LEFT drops it (R7 point 0). A BELL'S LANDING holds its own jump, or none (R7's mapping). Each settled in
     the draw itself, React's way for state that follows a value; the run's timers follow in effects below. */
  const [onWas, setOnWas] = useState(p.onUsers)
  const landSeq = p.landing?.seq ?? 0
  const [landSeen, setLandSeen] = useState(0)
  if (onWas !== p.onUsers) { setOnWas(p.onUsers); if (!p.onUsers) setHoldState(null) }
  /* ANOTHER SQUADRON PICKED (his D3222 — card 75's A; D3103): the jump held from a press on the squadron before lets go,
     so the lit jump is the place's on the page now in view — never the old press's lit over another squadron's list
     (the page shortened by the pick was read as "pulled up", which keeps a hold). Its run let go with it (below). */
  const [unitWas, setUnitWas] = useState(p.unit)
  if (unitWas !== p.unit) { setUnitWas(p.unit); setHoldState(null) }
  if (landSeq && landSeq !== landSeen) { setLandSeen(landSeq); setHoldState(p.landing?.key ?? null) }
  else if (hold && !holdStands(hold, p.jumps)) setHoldState(null)
  /* kept for the window's listeners and the timers */
  useLayoutEffect(() => { now.current.jumps = p.jumps; now.current.onUsers = p.onUsers; now.current.hold = hold; now.current.row = row })
  /* JUDGED AGAIN AFTER EVERY DRAW OF THE PAGE (R7) — a fold, a search, a row opened, an Undo move a heading with no scroll —
     and only while Users is on his screen (R7 point 0) */
  useLayoutEffect(() => {
    if (!p.onUsers) return
    const at = placeNow(p.jumps, row)
    if (at !== place) setPlace(at)
  })
  /* THE PHONE'S LOOK JUDGED AGAIN (R4: "whenever a count, the set of jumps, the row's width or the font changes — never
     only once"): after every draw (a count, a jump gone or come — each a draw), before the screen is painted, so no other
     look is ever seen first; and when the row's width changes (the phone turned, the page zoomed — the row's own watcher,
     and the window's resize where a browser has none) or a font finishes loading */
  const rowEl = useRef<HTMLDivElement | null>(null)
  const [look, setLook] = useState<PhoneLook>('equal')
  const judgeLook = () => {
    const m = rowEl.current && measureRow(rowEl.current)
    if (m) { const l = phoneLook(m).look; setLook(was => (was === l ? was : l)) }
  }
  useLayoutEffect(() => { if (row) judgeLook() })
  useEffect(() => {
    const el = rowEl.current
    if (!row || !el) return
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => judgeLook()) : null
    ro?.observe(el)
    window.addEventListener('resize', judgeLook)
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    fonts?.addEventListener?.('loadingdone', judgeLook)
    void fonts?.ready?.then(() => judgeLook())
    return () => { ro?.disconnect(); window.removeEventListener('resize', judgeLook); fonts?.removeEventListener?.('loadingdone', judgeLook) }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- set up once a row: judgeLook reads the row and sets the look alone
  }, [row])
  /* the run asked once the page is drawn: the browser's own smooth scroll to the heading, to its start (the root's pad and
     the heading's G stop it under what is pinned); with less motion there at once, and the white at the press. After a
     press by the keys the keys move to the heading reached, asking no scroll of their own (R10) */
  useEffect(() => {
    const a = ask.current
    if (!a || !p.onUsers) return
    ask.current = null
    const r = run.current
    if (r.seq !== a.seq) return
    /* (the run's clock to rest starts here, where its scroll is asked — U6 fix round 3, F3; and whether the heading has
       anywhere to go is measured here, before the ask — U6 fix round 4, R4-3: `hasWay`) */
    const el = document.getElementById(JUMP_HEAD[a.key])
    r.still = !el || !hasWay(el, row)
    run.restIn(r)
    if (!el) return
    el.scrollIntoView?.({ block: 'start', behavior: calm() ? 'auto' : 'smooth' })
    if (a.keys) keysAt(a.key)?.focus({ preventScroll: true })
    if (calm()) { r.marked = true; run.whiteOn(r, a.key) }
  })
  /* (another squadron picked — the hold let go in the draw, above: the run in hand and its waiting white with it, before
     a landing that came with the pick begins its own — the landing's effect is declared after this one) */
  const unitRun = useRef(p.unit)
  useEffect(() => {
    if (unitRun.current === p.unit) return
    unitRun.current = p.unit
    run.drop(run.current)
    run.current = { ...NO_RUN, seq: run.current.seq + 1, timers: [] }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a pick only: `run` is the part's own for its whole life
  }, [p.unit])
  /* Users on his screen again after a press made on another Admin page: its run now (D3104). Users left: the hold, the
     waiting white and any lit jump dropped, nothing judged until it is back (R7 point 0) */
  useEffect(() => {
    if (!p.onUsers) {
      run.drop(run.current)
      run.current = { ...NO_RUN, seq: run.current.seq + 1, timers: [] }
      return
    }
    const w = want.current
    want.current = null
    if (w) go(w.key, w.keys)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on Users coming and going only: go and drop write refs and setters alone
  }, [p.onUsers])
  /* A BELL'S LANDING (R7's mapping — usersfilter-model.ts landingJump): its jump held (in the draw, above), or none, an
     earlier hold dropped all the same; it supersedes the run before it, its own scroll is its run's, and it turns nothing
     white and moves no keys */
  useEffect(() => {
    if (landSeq) run.begin(p.landing?.key ?? null, false, true)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a new landing only: its key is read with it
  }, [landSeq])
  /* THE WINDOW'S OWN SCROLL, WHEEL, FINGER AND KEYS (R7 point 2), and the place read again — one read a frame at most */
  useEffect(() => {
    const read = () => {
      if (frame.current) return
      frame.current = nextFrame(() => { frame.current = 0; if (now.current.onUsers) setPlace(placeNow(now.current.jumps, now.current.row)) })
    }
    /* THE PAGE PULLED UP BY ITS OWN SHORTENING IS NOT A SCROLL THAT ENDS THE HOLD (U6 fix round 2 — walker P's F-P2: at
       the page's foot with "Incoming" held, a Filter tick shortened the page; the browser stood the page at its new end
       by itself — one scroll, no hand — and the hold was dropped, "From other squadrons" lit, though Incoming's group
       was still there and he had scrolled nothing). Told from any other scroll by where the page stood before it
       (`stood`, the place at the last scroll): that place no longer exists — it lies past the page's new end — and the
       page now stands at that end. A scroll that leaves him anywhere else, or one made while his place still existed,
       ends the hold as before. (The scenario's own words, J19: "tick/untick … held and live, it stays". The brief's R7
       counted "a draw that pulls the page up" among the scrolls that end a hold — changed here on the host's word of
       3 Dec 26, named in the evidence sheet for him.) */
    let stood = window.scrollY
    const pulledUp = (was: number, y: number): boolean => {
      const end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      return was > y + 0.5 && was > end + 1 && y >= end - 2
    }
    /* HIS OWN INPUT DURING THE RUN IS NOTED, AND ENDS THE HOLD ONLY BY THE SCROLL IT MAKES (U6 fix round 3 — Astra's
       read, finding 7; R7 point 2: "a press, a tap or a turn of the wheel that moves nothing never ends it" — "the wheel
       turned at the page's end"). Before, a wheel or a key aimed at the page ended the hold at once, whether or not
       anything moved: on a page that could not scroll, Incoming went unlit and never turned white. Now the wheel, the
       finger or the key is noted, and a scroll that follows it — inside the run's own 120ms — is his and ends the hold;
       one that moves nothing leaves the hold and its white as they were.
       THE NOTE BELONGS TO THE RUN IT WAS MADE IN (U6 fix round 4 — R4-2; the narrow read's Astra 1, Opus 1): kept once
       for every run, a wheel, key or finger that moved nothing was still "just now" for a second jump pressed soon after
       (a tap's own pixel of finger movement on a phone) — that newer run's own first scroll was taken for his and its
       hold dropped, no white. Each run begins with none (runClock's begin). */
    const ownJustNow = (r: Run): boolean => Date.now() - r.own <= REST_MS
    const onScroll = () => {
      const y = window.scrollY, was = stood
      stood = y
      if (!now.current.onUsers) return
      /* (a row's slide, told late — `slideEvent`, above: the place read again, nothing of the hold judged by it) */
      if (slideEvent()) { read(); return }
      const r = run.current
      if (r.phase === 'run') {
        if (now.current.hold && ownJustNow(r)) endHold()
        else { r.moved = true; run.restIn(r) }
      } else if (now.current.hold && !pulledUp(was, y)) endHold()
      read()
    }
    /* the browser's own end of scrolling: the run at rest — once it has moved (a scroll of its own came) */
    /* (A PRESS'S RUN COMES TO REST BY A SCROLLEND ONLY ONCE ITS HEADING HAS ARRIVED — on its stopping line, or the page at
       its end: `hasWay` false — the narrow read's O-1, chat 248. Any other scrollend — a row's slide told late, after a
       slow draw or after the glide's first step — is not its end; the 120ms clock still rests a run whose scrolls stop.
       A landing's run, which goes to his row and not to a heading, keeps the scrollend as before.) */
    const onEnd = () => {
      if (slideEvent()) { slid = null; return }
      const r = run.current
      if (!now.current.onUsers || r.phase !== 'run' || !r.moved) return
      if (r.press && r.key) {
        const el = document.getElementById(JUMP_HEAD[r.key])
        if (el && hasWay(el, now.current.row)) return
      }
      run.toRest(r)
    }
    const ownRun = () => { const r = run.current; if (now.current.onUsers && r.phase === 'run' && now.current.hold) r.own = Date.now() }
    const own = (e: Event) => { if (atPage(e.target)) ownRun() }
    const onKey = (e: KeyboardEvent) => { if (keyScrolls(e)) ownRun() }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('scrollend', onEnd)
    window.addEventListener('wheel', own, { passive: true })
    window.addEventListener('touchmove', own, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scrollend', onEnd)
      window.removeEventListener('wheel', own)
      window.removeEventListener('touchmove', own)
      window.removeEventListener('keydown', onKey)
      noFrame(frame.current); frame.current = 0
      run.drop(run.current)
      slid = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once: every read goes through `now` and `run`
  }, [])

  const lit = litJump({ onUsers: p.onUsers, jumps: drawn, hold, place })
  /* one jump's press: by the keys or by a pointer (R10) — the same on both looks. A POINTER PRESS NEVER GIVES THE JUMP THE
     KEYS (U6 fix round 1 — walker D's F4): a browser that puts the keys on a button the mouse presses (Chromium, on his PC)
     left them on the jump, so the Space he then pressed to page down pressed the jump again by the keys — the keys went
     to its heading (R10's keys' move), and the next Space folded the very group he jumped to. The mouse's own focus is
     held back, and keys left anywhere else — on the Users entry the mouse pressed to open the page, in the search box —
     leave for the page, as a mouse press on the page itself leaves them: so Space pages down, the very thing R10 gives as
     its reason for not moving the keys to the heading after a press by the mouse. */
  const pressOf = (k: JumpKey) => ({
    onPointerDown: () => { via.current = 'pointer' },
    onMouseDown: (e: { preventDefault: () => void }) => {
      e.preventDefault()
      const a = document.activeElement
      if (a instanceof HTMLElement && a !== document.body) a.blur()
    },
    onKeyDown: (e: { key: string }) => { if (e.key === 'Enter' || e.key === ' ') via.current = 'keys' },
    onClick: (e: { detail: number }) => { const keys = via.current ? via.current === 'keys' : e.detail === 0; via.current = null; press(k, keys) },
  })
  if (row) {
    /* THE PHONE'S ROW (R4; D2652 N13 f, g; the drawings j6-p-149, s2-08, s2-09, s2-11-p-375-*, card 70's c70-wrap-*): the
       app's filter chip, the phone's short words ("Others"), the count after the word, paler; lit, the chip's own "on"
       look; grey where the search hides its group, still in the keys' reach and doing nothing (R9). The look is the
       row's `data-look` (postout.css). After it, a hidden measuring copy: each jump at its own words' width, with its
       count, read by measureRow (above) — spans, never buttons, so nothing of it is pressed or reached by the keys. */
    return (
      <div className="od-jumps" data-look={look} ref={rowEl}>
        {drawn.map(j => {
          const on = j.key === lit, off = p.onUsers && !j.shows
          return (
            <button key={j.key} type="button" className={'fchip od-jump' + (on ? ' on' : '') + (off ? ' off' : '')} data-jump={j.key}
              aria-current={on ? 'location' : undefined} aria-disabled={off || undefined} {...pressOf(j.key)}>
              <span className="od-jump-w">{j.short}</span><span className="od-jump-n">{j.count}</span>
            </button>
          )
        })}
        <span className="od-jumps-probe">
          {drawn.map(j => (
            <span key={j.key} className="fchip od-jump" data-probe={j.key}>
              <span className="od-jump-w">{j.short}</span><span className="od-jump-n">{j.count}</span>
            </span>
          ))}
        </span>
      </div>
    )
  }
  return (
    // (no spoken name of its own for the list: his D3161 — "I'm not building a screen reader function")
    <ul className="adm-jumps">
      {drawn.map(j => {
        /* (grey only while Users is on his screen: on another Admin page every jump can be pressed — his D3169) */
        const on = j.key === lit, off = p.onUsers && !j.shows
        return (
          <li key={j.key}>
            {/* a grey jump stays in the keys' reach and does nothing (R9: it never leaves or moves for a search) */}
            <button type="button" className={'adm-jump' + (on ? ' on' : '') + (off ? ' off' : '')} data-jump={j.key}
              aria-current={on ? 'location' : undefined} aria-disabled={off || undefined} {...pressOf(j.key)}>
              <span className="adm-jump-w">{j.words}</span>{' '}<span className="adm-jump-n">{j.count}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
