/* The day-details panel (read-only on purpose), the week Insights modal and
   the airspace/traffic popup. Content strings are the reference's, verbatim.
   The Manage-users modal moved to the Admin page whole (23 Aug 26) —
   ui/AdminPage.tsx. */
import { useEffect, useLayoutEffect, useRef } from 'react'
import { DAYS } from '../engine/data'
import { shortYear } from '../engine/inputs'
import { dayCount, isStandalone } from '../engine/waves'
import { validate, withOfficialWarn, versionFaceWarn } from '../engine/validate'
import { isDraftVer } from '../engine/drafts'
import { markLines } from '../engine/publish'
import { esc, afterSchedMutate, dayDisplaysOfficial, CURPAGE, DPREV } from '../state/view'
import { HOOKS } from '../engine/hooks'
import { SCHED_MOVE_WORDS } from '../state/typing-hold'
import { canEditSched } from '../state/auth'   // the schedule in view (step A — D2317: its templates follow it)
import { notify } from '../state/store'
import { dayInfoHTML, issuedFaceVer, withChipWorld, airFaceVer } from './html'
import { DAYPOP, setDayPop, INSIGHTS, setInsights, INSIGHTS_ALL, setInsightsAll, AIRKEY, AIRRID, AIRVER, airWaves, setAirKey, reKeyAir } from './pops'
import { useVersion } from './useStore'
import { clickedOutside } from './outside'
import { useSheet, useEscWindow } from './sheetfocus'
import { insightsDrawn } from './windrawn'
import { useBarFree } from './barfree'
import { insightsHTML } from './insights-html'
import { trafficRows, trMarkAttr, type TrMark, type TrRow } from '../engine/trafficmarks'

export function DayPop() {
  useVersion()
  /* Escape closes it, the keys back on its ⓘ ([VEILED-WINDOWS-BAR], 3 Nov 26 — ui/sheetfocus.ts useEscWindow) */
  const popRef = useRef<HTMLDivElement>(null)
  useEscWindow(popRef, DAYPOP != null, () => { setDayPop(null); notify() })
  /* the bar over it stays pressable — Undo and Redo work with it open, any other bar control closes it first (owner
     D1645, 5 Nov 26 — ui/barfree.ts). It reads the day afresh on every repaint, so what an Undo changes on the day shows
     in it at once; a page or week change closes it (pops.ts DAYPOP_NAV) — its day is a place in the week on screen. */
  useBarFree(popRef, DAYPOP != null, () => { setDayPop(null); notify() })
  if (DAYPOP == null) return <div className="airpop" id="dayPop" hidden />
  const di = DAYPOP
  validate()
  /* the panel reads the document the day's face SHOWS (the amendment re-test's final read, Astra #2,
     24 Sep 26). Beside the view page's issued face that is the issued version — its title count and its
     "What this day is tasking" were read from the working copy behind it, so a member saw the shape of
     work nobody had published (AM5, AM24). withChipWorld replays the face exactly as dayIssuedHTML draws
     it: the issued snapshot, with its official flags. */
  const draw = () => {
    const d = DAYS[di], wc = dayCount(d)
    /* resolve the day's warnings in the SAME world the week/view renders them
       (Codex CRP-I2-002): a view-page day that shows OFFICIAL flags — a published
       day, or a draft day carrying a published-neighbour breach — must not have its
       details panel report "clean" off the working copy. Aliased = a no-op. */
    return { title: `${d.dow} · ${shortYear(d.dt)}` + (wc ? ` · ${wc}` : ''), body: dayInfoHTML(di) }
  }
  const face = issuedFaceVer(di)
  // A31 (D3960, D187): a saved plan, like an issued version, shows its own day without live counts.
  const lv = CURPAGE === 'editsched' ? DPREV.get(di) : airFaceVer(di)
  const panel = face != null ? withChipWorld(di, face, true, () => draw())
    : lv != null ? withChipWorld(di, lv, !isDraftVer(lv) && !!versionFaceWarn(di, lv), ok => ok ? draw() : null)
    : dayDisplaysOfficial(di) ? withOfficialWarn(draw) : draw()
  if (!panel) return <div className="airpop" id="dayPop" hidden />
  const { title, body } = panel
  const close = () => { setDayPop(null); notify() }
  return (
    /* role="presentation": the shade behind the box is nothing a screen reader should name; a press on it closes, the
       keyboard's way out is Escape and the ✕ (the same on Traffic and Insights below, and on the windows' shades elsewhere) */
    <div className="airpop" id="dayPop" ref={popRef} role="presentation" onClick={e => { if (clickedOutside(e, 'dayPop')) close() }}>
      <div className="airpop-box" style={{ width: 520 }}>
        <div className="airpop-head"><b id="dayPopTitle">{title}</b><button className="x" id="dayPopClose" aria-label="Close" onClick={close}>✕</button></div>
        {/* scroll the list INSIDE its own height (owner, 26 Aug 26 — the Close
            button was landing in the middle of a long issues list). maxHeight
            without overflow lets the content paint straight through the footer;
            overflow:auto keeps the list scrolling and the footer pinned below. */}
        <div className="airpop-body" id="dayPopBody" style={{ maxHeight: '62vh', overflow: 'auto', overscrollBehavior: 'contain' }}
          dangerouslySetInnerHTML={{ __html: body }} />
        <div className="airpop-foot"><span style={{ flex: 1 }}></span><button className="abtn primary" id="dayPopDone" onClick={close}>Close</button></div>
      </div>
    </div>
  )
}

/* ---- airspace / traffic popup — renderAir + airEdit verbatim. Traffic is a
   scheduled airspace booking like any other field on the board, so it has to
   earn an amendment mark and a history step (the tr: funnel). ---- */
/* THE WAVE THE WINDOW IS FOR — found by its own hidden id where it has moved ([TRAFFIC-WIN-COVERS-UNDO], 30 Oct 26). The
   top bar's Undo and Redo work with the window up, so an undo can put a wave back in front of this one (its place, 'gi',
   is then another wave's) or take this one away. The window follows the wave by the id it had when it opened (pops.ts
   AIRRID), writing its new place, and finds nothing when the wave is gone — the window then closes, never showing another
   wave's traffic in this one's place. A wave with no id yet (an old test's hand-made day) is found by its place, as
   before. */
function airGo(): any {
  /* …nor over a wave an Undo or a Redo has turned SC, AVALON or BB: a standby wave has no Traffic (D4459) */
  const w = airWave()
  return w && !isStandalone(w) ? w : null
}
function airWave(): any {
  if (!AIRKEY) return null
  const [di, gi] = String(AIRKEY).split('|')
  /* the version the button was drawn in, when it was drawn on a frozen face ([TRAFFIC-FROZEN], D3141 — pops.ts airWaves);
     the live day otherwise */
  /* …and only while the day's face still shows that version: turned live, turned to a look back, its working draft chosen
     or its issued day back, the window has nothing to stand over, and closes (html.ts airFaceVer) */
  if ((AIRVER ?? null) !== airFaceVer(+di!)) return null
  const wsAll = airWaves(+di!)
  if (!wsAll) return null
  const ws = wsAll as any[], w = ws[+gi!]
  if (!AIRRID || (w && w.rid === AIRRID)) return w || null
  const j = ws.findIndex(x => x && x.rid === AIRRID)
  if (j < 0) return null
  reKeyAir(`${+di!}|${j}`)
  return ws[j]
}
/* THE LIST AS IT STOOD, kept here rather than read back at commit time. The
   three handlers below all write `traffic` in place BEFORE airEdit runs — the
   typing one has to, because a React-controlled list would repaint under the
   caret — so by the time the commit happens the old value is already gone and
   the edit log had nothing to diff. Taken when the popup opens and refreshed
   on every commit, which is exactly the window a "before" has to span — and
   refreshed again whenever a change made BEHIND the window redraws its list (an
   undo pressed in the top bar, 30 Oct 26): kept from before it, the next line
   typed would be logged as changed from a value the undo had already taken away. */
let TRWAS: string[] = []
/* WHO MAY CHANGE TRAFFIC, AND WHERE (owner D1647, 5 Nov 26 — "Go" on the mock-up page's question 3): an admin, on Edit
   Schedule and the Scheduler Board (which opens over it) only. View-only Sched changes nothing and carries no Undo, yet an
   admin's window there had its typing boxes, ✕, Add row and Done — a change made there could not be taken back from that
   page. There everyone, an admin included, gets the plain read list a member sees. Asked by the drawing below AND by every
   write the window makes, so no route from the window writes on View-only Sched. */
/* …and never on a version that has gone out or a saved plan looked at ([TRAFFIC-FROZEN], D3141): a window opened from a
   frozen face is the plain read list there too, an admin's included — a line typed into it would have landed on the
   live working copy under another version's name */
function airEditable(): boolean { return canEditSched() && CURPAGE === 'editsched' && AIRVER == null }
/* (`from`: where each line stood before the press, -1 for a new one; as they stand, each its own, where a line was only typed over:
   engine/publish.ts markInTimes) */
function airEdit(from: number[] = [...TRWAS.keys()]) {
  if (!airEditable()) return
  const g = airGo()
  if (!g) return; const [di, gi] = String(AIRKEY).split('|')
  /* a line left as it stood marks nothing (his D4436): on a published day its mark, put on and taken off again, was an Undo
     step that took nothing back */
  const list = (g.traffic || []) as any[]
  /* a dash alone is an empty line, as in every other text box: the history says an empty one so */
  list.forEach((x, i) => { if (String(x).trim() === '—') list[i] = '' })
  if (list.length !== TRWAS.length || list.some((a, i) => a !== TRWAS[i])) markLines(`tr:${+di!}.${+gi!}`, TRWAS, list, ' · ', from)
  TRWAS = ((g.traffic || []) as any[]).slice()
  afterSchedMutate(); notify()
}
/* EACH CHANGED LINE WEARS ITS AMENDMENT'S MARK (his D3279, 4 Dec 26 — restating his D3278 of the same day, "Go" on the
   drawing). The rows come from engine/trafficmarks.ts, worked out from the day's own kept versions for the version this
   window shows (AIRVER) and its wave (AIRRID) — never the page's face, which the week's paint has put back by now. A
   marked line's words carry the amendment look's attributes, so its existing rules colour and underline them; an emptied
   box wears `alemp`, the emptied box's own short mark (D3018 — Opus S4, Astra F3). A LINE AN AMENDMENT TOOK AWAY IS A
   DOT IN THE GAP IT LEFT (his own idea, "Yes, build G", replacing the kept 34px row): its element stays between the line
   rows where the line stood, an empty span with the mark's attributes, but the stylesheet gives it no height and draws the
   span as a 6px dot — hollow while waiting, filled once out — so the list closes up on ✕ as any list does. Several in one
   gap stand side by side (his "2 dots"): each carries its place in its run as `--trk`, and every one after the first is a
   `trrun`, which the read list's thin row of its own needs (08-windows-tools.css; look only, D3279). No box, no ✕. An
   unmarked line is drawn byte for byte as before. */
const TR_MARK_ATTRS = ['data-alc', 'data-alo', 'data-alp', 'data-aln', 'title']
/* the dot alone says a line went — no words on it (his D3334, 5 Dec 26): it takes no pointer, so the mark's hover words
   could never show */
const trGoneHTML = (cls: string, m: TrMark, k: number) =>
  `<div class="${cls}${k ? ' trrun' : ''}" style="--trk:${k}"><span class="adot"></span><span${trMarkAttr(m).replace(/ title="[^"]*"/, '')}></span></div>`
/* each removed line's place in its run of removed lines (0 for the first after a line, or at the top) */
const trRuns = (rows: TrRow[]) => { let k = 0; return rows.map(r => { if ('gone' in r) return k++; k = 0; return -1 }) }
const trGoneSig = (rows: TrRow[] | null) => (rows || []).map(r => ('gone' in r ? `-${r.mark.seq}${r.mark.kind}` : '|')).join('')
/* MARKS WRITTEN ONTO THE BOXES IN PLACE ([INNERHTML-REPAINT-SWEEP]; the fresh Opus M3 and S6, Fable F2/F4): the boxes are
   never rewritten here, so the caret and a half-typed line survive. Each box first loses every mark attribute and
   `alemp`, then gets its own; a removed line's place that moved (a commit re-pairing the lines, an Undo) is taken out
   and put back between the line rows — siblings only, the rows holding the boxes never moved, so a box with the keys
   keeps them. */
function trPaintInPlace(body: HTMLElement, rows: TrRow[] | null, lines: any[]) {
  const boxes = body.querySelectorAll<HTMLInputElement>('[data-airi]')
  const marks: Array<TrMark | null> = new Array(boxes.length).fill(null)
  for (const r of rows || []) if (!('gone' in r)) marks[r.line] = r.mark
  boxes.forEach((b, i) => {
    const m = marks[i]
    for (const a of TR_MARK_ATTRS) b.removeAttribute(a)
    b.classList.remove('alemp')
    if (!b.className) b.removeAttribute('class')
    if (!m) return
    if (m.kind === 'waiting') { b.setAttribute('data-alp', '1'); b.setAttribute('data-aln', String(m.seq)); b.title = `Edited — goes out as AL${m.seq}` }
    else { b.setAttribute('data-alc', String(m.seq)); if (m.kind === 'older') b.setAttribute('data-alo', '1'); b.title = `Changed at AL${m.seq}` }
    if (String(lines[i] ?? '') === '') b.classList.add('alemp')
  })
  const sig = [...body.children].map(c => (c.classList.contains('trgone') ? `-${(c as HTMLElement).dataset.trm}` : c.classList.contains('airrow') ? '|' : '')).join('')
  if (sig === (rows ? trGoneSig(rows) : '|'.repeat(boxes.length))) return
  body.querySelectorAll(':scope > .trgone').forEach(n => n.remove())
  const lineRows = [...boxes].map(b => b.closest('.airrow') as HTMLElement)
  const tail = body.querySelector(':scope > :not(.airrow)')          // the "add a row" hint, when there are no lines
  let k = 0
  const run = trRuns(rows || [])
  for (const [j, r] of (rows || []).entries()) {
    if (!('gone' in r)) { k++; continue }
    const t = document.createElement('template')
    t.innerHTML = trGoneHTML('airrow trgone', r.mark, run[j]!)
    const n = t.content.firstElementChild as HTMLElement
    n.dataset.trm = `${r.mark.seq}${r.mark.kind}`
    body.insertBefore(n, lineRows[k] || tail)
  }
}
/* what stands in each line: its words as last saved (TRWAS), never the half-typed ones a repaint finds in the list. The app's
   one Escape list reads it (ui/sheetfocus.ts typedIn) */
function trStands(body: HTMLElement) {
  body.querySelectorAll<HTMLInputElement>('[data-airi]').forEach((b, i) => { b.dataset.stands = String(TRWAS[i] ?? '') })
}
/* A LINE HALF TYPED AS THE SCHEDULE IN VIEW CHANGES SQUADRON, at midnight of his own move (his D2243 Q7; the read of 23 Dec 26). Each key goes straight into the
   day, so the words went away with the old squadron's week as if saved: put back, and said. Not asked who may edit: by then he may not. */
function putTrafficBack() {
  const list = AIRKEY != null && AIRVER == null ? airGo()?.traffic as any[] | undefined : undefined
  if (!list || list.length !== TRWAS.length || list.every((a, i) => a === TRWAS[i])) return
  list.splice(0, list.length, ...TRWAS)
  HOOKS.toast(SCHED_MOVE_WORDS, 'warn')
}
export function AirPop() {
  useEffect(() => { HOOKS.putTrafficBack = putTrafficBack; return () => { HOOKS.putTrafficBack = () => {} } }, [])
  useVersion()
  const bodyRef = useRef<HTMLDivElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const g = AIRKEY != null ? airGo() : null
  const open = g != null
  /* a wave an undo took away: the window goes with it (no note — the wave itself has gone from the screen) */
  useLayoutEffect(() => { if (AIRKEY != null && !airGo()) setAirKey(null) })
  /* the opening snapshot for the edit log. Keyed on AIRKEY, NOT on every
     render: the effect below deliberately has no dependency list, and
     re-snapshotting on an unrelated repaint would quietly adopt the half-typed
     value as the "before". */
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the snapshot is taken once per window opened (AIRKEY), never again on a repaint that would adopt half-typed words as the "before"
  useEffect(() => { TRWAS = (((g || {}).traffic || []) as any[]).slice() }, [AIRKEY])
  /* renderAir: innerHTML + delegated input/focusout, exactly as the reference
     wires #airBody (a React-controlled list would repaint under the caret) */
  useEffect(() => {
    if (!g) return
    /* [ARCH-STACK] follow-up #1 (§3.2b/R2-05): read into a LOCAL — do NOT write
       g.traffic on open. Initialising it here was a live DAYS write outside any
       command, so the next command would emit a bogus days put for a Go nobody
       edited. The write sites (Add row, and airEdit on blur — a routed backstop
       command) init/mutate it themselves; an input/del row only renders when
       traffic already exists. */
    const traffic = (g.traffic || []) as any[]
    const admin = airEditable(), body = bodyRef.current!
    /* the rows to lay out (D3279). While a box has the keys they are worked out from the list as last committed (TRWAS)
       — its half-typed words are already in the list, and a removed line's place must not jump about under the caret
       as they change (the fresh Opus M3.4, Fable F2); the box's blur commits, and the next paint lays out afresh */
    const [dis, gis] = String(AIRKEY).split('|')
    /* [INNERHTML-REPAINT-SWEEP] (21 Oct 26): this effect runs on EVERY repaint, and writing innerHTML again threw
       away the line being typed in — the caret and the box with it — whenever anything else repainted. The boxes
       already on screen are left alone when they hold exactly the list (typing writes each keystroke into the list,
       so they still do while he types); only another window's list, a row added or deleted, a change made behind
       the window (an undo) or a switch to the member's read-only view writes the markup again. */
    const boxes = body.querySelectorAll<HTMLInputElement>('[data-airi]')
    const inPlace = admin && body.dataset.airkey === String(AIRKEY) && body.dataset.airadmin === '1' && boxes.length === traffic.length
      && traffic.every((a: any, i: number) => boxes[i].value === String(a))
    /* the list is being drawn from the model again — so the model is the "before" of the next line typed. Even with a
       box holding the keys: the boxes are written again then only when the list changed behind it (a line being typed
       keeps its box equal to the list), as on an iPhone, whose tapped Undo takes no keys (the walk's W6b, 4 Dec 26); the
       half-typed words go with the box, which fires no blur in Safari. Kept from before, the edit that Undo took back
       laid the rows out, and the line it put back wore the waiting mark until a reopen. */
    if (!inPlace) TRWAS = traffic.slice()
    const layout = inPlace && body.contains(document.activeElement) && TRWAS.length === traffic.length ? TRWAS : traffic
    const rows = trafficRows(+dis!, AIRVER, AIRRID, +gis!, layout.map((a: any) => String(a)))
    if (inPlace) { trPaintInPlace(body, rows, layout); trStands(body); return }
    body.dataset.airkey = String(AIRKEY)
    body.dataset.airadmin = admin ? '1' : '0'
    /* each row in order: a line (its mark, if any) or a removed line's kept place; no rows worked out = every line plain */
    const order: TrRow[] = rows || traffic.map((_a: any, i: number) => ({ line: i, mark: null }))
    const run = trRuns(order)
    if (admin) {
      body.innerHTML = order.map((r, j) => ('gone' in r) ? trGoneHTML('airrow trgone', r.mark, run[j]!).replace('<div ', `<div data-trm="${r.mark.seq}${r.mark.kind}" `) : `<div class="airrow"><span class="adot"></span>
      <input value="${esc(traffic[r.line])}" data-airi="${r.line}" aria-label="Airspace line ${r.line + 1}"${trMarkAttr(r.mark)}${r.mark && String(layout[r.line] ?? '') === '' ? ' class="alemp"' : ''}><button class="del" data-airdel="${r.line}">✕</button></div>`).join('')
        + (traffic.length ? '' : `<div style="color:var(--ink-3);font-size:12px">No traffic booked. Add a row.</div>`)
      trStands(body)
    } else {
      /* esc() as the admin branch above does: a traffic line is admin-typed
         free text and airspace shorthand really does contain bare `<`
         ("<090 inbound"), which silently swallowed the rest of the list for
         every member reading it. A marked line's words sit in a span carrying the mark; an unmarked one is drawn as before. */
      body.innerHTML = `<div class="airview">` + order.map((r, j) => ('gone' in r) ? trGoneHTML('trgone', r.mark, run[j]!)
        : `<div><span class="adot"></span>${r.mark ? `<span${trMarkAttr(r.mark)}>${esc(traffic[r.line])}</span>` : esc(traffic[r.line])}</div>`).join('')
        + (traffic.length ? '' : '<span style="color:var(--ink-3)">No traffic booked.</span>') + `</div>`
    }
  })
  /* ESCAPE PUTS THE LINE BEING TYPED BACK FIRST, AND ONLY THE NEXT CLOSES THE WINDOW (his D4436, 23 Dec 26, following D1011):
     the app's one list tells the box to with `lw-revert`, only while its words differ from what stands (trStands). Each key went
     straight into the day's list, so the old words go back the same way: nothing was saved, and nothing is now. Repainted, for a
     page drawn behind the window while the line was half typed. */
  useEffect(() => {
    const body = bodyRef.current
    if (!open || !body) return
    const revert = (e: Event) => {
      const b = (e.target as HTMLElement).closest('[data-airi]') as HTMLInputElement | null
      const gg = b && airEditable() ? airGo() : null
      if (!b || !gg?.traffic) return
      const i = +b.dataset.airi!
      gg.traffic[i] = TRWAS[i]
      b.value = b.dataset.stands!
      notify()
    }
    body.addEventListener('lw-revert', revert, true)          // (it does not bubble: heard on the way down)
    return () => body.removeEventListener('lw-revert', revert, true)
  }, [open])
  /* THE BAR STAYS PRESSABLE OVER THIS WINDOW ([TRAFFIC-WIN-COVERS-UNDO], found by the walk of 21 Oct 26; the agent's
     placing, 30 Oct 26, under the window rules D641 and D686). The window's veil covered the whole screen, the top bar
     with it, so its Undo and Redo could not be pressed while a line of traffic was being put right. The veil now starts
     at the foot of the bar over it — the top bar, or the Scheduler Board's own bar while the board is open — measured as
     it opens, on a resize and whenever the bar's height changes (a failed save's band, the highlight strip); the box is
     held inside what is left, never under the bar. Undo and Redo then work with the window open, and what they change
     is read back into its list (the redraw above). Any OTHER control of the bar — a page tab, the bell, the changes
     clock, the menu, ✓ Done — first closes the window, as a press outside it on the veil does, and then does its own
     job: what they open is drawn under this veil's layer, and a window left over a page it does not belong to would
     edit a wave nobody is looking at. A page or week change closes it too (pops.ts AIRKEY_NAV) — the keys' own route
     to a page tab, or an undo that lands on another page. The machinery is shared with the three windows that took the same
     way on his D1645 (5 Nov 26): ui/barfree.ts useBarFree. */
  /* EVERY WAY OUT SAVES THE LINE BEING TYPED FIRST (the fresh Opus code read's F3, 4 Dec 26): on his iPhone a tapped
     button takes no keys and the box the window takes away fires no blur, so a line typed and closed straight away — by
     Done, ✕, a tap outside, a bar button, Escape — was never committed: its words sat in the day with no change recorded
     (the Traffic button plain, no Undo step, nothing saved until another change), while the lines, worked out from the
     day (D3279), showed it waiting. The box is let go first, so its own blur commits it (airEdit) as on a desktop. */
  const closeAir = () => {
    const a = document.activeElement as HTMLElement | null
    if (a && bodyRef.current?.contains(a) && a.closest('[data-airi]')) a.blur()
    setAirKey(null); notify()
  }
  useBarFree(popRef, open, closeAir)
  /* ESCAPE CLOSES IT, AND ONLY IT ([VEILED-WINDOWS-BAR], 3 Nov 26 — ui/sheetfocus.ts useEscWindow): it takes no keys as it opens, so
     Escape used to do nothing with it up — over the Scheduler Board it is the newer, so the board stays (boardescape.ts overBoard). A
     line half typed is put back first (above); the keys go back to the Traffic button that opened it. */
  useEscWindow(popRef, open, closeAir)
  if (!open) return <div className="airpop" id="airpop" hidden />
  const close = closeAir
  const admin = airEditable()
  return (
    <div className="airpop" id="airpop" ref={popRef} role="presentation" onClick={e => { if (clickedOutside(e, 'airpop')) close() }}>
      <div className="airpop-box">
        <div className="airpop-head"><b id="airTitle">{`Traffic · ${g.label || ''}`}</b><button className="x" id="airClose" aria-label="Close" onClick={close}>✕</button></div>
        {/* eslint-disable-next-line react-doctor/no-static-element-interactions, react-doctor/click-events-have-key-events -- the list's own typing boxes and ✕ buttons take the keys; this only hears them, one handler for the list */}
        <div className="airpop-body" id="airBody" ref={bodyRef}
          onInput={e => { const i = (e.target as HTMLElement).closest('[data-airi]') as HTMLInputElement | null; if (!i || !airEditable()) return; const gg = airGo(); if (gg && gg.traffic) gg.traffic[+i.dataset.airi!] = i.value }}
          onBlur={e => { if ((e.target as HTMLElement).closest('[data-airi]')) airEdit() }}
          onClick={e => {
            const del = (e.target as HTMLElement).closest('[data-airdel]') as HTMLElement | null
            if (del) { const gg = airGo(); if (!gg || !gg.traffic || !airEditable()) return; const ix = +del.dataset.airdel!; gg.traffic.splice(ix, 1); airEdit([...TRWAS.keys()].filter(i => i !== ix)) }
          }} />
        {admin && <div className="airpop-foot" data-admin="">
          <button className="abtn" id="airAdd" onClick={() => { const gg = airGo(); if (!gg || !airEditable()) return; gg.traffic = gg.traffic || []; gg.traffic.push('1 X … / … / … / …'); airEdit([...TRWAS.keys(), -1]) }}>Add row</button>
          <button className="abtn primary" id="airDone" onClick={close}>Done</button>
        </div>}
      </div>
    </div>
  )
}

export function InsightsModal() {
  useVersion()
  /* it takes and keeps the keyboard while it is up and Escape closes it ([WINDOWS-KEEP-KEYS] — ui/sheetfocus.ts): Tab
     used to walk on into the schedule behind it; the keyboard goes back to the button that opened it */
  const boxRef = useRef<HTMLDivElement>(null)
  useSheet(boxRef, !!INSIGHTS, () => { setInsights(false); notify() })
  if (!insightsDrawn()) return <div className="modal" id="insightModal" hidden />   // INSIGHTS — the one predicate the guard reads too (ui/windrawn.ts)
  const close = () => { setInsights(false); notify() }
  return (
    <div className="modal" id="insightModal" role="presentation" onClick={e => { if (clickedOutside(e, 'insightModal')) close() }}>
      <div className="modal-box" ref={boxRef} tabIndex={-1} style={{ width: 600, outline: 'none' }}>
        <div className="modal-head"><b>Week insights · {DAYS[0].dt} – {DAYS[DAYS.length - 1].dt}</b><button className="x" id="insightClose" aria-label="Close" onClick={close}>✕</button></div>
        {/* eslint-disable-next-line react-doctor/no-static-element-interactions, react-doctor/click-events-have-key-events -- the press comes from the "Show all" button inside, which the keys already press; this only hears it */}
        <div className="modal-body" id="insightBody" onClick={e=>{if((e.target as HTMLElement).closest('[data-insights-all]')) {setInsightsAll(!INSIGHTS_ALL);notify()}}} dangerouslySetInnerHTML={{ __html: insightsHTML() }} />
      </div>
    </div>
  )
}
