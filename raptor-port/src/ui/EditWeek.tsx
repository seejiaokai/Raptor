/* The editable week and its aircrew palette. The week renders through the
   same per-day diff swap as the view page, with ed = the Edit-mode switch;
   the palette renders the verbatim paletteHTML and re-hangs on every store
   change (its scroll survives unchanged markup, as the reference's setHTML
   guarantee had it — the diff here is the innerHTML comparison). */
import { wireHistBubble, refreshHistDots } from './histbubble'
import { useEffect, useRef, useState } from 'react'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { dayHTML, dayPreviewHTML, refreshWaveReports } from './html'
import { reconcileMissionRoleOffer } from './mission-role-offer'
import { daySnapOf } from '../engine/publish'
import { paletteHTML, paletteDay } from './palette-html'
import { countLeftOut } from './leftout'
import { ARM, CARRYDAY, CURPAGE, DPREV, PEEKLAND, WEEKJUMP, navGen, setCarryDay, setPeekLand, setWeekJump, scrollWeekToDay, scrollWeekToLanding } from '../state/view'
import { refreshHighlights } from './highlights'
import { beginGlide } from './weekglide'
import { weekLanding, panHold, panForget } from './pan'
import { mountPeek } from './peek'
import { editingText, textCaret, drawingRound, CARET_GONE } from './textedit'
import { UNIT } from '../engine/unitview'
import { wireRowDrag } from './rowdrag'
import { putDownForMove } from './pagemove'
import { useVersion } from './useStore'
import { canEditSched } from '../state/auth'
import { swapDay, swapDayAround, holdingPlace, chunksOfHTML, asWritten, type DayChunks } from './dayswap'

/* the seven day strings of the edit week — ONE body for the live repaint and
   the idle warm build below, so the two can never draw a different week */
/* the mark on a day's remembered string while one of its blocks is still owed to the caret (W15) — no real markup starts with it */
const HELD = '\u0000held:'
function editDayStrings(ed: boolean): string[] {
  return DAYS.map((_: any, di: number) => {
    /* lazy orphan prune: the previewed AL may have been unpublished or
       undone since the last paint — render the live day, not a ghost */
    if (DPREV.has(di) && !daySnapOf(di, DPREV.get(di))) DPREV.delete(di)
    return DPREV.has(di) ? dayPreviewHTML(di, DPREV.get(di), ed) : dayHTML(di, ed, true)
  })
}
/* THE EDIT SURFACES ARE BUILT ONCE, QUIETLY, AFTER LOGIN (owner, 3 Sep 26 —
   "faster on a slow computer"). Opening Edit Schedule was the worst wait on a
   weak machine: 2.4s at 4x throttle, 7.8s at 8x, because the first open built
   the seven days and the crew palette from nothing — and on a cold JIT. The
   rule that only the page on screen repaints (below) is untouched: this is not
   a repaint-while-hidden, it is one build, in browser idle time, so the tab's
   first click finds the week already standing and the ordinary per-day diff
   writes only what changed since. Scheduler admins only (the tab is hidden
   for a member), and only once the View page is up (login done, week loaded).
   requestIdleCallback is the whole gate: a browser without it (jsdom, the
   parity harness) never warms, so every existing test sees the old timing.
   The warm skips scroll landing, peek nodes and highlights — the live open
   does those, on a week that is then visible and measurable. */
function idleOnce(run: () => void): (() => void) | null {
  const w = window as any
  if (typeof w.requestIdleCallback !== 'function') return null
  const id = w.requestIdleCallback(run, { timeout: 4000 })
  return () => { if (typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(id) }
}
const canWarm = () => CURPAGE === 'viewsched' && canEditSched()
/* The string builders read HOOKS.editMode() for themselves (html.ts — every
   data-drag / contenteditable hangs off it), and that hook is "a scheduler AND
   the edit page is open". The warm runs while the VIEW page is open, so for
   the length of the build the hook answers as the edit page will — otherwise
   the warm draws the read-only week and the first click throws it all away
   (the `whole` rebuild on p.ed !== ed), which is exactly the cost this exists
   to remove. Restored in a finally, so no other paint can ever see it. */
function asIfEditOpen<T>(fn: () => T): T {
  const was = HOOKS.editMode
  HOOKS.editMode = () => canEditSched()
  try { return fn() } finally { HOOKS.editMode = was }
}

export function EditWeek() {
  const version = useVersion()
  const ref = useRef<HTMLDivElement>(null)
  /* html: the seven day strings last written; chunks: each day's canonical
     block list for the per-block swap (ui/dayswap.ts) — null for a day a
     whole rebuild wrote, derived from its string the first time it changes */
  const prev = useRef<{ ed: boolean, html: string[], chunks: (DayChunks | null)[] } | null>(null)
  const warm = useRef<{ armed: boolean, cancel: (() => void) | null }>({ armed: false, cancel: null })
  useEffect(() => {
    if (warm.current.armed || !canWarm()) return
    const cancel = idleOnce(() => {
      const root = ref.current
      if (!root || prev.current || CURPAGE === 'editsched') return   // opened meanwhile — the live paint owns it
      const ed = canEditSched()
      const html = asIfEditOpen(() => editDayStrings(ed))
      root.innerHTML = html.join('')
      root.dataset.unit = UNIT
      prev.current = { ed, html, chunks: html.map(() => null) }
      /* the desktop next-week preview is a SECOND seven days of markup (ui/peek.ts)
         — the traced open still spent ~1s at 4x building it after the warm had
         built the live week, so it warms here too. mountPeek reads no layout
         (a key off desktop-ness × CURWEEK), so a hidden root is fine; the live
         open's own mountPeek then finds the key unchanged and does nothing. */
      peekKeyRef.current = asIfEditOpen(() => mountPeek(root, html.length, peekKeyRef.current))
    })
    /* armed only once an idle slot is actually booked — a browser without the
       API leaves this un-armed (and never warms), rather than armed-and-empty */
    if (cancel) warm.current = { armed: true, cancel }
  }, [version])
  useEffect(() => () => { if (warm.current.cancel) warm.current.cancel() }, [])
  /* which (desktop-ness × CURWEEK) key the trailing peek nodes currently
     reflect — '' means none are mounted. See ui/peek.ts:mountPeek. */
  const peekKeyRef = useRef<string>('')
  const pendingPaint = useRef<number | null>(null)
  const [settledPaint, setSettledPaint] = useState(0)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const resume = () => {
      if (pendingPaint.current == null) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        const pending = pendingPaint.current
        if (pending == null) return
        if (CURPAGE !== 'editsched' || navGen() !== pending) { pendingPaint.current = null; return }
        if (editingText()) return
        pendingPaint.current = null
        setSettledPaint(n => n + 1) // Resume UI only, through the existing diff paint.
      }, 0)
    }
    /* …and when a pressed box is let go without the focus arriving (textedit.ts CARET_GONE — a finger that scrolled) */
    document.addEventListener('focusout', resume); document.addEventListener(CARET_GONE, resume)
    return () => { clearTimeout(timer); document.removeEventListener('focusout', resume); document.removeEventListener(CARET_GONE, resume) }
  }, [])

  useEffect(() => {
    /* only the page on screen is rendered (as the reference's renderSchedule
       gate has it). The week behind the open board still repaints for real
       mutations because safety flows deliberately address that mounted DOM;
       boardTab's narrow notification lane prevents day-only swipes from
       reaching this effect at all. */
    if (CURPAGE !== 'editsched') { pendingPaint.current = null; return }
    const root = ref.current!
    /* THE WEEK STANDING HERE IS ANOTHER SQUADRON'S (his own move at midnight; ui/pagemove.ts): never held for the caret and
       never compared, or a button, a grip or his typed words of the old week would stay on screen and act on the new one */
    const moved = root.dataset.unit != null && root.dataset.unit !== UNIT
    if (moved) putDownForMove(root)
    /* never repaint under the caret — the deferred commit repaints once focus
       has left every text field (the reference's txtCommit guarantee) */
    if (editingText() && !moved) {
      pendingPaint.current = navGen()
      /* …BUT EVERYTHING THAT DOES NOT HOLD THE CARET IS WRITTEN NOW (W15, the Codex stack check, 5 Oct 26; D509). With
         the Tab route a whole day can be typed without the caret ever leaving text, and until it did the day's warning
         list, its count, "N pending" and the sign-off strip stood still. Only the block the caret is in waits (the
         ordinary paint above catches it up when the caret leaves — pendingPaint stays set); inside that block the wave
         header's clock is corrected in place (W16). Kept narrow on purpose: the caret must be in THIS week (a caret in
         the board over it leaves the hidden week to its one repaint afterwards, as before), nothing about the week's
         shape may have changed, and no landing is waiting — any of those is the ordinary paint's job.
         A WAVE TURNED BY ITS TITLE IS WRITTEN IN THAT BLOCK TOO, round the box (D4459; textedit.ts drawTurned). */
      const caret = textCaret()
      const was = prev.current, edit = HOOKS.editMode()
      if (!caret || !was || was.ed !== edit || !root.contains(caret) || WEEKJUMP != null || PEEKLAND != null || CARRYDAY != null) return
      const now = editDayStrings(edit)
      if (was.html.length !== now.length || root.children.length < now.length) return
      const days = [...root.children] as HTMLElement[]
      const shown = was.html.slice(), kept = was.chunks.slice()
      let any = false
      const short = holdingPlace(caret, () => {
        now.forEach((h, i) => {
          if (h === was.html[i] && asWritten(days[i]!, caret)) return   // a box typed in beside the caret's own: dayswap.ts asWritten
          const r = swapDayAround(days[i]!, h, was.chunks[i] || chunksOfHTML(was.html[i]!), caret, drawingRound())
          any = true; kept[i] = r.chunks
          /* a day with a block still owed is never "unchanged" to the next paint: its string is kept unequal to any real one */
          shown[i] = r.held ? HELD + h : h
        })
        if (any) refreshWaveReports(root)
      })
      /* the page at its very top cannot scroll by what went above the box he pressed: the week lends that much room, or his
         second press at the same spot lands on the box below (the re-walk of 24 Dec 26). The ordinary paint takes it back. */
      if (drawingRound() && short > 0.5) root.style.paddingTop = `${(parseFloat(getComputedStyle(root).paddingTop) || 0) + short}px`
      if (!any) return
      prev.current = { ed: edit, html: shown, chunks: kept }
      refreshHighlights()
      refreshHistDots(root); countLeftOut(root)
      reconcileMissionRoleOffer()
      return
    }
    pendingPaint.current = null
    root.style.paddingTop = ''   // the room lent to a turned wave (above)
    root.dataset.unit = UNIT   // whose week stands here (moved, above)
    const ed = HOOKS.editMode()
    const html = editDayStrings(ed)
    const p = prev.current
    const sl = root.scrollLeft
    /* capture the outgoing week for the cross-week glide BEFORE the DOM is
       mutated below — null unless this repaint is a phone week cross */
    const runGlide = beginGlide(root)
    /* `< html.length`, not `!==` — see ViewWeek for the full reasoning: once
       the desktop peek preview (ui/peek.ts) appends its own trailing day
       sections, root always carries more children than html.length on an
       ordinary repaint. */
    const whole = moved || !p || p.ed !== ed || p.html.length !== html.length || root.children.length < html.length
    /* a changed day rewrites only its changed BLOCKS (ui/dayswap.ts) — a drop
       into one row re-parses, re-styles and lays out one ~150-element block
       instead of the ~1,500-element day (the 6 Sep 26 drop round) */
    let chunks: (DayChunks | null)[]
    /* did this repaint write the week's DOM at all? A repaint that changed no
       day (the palette following the scroll, a store tick that touched nothing
       here) must not touch the scroll either — see the hold below. */
    let wrote = whole
    if (!whole) {
      const secs = [...root.children] as HTMLElement[]
      /* a day whose words are the last ones written is still sent to the swap when a box in it has been typed in (dayswap.ts
         asWritten): only that block is written, with the words it had before the typing, so nothing moves and the scroll is
         not held for it (`wrote` stays as it was) */
      chunks = html.map((h, i) => {
        if (h !== p!.html[i]) wrote = true
        else if (asWritten(secs[i]!)) return p!.chunks[i] ?? null
        return swapDay(secs[i]!, h, p!.chunks[i] || chunksOfHTML(p!.html[i]!))
      })
    } else {
      root.innerHTML = html.join('')
      chunks = html.map(() => null)
    }
    /* mount/refresh the trailing peek nodes — see ViewWeek for the full
       reasoning (a no-op on an ordinary repaint; self-heals the `whole`
       branch's wipe). */
    peekKeyRef.current = mountPeek(root, html.length, peekKeyRef.current)
    /* a continuous-nav week load lands on Monday / the last day / a specific day
       index, REPLACING the scroll hold — no sl re-pin first, and smooth briefly
       off for the landing writes, or the two animated writes sweep the whole
       week the wrong way (owner, 23 Aug 26). See ViewWeek for the full
       reasoning; consumed in this same repaint. */
    if (WEEKJUMP != null) {
      const was = root.style.scrollBehavior
      root.style.scrollBehavior = 'auto'
      /* Monday's and Sunday's resting places, one reading with the glide's (pan.ts weekLanding) */
      if (WEEKJUMP === 'mon' || WEEKJUMP === 'sun') root.scrollLeft = weekLanding(root, WEEKJUMP)
      else scrollWeekToDay(root, WEEKJUMP)
      root.style.scrollBehavior = was
      setWeekJump(null)
    } else if (PEEKLAND != null) {
      /* clicking a peek day — see ViewWeek for the full reasoning; the same
         alternative-landing slot as WEEKJUMP above, never both in one repaint. */
      const was = root.style.scrollBehavior
      root.style.scrollBehavior = 'auto'
      scrollWeekToLanding(root, PEEKLAND.di, PEEKLAND.x)
      root.style.scrollBehavior = was
      setPeekLand(null)
    } else {
      /* a within-week repaint that REWROTE the week holds its scroll position
         (B54) — or the glide's destination if one is in flight, so a mid-glide
         repaint lands on the intended day instead of freezing between two (see
         panHold). A repaint that wrote nothing writes nothing here either
         (5 Sep 26, owner's iPhone recording): the palette's day-follow fires a
         repaint ~110ms after a swipe settles, and on iOS a scrollLeft written
         back while the snap is still settling STOPS the snap where it stands —
         Safari does not re-snap after a programmatic scroll the way Chromium
         does — so days rested 60–100px off their snap point. Nothing moved the
         strip, so there is nothing to hold it against. */
      if (wrote) root.scrollLeft = panHold(sl)
      /* the carried day from a page switch — see ViewWeek for the reasoning;
         both weeks consume it the same way so the hop works in both directions.
         panForget: the carry places the week itself, so the day arrows count from here — the board closed on another
         day sat inside the reach of earlier presses and the next press skipped days (the blind read's F1, 22 Nov 26;
         pan.ts panForget) */
      /* straight onto the day, no slide (his D2296 — see ViewWeek): smooth off for this one write */
      if (CARRYDAY != null) {
        const was = root.style.scrollBehavior
        root.style.scrollBehavior = 'auto'
        panForget(); scrollWeekToDay(root, CARRYDAY); setCarryDay(null)
        root.style.scrollBehavior = was
      }
    }
    prev.current = { ed, html, chunks }
    refreshHighlights()
    /* the gold dots on every detail with a history, while History is on ([HIST-PHONE-HIDE], D345) — after the swap, as the
       highlights are: a rewritten block is fresh nodes */
    refreshHistDots(root); countLeftOut(root)
    /* an open Blue/Red question hangs inside the flying block: a block rewritten here took it along, and nothing but a
       store change put it back — the catch-up paint after the caret leaves text is no store change (P2-F3, D535) */
    reconcileMissionRoleOffer()
    /* now the new week is written and landed on its near edge — slide it in */
    if (runGlide) runGlide()
  }, [version, settledPaint])

  /* drag-to-reorder, attached ONCE and delegated on the week root so it survives
     every per-day repaint underneath it (same reason as the board's wiring). On
     the week only the section (.dsec) and wave (.go) grips exist — line reorder
     stays board-only — so the row branch of the machine simply never fires here. */
  useEffect(() => wireRowDrag(ref.current!), [])
  /* HISTORY MODE ON THE EDIT WEEK (the owner's D116, 25 Sep 26 — "Can u make the edit schedule the same as the way
     schedule board functions?"; [DRAFT-PENDING], Astra DP-09): the same bubble on a changed detail — hover on a desktop,
     tap on a phone — wired once on the week's own root (the days under it are re-hung by their string diffs, so a
     listener on a day would be thrown away). ONE History mode shared with the board (HISTMODE), on while the changes
     window is open. Its tap never stops the edit: a tap still arms and still edits (histbubble.ts). */
  useEffect(() => wireHistBubble(ref.current!), [])

  return <div className="week" id="eWeek" ref={ref} />
}

const rosterHTML = () => `<div class="ros-tab" id="rosTab" title="Aircrew palette"><b>${ARM ? 'PLAN' : 'AIRCREW'}</b></div>`
  + `<div class="ros-body">${paletteHTML(paletteDay())}</div>`

export function EditRoster() {
  const version = useVersion()
  const ref = useRef<HTMLElement>(null)
  const prev = useRef<string>('')
  /* the same one-time idle warm as the week above — the palette is the other
     half of what the first Edit click used to build from nothing */
  const warm = useRef<{ armed: boolean, cancel: (() => void) | null }>({ armed: false, cancel: null })
  useEffect(() => {
    if (warm.current.armed || !canWarm()) return
    const cancel = idleOnce(() => {
      const el = ref.current
      if (!el || prev.current || CURPAGE === 'editsched') return
      const html = asIfEditOpen(rosterHTML)
      el.innerHTML = html; prev.current = html
    })
    if (cancel) warm.current = { armed: true, cancel }
  }, [version])
  useEffect(() => () => { if (warm.current.cancel) warm.current.cancel() }, [])

  useEffect(() => {
    if (CURPAGE !== 'editsched') return
    const el = ref.current!
    const html = rosterHTML()
    if (html !== prev.current) { el.innerHTML = html; prev.current = html }
  }, [version])

  return <aside className="sb-roster eroster" id="eRoster" ref={ref} />
}
