/* THE ROWS OF THE LEAVE WAR'S GRID — `PersonRow`, `PersonMonth`, their props and the row-only predicates, MOVED WHOLE
   out of Matrix.tsx on 13 Oct 26 (`[LW-ROWS-SPLIT]` — owner D493, D775; Astra's tidiness read §1). A move, not a
   rewrite: every line below is as it stood there, with `export` added to what the grid file still uses. Matrix.tsx
   keeps the controller — state, geometry, selection, the sheets; this file is the paint job of one person's row.
   Nothing on screen changed: `matrix-rows.test.tsx` recorded every row before the move and holds it after. The row
   memo and the per-month memo are these two components' own (`docs/performance.md` §E — "Day cells stay one memoised
   `PersonMonth` per month") — a prop added here is a repaint to argue for; `matrix-rows-memo.test.tsx` pins the row's.
   Their non-component helpers moved on, whole, to ui/matrixrowparts.ts on 31 Oct 26 (React Doctor, D1534). */
import { memo, useMemo, type MutableRefObject, type PointerEvent as ReactPointerEvent, type RefCallback } from 'react'
import { shortDate } from './dates'
import { addDays, boxText, inSquadron, awayFromHome, kindOf, beforeFirstStint, lastDayIn, isBiddable, isDuty, isWeekend, parseCell, legacyViews, shiftedFrom, stateOf, type Person, type Period, type DayInfo, type Grid, type States, type Role, type Figure, type FigureLines } from '../engine'
import type { WarRec } from '../engine/warrecs'
import { FigureCell } from './FigureCell'
import { figWords } from './figwords'
import { NamePuck } from './NamePuck'
import { offWar, type Contrib, type DayView } from '../engine/dayview'
import type { Views } from '../engine/dayview'
import { JOIN_REACH, ROSTER_DRAG, cellOpenable, entryFill, joinClasses, nameFigures, pairLook, pairPlaces, placeOf, type PersonRecs, type QualPill, type RowDragCfg } from './matrixrowparts'

/* the drag configurations of the rows (`RowDragCfg`, `MANNING_DRAG` …): ui/matrixrowparts.ts */

// ---- one roster row, memoised (3 Sep 26) ----------------------------------
//
// MEASURED before this existed (built bundle, CPU throttled 4x, ~18,000 cells):
// tapping a cell to open its sheet cost ~1.0s, of which ~0.6s was JS — the
// Matrix rebuilding every cell's JSX because a sheet is Matrix STATE. The
// first open paid the same rebuild ~3 times over as its mount-time
// measurements (strip height, bid box, row window) each stored a result.
// A memoised row repaints only when one of ITS inputs changes, so local UI
// state — a sheet, the quals popover, a drag hover on another row — costs the
// chrome, not the grid. Everything store-derived rides `version`: a bid, a
// decision, a war change, a roster re-projection bumps it and every row
// repaints exactly as before. So the contract is simple: a row is a pure
// function of its props, and every prop is either a primitive or an object
// whose identity changes only with the store version. Event-time callbacks
// go through ONE ref (`api`) so the row never receives a fresh function prop.
//
// The DOM this renders is byte-identical to the inline <tr> it replaced —
// every class, testid, title and handler position is unchanged, which is
// what keeps the geometry gate and the drag-select machinery (which finds
// cells by testid) honest.

/* the qualification pills (`QualPill`, `NO_QUALS`): ui/matrixrowparts.ts */

export type RowApi = {
  startRowDrag: (e: ReactPointerEvent, id: string, cfg: RowDragCfg) => void
  /** opens his person window — a tap on his name, or on the LVE figure beside it (reading 15) */
  setWhoOpen: (id: string) => void
  setOpen: (v: { id: string; callsign: string; date: string }) => void
  chipEnter: (id: string, el: HTMLElement) => void
  chipLeave: () => void
  chipClick: (p: Person, el: HTMLElement) => void
}

/* the row-only predicates (`freeHalfBeside`, `ownAwardAlone`, `cellOpenable`) and the figures beside a name
   (`nameFigures`, `nameLines`): ui/matrixrowparts.ts */

type PersonRowProps = {
  p: Person
  version: number
  period: Period
  /** The DRAWN days — the column window's slice of `period.days` (colwindow.ts)
   *  — as one array per month, each keeping its identity while the war's days
   *  do (Matrix `drawnMonthDays`), so `PersonMonth` can bail out per month. */
  monthDays: DayInfo[][]
  grid: Grid
  states: States
  views: Views
  /** the current war's records (`recs`) — each month is handed its man's own slice, what the joined bar reads */
  recs: Readonly<Record<string, Readonly<Record<string, readonly WarRec[]>>>> | undefined
  role: Role
  viewer: string | null
  deciding: boolean
  movedShown: boolean
  shown: Figure
  evKind: Map<string, string>
  lockedCols: Set<string>
  quals: QualPill[]
  me: boolean
  arranging: boolean
  dragging: boolean
  over: '' | 'dragover' | 'dragover after'
  api: MutableRefObject<RowApi>
  /** The column window's PLACEHOLDER cells (colwindow.ts, 5 Sep 26): one empty
   *  cell before / after the drawn days standing in for the undrawn months, so
   *  every row keeps the same column count as the header. Sized by Matrix,
   *  never here: `phL`/`phR` are its stable mount hooks that write the width
   *  straight onto the cell (see `applyPlaceholders`). */
  padL: boolean
  padR: boolean
  phL: RefCallback<HTMLTableCellElement>
  phR: RefCallback<HTMLTableCellElement>
}

type PersonMonthProps = {
  p: Person
  version: number
  period: Period
  /** ONE month's days (a `drawnMonthDays` slice — identity is the memo key). */
  days: DayInfo[]
  grid: Grid
  states: States
  /** the day views ([ARCH-STACK] step 4) — the corner mark and leave dated
   *  outside the person's time in the squadron read them */
  views: Views
  /** HIS war records by date — what the joined bar reads for a bid's run key (`entryKey`) */
  recs: PersonRecs
  role: Role
  viewer: string | null
  deciding: boolean
  movedShown: boolean
  evKind: Map<string, string>
  lockedCols: Set<string>
  api: MutableRefObject<RowApi>
}

const NO_ENTRIES: Contrib[] = []
/* where a box sits, the joined bar (`joinClasses`, `JOIN_REACH`) and a placeholder's width (`setPhWidth`):
   ui/matrixrowparts.ts */

/* a row's own click, which does nothing (see the row below — W2-F1) */
const ROW_TAP = (): void => {}

export const PersonRow = memo(function PersonRow({ p, version, period, monthDays, grid, states, views, recs, role, viewer, deciding, movedShown, shown, evKind, lockedCols, quals, me, arranging, dragging, over, api, padL, padR, phL, phR }: PersonRowProps) {
  // THE TWO SMALL LINES BESIDE HIS NAME (the M5a build spec §1.4, finding 12): his LVE War bal on top — a bid comes off
  // at once (D1153), below zero shown red, never refused — and under it his LL and OL days in the View period, approved
  // and pending, as charged (the drawings' Ranger "12.5 / 7.5"). Both read the one engine, cached by the store until
  // anything it reads changes (`nameFigures`), so a row drawn again for a new month or any other store change reads them
  // for nothing. The lines object is keyed on the two NUMBERS, not on the store's version: the memoised box beside the
  // name (FigureCell) is handed the same object, and so draws again, only when one of his own figures moved.
  const nf = nameFigures(p.id, period.start, period.end)
  /* a balance never typed: `nt`, the amber "–" in the box (D2746, D2823) */
  const lines = useMemo<FigureLines>(() => ({ top: nf.war, used: [{ label: 'LL OL', tone: 'amber', value: nf.used }], ...(nf.nt ? { nt: true as const } : {}) }), [nf.war, nf.used, nf.nt])
  return (
    /* `me` lights the VIEWER's own row (owner, 17 Aug 26). While arranging the
       row is a drop target the pointer drag reads by hit-test; the drag SOURCE
       is the handle alone, so a tap on the personnel label box types rather
       than starting a drag. */
    <tr
      data-testid={`row-${p.id}`}
      /* THE ROW TAKES THE TAP ITS BOXES DO NOT (the reshape walk's W2-F1, 22 Nov 26): on an iPhone a finger's tap on a
         box that takes no click — a striped day, another man's day — is handed by WebKit to the nearest thing that does,
         and a day box is about 21 × 18 px there: Ranger's striped Fri 17 opened Piston's Thu 16. With a click handler on
         the row itself (React puts the listener on this node) the tap stays where it landed and opens nothing — tried in
         WebKit on the built app: a handler on the cell or on its row stops it, one on the table does not. One a row, none
         a cell (performance.md §E). */
      onClick={ROW_TAP}
      className={[
        me ? 'me' : '',
        arranging ? 'arrange' : '',
        dragging ? 'dragging' : '',
        over,
      ].filter(Boolean).join(' ') || undefined}
    >
      <td className="who">
        <div className="whorow">
          {arranging && (
            <span
              className="drag"
              data-testid={`drag-${p.id}`}
              title="Drag to move this row"
              style={{ touchAction: 'none' }}
              onPointerDown={e => api.current.startRowDrag(e, p.id, ROSTER_DRAG)}
            >⠿</span>
          )}
          {/* The callsign opens the person's all-figures sheet, for everyone
              (owner, 17 Aug 26). The CAT chip carries the person's colour,
              reused from Raptor's Quals palette, and an SXO sits under the SXO
              heading rather than wearing a second column. The chip: the
              person's CAT, coloured by CAT (an SXO keeps gold wherever they
              sit). When they hold a displayed qualification it becomes a live
              control — hover (desktop) or tap (phone) to list them; the click
              is swallowed so it never also opens the figures sheet the
              callsign owns. A second tap on the SAME chip closes it (the phone
              has no pointer to leave with); a tap on another chip moves it. */}
          <button
            className="whoedit"
            data-testid={`person-${p.id}`}
            title={`${p.callsign} — every figure`}
            onClick={() => api.current.setWhoOpen(p.id)}
          >
            {/* the name and its chip as the schedule's own puck (D1468–D1471, D1476 — NamePuck.tsx) */}
            <NamePuck
              p={p}
              quals={quals}
              testid={`cat-${p.id}`}
              onChipEnter={el => api.current.chipEnter(p.id, el)}
              onChipLeave={() => api.current.chipLeave()}
              onChipClick={el => api.current.chipClick(p, el)}
            />
          </button>
          {/* The free-text role-label edit box is GONE (owner, 28 Aug 26 —
              "i can edit personnel, dont need to show that, just leave it as
              the callsign/name"). A ground-crew row now shows the same
              callsign + chip as every other row, in Rearrange too. */}
        </div>
      </td>
      {/* A tap opens his person window (M5a reading 15 — it opened a breakdown of this one figure, the owner's "click the
          individual personnel counter" of 17 Aug 26; one window for a man's figures now). The td is the target, like every
          grid cell here: a nested button would cost the 44px column its number.
          `dataFig`/`dataPerson` are what the figure DRAG addresses the box by
          (6 Sep 26) — the one vocabulary all three copies of a box share. */}
      <FigureCell
        figure={shown}
        lines={lines}
        personId={p.id}
        extraClass="bal act"
        testid={`bal-${p.id}`}
        dataFig={shown.id}
        dataPerson={p.id}
        /* a balance never typed has no figure to name, and no words say so (D2823): the hover names him and the tap only */
        title={lines.nt ? `${p.callsign}: tap for his leave` : `${p.callsign}: ${shown.label} ${figWords(lines.top)} ${shown.kind === 'bal' ? 'left' : 'taken'}. Tap for his leave`}
        onClick={() => api.current.setWhoOpen(p.id)}
      />
      {padL && <td className="lwph lwph-l" ref={phL} />}
      {/* The day cells, one memoised block PER MONTH (6 Sep 26). A window step
          adds a month to every row; with the cells rendered inline, React
          re-reconciled all ~21,000 drawn cells and our per-cell logic re-ran
          for every one of them — profiled at ~⅔ of a month draw's JS on the
          slow laptop. Keyed by the month, not the position, so a month added
          on the LEFT still matches the blocks already drawn. */}
      {monthDays.map(md => (
        <PersonMonth
          key={md[0]!.date}
          p={p}
          version={version}
          period={period}
          days={md}
          grid={grid}
          states={states}
          views={views}
          recs={recs?.[p.id]}
          role={role}
          viewer={viewer}
          deciding={deciding}
          movedShown={movedShown}
          evKind={evKind}
          lockedCols={lockedCols}
          api={api}
        />
      ))}
      {padR && <td className="lwph lwph-r" ref={phR} />}
    </tr>
  )
})

// One month of a person's day cells. `version` is a memo input only: every
// store change still repaints every cell through it, exactly as the row did.
/* A MONTH DRAWS AGAIN ONLY WHEN ITS OWN PERSON'S DAYS CHANGE ([LW-MONTH-MEMO-UNPINNED], M3 §4 — measured: one bid placed
   redrew every month of every drawn row, 5,840 month-draws for 16 rows, because the whole war's grid, states and views
   are handed down fresh on every write). A write leaves every other person's slice the same object (the store's lists
   are rebuilt per person — checked), so the month compares THIS person's three slices and the rest by identity; the
   store's `version` is not compared — everything a month draws arrives in these props (the closed days through
   `lockedCols` and `period`, which a new day or new open dates replace). Pinned: matrix-rows-memo.test.tsx. */
function sameMonth(a: PersonMonthProps, b: PersonMonthProps): boolean {
  const id = a.p.id
  return a.p === b.p && a.period === b.period && a.days === b.days && a.role === b.role && a.viewer === b.viewer &&
    a.deciding === b.deciding && a.movedShown === b.movedShown && a.evKind === b.evKind && a.lockedCols === b.lockedCols &&
    a.api === b.api && sameDays(a, b, id)
}
/* …and where his slice did change (a bid of his), only the days THIS month's cells read are asked, so a bid redraws only the
   months whose cells read the day it changed.
   WHAT A MONTH'S CELLS READ ([LW-MONTH-MEMO-UNPINNED], 30 Oct 26). Each cell reads its own day's code, state and view — and,
   since his D1359's joined bar (25 Oct 26), its NEIGHBOURS' views up to JOIN_REACH days either side, ACROSS A MONTH'S EDGE
   (a leave of 1–3 Dec drew 1 Dec as the bar's start, and 30 Nov approved beside it left December's 1 Dec a start, its code
   shown and its left edge rounded, until something else redrew December), and the run key of each bid it joins (its code,
   state, remarks, till tick and documents — the store's `reqRunKey`), which no grid, state or view carries (one remark typed
   over two bids left them two boxes while Approvals read them as one leave). So the views and his records are asked over
   the month's days and JOIN_REACH days each side; the code and state over the month's own days, which alone read them. The
   comment this replaces said "a cell reads its own day and nothing of its neighbours" — true when written (M3 §4, 23 Oct
   26), false from the joined bar on. Pinned: matrix-rows-memo.test.tsx (an untouched month still skips; a neighbour's change,
   and a run key's, still redraw). */
function sameDays(a: PersonMonthProps, b: PersonMonthProps, id: string): boolean {
  const ag = a.grid[id], bg = b.grid[id], as = a.states[id], bs = b.states[id], av = a.views[id], bv = b.views[id], ar = a.recs, br = b.recs
  if (ag === bg && as === bs && av === bv && ar === br) return true
  /* a day's view the merge rebuilt with the same content (it rebuilds every dated record of his on a write — measured) is
     the same day: compared by content, only where the object changed */
  const same = (x: unknown, y: unknown) => x === y || (x != null && y != null && JSON.stringify(x) === JSON.stringify(y))
  for (const d of a.days) if (!same(ag?.[d.date], bg?.[d.date]) || !same(as?.[d.date], bs?.[d.date])) return false
  const first = a.days[0]?.date, last = a.days[a.days.length - 1]?.date
  if (!first || !last) return true
  for (let d = addDays(first, -JOIN_REACH), end = addDays(last, JOIN_REACH); d <= end; d = addDays(d, 1)) {
    if (!same(av?.[d], bv?.[d]) || !same(ar?.[d], br?.[d])) return false
  }
  return true
}
export const PersonMonth = memo(function PersonMonth({ p, period, days, grid, states, views, recs, role, viewer, deciding, movedShown, evKind, lockedCols, api }: PersonMonthProps) {
  return (
    <>
      {days.map(d => {
        const code = grid[p.id]?.[d.date] ?? ''
        const here = inSquadron(p, d.date)
        // `here` is false on both sides of the roster window. Before `from`
        // the person has not arrived yet — that is not the same fact as
        // having been posted out, and must not read as one. Only the "after
        // `to`" direction is a genuine PO.
        /* D320 ([ONE-DOOR], 27 Sep 26): only a day before his FIRST stint is "not yet arrived"; a day in the gap
           between two stints he was here and left — it reads as away, PO with the hatch */
        /* A1 (the multi-squadron reshape §6.2; his D2243 Q6, as drawn): a day outside his squadron stints — before his move
           here, or after his move away — is the war's "away" hatch with nothing in it: no "PO" (no posting was set), no
           posting sheet, and anything stored there out of sight (it stays stored; the Transfer batch carries leave across) */
        const homeAway = awayFromHome(p, d.date)
        const notYetArrived = !here && (homeAway || beforeFirstStint(p, d.date))
        /* [ARCH-STACK] step 4 — owner answer C (20 Sep 26): leave may be dated
           before someone posts in and after they post out (clearing leave). It
           SHOWS as the leave code — blank-looking before posting-in, with the
           small PO tag after posting-out — and never counts for manning (the
           hatch stays). Since his D1728 (6 Nov 26) no PO tag: the box wears faint stripes (`bx-gone`, below). */
        const view = views[p.id]?.[d.date]
        /* …and an OIL AWARD dated there too (Astra's final read, 3, 27 Sep 26): one may be given after a man posts out or
           before he posts in (once by "Place leave or OIL here instead…", N12 — removed by his D2727; still from the OIL
           tracker, which dates any day, D79), and the day drew a bare PO (or blank) that
           nobody could tap — his own award hidden from him, and from the admin's eye. It shows with the posting hatch,
           like the leave beside it, counts nobody (the hatch stays), and his own tap opens it read only (D261). */
        /* …and WHATEVER ELSE IS FILED there (his D1720, 6 Nov 26 — [LW-PO-DAYS-DRAWING]): an overseas duty, a course, a medical,
           an Other dragged over his gone days was filed whole but drew a bare "PO", as if two days were skipped. Every filed
           entry now shows as leave does — its box over the hatch, striped (no PO tag since his D1728), counting nobody; an empty gone
           day stays "PO". */
        const outLeave = !here && !homeAway && !!code && !!view?.main
        const mark = view?.mark ?? ''
        const cls = [
          here ? '' : 'gone',
          outLeave ? 'outlv' : '',
          here && isDuty(code) ? 'duty' : '',
          // The band runs the whole column, not just the header — finding a
          // Tuesday in 90 columns should not need counting. `.gone`'s hatch
          // is declared after the weekend rule so a posted-out weekend still
          // reads as posted out.
          isWeekend(d.date) ? 'weekend' : '',
          // The event column colour (off = green, no-leave = orange),
          // declared after the weekend so a holiday Saturday reads as the
          // holiday, not the weekend.
          evKind.get(d.date) ?? '',
          // Not open for bidding, for this role (a member's closed days — D1177). Declared after the
          // event colour so a locked, tinted day still reads as locked — the
          // same cascade care the .blocked/.weekend pair needs, and for the
          // same reason.
          lockedCols.has(d.date) ? 'locked' : '',
        ].filter(Boolean).join(' ')
        // The stored notation, printed through the one display mapping — the
        // ATT markers read as the owner's bare B / C on the grid while
        // everything else prints as stored (displayCell is identity for it).
        /* `view.main.auto` is the fact the code string cannot carry: an OIL
           credit the APP worked out from the published schedule, rather than
           one a person granted. It prints as the trailing star (owner, 20 Sep
           26). */
        const text = here || outLeave ? boxText(code, !!view?.main?.auto) : notYetArrived ? '' : 'PO'
        // Duty first for the reader — FO/HO are work, not a bid. (They carry
        // `bid: false`, so they could not reach a bid branch anyway; the
        // order is legibility, not a guard.) Then the bid state, but only
        // where the code is one a person bids for. Everything else is plain
        // information: medical, a course, overseas duty. A bare "PO" chip on
        // a posted-out cell carries no state class at all.
        //
        // A bid with NO decision recorded reads as pending, and PENDING IS
        // PLAIN — no colour class at all, so the chip renders as text on the
        // ordinary cell background. It was purple until 10 Aug 26, when the
        // owner pointed out what that cost: an input nobody had looked at and
        // one already in management's hands were the same colour, so the
        // sheet could not distinguish them. Purple now means acknowledged —
        // somebody has seen this — and the absence of colour means the
        // absence of news.
        /* LOOK F (D1175, D1158): the box's COLOUR is its kind (`k-`), its FILL where it stands (`s-`) — filled approved
           (and everything nobody bids for: a credit, a medical, a course, overseas duty), hollow and dashed pending,
           grey and struck refused. Ack is gone (D1158): a bid with no decision simply waits. */
        const bid = stateOf(states, p.id, d.date)
        const live = (here || outLeave) && !!code
        const fill = !live ? '' : isDuty(code) || !isBiddable(code) || bid === 'approved' ? 'a' : bid === 'refused' ? 'r' : 'w'
        /* WHERE THE BOX SITS, by its half (D1160, D1145): a whole day fills the cell, the morning its top half, the
           afternoon its bottom half — read off the stored string by `parseCell`, the one source of truth for the half. */
        const portion = !live ? undefined : view?.main?.kind === 'credit' ? placeOf(view.main) : parseCell(code)?.portion
        /* TWO ENTRIES ON A DAY BOTH SHOW (D1146, narrowed by D1167): a morning and an afternoon top and bottom; two whole
           days side by side, each the full height; a whole day beside a half (an HO, D1164), the half in its own half of
           the right side. Three or more keep one box and the "+n" corner, which opens the day's list. A notice is never a
           box. The second entry is the day view's next record in its one order (`compareContrib`). */
        const entries = live && view ? view.all.filter(c => c.kind !== 'notice') : NO_ENTRIES
        const two = entries.length === 2 ? pairPlaces(portion, entries[1]!) : null
        /* …and how the two are drawn (his D1727): side by side turned, or a whole day with the half over its own half */
        const look = two ? pairLook(two) : null
        const where = look ? look[0] : portion === 'am' ? 'top' : portion === 'pm' ? 'bot' : 'whole'
        const wide = text.replace('*', '').length > 3 ? ' wide w4' : text.replace('*', '').length > 2 ? ' wide' : ''   // four letters (ATCH — D1375) a step smaller still
        /* the joined bar (D1359): its classes; a day the drag selects shows as today — its own box, its code, the cyan */
        const joins = live ? joinClasses(p.id, d.date, views[p.id], recs) : []   // a day the drag selects undoes them in the stylesheet (td.selcell)
        const star = text.includes('*') ? ' bx-star' : ''
        const chipState = live ? `k-${kindOf(code)} s-${fill} ${where}${wide}${star}${joins[0] ?? ''}` : text ? 'whole' : ''  // a bare "PO" sits in the frame too, unboxed
        const portionClass = ''
        const second = two ? entries[1]! : null
        /* with the day's two entries both drawn (D1146), "+1" has nothing more to say; the amber "!" stays */
        const mk = two && mark === '+1' ? '' : mark
        /* THE DAY'S MARKS (his D1727, D1728, D1729, D1730, 6 Nov 26 — [LW-CELL-COMBOS]). Each is a class on the cell, no node
           added (`docs/performance.md` §E), and each keeps every box's letters whole (measured on all 23,940 combinations):
           - `bx-alarm`: the amber "!" is a small outlined tag in the top-right corner, the boxes making room for it;
           - `bx-pile`: three or more entries draw the one box as the top of a stack of cards — a grey card behind it — in
             place of the "+n" corner (the tile stays in the cell, hidden, for its words to a screen reader and a hover);
           - `bx-gone`: an entry on a day after his posting out wears faint dark stripes on its box, and no PO mark at all —
             the posting's hatch round it says the rest; a gone day with nothing filed keeps its bare "PO";
           - `bx-last`: his last day in carries a thin yellow line down its right edge — the `.polast` tile itself, drawn as
             a line (matrix.css) — and its boxes step left of it. */
        const mkShown = !!mk && !homeAway && (here || outLeave || notYetArrived)
        const amber = !!view?.amber
        const alarm = mkShown && live && amber
        const pile = mkShown && live && !amber && !two
        const goneBox = outLeave && !notYetArrived
        // Two marks on top of the state colour, never instead of it: the
        // squadron reads green as approved and magenta as pending, and that
        // stays true here. `raptor` says the approval happened elsewhere and
        // nothing on this screen will change it; `moved` says management
        // shifted this bid off another date.
        /* `raptor` is the main ENTRY's own (`offWar`), never the day's (walker 1's #11, 23 Oct 26): a day holding leave
           approved on the war and a course filed on the Inputs page is locked as a whole (`dayview.ts lockedOnWar`, what a tap
           and every write ask), but only the course's box wears the edge. A bare grid with no day views (the engine's own
           fixtures) is read as one entry a cell ([LW-LOCKMARK]). */
        const offMain = (dv: DayView | undefined) => !!dv?.main && offWar(dv.main)
        const marks = [
          (here || outLeave) && code && offMain(view ?? legacyViews(grid, states)[p.id]?.[d.date]) ? 'raptor' : '',
          movedShown && (here || outLeave) && code && shiftedFrom(states, p.id, d.date) ? 'moved' : '',
        ].filter(Boolean).join(' ')
        /* BOTH ENDS of the squadron window are tappable (owner answer C, 20
           Sep 26 — leave outside the window may be "filed OR bid"; and the
           post-in ruling the same day). The old text here said a day before
           someone joins is "blank, not a post-out, and nothing there to undo",
           and `notYetArrived` barred it on both branches. That reading is
           DEAD: there is now a joining date to undo (before the post-in button
           no person had one, so no such day could exist), and answer C says
           leave may be bid there. So the split is now the same at both ends —
           an ADMIN's tap manages the POSTING (the post-out sheet after, the
           post-in sheet before), and the person's OWN tap places LEAVE. */
        /* (A1/A7: a day outside his squadron stints opens nothing — it is another squadron's day, its war the one to write) */
        /* …BUT A BID OF THIS WAR'S OWN LEFT THERE STILL OPENS (the reshape walk's W2-F3; his D2243 Q3 — "a removal is never
           refused"): a bid placed before his move was saved stays in this war, listed in its Approvals, and its day opened
           nothing — so nothing could remove it. For an admin and for the man himself such a day opens the day's list
           (Matrix.tsx openAwayBid): Delete works there, Approve is greyed with the ruled sentence. The stripe still draws
           nothing (D2243 Q6). */
        const awayBid = homeAway && (role === 'admin' || viewer === p.id) && !!recs?.[d.date]?.some(r => r.kind === 'request')
        const actionable = awayBid || !homeAway && (
          (here && cellOpenable(states, role, viewer, deciding, grid, p.id, d.date, view)) || (role === 'admin' && !here) ||
          // a marked day always opens its list; leave dated outside the
          // squadron window opens for an admin and for the person themself
          (!!mark && (here || outLeave)) || (outLeave && (role === 'admin' || viewer === p.id)) ||
          // …and the person may bid clearing leave after posting out, or leave dated before they post in — on an open day;
          // any other such day of his gives the closed note (D1176)
          (!here && role !== 'admin' && viewer === p.id))
        // (Since his D1728, 6 Nov 26, the tile below is drawn as a yellow line down the day's right edge, never the word.)
        // Their LAST day in the squadron wears a small PO tag (owner, 19 Aug
        // 26 — chosen over nothing after the edge case was put to him):
        // someone posting out on the 1st has a final month that otherwise
        // looks completely normal, and the next month their row is gone — so
        // without this, a reader jumping month to month never sees the PO at
        // all. The tag rides the corner of the cell so a leave code on the
        // same day still prints.
        /* D320: every stint's last day wears the corner, an earlier one's too */
        const lastIn = lastDayIn(p, d.date)
        const lastCurrent = lastIn && d.date === p.to
        return (
          // eslint-disable-next-line react-doctor/click-events-have-key-events -- a day cell of the grid, some 20,000 drawn: a key handler on each would add work to every month's draw (performance.md §E) and a Tab stop each would bury the page's controls; the keyboard's way into a day is the date heading row (one Tab stop, the arrow keys along it)
          <td
            key={d.date}
            data-testid={`cell-${p.id}-${d.date}`}
            className={`${cls}${actionable ? ' act' : ''}${lastIn ? ' pofin bx-last' : ''}${mk ? ' mkd' : ''}${text ? ' hasc' : ''}${alarm ? ' bx-alarm' : ''}${pile ? ' bx-pile' : ''}${goneBox ? ' bx-gone' : ''}`}
            onClick={actionable
              ? () => api.current.setOpen({ id: p.id, callsign: p.callsign, date: d.date })
              : undefined}
          >
            {text && (
              <span
                className={`c${chipState ? ` ${chipState}` : ''}${portionClass}${marks ? ` ${marks}` : ''}`}
              >
                {text}
              </span>
            )}
            {second && two && (
              /* the second box wears its own edges too (the scenario designer's find): the Inputs page's by the same one rule
                 as the main box (`offWar` — filed there, or the app's own credit, as it wears alone), the dotted one for
                 leave moved here */
              <span className={`c k-${kindOf(second.code)} s-${entryFill(second)} ${look![1]}${boxText(second.code).length > 3 ? ' wide w4' : boxText(second.code).length > 2 ? ' wide' : ''}${boxText(second.code, !!second.auto).includes('*') ? ' bx-star' : ''}${joins[1] ?? ''}${offWar(second) ? ' raptor' : ''}${movedShown && second.movedFrom ? ' moved' : ''}`}>
                {boxText(second.code, !!second.auto)}
              </span>
            )}
            {mkShown && (
              <span
                className={`mk ${view!.amber ? 'warn' : 'more'}`}
                data-testid={`mark-${p.id}-${d.date}`}
                /* Item A: on the reader's OWN row an amber day is not "someone
                   else has a job to do" — it is news about their own leave,
                   which is still live. Two audiences, two sentences. */
                title={!view!.amber
                  ? 'More on this day — tap to see'
                  : viewer === p.id
                    ? 'Your bid is still live — tap to see what else is on this day'
                    : 'Something on this day needs an admin — tap to see'}
              >
                {mk}
              </span>
            )}
            {/* no PO tag beside an entry on a gone day (his D1728): the stripes on the box and the hatch round it say it */}
            {lastIn && (
              <span
                className="polast"
                data-testid={lastCurrent ? `polast-${p.id}` : `polast-${p.id}-${d.date}`}
                title={lastCurrent
                  ? `${p.callsign} posts out ${shortDate(addDays(p.to!, 1))} — this is their last day in the squadron`
                  : `${p.callsign} was posted out ${shortDate(addDays(d.date, 1))} — the last day of an earlier stint`}
              >
                PO
              </span>
            )}
          </td>
        )
      })}
    </>
  )
}, sameMonth)
