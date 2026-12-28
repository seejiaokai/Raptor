/* The Quals page (LoX) — renderQuals' table strings verbatim in a pure
   builder; the tick/untick handlers keep the reference's invariants: NAAR
   is signed off after DAAR, SC NIGHT after SC DAY, and withdrawing the day
   qualification takes the night one with it. */
import { PenIcon, SrchIcon } from './icons'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { wirePinch } from './pinchzoom'
import { rowOnScreen } from './onscreen'
import { PEOPLE, QORDER, QCHIP, QCOLOR, LEVELNAME } from '../engine/people'
import { validate } from '../engine/validate'
import { HOOKS } from '../engine/hooks'
import { isAdmin, mayEditQualsOf, mayManageRoster, mayRenameCallsign, mayTickManagement, mayTickScheduler, pageUnit } from '../state/perms'
import { rosterOf, rosterToday } from '../engine/roster'
import { homeOn, todayIso, unitById } from '../state/units'
import { catsFor, CALLSIGN_LABEL } from '../state/roster-add'
import './postout.css'
import { openAdminUsers } from './adminopen'
import { updatePersonField, MGMT_ADMIN_ONLY, SCHED_ADMIN_ONLY } from '../state/quals-write'
import { esc, BACKPROMPT, clearBack, QUALSFOCUS, focusQualsRow } from '../state/view'
import { notify } from '../state/store'
/* [ARCH-STACK] phase 3: the command-routed persistPeople (a roster write now
   emits a people/<personId> change). Same behaviour + the change stream. */
import { persistPeople } from '../state/people-settings-commit'
import { DEFAULT_QUAL_COLS, MGMT_KEY, SCHED_KEY, qualColsOf, setQualColsOf } from '../engine/qualcols'
import { useVersion } from './useStore'
import { useGuardCloses, useGuardOpen } from './guard'
/* ONE LIFT, EVERY DRAG (owner, 6 Sep 26) — the shared drag decoration every
   surface in the app wears. A column is a COMPOSITE thing (a heading and a
   cell per person), so it takes the overlay frame rather than a class. */
import { boxOf, frameLift, frameLand } from './lift'
import { edgeAutoScroll } from './edgescroll'
import { escHeld } from './sheetfocus'
/* this page used to carry its own copy of exportCSV — which is how it missed
   the UTF-8 BOM the shared one now writes. One exporter, one encoding. */
import { exportCSV, loxCsvName } from './export'
/* the sync seam is the ONE sanctioned crossing into Leave War (CLAUDE.md's
   four-seams rule). Restoring an
   archived body has to clear their Leave War posting-out too, or the very
   next auto-archive pass would put them straight back — so the whole restore
   lives in sync.ts and this page just calls it. */

/* Column order is the owner's, left to right (5 Aug 26): SANS, SXO, SCHEDULER,
   SC DAY, SC NIGHT, DAAR, NAAR, NVG, IMC, TF — currency and appointments
   first, the flying qualifications after them.

   CAT A / CAT B / IP used to sit in here. All three were shadows of the CAT
   dropdown and are gone: A/B duplicated it outright (removed, owner Aug 5),
   and IP — kept then because a pilot could be CAT A *and* an instructor —
   went when instructor-ness moved into CAT itself as IW / IP / IR / FI
   (owner, Aug 5 '26).

   Downchit went with them (owner, 5 Aug 26). It was the last tick column
   nothing read: a downchit is an INPUT with a date range (`isDownchit` in
   inputs.ts), which is what DNIF_FLY and the fade on the pucks actually key
   off. A permanent tick on the LoX said nothing the inputs did not, and
   could not say when. */
/* The column list itself lives in engine/qualcols.ts now (owner, 3 Sep 26) —
   Leave War reads the same list, so a qualification added here is offered
   there at once, held by anyone or not. */
/* ---- EDIT QUALS: which columns the LoX carries (owner, 5 Aug 26) ---------
   A second mode inside edit mode, admin only: add a qualification, remove
   one, or drag a heading to move it. It is the page's own `Set which quals
   your squadron uses`, so it lives here rather than in the engine.

   SIX OF THEM ARE WIRED INTO THE RULES, and removing one takes away the only
   place the squadron can grant it while the rule that reads it carries on
   enforcing it. That is not a reason to refuse — the owner asked to be able
   to delete qualifications — so those six ARM instead: the first ✕ says what
   reads the column and the second one removes it. Deleting a column never
   touches p.quals, so a rule still sees whoever already held it and adding
   the column back brings the ticks back with it.

   Nothing here is persisted, exactly like the ticks, initials and flights it
   sits beside: reload and the LoX is the default set again. `rules` is still
   the only thing this app writes to storage. The list IS shared, though: the
   page's `cols` state is mirrored into the engine's `qualCols()` registry on
   every change (the effect below), and Raptor's `notify` then carries it to
   Leave War's projection. */
/* THE PAGE'S SQUADRON AND ITS COLUMN LIST — one place the page and its tests read (the reshape plan §3.2 A-ii). Quals
   is an own page: it stays on his own squadron whatever schedule he picks (D2132) — a master admin's, or a Plan
   holder's, follows his pick (D2197, D2201) — and its people and its column list, read and written, are that squadron's
   (state/perms.ts pageUnit). */
// eslint-disable-next-line react-doctor/only-export-components -- the page's squadron, read by the page and its proofs
export const qualsPageUnit = (): string => pageUnit('own')
// eslint-disable-next-line react-doctor/only-export-components -- the page's column list, read by the page and its proofs
export const qualsPageCols = (): readonly any[] => qualColsOf(qualsPageUnit())
/* true when the list really changed (the caller notifies only then) */
// eslint-disable-next-line react-doctor/only-export-components -- the column list's one writer on this page, read by its proofs
export const setQualsPageCols = (next: readonly any[]): boolean => setQualColsOf(qualsPageUnit(), next as any)
const WIRED: any = {
  sched: 'the sign-off drop-downs — SKED CK, PLANNED BY and APPROVED BY',
  scDay: 'the SC shift rules', scNight: 'the SC shift rules',
  daar: 'the air-to-air refuelling rules', naar: 'the air-to-air refuelling rules',
  sxo: 'the Highlight filters, and the SXO group and Manning counters on the Leave War',
}
/* a second press on a heading's ✕ sooner than this after the last one that did something is the same tap still going */
const SECOND_PRESS_MS = 500
/* a heading becomes a key: letters and digits, first word lower-cased, so
   "Night SC" and "night sc" cannot become two columns holding one flag */
const qualKey = (h: string) => h.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')
/* AAR is a front-seat qualification; the rear seat has none */
const qualNA = (p: any, c: any) => !!(c.fcpOnly && p && p.seat !== 'FCP')
/* CLEARED TO INSTRUCT AAR (owner, 10 Aug 26) — the cells that carry a third
   state. An instructor pilot is not automatically cleared to teach AAR from
   the back seat, so his DAAR / NAAR tick can be promoted to an 'I'.
   isInstrPilot alone is NOT the test: a WSO FI passes it (people.ts's own
   comment says so), and a WSO holds no AAR at all — hence the seat check,
   the same pairing the engine uses at validate.ts and avail.ts. Scoped to the
   two AAR keys by name because that is exactly what the owner asked for: a
   third state on a column no rule reads would be a mark that means nothing. */
/* (the AAR instructor rung's helper moved with the tick to state/quals-write.ts — [ACCOUNTS] / D149) */
/* the CAT dropdowns are seat-filtered so the inconsistent combinations can't
   be picked at all: IW is a WSO-only category, IP and IR are pilot-only, FI
   goes both ways. The validator still guards the hand-edited case. */
/* catsFor — the CATs a seat may hold — lives in state/roster-add.ts now, the ONE list the
   sign-up, Admin → Users and this page's CAT box read ([ACCOUNTS-NEW-PERSON]) */

/* ---- sorting (owner, 5 Aug 26) -------------------------------------------
   The Sort chips are gone; the headings themselves sort, the way the Inputs
   table's already do. One click sorts a column, a second click inverts it.
   Each key returns something comparable, and callsign breaks every tie so
   rows that match on the sorted column still land in a stable, readable
   order.

   Two of them do not sort the way the eye first expects, and both are what
   was asked for. CAT sorts by SENIORITY, not alphabetically — the ladder
   order in QORDER, most senior first — because "A above D" is the useful
   reading of a CAT column and "A, B, C, D" is not. A qualification column
   sorts by HELD, not by anything inside the cell: everyone with the tick
   first, everyone without below them. A struck-out AAR cell (a WSO, who
   holds no AAR at all) counts as not held and sits with the untickeds. */
const SORTKEY: any = {
  cs: (p: any) => p.cs.toLowerCase(),
  /* initials are optional, so the blanks go to the BOTTOM ascending rather
     than heading the table with a block of empty cells */
  initials: (p: any) => (p.initials || '').toLowerCase() || '￿',
  flight: (p: any) => (p.flight || '').toLowerCase() || '￿',
  cat: (p: any) => -QORDER[p.q],
}
const sortKeyFor = (key: string) => SORTKEY[key] || ((p: any) => (p.quals && p.quals[key] ? 0 : 1))
const cmp = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0)

/* which people the table is showing: the seat view, then the filter box */
function qualsIds(qSeatView: string, qSort: any, qSearch: string) {
  /* the signed-in person's own squadron's people — Quals stays on his own (D2132; multi-squadron step 3) */
  let ids = rosterOf(qualsPageUnit(), rosterToday()).filter(id =>
    (qSeatView === 'ALL' || PEOPLE[id].seat === qSeatView) && !PEOPLE[id].archived)
  if (qSearch) { const s = qSearch.toLowerCase(); ids = ids.filter(id => PEOPLE[id].cs.toLowerCase().includes(s) || (PEOPLE[id].initials || '').toLowerCase().includes(s) || (PEOPLE[id].name || '').toLowerCase().includes(s)) }
  const key = sortKeyFor(qSort.key)
  ids.sort((a, b) => cmp(key(PEOPLE[a]), key(PEOPLE[b])) * qSort.dir || cmp(SORTKEY.cs(PEOPLE[a]), SORTKEY.cs(PEOPLE[b])))
  return ids
}

/* renderQuals' HEAD — pulled out of qualsTable so the frozen header mirror
   (see the QualsPage effect) can draw the SAME markup from one source: a
   second copy of the heading cells would be exactly the drift seam this app
   keeps warning about. Verbatim strings, like the rest of this builder. */
function qualsHead(cols: any[], qSeatView: string, qSort: any, qualsEdit: boolean, armDel: string) {
  /* the heading cell for a sortable column. The arrow box is rendered at a
     fixed width whether or not it holds an arrow, so switching the sorted
     column never shifts the headings sideways. */
  const sortTh = (key: string, label: string, cls: string, title: string, style = '') => {
    const on = qSort.key === key
    return `<th class="insort${cls ? ' ' + cls : ''}${on ? ' on' : ''}" data-sort="${key}"`
      + ` aria-sort="${on ? (qSort.dir > 0 ? 'ascending' : 'descending') : 'none'}"`
      + ` title="${esc(title)}"${style}>${label}<span class="inarrow">${on ? (qSort.dir > 0 ? '▲' : '▼') : ''}</span></th>`
  }
  /* CALLSIGN is the identity the whole app plans by — it is what every puck
     prints — so it heads the table; INITIALS sits beside it as the admin
     record (owner, Aug 26). The column reads "Callsign/Name" in EVERY view
     (D219, 26 Sep 26 — "Lets change it to Callsign/Name. Some people have no
     call signs"), replacing the 26 Aug 26 split (Callsign/Name under Personnel
     only, the plain word for aircrew). One constant, shared with the sign-up and
     Admin → Users (state/roster-add.ts); the frozen header mirror reuses this. */
  return `<thead><tr>`
    + sortTh('cs', CALLSIGN_LABEL, '', 'Sort by callsign', ' style="text-align:left"')
    + sortTh('initials', 'Initials', '', 'Sort by initials')
    + sortTh('flight', 'Flight', '', 'Sort by flight — groups each flight together')
    + sortTh('cat', 'CAT', '', 'Sort by CAT — most senior first') +
    cols.map(c => {
      const cls = c.lav ? 'lav' : c.fix ? 'fix' : c.apt ? 'apt' : c.scq ? 'scq' : c.aar ? 'aarq' : ''
      const what = c.k === 'sched' ? 'Appointed scheduler — may sign SKED CK, PLANNED BY and APPROVED BY'
        : c.k === 'scDay' ? 'SC DAY — may be planned on an SC shift inside 07:00–19:00'
        : c.k === 'scNight' ? 'SC NIGHT — may be planned on an SC shift reaching outside 07:00–19:00. Needs SC DAY first'
        : c.k === 'daar' ? 'DAAR — day air-to-air refuelling (front seat only)'
        : c.k === 'naar' ? 'NAAR — night air-to-air refuelling. Needs DAAR first'
        : c.k === 'tf' ? 'TF — terrain following'
        : c.h
      /* in EDIT QUALS the heading stops being a sort button and becomes the
         column itself: drag it to move it, ✕ to remove it. It carries no
         data-sort at all, so a drag can never be read as a click that
         re-sorts the table under the hand that is moving it. */
      if (qualsEdit) return `<th class="qcol${cls ? ' ' + cls : ''}${armDel === c.k ? ' arm' : ''}" data-col="${c.k}"`
        + ` title="${esc(what)} · drag to move${WIRED[c.k] ? ' · used by ' + WIRED[c.k] : ''}">`
        /* the label keeps an element of its own here: in this mode the
           heading is a grip, a name and a ✕, and anything reading the column
           name — a test, a future export — should not have to strip the
           furniture back off it */
        + `<span class="qgrip">⋮⋮</span><span class="qlbl">${esc(c.h)}</span>`
        /* MANAGEMENT HAS NO ✕ (owner D1502, 29 Oct 26): the Leave War reads it to draw its Management group first, so it
           cannot be removed — it still moves (engine/qualcols.ts puts it back where a list leaves it out) */
        + (c.k === MGMT_KEY ? '' : `<span class="qdel" data-del="${c.k}" title="Remove ${esc(c.h)}">${armDel === c.k ? 'remove?' : '✕'}</span>`) + `</th>`
      return sortTh(c.k, esc(c.h), cls, what + ' · click to bring the qualified to the top')
    }).join('') +
    `<th>Remarks</th></tr></thead>`
}

/* the group-header row ("Assigned pilots · N"), pulled out so it has one source.
   It lives in the LIVE table only and scrolls away with its rows — it is
   deliberately NOT in the frozen mirror (owner, 30 Aug 26 — "there isn't a need
   to freeze this bar"); only the column headers freeze. */
/* A TAB NOBODY IN THE SQUADRON STANDS IN SAYS SO, never a blank table (his D3318, 5 Dec 26 — "Fable's way": the tab is
   kept at a change of squadron, so 149's WSOs may be nobody — "No WSOs in 149"): the heading row's own place and look,
   in plain words, the squadron by its bare number (D58). Only with the filter box empty — a search that finds nobody
   keeps "Assigned WSOs · 0", the box above saying why. */
const QUALS_NOBODY: Record<string, string> = { FCP: 'No pilots', RCP: 'No WSOs', GND: 'No personnel', ALL: 'No one' }
function qualsGrpRow(qSeatView: string, n: number, colsLen: number, qSearch = '') {
  const grp = qSeatView === 'FCP' ? 'Assigned pilots' : qSeatView === 'RCP' ? 'Assigned WSOs' : qSeatView === 'GND' ? 'Personnel (ground crew)' : 'Assigned aircrew'
  if (n === 0 && !qSearch) {
    const u = qualsPageUnit()
    return `<tr class="grp"><td colspan="${5 + colsLen}" data-testid="quals-nobody">${QUALS_NOBODY[qSeatView] ?? 'No one'} in ${esc(unitById(u)?.num ?? u)}</td></tr>`
  }
  return `<tr class="grp"><td colspan="${5 + colsLen}">${grp} · ${n}</td></tr>`
}

/* renderQuals' head + rows, verbatim strings. The archive ✕ that ended every row went to Admin → Users with the
   Archived list ([ONE-DOOR], owner D310, 27 Sep 26 — "Quals loses archive"): Quals keeps quals, CAT, flight and
   initials. */
function qualsTable(cols: any[], qSeatView: string, qSort: any, qEditing: boolean, qSearch: string, qualsEdit: boolean, armDel: string) {
  const ids = qualsIds(qSeatView, qSort, qSearch)
  const canRename = mayRenameCallsign()
  const canMgmt = mayTickManagement()
  const canSched = mayTickScheduler()
  const rows = ids.map(id => {
    const p = PEOPLE[id]
    /* D149 ([ACCOUNTS]): with editing on, a member's OWN row is editable, every column;
       everyone else's reads as text for him (and a stray click is refused, with its
       reason, by state/quals-write.ts). An admin edits every row. */
    const rowEd = qEditing && mayEditQualsOf(id)
    const trRo = qEditing && !rowEd ? ' qro' : ''
    /* Personnel (ground crew) hold no CAT and no qualifications, so every column
       from CAT rightward is blank; their Remarks cell is a free-text note they
       own — editable in edit mode — where aircrew show their CAT description.
       Callsign / initials / flight edit exactly as an aircrew row does. Keyed on
       p.pers, not the seat view, so a personnel row reads the same under the
       Personnel view and under All. */
    if (p.pers) {
      /* the callsign box is the admin's (D218) — a member's own row shows it as text */
      const cs = rowEd && canRename
        ? `<input class="qcs" data-cs="${id}" value="${esc(p.cs)}" maxlength="14" aria-label="${CALLSIGN_LABEL} for ${esc(p.cs)}" />`
        : esc(p.cs)
      const init = rowEd
        ? `<input class="qinit" data-init="${id}" value="${esc(p.initials || '')}" maxlength="12" aria-label="Initials for ${esc(p.cs)}" />`
        : esc(p.initials || '')
      const flt = rowEd
        ? `<input class="qinit qflt" data-flt="${id}" value="${esc(p.flight || '')}" maxlength="10" aria-label="Flight for ${esc(p.cs)}" />`
        : esc(p.flight || '')
      const rmk = rowEd
        ? `<input class="qinit qrmk" data-prmk="${id}" value="${esc(p.remarks || '')}" maxlength="80" aria-label="Remarks for ${esc(p.cs)}" />`
        : esc(p.remarks || '')
      const blanks = cols.map(() => `<td class="qcell na"></td>`).join('')
      return `<tr class="persrow${trRo}"><td class="qname" data-person="${id}" title="${esc(p.name || '')}">${cs}</td><td class="qinitc">${init}</td><td class="qfltc">${flt}</td><td class="qcell na"></td>${blanks}<td class="qprmk" style="text-align:left">${rmk}</td></tr>`
    }
    const lvl = rowEd
      ? `<select class="qlvlsel" data-lvl="${id}" aria-label="CAT for ${esc(p.cs)}">${catsFor(p.seat).map(k => `<option ${k === p.q ? 'selected' : ''}>${k}</option>`).join('')}</select>`
      : `<span class="lvl"><span class="qmini" style="background:${QCOLOR[p.q]};${(p.q === 'C' || p.q === 'B') ? 'color:#04222b' : ''}">${QCHIP[p.q]}</span>${p.q}</span>`
    const cells = cols.map(c => {
      if (qualNA(p, c)) return `<td class="qcell na" title="${esc(p.cs)} is a WSO — AAR is a front-seat qualification">–</td>`
      /* 'I' — cleared to INSTRUCT this AAR from the back seat. It is a truthy
         state, so every on-class above still lights and every reader that asks
         "does he hold this?" still says yes; only the glyph differs, and the
         title spells the mark out because a bare letter in a grid of ticks
         explains itself to nobody. */
      const held = p.quals[c.k]
      const inst = held === 'I'
      const glyph = held ? `<span class="qchk${inst ? ' qi' : ''}"${inst ? ` title="${esc(p.cs)} is cleared to instruct ${esc(c.h)} from the back seat"` : ''}>${inst ? 'I' : '✓'}</span>` : ''
      /* the Management tick is the admin's (D1510), and the Scheduler tick too (D1651): on a member's own row each reads
         only, as his callsign does, and a stray press is refused with its reason by state/quals-write.ts */
      const adminOnly = !rowEd ? null : c.k === MGMT_KEY && !canMgmt ? MGMT_ADMIN_ONLY : c.k === SCHED_KEY && !canSched ? SCHED_ADMIN_ONLY : null
      return `<td class="qcell${(c.k === SCHED_KEY && held) ? ' apt-on' : ''}${(c.scq && held) ? ' scq-on' : ''}${(c.aar && held) ? ' aar-on' : ''}${adminOnly ? ' qro' : ''}"${adminOnly ? ` title="${adminOnly}"` : ''} data-q="${id}|${c.k}">${glyph}</td>`
    }).join('')
    /* editable in edit mode, so the initials of the people already on the
       roster can be filled in without re-adding them. It commits on CHANGE
       (blur / Enter), never on input: the table is an innerHTML string that
       notify() rebuilds, so a per-keystroke commit would tear the field out
       from under the cursor. */
    const init = rowEd
      ? `<input class="qinit" data-init="${id}" value="${esc(p.initials || '')}" maxlength="12" aria-label="Initials for ${esc(p.cs)}" />`
      : esc(p.initials || '')
    /* the callsign is editable in edit mode too. Since ARCH-STACK 1C
       renameCallsign only changes `p.cs` (rows hold the stable id and resolve
       id→cs via whoId), so the commit's notify() re-prints every puck under the
       new name — including on other weeks and issued snapshots — without moving
       anything. Same commit-on-change reasoning as the initials. */
    /* the callsign box is the admin's (D218) — a member's own row shows it as text */
    const cs = rowEd && canRename
      ? `<input class="qcs" data-cs="${id}" value="${esc(p.cs)}" maxlength="14" aria-label="${CALLSIGN_LABEL} for ${esc(p.cs)}" />`
      : esc(p.cs)
    /* Flight is editable for the same reason the initials are — the roster
       arrived with the column blank, and the heading now sorts by it, so
       there has to be a way to fill it in (owner, 5 Aug 26). Same
       commit-on-change rule as the two beside it. */
    const flt = rowEd
      ? `<input class="qinit qflt" data-flt="${id}" value="${esc(p.flight || '')}" maxlength="10" aria-label="Flight for ${esc(p.cs)}" />`
      : esc(p.flight || '')
    return `<tr class="${trRo.trim()}"><td class="qname" data-person="${id}" title="${esc(p.name || '')}">${cs}</td><td class="qinitc">${init}</td><td class="qfltc">${flt}</td><td>${lvl}</td>${cells}<td style="text-align:left;color:var(--ink-3)">${LEVELNAME[p.q]}</td></tr>`
  }).join('')
  return qualsHead(cols, qSeatView, qSort, qualsEdit, armDel)
    + `<tbody>${qualsGrpRow(qSeatView, ids.length, cols.length, qSearch)}${rows}</tbody>`
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the table, its frozen heading row, the pinch and the column drag share one set of refs and the order their effects run in (the pinned row measured after the pinch lets go, the landing flash after the reorder); split, that order would move on a page tuned frame by frame on his iPhone
export function QualsPage() {
  const ver = useVersion()
  const [qSeatView, setSeat] = useState('FCP')
  const [qSort, setSort] = useState({ key: 'cs', dir: 1 })
  const [qEditing, setEditing] = useState(false)
  const [qSearch, setQSearch] = useState('')
  /* the LoX's own shape: which qualification columns, in which order — seeded
     from the shared registry (so a list edited before this page last unmounted
     comes back as it was), and written back to it on every change. `notify`
     fires only when the list really changed, so the mount pass is silent. */
  /* THE ONE LIST, READ ON EVERY REPAINT (the change-recording re-test B9, 28 Sep 26 — Fable S19): the page used to keep
     its own copy, seeded once and written back from an effect, so an Undo that put the list back underneath it never
     showed here, and the next column edit wrote the stale copy over the undo. Now the registry IS the page's list; the
     page writes it only from its own edit handlers below (setQualCols — one settings command, one Undo step). */
  const cols: any[] = qualsPageCols() as any[]
  const setCols = (fn: (cs: any[]) => any[]) => { if (setQualsPageCols(fn([...qualsPageCols()]))) notify() }
  const [qualsEdit, setQualsEdit] = useState(false)
  const [newQual, setNewQual] = useState('')
  /* the column whose ✕ has been pressed once — see WIRED above */
  const [armDel, setArmDel] = useState('')
  /* ADD PERSON IS A BUTTON TO ADMIN → USERS now (D217, 26 Sep 26 — "one door"): a new
     person is made only there, with his account or with a blank sign-in, through the one
     add (state/roster-add.ts); the form that folded here (owner, 15 Aug 26) is retired.
     Everything AFTER the add — quals, CAT, flight, initials — stays on this page; archive, restore and the archived
     man's rename went to Admin → Users ([ONE-DOOR], owner D310, 27 Sep 26 — one door for a person's whole state). */
  /* D284: "Check his quals" — his row, outlined in his seat view (an archived man is never prompted: Enable is refused
     on him, D322, and Restore lifts the archive first) */
  /* STATE, NOT A REF, though nothing draws it (React Doctor rerender-state-only-in-handlers — kept; the code read of 6 Nov 26):
     set with the seat view, in the same render, so the outline below first runs on the man's own view. As a ref it was seen
     at once by the outline effect after an Undo (focusQualsRow → the effect above), on the old All table: the page jumped
     to his row there, then again once the view changed. */
  /* ONE ASK, ONE TRIP ([QUALS-OUTLINE-RESCROLL], 11 Nov 26 — found by the code read of 6 Nov 26): each "Check his quals"
     and each Undo is an ask of its own (a new object, though it may name the same man), and `backWent` is the ask whose
     trip to the row has been made — see the outline below. */
  // eslint-disable-next-line react-doctor/rerender-state-only-in-handlers -- its render is what lines the outline up with the seat view set beside it (above)
  const [backHl, setBackHl] = useState<{ id: string } | null>(null)
  const backWent = useRef<{ id: string } | null>(null)
  /* a trip waiting for its frame (below), with the ask it is for: let go when a newer ask takes its place and when the
     page is left, so a frame never moves a page it was not asked on (the second fix round, 11 Nov 26) */
  const backFrame = useRef<{ n: number; ask: { id: string } } | null>(null)
  useEffect(() => () => {
    if (backFrame.current) cancelAnimationFrame(backFrame.current.n)
    backFrame.current = null
  }, [])
  const checkBack =(id: string) => {
    const p = PEOPLE[id]
    clearBack(id)
    setSeat(p.pers || p.seat === 'GND' ? 'GND' : p.seat === 'RCP' ? 'RCP' : 'FCP')
    setBackHl({ id }); notify()
  }
  /* [ONE-DOOR] (D305): the man's own "Check my quals" — his row, opened and outlined, once */
  /* QUALS OPENS AT ITS TOP (owner D937, 16 Oct 26), as the Inputs page does (InputsPage.tsx): the app keeps the window's
     scroll from page to page and a phone's week opens scrolled to its day, so Quals arrived 120 px down with its row of
     buttons and the Viewing switch above the screen. This page mounts on each arrival. Only where the window IS
     scrolled, so a layout-less test environment is never asked to scroll. */
  useEffect(() => { if (window.scrollY) window.scrollTo(0, 0) }, [])
  useEffect(() => {
    if (!QUALSFOCUS) return
    const id = QUALSFOCUS
    focusQualsRow(null)
    if (PEOPLE[id]) checkBack(id)
  })
  useEffect(() => {
    /* A NEWER ASK TAKES THE OLDER ONE'S PLACE, ITS WAITING TRIP WITH IT (the second fix round, 11 Nov 26 — the narrow
       read's first suspicion, seen as a test: quals.test.tsx "a newer ask arriving inside the waiting frame…"). The older
       ask's trip was still waiting for its frame (below) when a newer ask made its own trip at once; the frame then ran
       and took the page to the older man's row, which no longer wore the outline. */
    const waiting = backFrame.current
    if (waiting && waiting.ask !== backHl) { cancelAnimationFrame(waiting.n); backFrame.current = null }
    if (!backHl) return
    /* THE PAGE GOES TO HIS ROW ONCE FOR EACH ASK ([QUALS-OUTLINE-RESCROLL], 11 Nov 26). The table is drawn again on every
       change of the store, which wipes the outline's class, so this runs after every repaint to put the outline back —
       and it used to move the page with it each time: he pressed "Check his quals" (or Undo), scrolled away to another
       man's row, ticked a box there, and the page jumped back to the outlined row (seen in a real browser:
       e2e/geometry.spec.ts "[QUALS-OUTLINE-RESCROLL]"). The outline is still put back on every repaint, as it was; the trip is made
       only on the first repaint that DRAWS his row — the one that carries the ask and his seat view (above), unless the
       filter box hides him then. */
    /* HIDDEN BY THE FILTER, THE ASK WAITS (the fix round, 11 Nov 26 — the walk's A8 and both code reads): his row is
       looked up BEFORE the ask is marked as made. Spent on a repaint that drew no row, the ask was lost — clearing the
       filter outlined him and left the page where it stood, where before this job the page went to him then. So an ask
       whose row is not drawn is left unspent, and its one trip is made on the first repaint that draws the row; a newer
       ask still takes the older one's place. */
    const el = document.querySelector(`#qtbl td.qname[data-person="${backHl.id}"]`)?.closest('tr') as HTMLElement | null
    if (!el) return
    el.classList.add('back-hl')
    if (backWent.current === backHl) return
    backWent.current = backHl
    /* ONLY WHEN HIS ROW IS NOT ALREADY ON SCREEN (owner, D672, 8 Oct 26 — "if it's already in view, undo/redo don't need
       to snap to view"): this is where an Undo of a Quals change lands, and it used to put the row in the middle of the
       screen every time. The outline above still shows which row it was. */
    const ask = backHl
    const trip = () => {
      backFrame.current = null
      /* only the ask still standing makes its trip (above) */
      if (backWent.current !== ask) return
      const row = document.querySelector(`#qtbl td.qname[data-person="${ask.id}"]`)?.closest('tr') as HTMLElement | null
      /* HIDDEN AGAIN BEFORE THE WAITING FRAME RAN, THE ASK IS KEPT (the second fix round, 11 Nov 26 — the narrow read's
         first suspicion, seen as a test: quals.test.tsx "drawn by an edit of the filter box, then hidden again…"): two
         edits of the filter box inside one frame drew his row and hid it again, the trip found no row, and the ask —
         already marked as made — was lost: drawn again, he was outlined and the page stayed where it stood. An ask
         whose trip found no row is not spent. */
      if (!row) { backWent.current = null; return }
      if (!rowOnScreen(row, document.querySelector('#qtbl thead'))) row.scrollIntoView?.({ block: 'center' })
    }
    /* DRAWN BY AN EDIT OF THE FILTER BOX, THE TRIP IS MADE ONCE THE EDIT HAS ENDED (the fix round, 11 Nov 26 — seen in a
       real browser: with the filter cleared by typing, the page went to his row and came straight back, his row left
       just under the screen's foot). This runs inside the keystroke that cleared the filter, and a browser ends every
       edit of a text box by bringing its caret back into view — which undid the trip made here. So where the box being
       typed in is the filter box, the trip waits one frame, after the browser's own scroll; every other ask (the two
       "Check … quals" buttons, an Undo) makes it at once, as before. */
    if ((document.activeElement as HTMLElement | null)?.id === 'qFilter' && typeof requestAnimationFrame === 'function') backFrame.current = { n: requestAnimationFrame(trip), ask }
    else trip()
  })
  const tblRef = useRef<HTMLTableElement>(null)
  /* the frozen-header mirror (see the effect below): the scroll wrap it pins
     over, the mirror's own horizontal scroller, and the activation state
     carrying where to pin it and the live column widths to size it. */
  const wrapRef = useRef<HTMLDivElement>(null)
  const mirrorRef = useRef<HTMLDivElement>(null)
  /* ONE LIFT, EVERY DRAG (owner, 6 Sep 26): the column's overlay frame
     (rendered in the scroll wrap with a constant className, so React never
     writes to it again — this ref is its only writer) and the column key whose
     landing is still to be played once the new order has re-rendered. Refs,
     not state: the frame must cost nothing per frame and nothing per render. */
  const qLiftRef = useRef<HTMLDivElement | null>(null)
  const qLandRef = useRef<string | null>(null)
  const [stuck, setStuck] = useState<{ top: number; left: number; width: number; cols: number[] } | null>(null)
  /* the pinned row as last set — written beside every setStuck, so the scroll listener knows it without measuring inside a
     state updater (React may run an updater twice; a measure there is a side effect) */
  const stuckRef = useRef<typeof stuck>(null)
  /* the pinned row's watch of the real heading cells, moved onto new cells whenever the table is drawn again (below) */
  const watchCellsRef = useRef<(() => void) | null>(null)
  /* PINCH TO ZOOM THE TABLE ON A PHONE (owner D1108, D1110, 21 Oct 26 — [BOARD-PHONE-PINCH-ZOOM]). Two fingers on the table
     zoom the table only — the top bar, the buttons and the Pilots · WSOs · Personnel · All switch stay as they are; out
     until the whole table's width fits, in to twice normal (ui/pinchzoom.ts, the board's body too). The zoom is the
     table's CSS zoom, kept while he stays on Quals (component state: leaving the page unmounts it, so he comes back at
     today's size) — a change of view or filter keeps it. The pinned heading row is the same table drawn again, so it
     wears the same zoom, and its measured widths (screen pixels) are written as its own pixels: divided by the zoom. */
  const [qz, setQz] = useState(1)
  /* THE ZOOM IS A PHONE'S ONLY (the code read's finding 1): the stylesheet applies `--qz` up to 820 wide (05-quals.css),
     so a phone turned on its side past that shows the table at today's size, never stuck small; `phone` follows that
     same width, and the pinned row's widths and travel use the zoom only while it applies (qzEff) */
  const PHONE_Q = '(max-width:820px)'
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(PHONE_Q).matches)
  useEffect(() => {
    if (!window.matchMedia) return
    const mq = window.matchMedia(PHONE_Q)
    const on = () => setPhone(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  const qzEff = phone ? qz : 1
  const qzRef = useRef(1)
  const qzEffRef = useRef(1)
  /* today's zoom for the pinch's handlers and the mirror's layout effect below — written after each commit, never during a
     render React may throw away; declared before that layout effect, so it reads this commit's zoom */
  useLayoutEffect(() => { qzRef.current = qz; qzEffRef.current = qzEff })
  /* while two fingers pinch the table (the pinch's onStart → onEnd): the frozen heading row may unpin but is never pinned
     or measured anew, and `qRepinRef` measures it once the fingers lift (the code read of 31 Oct 26, finding 1 — see the
     mirror's effect) */
  const qPinchingRef = useRef(false)
  const qRepinRef = useRef<() => void>(() => {})
  /* a heading drag pressed by a pinch's first finger is let go when the pinch starts (the code read's finding 3) */
  const cancelColDrag = useRef<(() => void) | null>(null)
  /* the column drag's press and move, for the pinned heading row to hand its own to ([QUALS-PINNED-HEAD-NO-DRAG] — set
     where the drag is wired, below) */
  const pinnedDrag = useRef<{ down: (e: PointerEvent) => void; move: (e: PointerEvent) => void } | null>(null)
  /* the live column drag's way of putting its look back on the pinned heading row, called whenever that row's markup has
     been set again (set where the drag is wired; called beside `pinnedInner`, below) */
  const reapplyDrag = useRef<(() => void) | null>(null)
  /* THE PINNED HEADER FOLLOWS BY THE BROWSER (owner D993, 18 Oct 26 — "Could u try to just fix the quals pinned header
     with the 120 frames fix"): where the browser can drive an animation from a scroll (CSS scroll-driven animations),
     the pinned row's table is moved sideways by the table's own scroll timeline, off the page's code — the Leave War's
     way (src/leavewar/ui/Matrix.tsx `sdaActive`), which he saw keep up with its grid on his iPhone while this row, moved
     by a scroll listener writing scrollLeft, held near 60 frames and trailed. Detected once; where it is missing (older
     browsers, jsdom) the scroll listener below is used, unchanged. */
  const [sdaActive] = useState(() => {
    try {
      return typeof CSS !== 'undefined' && typeof CSS.supports === 'function' &&
        CSS.supports('scroll-timeline: --x x') && CSS.supports('timeline-scope: --x')
    } catch { return false }
  })
  /* THE PINNED HEADING THE BROWSER SHOWS ITSELF (his D1870, 8 Nov 26 — [LW-PIN-LAST-FRAME]): the pinned row is always
     mounted, and shown by the browser on the page's own scroll from the point where the heading meets the top bar
     (05-quals.css `.qfixed.q-psda`), as the Leave War's (Matrix.tsx `pinSda`) — in the very frame the browser moves the
     page, so the heading never blinks cut or missing. Off where the browser cannot run it: the old way, unchanged. */
  const [pinSda] = useState(() => {
    try {
      return sdaActive && CSS.supports('animation-timeline: scroll(root block)') && CSS.supports('animation-range: 0px 1px')
    } catch { return false }
  })
  const admin = isAdmin()

  /* WHO MAY EDIT WHAT HERE (owner, 5 Aug 26). `Enable editing` is open to a
     squadron member now: they tick the qualifications they have been signed
     off for, and fill in the initials, flight and CAT beside them. The two
     things that are NOT the table's contents stay with the admin — `Add
     person`, which puts someone on the roster, and EDIT QUALS, which decides
     which qualifications the whole squadron's LoX carries. */
  const canEditQuals = () => admin && qEditing && qualsEdit
  /* THE GUARD RAIL (ui/guard.ts). Words in "Add qualification" are saved only by Add or Enter, so while its box is drawn and
     holds words they count, as a row being edited (D2729 Q2 — §3.2 (i)). The edit mode itself is handed over while it is on,
     for a door to end at its last step (D2627 A4 — §18.1): editing off, "Edit quals" off, an armed ✕ disarmed — never the
     words in the box, and never Done's own "Quals saved". */
  /* (a door closes it by the box's only discard, its words emptied — nothing stored: step KR, D2825) */
  /* (G1-1: its one box — the words; one box never asks alone, his D3413 144 A) */
  useGuardOpen('qualsnew', canEditQuals() && newQual.trim() !== '', () => setNewQual(''), undefined, { boxes: 1 })
  useGuardCloses('qedit', qEditing, () => { setEditing(false); setQualsEdit(false); setArmDel('') })
  /* WORDS LEFT HIDDEN IN THE BOX ARE DROPPED WHEN THE SQUADRON IN VIEW CHANGES (the orchestrator's call at K0 — §21.1, "K0 —
     done"; nothing new is drawn): Done, or "✕ Edit quals", hides the box and keeps what was typed in it, and on the same
     squadron it comes back as before — but the page stays mounted across a pick, and those words, typed for 142, came back
     in 149's box. Put right while the page is drawn for the new squadron, never an effect a frame late. A box in sight
     keeps its words: that is the `qualsnew` row's to refuse. */
  const qualsSqn = qualsPageUnit()
  const [wordsSqn, setWordsSqn] = useState(qualsSqn)
  /* …AND THE FILTER BOX EMPTIES WITH THEM (his D3316, 5 Dec 26 "each sqn is separated"; D3318's B: yes as drawn —
     docs/mock/2026-12-05-switch-clears-pages/ pictures 11 and 14), so the new squadron opens whole. Pilots / WSOs /
     Personnel / All stays where he left it (D3318's G, "tab kept" — never back to Pilots, never remembered per squadron);
     a tab nobody in the new squadron stands in says so in plain words (qualsGrpRow). Never kept per squadron (D3317). */
  if (wordsSqn !== qualsSqn) { setWordsSqn(qualsSqn); if (!canEditQuals()) setNewQual(''); setQSearch('') }
  /* THE TABLE IS DRAWN AGAIN ONLY WHEN WHAT IT SHOWS CHANGED ([KEYBOARD-SCROLL] walker A's A12, 19 Oct 26): React sets a
     `dangerouslySetInnerHTML` again whenever its OBJECT is a new one — not only when the markup differs (probed on the built
     app: the same 48,350 characters set again) — so every repaint of the page, the pinned heading coming and going as
     the page scrolls among them (setStuck), threw away the cell being typed in: a cell scrolled up (by hand, or above a
     phone's keyboard, D1048) lost its caret and what was typed next went nowhere. The markup, and the object that carries
     it, are made once per change of the store or of the page's own choices. */
  const canEdit = canEditQuals()
  const tableInner = useMemo(() => ({ __html: qualsTable(cols, qSeatView, qSort, qEditing, qSearch, canEdit, armDel) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cols is the store's list, read afresh: `ver` moves with it
    [ver, qSeatView, qSort, qEditing, qSearch, canEdit, armDel])
  /* THE PINNED HEADING ROW'S MARKUP IS SET AGAIN ONLY WHEN IT CHANGES TOO (the fix round, 11 Nov 26 — the fresh Opus
     read's finding 2, seen in a real browser: e2e/geometry.spec.ts "the page drawn again during a drag begun on a pinned
     heading…"). It was a new object on every render, so anything that drew the page again while a pinned heading was
     held — a resize, a phone's toolbar folding, a change of the store — set the row's markup afresh and wiped the
     picked-up look the drag had written on the pressed heading (the table's own heading never lost it: above). The
     markup is cheap to make, so it is made every render and the OBJECT kept while the markup reads the same; both pinned
     tables (the moving row and the still name copy) carry it.
     Only the COLUMN HEADERS freeze — NOT the "Assigned pilots · N" group row (owner, 30 Aug 26 — "there isn't a need to
     freeze this bar. Applicable to the rest as well", covering every seat view's roster label). The group row stays in
     the live table below, so it scrolls away with its rows and the mirror is header-only. */
  const pinnedHtml = stuck
    ? `<colgroup>${stuck.cols.map(w => `<col style="width:${w / qzEff}px">`).join('')}</colgroup>` + qualsHead(cols, qSeatView, qSort, canEdit, armDel)
    : ''
  const pinnedInner = useMemo(() => ({ __html: pinnedHtml }), [pinnedHtml])
  /* SET AGAIN MID-DRAG, THE PINNED ROW GETS THE DRAG'S LOOK BACK (the second fix round, 11 Nov 26 — the narrow read's
     finding 1, seen in a real browser: e2e/geometry.spec.ts "wide desktop: the window narrowed during a drag begun on a
     pinned heading…"). Keeping the object above covers a redraw that leaves the markup as it read. On a desktop wider
     than the table the columns share out the extra width, so a change of the window's width mid-drag measures them
     again, the markup carries new widths and IS set again: the pressed heading lost its picked-up look and the landing
     mark went until the next move. So the drag itself puts both back, after the commit that set the markup and before
     the browser paints it. */
  useLayoutEffect(() => { reapplyDrag.current?.() }, [pinnedInner])

  /* A PRESS ON A ✕ THAT IS NOT TO COUNT ([QUALS-PINNED-X-DEAD], 23 Dec 26), asked here for both heading rows at once:
     - a quick second one. The first takes its column off and the next heading slides under the finger, so a double tap
       took two; on a column the rules read, the second said yes before the question could be read. `at` is when the press
       itself was made (the event's own time), not when the page got round to it: a slow phone still drawing the first
       would otherwise count that wait as a pause.
     - the click of a press that ended another pointer's column drag (`onDown` below): that press writes nothing. */
  const lastDel = useRef(-Infinity)
  const rivalPress = useRef(false)

  /* remove a column. WIRED ones arm first — see the note beside WIRED. */
  const delQual = (k: string, at: number) => {
    if (rivalPress.current || at - lastDel.current < SECOND_PRESS_MS) return
    const c = cols.find((x: any) => x.k === k); if (!c || k === MGMT_KEY) return   // never Management (D1502)
    lastDel.current = at
    if (WIRED[k] && armDel !== k) {
      setArmDel(k)
      return HOOKS.toast(`${c.h} is read by ${WIRED[k]}. Press REMOVE? to take it off the LoX — who already holds it is kept.`)
    }
    setArmDel(''); setCols(cs => cs.filter((x: any) => x.k !== k))
    /* the table cannot go on being sorted by a column that is no longer
       there — the arrow would have nowhere to sit and the order would look
       arbitrary, so it falls back to the callsign it opens on */
    setSort(s => s.key === k ? { key: 'cs', dir: 1 } : s)
    HOOKS.toast(`${c.h} removed from the LoX. Nobody's record changed. Add it back and the ticks return.`)
  }

  const addQual = () => {
    const h = newQual.trim(); if (!h) return
    /* A STANDARD HEADING RECOVERS ITS OWN KEY (audit, 12 Aug 26) — the same
       problem, and the same answer, as `2 TKS`/`tk2` in the stores list.
       qualKey strips to letters and digits and lower-cases, so `SC DAY` derives
       `scday` while the real column is keyed `scDay`; four of the ten standard
       headings do not round-trip that way. Re-adding one therefore minted a
       LOOK-ALIKE column: a second heading reading `SC DAY` whose ticks write a
       flag no rule reads, while the wired rule kept enforcing the original flag
       that no longer had a column to edit it — and the removal toast's promise
       that "add it back and the ticks return" was false for exactly those four.
       Matching on the printed label first is what the remove/re-add path
       promises, and it makes the duplicate check below correct as well. */
    const std = DEFAULT_QUAL_COLS.find((c: any) => c.h.toLowerCase() === h.toLowerCase())
    const k = std ? std.k : qualKey(h)
    if (!k) return HOOKS.toast('A qualification needs a letter or a number in its name')
    if (cols.some((c: any) => c.k === k)) return HOOKS.toast(`${h} is already on the LoX`)
    /* held by nobody until it is ticked, exactly as TF arrived — except where
       the flag is already on the roster, which is a column coming back */
    setCols(cs => [...cs, std ? { ...std } : { k, h: h.toUpperCase(), lav: true }])
    setNewQual('')
    HOOKS.toast(`${h.toUpperCase()} added — tick the people who hold it`)
  }

  /* Answers whether it actually moved anything, because the drop needs to know
     (7 Sep 26): if the columns come back unchanged React skips the render, and
     the dep-list-free landing effect below — which is what takes the frame down
     — never runs, leaving the lift box standing round a column nobody is
     holding. The decision is made HERE, against the `cols` of this render, and
     not inside the updater: an updater's answer arrives too late to be returned.
     `live.current` is rebuilt after every commit, so the closure always reads the
     current list. Unreachable through the UI today — onMove refuses a target
     that is the dragged column, so `i === j` cannot happen — which is exactly
     why it is worth closing rather than relying on. */
  const moveQual = (from: string, to: string): boolean => {
    const i = cols.findIndex((c: any) => c.k === from), j = cols.findIndex((c: any) => c.k === to)
    if (i < 0 || j < 0 || i === j) return false
    setCols(cs => {
      const a = cs.findIndex((c: any) => c.k === from), b = cs.findIndex((c: any) => c.k === to)
      if (a < 0 || b < 0 || a === b) return cs
      const out = [...cs]; out.splice(b, 0, out.splice(a, 1)[0]); return out
    })
    return true
  }

  /* the delegated listeners below are mounted once and never re-bound, so
     anything of theirs that changes per render is read through this ref
     rather than captured in the closure (written after each commit, never during
     a render React may throw away — its readers are those listeners alone) */
  const live = useRef<any>({})
  useLayoutEffect(() => { live.current = { canEditQuals, delQual, moveQual } })

  /* the reference's tick/untick + archive + level handlers, verbatim logic */
  useEffect(() => {
    const tbl = tblRef.current!
    const onClick = (e: Event) => {
      const t = e.target as HTMLElement
      /* EDIT QUALS: the ✕ on a heading takes the column off the LoX */
      const del = t.closest('[data-del]') as HTMLElement | null
      if (del && live.current.canEditQuals()) { live.current.delQual(del.dataset.del!, e.timeStamp); return }
      /* the headings sort in EVERY mode — reading the table is not editing it,
         and this runs before the edit gate below for exactly that reason. The
         dir flip reads the live state through the functional update, so this
         listener can stay mounted once with no dependency on the render. */
      const th = t.closest('th[data-sort]') as HTMLElement | null
      if (th) { const key = th.dataset.sort!; setSort(s => ({ key, dir: s.key === key ? -s.dir : 1 })); return }
      if (!(tbl.classList.contains('editing'))) return
      const cell = t.closest('[data-q]') as HTMLElement | null
      if (cell) {
        /* EVERY ROW EDIT GOES THROUGH ONE FUNCTION ([ACCOUNTS] / D149): a member edits his
           own row only, every column; the permission is asked before anything moves,
           and the write names its row (state/quals-write.ts — the tick ladder, the
           DAAR/NAAR and SC cascades, the SANS/SXO wiring and the re-validation moved
           there unchanged) */
        const [id, k] = cell.dataset.q!.split('|') as [string, string]
        updatePersonField(id, { tick: k }); notify(); return
      }
    }
    const onChange = (e: Event) => {
      /* every row field through the ONE Quals write ([ACCOUNTS] / D149) — CAT, initials,
         flight, a personnel row's remarks, the callsign (renameCallsign: unique, the
         callsign index kept). A refusal puts the box back to the stored value. */
      const el = e.target as HTMLElement
      const lvl = el.closest('[data-lvl]') as HTMLSelectElement | null
      if (lvl) { if (updatePersonField(lvl.dataset.lvl!, { cat: lvl.value })) lvl.value = PEOPLE[lvl.dataset.lvl!].q; notify(); return }
      const ini = el.closest('[data-init]') as HTMLInputElement | null
      if (ini) { if (updatePersonField(ini.dataset.init!, { initials: ini.value })) ini.value = PEOPLE[ini.dataset.init!].initials || ''; notify(); return }
      const flt = el.closest('[data-flt]') as HTMLInputElement | null
      if (flt) { if (updatePersonField(flt.dataset.flt!, { flight: flt.value })) flt.value = PEOPLE[flt.dataset.flt!].flight || ''; notify(); return }
      const prmk = el.closest('[data-prmk]') as HTMLInputElement | null
      if (prmk) { if (updatePersonField(prmk.dataset.prmk!, { remarks: prmk.value })) prmk.value = PEOPLE[prmk.dataset.prmk!].remarks || ''; notify(); return }
      const cs = el.closest('[data-cs]') as HTMLInputElement | null
      if (cs) {
        const id = cs.dataset.cs!, was = PEOPLE[id].cs
        if (updatePersonField(id, { callsign: cs.value })) { cs.value = was; return }   // put the old name back in the box
        notify()
        if (PEOPLE[id].cs !== was) HOOKS.toast(`${was} is now ${PEOPLE[id].cs} — every puck follows`)
      }
    }
    /* ---- dragging a heading to move its column --------------------------
       Its own little machine, deliberately: `drag.ts` stays scoped to pucks
       (owner, Aug 26) and a column is not a puck. Pointer events rather than
       HTML5 drag-and-drop so a finger works as well as a mouse — and the
       implicit pointer capture a touch gets is RELEASED on the way down,
       because without that every pointermove keeps reporting the heading the
       drag began on and the column can never find a new home.

       The highlight is written straight onto the DOM instead of through
       state: the table is an innerHTML string that a re-render rebuilds, and
       rebuilding it under a moving finger would drop the drag. Only the drop
       itself changes state. */
    let from = '', over: HTMLElement | null = null
    const clear = () => { if (over) over.classList.remove('qdrop'); over = null }
    /* the picked-up look comes off the heading pressed, in the table or in the pinned row under the top bar */
    const undrag = () => {
      tbl.querySelectorAll('.qdragging').forEach(x => x.classList.remove('qdragging'))
      mirrorRef.current?.querySelectorAll('.qdragging').forEach(x => x.classList.remove('qdragging'))
    }
    /* CARRIED TO THE EDGE, THE VIEW FOLLOWS (owner D893, 15 Oct 26 — "Yes", after D892): a heading held near the
       left or right edge of the table's sideways scroll runs it that way at the app's one edge feel (`./edgescroll`),
       and the heading under the still pointer is read again, so a column can be carried to one off the screen. */
    let auto: ReturnType<typeof edgeAutoScroll> | null = null
    let lx = 0, ly = 0
    const overAt = (x: number, y: number) => {
      const hit = document.elementFromPoint(x, y) as HTMLElement | null
      const th = hit?.closest?.('th[data-col]') as HTMLElement | null
      if (!th || th.dataset.col === from) return
      if (th !== over) { clear(); over = th; th.classList.add('qdrop') }
    }
    /* ONE FINGER, ONE DRAG (the fix round, 11 Nov 26 — Astra's read, seen in a real browser: e2e/geometry.spec.ts "a second
       finger put down, moved and lifted alone…"). The drag belongs to the pointer that began it (`pid`). In the table a
       second finger starts the pinch, which cancels the drag — but the pinned heading row stands outside the pinch's
       surface, so there a second finger's moves chose the landing and its lift dropped the column while the first finger
       was still down: a column order written by a finger that never held it. So, in either row: a second finger put
       down cancels the drag, only the pointer that began it moves or drops it, and a pointer the browser takes away
       (`pointercancel`) cancels it rather than dropping it. */
    let pid: number | undefined
    const stranger = (e: any) => typeof pid === 'number' && typeof e?.pointerId === 'number' && e.pointerId !== pid
    /* (carried, it is the newest thing there is: Escape puts the heading back and letting go moves nothing: ui/sheetfocus.ts escHeld) */
    let letGo = () => {}
    const cancel = () => {
      letGo(); letGo = () => {}
      if (!from) return
      auto?.stop(); auto = null
      frameLift(qLiftRef.current, null)
      undrag()
      clear(); from = ''
    }
    /* whether the live drag began on the pinned heading row: only then does that row wear the picked-up look */
    let fromPinned = false
    reapplyDrag.current = () => {
      if (!from) return
      const m = mirrorRef.current
      if (fromPinned) m?.querySelector(`th[data-col="${from}"]`)?.classList.add('qdragging')
      /* the heading marked for the landing went with the old markup: the same column's heading in the new markup takes
         the mark, so what is marked is still where the drop lands */
      if (over && !over.isConnected) {
        const next = m?.querySelector<HTMLElement>(`th[data-col="${over.dataset.col}"]`) ?? null
        over = next
        next?.classList.add('qdrop')
      }
    }
    const onDown = (e: any) => {
      if (e.isPrimary === false) { cancel(); return }   // a second finger is a pinch, never a column drag
      /* A PRESS DURING A LIVE DRAG ENDS IT, AND ANOTHER POINTER'S STARTS NOTHING (the second fix round, 11 Nov 26 — the
         narrow read's third suspicion, seen in a real browser: e2e/geometry.spec.ts "a mouse pressed on another pinned
         heading during a finger's drag…"). On a touch-screen laptop a mouse pressed while a finger holds a heading is
         the first pointer of its own kind, so it was taken for the start of a drag: it took the live one over without
         letting it go — the first heading left looking picked up, its landing mark standing, and the drop now the
         mouse's. The live drag is cancelled whole, and a press by any pointer but its own starts none. */
      rivalPress.current = !!from && stranger(e)   // and its click on a ✕ removes nothing (delQual)
      if (from) { cancel(); if (rivalPress.current) return }
      if (!live.current.canEditQuals()) return
      const th = (e.target as HTMLElement).closest('th[data-col]') as HTMLElement | null
      if (!th || (e.target as HTMLElement).closest('[data-del]')) return
      from = th.dataset.col!
      letGo = escHeld(cancel)
      pid = e.pointerId
      fromPinned = !th.closest('#qtbl')
      /* A FINGER'S HOLD IS ON THE ELEMENT IT LANDED ON ([QUALS-HEAD-FINGER-CAPTURE], the night of 6 Nov 26 — found 21 Oct
         26): a press on the heading's words is held by the words (`.qlbl`), not by the heading, so letting go of the
         heading's hold alone left every move reported on the words the press began on and the column never found a new
         home (a finger slid onto the next heading moved nothing; only the edge scroll's re-read ever did). Both holds are
         let go — and the move below reads the heading under the finger itself, so an engine that keeps a hold anyway
         still lands it. Pinned by e2e/pinchzoom.spec.ts "in Edit quals a heading pressed on its words by a finger…". */
      try { th.releasePointerCapture?.(e.pointerId) } catch { /* mouse: nothing to release */ }
      const pressed = e.target as Element
      if (pressed !== th) try { pressed.releasePointerCapture?.(e.pointerId) } catch { /* nothing held there */ }
      th.classList.add('qdragging')
      /* PRESSED IN THE PINNED ROW, THE COLUMN IS STILL THE TABLE'S ([QUALS-PINNED-HEAD-NO-DRAG], 11 Nov 26): the pinned
         heading is a picture of the table's own, so the frame is measured round the table's heading of the same column
         and the edge scroll runs the table's own sideways scroll — the pinned row's strip scrolls nothing itself. Pressed
         in the table, `col` is the heading pressed. */
      const col = th.closest('#qtbl') ? th : (tbl.querySelector<HTMLElement>(`thead th[data-col="${from}"]`) ?? th)
      /* the frame goes up in the same tick as the pointerdown — ONE measurement
         here and one at the landing, nothing per pointermove. It is placed in
         the wrap's CONTENT coordinates (the heading's x, the table's y, plus
         however far the wrap is scrolled), so it rides the sideways scroll with
         the column it is drawn round instead of standing still over it. */
      const w = wrapRef.current
      /* 'rect': the heading's OWN border box, so the frame is the column's full
         width — its clientWidth is the padding box rounded, a border and a
         fraction short of it (lift.ts boxOf) */
      if (w) frameLift(qLiftRef.current, boxOf(w, tbl, col, w.scrollLeft, 'rect'))
      lx = e.clientX; ly = e.clientY
      auto?.stop()
      auto = edgeAutoScroll({ from: col, axis: 'x', touch: e.pointerType === 'touch', x: lx, y: ly, onScroll: () => { if (from) overAt(lx, ly) } })
    }
    const onMove = (e: any) => {
      if (!from || stranger(e)) return
      lx = e.clientX; ly = e.clientY
      auto?.point(lx, ly)
      /* the heading under the pointer, read from where it is — never from the event's target alone, which a hold kept on
         the element pressed would leave naming the first heading (above); the target only where nothing can be read from
         the point (a test page with no layout) */
      const hit = document.elementFromPoint?.(lx, ly) as HTMLElement | null | undefined
      const th = (hit?.closest?.('th[data-col]') ?? (e.target as HTMLElement).closest?.('th[data-col]')) as HTMLElement | null
      if (!th || th.dataset.col === from) return
      if (th !== over) { clear(); over = th; th.classList.add('qdrop') }
    }
    const onUp = (e?: any) => {
      /* another finger lifting is not the drop (above) */
      if (from && stranger(e)) return
      /* a real move hides the lift frame at the landing below (it is the SAME
         frame that flashes, so hiding it here would take the answer away before
         it was given); a cancel, a release over no heading, or a drop moveQual
         REFUSED hides it here and says nothing — that last one because a refusal
         changes no state, so the landing effect below never runs and the frame
         would stand round a column nobody is holding. The `from` guard is what
         keeps an unrelated click anywhere on the page — this pair of listeners
         is mounted for the life of the page, not just for the drag — from
         cutting a flash short. */
      auto?.stop(); auto = null
      letGo(); letGo = () => {}
      if (from && over && live.current.moveQual(from, over.dataset.col!)) qLandRef.current = from
      else if (from) frameLift(qLiftRef.current, null)
      undrag()
      clear(); from = ''
    }
    const onCancel = (e?: any) => { if (!stranger(e)) cancel() }
    cancelColDrag.current = cancel
    /* THE PINNED HEADING ROW STARTS THE SAME DRAG ([QUALS-PINNED-HEAD-NO-DRAG], 11 Nov 26): with the page scrolled down
       the heading row a person can reach is the pinned copy under the top bar, which is outside the table — and the press
       was listened for on the table alone, so a heading there wore the grab cursor and moved nothing. The copy comes and
       goes with the page, so it hands its presses and moves to these same two handlers through this ref (its own
       onPointerDown / onPointerMove, below); the lift, the landing mark, the drop and its Undo are the ones above. */
    pinnedDrag.current = { down: onDown, move: onMove }
    tbl.addEventListener('click', onClick)
    tbl.addEventListener('change', onChange)
    tbl.addEventListener('pointerdown', onDown)
    tbl.addEventListener('pointermove', onMove)
    /* on the document, not the table: a finger that lifts off the edge of the
       table must still end the drag rather than leave it armed */
    document.addEventListener('pointerup', onUp)
    document.addEventListener('pointercancel', onCancel)
    /* mark the scroll wrap once the table is scrolled sideways, so the frozen
       callsign column's edge-seal (scheduler.css .qwrap.xscroll …::after) only
       shows then — unscrolled it must not dim the next column's leading edge
       (owner, 16 Aug 26). The wrap is stable across the table's innerHTML
       rebuilds, so this listener survives them. */
    const wrap = tbl.parentElement as HTMLElement
    /* the frozen-header mirror FOLLOWS the grid's sideways scroll and never
       drives it (the Leave War lesson, syncMirror there): a write-back would
       fight an iOS fling. One-way grid → mirror, and only when it is mounted. */
    const onXScroll = () => {
      wrap.classList.toggle('xscroll', wrap.scrollLeft > 0)
      if (sdaActive) return   /* the browser moves the pinned row (D993) — nothing to write */
      const m = mirrorRef.current
      if (m && m.scrollLeft !== wrap.scrollLeft) m.scrollLeft = wrap.scrollLeft
    }
    wrap.addEventListener('scroll', onXScroll, { passive: true })
    onXScroll()
    return () => {
      tbl.removeEventListener('click', onClick); tbl.removeEventListener('change', onChange)
      tbl.removeEventListener('pointerdown', onDown); tbl.removeEventListener('pointermove', onMove)
      pinnedDrag.current = null
      reapplyDrag.current = null
      auto?.stop()
      document.removeEventListener('pointerup', onUp); document.removeEventListener('pointercancel', onCancel)
      wrap.removeEventListener('scroll', onXScroll)
    }
  }, [sdaActive])   // fixed for the page's life (asked of the browser once) — named so the listener's reading of it is plain

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    return wirePinch({
      surface: wrap,
      target: () => tblRef.current,
      get: () => qzRef.current,
      min: () => {
        const w = wrapRef.current, t = tblRef.current
        return w && t && t.offsetWidth ? Math.min(1, w.clientWidth / t.offsetWidth) : 1
      },
      apply: z => {
        const t = tblRef.current, w = wrapRef.current
        if (t) t.style.setProperty('--qz', String(z))
        /* zoomed right out the table lays itself out a little wider than the zoom alone gives (its text and lines do not
           shrink exactly in step — measured 21 Oct 26: 372 for 362 at about a third), so at the fit it is measured again
           and brought in until its whole width is on the screen */
        /* and only while the browser really draws it at the zoom asked (an older Safari measured a zoomed box unzoomed —
           the code read's caution), never below nine tenths of the fit */
        if (t && w && z < 1) for (let i = 0; i < 3; i++) {
          const over = t.getBoundingClientRect().width
          if (over <= w.clientWidth + 0.5 || z > w.clientWidth / t.offsetWidth + 0.02) break
          if (!t.offsetWidth || Math.abs(over / t.offsetWidth - z) > z * 0.05) break
          const next = z * w.clientWidth / over
          if (next < z * 0.9) break
          z = next
          t.style.setProperty('--qz', String(z))
        }
        qzRef.current = z
        setQz(z)
      },
      canStart: () => !!window.matchMedia && window.matchMedia(PHONE_Q).matches,
      /* the pinned row's browser follow is held while the fingers move (the fix round's read, finding 1): the table's
         stretch grows the scroll box's range while its scroll stands still, so the follow — the scroll over the range —
         slid the row short of its columns; nothing scrolls mid-pinch, so the held row is right, and it follows again after */
      onStart: () => {
        cancelColDrag.current?.()
        const a = document.querySelector<HTMLElement>('#page-quals .qfixed-anim')
        if (a) a.style.animationPlayState = 'paused'
        document.querySelector('#page-quals .qfixed')?.classList.add('q-pinching')
        qPinchShow(tblRef.current?.tHead)   /* the pinned copy takes the pinch's rule from the pinch's first frame (D1870) */
        qPinchingRef.current = true
      },
      /* (called with the stretch already taken off, before the zoom is written: the row is measured at rest; a new zoom
         measures it again through the mirror effect's own `qzEff`) */
      onEnd: () => {
        const a = document.querySelector<HTMLElement>('#page-quals .qfixed-anim')
        if (a) a.style.animationPlayState = ''
        const fixedRow = document.querySelector<HTMLElement>('#page-quals .qfixed')
        if (fixedRow) { fixedRow.classList.remove('q-pinching'); fixedRow.style.visibility = '' }
        qPinchingRef.current = false
        qRepinRef.current()
        qHoldShown(fixedRow)
      },
      /* THE HEADING ROW AND THE NAME COLUMN STAY PINNED AND LINED UP WHILE THE FINGERS MOVE (D1110; [QUALS-PINCH-MID], the
         pinch walk of 30 Oct 26 — part-way down, a pinch out opened an empty band between the pinned heading row and the
         shrinking table, and a pinch in carried the name column off the left edge with the stretched picture, both until
         the lift). The Leave War's answer to the same two (D1287, D1288), the app's one pinch body:
         · the page scrolls with the pinch as far as the lift's scroll would take it, so the table's top and the bars above
           it move together and no band opens (`scrollPage`, which rides `edges`: the picture never floats down or right
           of where the lift's scroll can bring it back);
         · the name cells are held at the table's left edge, growing and shrinking about it; the heading row's cells
           follow the rows down but never rise over the bars above them, its name heading held at the left (`pin`);
         · the pinned heading row's copy under the top bar: its days stretch with the table (`also` — the code read's
           finding 7: its box keeps the table's edges and clips them sideways, the fix round's finding 2), its still copy of
           the name heading grows from its own corner, held at the left (`alsoTL`); while the fingers are down its box lets
           them grow down and is see-through under a shrunken row (05-quals.css `.qfixed.q-pinching`). */
      edges: true,
      scrollPage: true,
      pin: () => {
        const t = tblRef.current
        if (!t) return []
        const out: { el: HTMLElement; x: boolean; y: boolean | 'up' }[] = []
        for (const th of t.querySelectorAll<HTMLElement>(':scope > thead th')) out.push({ el: th, x: th.dataset.sort === 'cs', y: 'up' })
        for (const td of t.querySelectorAll<HTMLElement>(':scope > tbody td.qname')) out.push({ el: td, x: true, y: false })
        return out
      },
      /* the pinned block's corner: the table's left edge (the wrap's — the name column's place at rest) and the heading
         row's top */
      pinAt: () => ({
        x: wrapRef.current?.getBoundingClientRect().left ?? 0,
        y: tblRef.current?.tHead?.getBoundingClientRect().top ?? 0,
      }),
      also: () => [...document.querySelectorAll<HTMLElement>('#page-quals .qfixed > .qfixed-scroll')],
      alsoTL: () => [...document.querySelectorAll<HTMLElement>('#page-quals .qfixed > .qfixed-frozen')],
    })
  }, [])

  /* THE FROZEN HEADER — the same fixed-mirror mechanism Leave War uses
     (src/leavewar/ui/Matrix.tsx), and for the same reason. `.qwrap` scrolls the
     table SIDEWAYS (overflow-x), which makes IT the sticky scrollport — but the
     PAGE owns the vertical scroll, so the `position:sticky;top:0` already on the
     thead pins nothing (its scrollport never moves vertically; there is no CSS
     that scrolls one axis here and lets a descendant stick to the page's other
     axis). Instead a fixed MIRROR of the header row appears the moment the real
     header slides under the app top bar, pinned just below it, and disappears
     when it comes back. The "Assigned pilots · N" group row is NOT mirrored
     (owner, 30 Aug 26) — it scrolls away with its rows. The mirror is its own tiny horizontal scroller
     kept in lockstep with the grid (onXScroll above), so the frozen callsign
     column's own sticky-left keeps working inside it. Desktop AND phone (owner,
     29 Aug 26 — "freeze like the leave war top bar … on desktop and mobile").
     jsdom has no layout, so a 0-height header never activates it there. */
  // eslint-disable-next-line react-doctor/effect-needs-cleanup -- every cell watchCells observes is on the one ResizeObserver this effect's cleanup disconnects
  useEffect(() => {
    stuckRef.current = null; setStuck(null)
    if (typeof window.matchMedia !== 'function') return
    /* the row is unpinned, or pinned anew, only where it differs from the one already set (a set to the same is no redraw) */
    const unstick = (now = false) => {
      if (!stuckRef.current) return
      stuckRef.current = null
      if (now) flushSync(() => setStuck(null)); else setStuck(null)
    }
    /* `force` re-measures the pinned widths even while already stuck. A plain
       scroll keeps them (cheap, and they don't change as you scroll), but a
       rotate/resize changes EVERY column width — without a fresh measurement the
       mirror kept the old orientation's widths until a scroll un-stuck and
       re-pinned it (owner, 30 Aug 26 — flipping the phone left the frozen bar cut
       off to the portrait view "to fix it I need to scroll up then back down"). */
    const pin = (force: boolean, now = false) => {
      const head = tblRef.current?.tHead
      if (!head) { unstick(); return }
      const r = head.getBoundingClientRect()
      if (r.height === 0) return // jsdom, or not laid out yet — never activate
      /* the app top bar stays pinned (sticky, z-index 60), so "the top" is its
         LOWER edge: the mirror freezes there the instant the real header would
         slide under it. Read as the bar's height (`barFoot`), so it is right whatever the bar wrapped to. */
      const topEdge = barFoot()
      /* WHILE THE FINGERS ARE DOWN THE PINNED ROW STAYS AS IT WAS AT THE PINCH'S START (the code read of 31 Oct 26, finding
         1, and the fix rounds 2–3; D1110). Part-way down a pinch out scrolls the page up with the pinch (`scrollPage`) and a
         pinch that turns scrolls it down again: re-pinned mid-gesture the row stood at rest over the stretched table with
         widths measured off stretched cells (round 2's find); let go until the lift, no heading row stood under the top bar
         (round 3's). So while pinching nothing is mounted, unmounted or measured: a row frozen at the start stays, stretched
         by the pinch with the table, and is only hidden while the table's own heading row — held from rising, so drawn at
         its place or lower — is in sight below the top bar (two heading rows, never: the Leave War's D1288 picture), shown
         again the moment that row would pass under it. A row not frozen at the start never needs one: its own heading row,
         held from rising, never passes under the top bar. The lift settles it once, from rest (`qRepinRef`). */
      if (qPinchingRef.current) { qPinchShow(tblRef.current?.tHead); return }
      /* IN THE SAME FRAME (his D1789, 8 Nov 26 — [LW-FROZEN-BAR-GAP]): set as React state from this passive scroll listener,
       the change was drawn in a later task, after the browser had painted the scroll — for one or two frames the row stood
       half under the top bar with no pinned copy (or none at all). So when the row FLIPS — pinned or let go — the change is
       committed at once (`flushSync`) and painted with the scroll that caused it; a scroll of a row already pinned or
       already free sets nothing, and an effect's call (`now` false — React will not flush inside one) stays as it was. */
      /* THE BROWSER SHOWS IT (his D1870): the row is mounted wherever the heading is, and told where the page's scroll
         turns it on (`placeQ`); nothing flips here, so nothing is flushed */
      if (pinSda) {
        const box = document.querySelector<HTMLElement>('#page-quals .qfixed')
        if (box) placeQ(box, r.top, topEdge, force)
        now = false
      } else if (r.top >= topEdge) { unstick(now); return }
      /* measured here, in the listener, never inside a state updater; a plain scroll of a row already pinned measures nothing */
      if (stuckRef.current && !force) return
      /* never a stretched table measured, whoever asks (a cell's own box under a stretch is k times its width) */
      if (tblRef.current?.style.transform) return
      const wrap = wrapRef.current
      if (!wrap) return
      const wr = wrap.getBoundingClientRect()
      const cells = Array.from(head.querySelectorAll('tr:last-child > th')) as HTMLElement[]
      const cols = cells.map(c => c.getBoundingClientRect().width)
      if (cols.length === 0 || cols.some(w => !w)) return
      const next = { top: topEdge, left: wr.left, width: wr.width, cols }
      const wasUp = !!stuckRef.current
      stuckRef.current = next
      if (now && !wasUp) flushSync(() => setStuck(next)); else setStuck(next)
    }
    qRepinRef.current = () => pin(true)
    const onScroll = () => pin(false, true)
    /* a rotate/resize fires BEFORE iOS settles the new viewport, so an immediate
       read takes the OLD geometry — re-measure on the next two frames AND once
       more after a beat, forcing fresh widths each time. */
    let raf = 0
    let t: ReturnType<typeof setTimeout> | undefined
    const remeasure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => requestAnimationFrame(() => pin(true)))
      clearTimeout(t); t = setTimeout(() => pin(true), 300)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', remeasure)
    window.addEventListener('orientationchange', remeasure)
    window.visualViewport?.addEventListener('resize', remeasure)
    /* A COLUMN THAT CHANGES WIDTH WHILE THE ROW IS PINNED re-measures it (the D993 code read's F1): an undo of a rename or
       a remark, a change arriving from elsewhere, a scrollbar coming and going — none of them re-pins, and the browser's
       follow (D993) runs on the table's sideways range measured at the pin, so every heading would drift from its
       column by the change. The table's own box and its scroll box are watched; a change of either re-pins with fresh
       widths, which sets the travel again (the layout effect below). AND THE REAL HEADING CELLS ([QUALS-PINNED-COLS-REFLOW],
       30 Oct 26): a column that changes width INSIDE a table of the same width (the browser sharing the same total out
       again — a desktop wider than the table's least width) moved neither box, so each pinned heading kept its old width
       until the next pin. Each cell of the heading row is watched as well. (A guard that kept the old state when nothing
       had moved was tried and taken out: its break test showed it changed nothing a person sees.) The table is an innerHTML string drawn again on every
       change of the store (an Undo, a rename — the very changes that reflow a column), which puts NEW heading cells in
       place of the watched ones: `watchCells` swaps the watch onto them, here and after each redraw (the effect below,
       on `tableInner`). */
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => pin(true)) : null
    let watched: Element[] = []
    const watchCells = () => {
      if (!ro) return
      for (const th of watched) ro.unobserve(th)
      watched = Array.from(tblRef.current?.tHead?.querySelectorAll('tr:last-child > th') ?? [])
      for (const th of watched) ro.observe(th)
    }
    watchCellsRef.current = watchCells
    if (ro) {
      if (tblRef.current) ro.observe(tblRef.current)
      if (wrapRef.current) ro.observe(wrapRef.current)
      watchCells()
    }
    /* SOMETHING ABOVE THE TABLE GROWS OR SHRINKS WITH NO SCROLL (his D1870's loose end: a fold, a band) — or the top bar's
       foot moves (the "Not saved" band, D587): where the page's scroll turns the pinned heading on, and its top, would be
       stale until the next scroll. The page's own height and the top bar's are watched — heights only — and a change
       re-pins. The first height is read as the watch is set up, not at its first report a frame later: set up afresh (a
       view switched, editing begun), a watch whose first report already held a block put in that same frame would never
       see it as a change (as the Leave War's, Matrix.tsx). */
    const heights = new Map<Element, number>()
    const hOf = (el: Element) => el.getBoundingClientRect().height
    const moved = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
      let changed = false
      for (const e of entries) {
        const h = hOf(e.target)
        if (heights.get(e.target) !== h) changed = true
        heights.set(e.target, h)
      }
      if (changed) pin(true)
    }) : null
    const bar = document.querySelector('.topbar')
    if (moved) {
      heights.set(document.body, hOf(document.body)); moved.observe(document.body)
      if (bar) { heights.set(bar, hOf(bar)); moved.observe(bar) }
    }
    /* the setup's own pin takes the ordinary route: React refuses a flush inside an effect (Astra's code read of 8 Nov 26) */
    pin(false)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', remeasure)
      window.removeEventListener('orientationchange', remeasure)
      window.visualViewport?.removeEventListener('resize', remeasure)
      ro?.disconnect()
      moved?.disconnect()
      if (watchCellsRef.current === watchCells) watchCellsRef.current = null
      qRepinRef.current = () => {}
      cancelAnimationFrame(raf); clearTimeout(t)
    }
    /* re-measure (drop the stuck bar so the next scroll re-pins with fresh
       widths) whenever the column set, the view, the filter, or either edit mode
       could have changed a column's width or the header's own markup. */
  }, [cols, qSeatView, qSearch, qEditing, qualsEdit, qzEff, pinSda])
  /* the table drawn again (a change of the store, a sort, an armed delete) put new heading cells in place: the watch moves
     onto them ([QUALS-PINNED-COLS-REFLOW]). Declared after the effect that makes the watch, so on a first draw it exists. */
  useEffect(() => { watchCellsRef.current?.() }, [tableInner])

  /* start the mirror at the grid's current sideways position the instant it
     mounts, so its first painted frame is already in step (Leave War's own
     on-show sync); from then on onXScroll keeps the two locked. A LAYOUT effect,
     which runs before the browser paints the new bar: as a plain effect it ran
     after, so a table scrolled sideways showed its first columns for one frame
     and then jumped — the fault the owner filmed on the Leave War's frozen bar
     (23 Sep 26), which is the same mechanism. Pinned by "the frozen header is in
     step with the table on the first frame it shows" (e2e/geometry.spec.ts). */
  useLayoutEffect(() => {
    const m = mirrorRef.current, w = wrapRef.current
    if (!stuck || !m || !w) return
    /* the freshly mounted copy learns where the page's scroll turns it on before its first frame (D1870) */
    const qbox = m.parentElement, qhead = tblRef.current?.tHead
    if (pinSda && qbox && qhead) { placeQ(qbox, qhead.getBoundingClientRect().top, stuck.top); qHoldShown(qbox) }
    if (sdaActive) {
      /* the browser's follow (D993): the row's table runs from 0 to minus the table's whole sideways travel across the
         scroll's range, so the travel is told it here, measured whenever the row is pinned or re-measured (a rotate) */
      /* in the row's own pixels: a zoomed row's travel is drawn at its zoom (D1110) */
      m.style.setProperty('--qx-max', String(Math.max(0, w.scrollWidth - w.clientWidth) / qzEffRef.current))
      /* ...and the row is held where the table is until the browser has STARTED the animation: one created this frame
         is not applied on it, so a table scrolled sideways would flash its first columns (the Leave War's lesson,
         measured there). The hold is the animation's own value at this scroll; once it runs it outranks the inline
         style, and the hold is dropped. */
      const anim = m.querySelector<HTMLElement>('.qfixed-anim')
      const run = anim?.getAnimations?.()[0]
      if (anim && run) {
        anim.style.transform = `translateX(${-w.scrollLeft / qzEffRef.current}px)`
        run.ready.then(() => { anim.style.transform = '' }, () => { anim.style.transform = '' })
      }
    } else m.scrollLeft = w.scrollLeft
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stuck])

  /* THE LANDING FLASH, in the SAME commit as the reorder (one lift, every drag
     — src/ui/lift.ts). The drop runs from a native document pointerup, so the
     setCols above is BATCHED: a rect read on the next line would measure the
     old order. A dep-list-free layout effect reads the key the drop left here
     and measures the column where it actually ended up — deliberately not a
     dep list (a frame late) and not a rAF (not ordered against React). The
     table's innerHTML is rebuilt by the re-render, so the moved heading is a
     NEW node; the column KEY is stable, which is what finds it. Its idle cost
     is one comparison per render. */
  useLayoutEffect(() => {
    const k = qLandRef.current
    if (!k) return
    qLandRef.current = null
    const w = wrapRef.current, tbl = tblRef.current
    const th = tbl?.querySelector<HTMLElement>(`th[data-col="${k}"]`)
    if (w && tbl && th) frameLand(qLiftRef.current, boxOf(w, tbl, th, w.scrollLeft, 'rect'))
    else frameLift(qLiftRef.current, null)   // nothing to flash: take the frame down
  })

  /* the export is what is on the screen: the same view, the same filter and
     the same sort order, so a printed LoX matches the one it was taken from.
     ALL mixes pilots and WSOs, so that view — and only that view — carries a
     Seat column, since the rows no longer say which is which. */
  const doExport = () => {
    const all = qSeatView === 'ALL'
    const head = [CALLSIGN_LABEL, 'Initials', 'Flight', ...(all ? ['Seat'] : []), 'CAT', ...cols.map(c => c.h)]
    const rows: any[][] = [head]
    qualsIds(qSeatView, qSort, qSearch).forEach(id => {
      const p = PEOPLE[id]
      rows.push([p.cs, p.initials || '', p.flight, ...(all ? [p.seat === 'FCP' ? 'Pilot' : p.pers ? 'Personnel' : 'WSO'] : []), p.pers ? '' : p.q,
        /* I, not Y, for the instructor mark — the CSV is what gets printed and
           passed around, so it has to carry the same three states the screen does.
           Personnel hold no qualifications, so every qual column is blank. */
        ...cols.map(c => p.pers ? '' : qualNA(p, c) ? '–' : p.quals[c.k] === 'I' ? 'I' : p.quals[c.k] ? 'Y' : '')])
    })
    exportCSV(loxCsvName(qSeatView), rows)
    /* same reason as the Inputs page's export: a phone shows nothing when a
       download lands, so the tap otherwise reads as dead */
    HOOKS.toast('CSV downloaded', 'ok')
  }

  return (
    <>
      <div className="qbar">
        {/* LOGIC'S PAIR ON BOTH PAGES (owner D1128, 21 Oct 26 — round 1 of the consistency look, "4 yes"): "✎ Edit" plain to
            start, "Done" in the bright blue while editing — as Logic's #lgEdit / #lgDone — in place of "Enable editing" (blue)
            and "Save changes" ("Save" on a phone, D937). What each does is unchanged: every tick is kept as it is made, and
            Done only ends editing (it still says "Quals saved"). */}
        <button className="abtn" id="qEdit" hidden={qEditing} onClick={() => setEditing(true)}><PenIcon />Edit</button>
        <button className="abtn primary" id="qSave" hidden={!qEditing}
          onClick={() => { setEditing(false); setQualsEdit(false); setArmDel(''); HOOKS.toast('Quals saved') }}>Done</button>
        {/* the second mode, inside edit mode and admin-only (owner, 5 Aug 26):
            which qualifications the LoX carries, and in which order. Off by
            default every time editing is switched on — reshaping the table is
            a deliberate act, not the state you land in to tick a box. */}
        {/* PLAIN GREY, BEFORE AND AFTER IT IS PRESSED (owner D1129, 21 Oct 26 — round 2 of the consistency look): it
            was blue while it was the thing to press (his 5 Aug 26 rule), which put two bright-blue buttons side by
            side once "Done" took the blue (D1128) — neither read as the way out. Now "Done" is the one blue; this
            button reads "Edit quals" to start and "✕ Edit quals" once you are inside the mode, plain both times. */}
        {admin && qEditing &&
          <button className="abtn" id="qEditQuals"
            aria-pressed={qualsEdit}
            onClick={() => { setQualsEdit(v => !v); setArmDel('') }}>{qualsEdit ? '✕ Edit quals' : 'Edit quals'}</button>}
        {/* ONE ROW, AT 36 (owner D935, 16 Oct 26 — built as drawn; the design guide §3, "A page's controls are one
            row", D926). The date box that stood here is gone: nothing ever read it (a copy of the original app's
            static box). On a phone the row runs out of room, so Export keeps its place and takes the shorter word —
            its full words stay its name for a screen reader (as Logic's "Reset all", D936; the Inputs list's dates
            button, D910); the filter takes what is left of the row (05-quals.css). */}
        <button className="abtn" id="qExport" onClick={doExport}>
          <span className="qx-long">Export to Excel</span><span className="qx-short" aria-hidden="true">Export</span></button>
        {/* Enable editing and Export stay up here (owner, 15 Aug 26); the View
            switch moved down to sit directly above the table it filters. */}
        <div className="grow"></div>
        {/* eslint-disable-next-line react-doctor/no-placeholder-only-field -- every search box in the app is drawn as the week's, its words inside the box beside the magnifier (owner D1127, 21 Oct 26); a screen reader reads its name from aria-label */}
        <div className="searchbox"><SrchIcon /><input id="qFilter" aria-label="Filter people" placeholder="filter" value={qSearch} onChange={e => setQSearch(e.target.value)} /></div>
      </div>
      {/* only while the mode is on: adding a qualification, and the sentence
          that says what the headings do while it is on. Both live here rather
          than in the qbar so the toolbar does not change width every time the
          mode is toggled. */}
      {canEditQuals() && <div className="qadd" id="qQualBar">
        {/* the words name the box (React Doctor no-placeholder-only-field, 6 Nov 26): a label tied to it, drawn as the span was */}
        <label className="lab" htmlFor="qNewQual">Add qualification</label>
        <input id="qNewQual" placeholder="e.g. LOW LEVEL" maxLength={14} style={{ width: 150 }}
          value={newQual} onChange={e => setNewQual(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') addQual() }} />
        <button className="abtn primary" id="qAddQualBtn" onClick={addQual}>Add</button>
        <span className="qhint">Drag a heading to move its column · ✕ takes one off the LoX ·
          removing a column never changes who holds what</span>
      </div>}
      {/* NO PARAGRAPH UNDER THE ROW (owner D935, 16 Oct 26 — "Similar to a LoX and integrated with the board…", with its
          links "Add qualifications" · "Set which quals your squadron uses" · "Admin page", deleted whole; D930: every
          word asked whether it is needed at all). What it said, the page shows: a ✓ is a held qualification, a cell
          toggles in edit mode, the CAT is the puck's chip colour. Of its links only the first did anything — it opened
          the Admin page, which its own tab opens; the other two were never wired. Archive, restore and delete live on
          Admin → Users (D310). */}
      {/* the seat view + Add person, right above the table (owner, 15 Aug 26).
          The four seat buttons keep their ids so every caller and test that
          reaches them by #qViewP etc is unchanged; they read as one segmented
          control here rather than loose chips in the toolbar. "+ Add person" is
          admin-only and takes him to Admin → Users with New person chosen — the
          one door for a new person (D217). */}
      <div className="qtablehead">
        <span className="seglab">Viewing</span>
        <div className="segview" role="group" aria-label="Which people to show">
          <button id="qViewP" className={qSeatView === 'FCP' ? 'on' : ''} aria-pressed={qSeatView === 'FCP'} onClick={() => setSeat('FCP')}>Pilots</button>
          <button id="qViewW" className={qSeatView === 'RCP' ? 'on' : ''} aria-pressed={qSeatView === 'RCP'} onClick={() => setSeat('RCP')}>WSOs</button>
          <button id="qViewG" className={qSeatView === 'GND' ? 'on' : ''} aria-pressed={qSeatView === 'GND'} onClick={() => setSeat('GND')}>Personnel</button>
          <button id="qViewA" className={qSeatView === 'ALL' ? 'on' : ''} aria-pressed={qSeatView === 'ALL'} onClick={() => setSeat('ALL')}>All</button>
        </div>
        <div className="grow"></div>
        {/* (no mark: the page door asks by itself, as at every page change — but nothing of two boxes can be open on Quals, so in
            practice it never asks; his D3446, card 156 part 3: "It never asks" — named for his look in the G1-5 report: R9) */}
        {admin && <button className="abtn" id="qAddToggle" title="Add a new person on Admin → Users"
          onClick={() => openAdminUsers({ newPerson: true })}>+ Add person</button>}
      </div>
      {/* D284 (26 Sep 26): he's back — restored, or his account enabled — and the admin is asked to check his quals and
          CAT, with a way straight to his row; lined up with the table (D294 (3)). It changes nothing. */}
      {/* round 1, Fable F15: a man archived again before the tap is not prompted */}
      {/* …and on his own squadron's page alone: on another's, "Check his quals" had no row of his to go to, and spent the
          reminder (the full check, 27 Dec 26) */}
      {admin && BACKPROMPT.filter(id => PEOPLE[id] && !PEOPLE[id].deleted && !PEOPLE[id].archived && (homeOn(id, todayIso()) ?? qualsPageUnit()) === qualsPageUnit()).map(id => (
        <div className="back-prompt" key={id} data-testid={`back-${id}`}>
          <span><b>{PEOPLE[id].cs} is back</b> — quals and CAT as he left them.</span>
          <button className="abtn primary" data-back-check={id} onClick={() => checkBack(id)}>Check his quals</button>
          <button className="abtn" data-back-later={id} onClick={() => { clearBack(id); notify() }}>Later</button>
        </div>
      ))}
      <div className={'qwrap' + (sdaActive ? ' q-sda' : '')} ref={wrapRef}>
        <table className={'qtbl' + (qEditing ? ' editing' : '') + (canEditQuals() ? ' qediting' : '')} id="qtbl" ref={tblRef}
          style={{ ['--qz' as any]: qz }}
          dangerouslySetInnerHTML={tableInner} />
        {/* THE LIFT FRAME (owner, 6 Sep 26): one box round a picked-up column,
            and the flash where it lands — src/ui/lift.ts. Inside the scroll
            wrap so it travels with the table sideways; a constant className, so
            React never touches it after mount and the drag machine's classes
            survive every re-render the table has. */}
        <div className="lift-frame" data-testid="qlift-frame" aria-hidden="true" ref={qLiftRef} />
      </div>
      {/* THE FROZEN HEADER MIRROR (see the effect above). A fixed clone of the
          heading row + the group row, pinned just under the app top bar while the
          real header is scrolled past. Its own horizontal scroller (.qfixed-scroll)
          tracks the grid, so the callsign column's sticky-left freezes inside it
          too. It reuses qualsHead / qualsGrpRow so there is ONE source for the
          heading markup; a colgroup of the live-measured widths (table-layout:fixed)
          lands each column exactly over the grid's. aria-hidden — the real table
          under it stays the single accessible/interactive copy — except that a
          click on a heading still sorts, so the frozen bar is usable while scrolled,
          and in Edit quals a heading pressed here drags its column as the table's own
          does ([QUALS-PINNED-HEAD-NO-DRAG], 11 Nov 26 — `pinnedDrag`, above), and its ✕ removes the column through the
          table's own `delQual`, a column the rules read asking first ([QUALS-PINNED-X-DEAD], 23 Dec 26: the ✕ was drawn
          here and a press on it did nothing). */}
      {stuck && (
        // eslint-disable-next-line react-doctor/click-events-have-key-events, react-doctor/no-static-element-interactions -- a picture of the heading row, hidden from a screen reader (aria-hidden on its tables): the keyboard sorts from the table's own headings under it, which stay the one interactive copy; a press here is the finger's shortcut while the table is scrolled
        <div className={'qfixed' + (pinSda ? ' q-psda' : '')} data-testid="qsticky-head"
          style={{ top: stuck.top, left: stuck.left, width: stuck.width }}
          onPointerDown={e => pinnedDrag.current?.down(e.nativeEvent)}
          onPointerMove={e => pinnedDrag.current?.move(e.nativeEvent)}
          onClick={e => {
            const del = (e.target as HTMLElement).closest?.('[data-del]') as HTMLElement | null
            if (del && canEditQuals()) { delQual(del.dataset.del!, e.nativeEvent.timeStamp); return }
            const th = (e.target as HTMLElement).closest?.('th[data-sort]') as HTMLElement | null
            if (th) { const key = th.dataset.sort!; setSort(s => ({ key, dir: s.key === key ? -s.dir : 1 })) }
          }}>
          <div className={'qfixed-scroll' + (sdaActive ? ' qfixed-track' : '')} ref={mirrorRef}>
            <table className={'qtbl' + (qEditing ? ' editing' : '') + (canEditQuals() ? ' qediting' : '') + (sdaActive ? ' qfixed-anim' : '')}
              style={{ tableLayout: 'fixed', width: stuck.cols.reduce((a, b) => a + b, 0) / qzEff, minWidth: 0, ['--qz' as any]: qz }}
              aria-hidden="true"
              dangerouslySetInnerHTML={pinnedInner} />
          </div>
          {/* THE CALLSIGN HEADING, PINNED OVER THE LEFT. With the browser's follow (D993) a table moved by a transform
              cannot keep its heading's sticky-left, so a copy of the row, clipped to the callsign column's width, stands
              still over the left while the moving row passes under it — the Leave War's frozen copy (`.mxfixed-frozen`).
              A press on it sorts, as on the moving row (the bar's own click handler).
              AND WITHOUT IT TOO ([QUALS-PINCH-NOSDA-HEAD], the night of 6 Nov 26 — the Leave War's answer, D1287): there
              the moving row's own sticky name heading stood still at rest, but mid-pinch in it was stretched with the row
              and carried left of the table's edge until the lift — on any phone whose browser has no scroll-driven
              animations (an iPhone before iOS 26). The copy is drawn in both paths, held at the left while the fingers
              move (the pinch's `alsoTL`), and the row's own name heading hides while pinching (05-quals.css
              `.qfixed.q-pinching`); at rest it covers that heading where it already stands. */}
          {/* one pixel past the column: the line between it and the next heading is drawn across their boundary, and
              cut at it the still copy kept only its left half (the code read's F3) — the pixel past is the next
              heading's own edge, on the same background */}
          <div className="qfixed-frozen" aria-hidden="true" style={{ width: stuck.cols[0] + 1 }}>
            <table className={'qtbl' + (qEditing ? ' editing' : '') + (canEditQuals() ? ' qediting' : '')}
              style={{ tableLayout: 'fixed', width: stuck.cols.reduce((a, b) => a + b, 0) / qzEff, minWidth: 0, ['--qz' as any]: qz }}
              dangerouslySetInnerHTML={pinnedInner} />
          </div>
        </div>
      )}
      {/* The Archived section, its Restore, "Restore as" and the archived man's rename moved to Admin → Users
          ([ONE-DOOR], owner D310, 27 Sep 26 — one door for a person's whole state; ui/UsersPanel.tsx ArchivedRow). */}
    </>
  )
}

/* WHERE THE TOP BAR'S FOOT STANDS (his recording of 8 Nov 26, 14:31 — [LW-PIN-LAST-FRAME]): the app's top bar is pinned to
   the top of the screen (sticky, top 0), so its foot is its own height — and that is what is read, never where the bar
   happens to stand. A flick to the page's foot on his iPhone bounced the page, the bounce carried the bar off screen for a
   moment, and a re-measure in that moment (Safari's toolbar folding away sends a screen-size change) put the pinned row
   up where the bar then stood: under the bar, the row missing until a later re-measure. A taller bar (it wraps, or the
   "Not saved" band along its foot, D587) is still read, as its height. */
function barFoot() { return document.querySelector('.topbar')?.getBoundingClientRect().height ?? 0 }
/* — the pinned copy's two helpers (D1870), kept outside the component: they read only the page, so no effect depends on them — */
/* where the page's scroll turns the copy on (`--lwy-s`) and whether it is up — `up` gives it taps and its shadow, and a
   copy not up is `inert`, out of the focus order and of what a screen reader reads (D1870's loose end 1); on the copy's
   own box only, and only when it changes.
   A FORCED RE-MEASURE ALWAYS HANDS THE BROWSER A NEW POINT (the walk of 8 Nov 26, walker L's scenario 22): a desktop
   window made narrower, or a phone turned sideways and back, and the copy showed about 37px early, over the buttons above
   the grid, until a reload. The browser works the point out against the page as it stands when the value changes —
   during a resize, a page still settling — and the re-measure 300 ms later, once it had settled, wrote the same value
   again, which the browser takes as no change. So a forced re-measure (a resize, a turn, a height change) that finds
   the value unchanged writes it a hundredth of a pixel off, and the next one writes it back: the browser works it out
   afresh each time, and nobody can see a hundredth of a pixel. A scroll's own re-measure writes only a change. */
/* A COPY THAT IS UP IS HELD SHOWN UNTIL THE BROWSER RUNS ITS SHOWING STEP (the fresh Opus code read of 8 Nov 26, finding 1 —
   [LW-PIN-LAST-FRAME]): a step the browser makes afresh — at a pinch's lift, when the pinching rule's `animation: none`
   comes off, or when the copy is mounted afresh — is not applied in the frame it is made in (the sideways follow's
   lesson, its twin in the Leave War's Matrix), so the copy stood at its hidden opacity for one to four frames with the row already under the
   bar. The hold is an inline opacity that follows whether the copy is up — the measure keeps it so while the hold
   lasts, since a desktop zoom's lift measures the row before the page has moved to it — and the running step outranks
   it; it is dropped once the step runs. */
function qHoldShown(box: HTMLElement | null | undefined) {
  if (!box) return
  const step = box.getAnimations?.().find(a => (a as CSSAnimation).animationName === 'qy-show')
  if (!step || (!step.pending && step.currentTime !== null)) return
  box.dataset.hold = '1'
  box.style.opacity = box.classList.contains('up') ? '1' : ''
  const free = () => { delete box.dataset.hold; box.style.opacity = '' }
  step.ready.then(free, free)
}
function placeQ(box: HTMLElement, rowTop: number, topEdge: number, force = false) {
  const v = Math.max(0, Math.round((window.scrollY + rowTop - topEdge) * 10) / 10)
  const s = String(force && box.dataset.s === String(v) ? Math.round((v + 0.01) * 100) / 100 : v)
  if (box.dataset.s !== s) { box.dataset.s = s; box.style.setProperty('--lwy-s', s) }
  const up = rowTop < topEdge
  box.classList.toggle('up', up)
  if (box.dataset.hold) box.style.opacity = up ? '1' : ''
  if (box.inert === up) box.inert = !up
}
/* WHILE THE FINGERS PINCH the copy is shown by the pinch's own rule (D1110; `pin` below): hidden while the table's own
   heading — held from rising — is in sight below the top bar. The pinch's start applies it at once: the always-mounted
   copy is off the scroll's animation while pinching (05-quals.css `.qfixed.q-psda.q-pinching`), so a copy not up would
   otherwise stand over the table until the first scroll. */
function qPinchShow(head: HTMLTableSectionElement | null | undefined) {
  const box = document.querySelector<HTMLElement>('#page-quals .qfixed')
  if (!box || !head) return
  const topEdge = barFoot()
  const ownTop = head.querySelector('th')?.getBoundingClientRect().top ?? head.getBoundingClientRect().top
  box.style.visibility = ownTop >= topEdge ? 'hidden' : ''
}
