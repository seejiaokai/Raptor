// THE TAP LIST — every record on one person's day ([ARCH-STACK] step 4,
// design §25 OA10-001, catalogue build rule 2, owner comp
// docs/img/step4-multi-record-box.png).
//
// A day can hold several records at once — morning LL beside afternoon OIL,
// leave during a course, a worked morning beside an afternoon bid, a refused
// bid kept as history, a "your bid was replaced" notice. The box shows ONE
// main code plus a corner mark (grey `+n`, amber `!`); tapping it opens this
// list, one line per record, each with ITS OWN actions, so no record can ever
// hide under another. What each line may do is the store's own permission
// check — the buttons are only offered where it would succeed.
import { useEffect, useRef, useState, type ReactElement } from 'react'
import { INPUTS, remarksShown, remarksTyped } from '../../engine/inputs'
import { warInputs, type WarInput } from '../absences'
import { canDecide, canEditRow, codeInWords, codeOf, displayCell, tooManyFiles, type Period, type Role } from '../engine'
import { AM, FULL, isLeaveCode, offWar, PM, portionOf, type Contrib, type DayView, type Win } from '../engine/dayview'
import { creditWorthText } from '../engine/credit'
import { creditGiver, type Half, type NoticeRec, type RequestRec } from '../engine/warrecs'
import { ackReplacement, getState, canBidOn,ownPendingOnClosedDay, changeAbsenceById, clearRecordById, decideRequestById, defaultAwardHalf, editAward, movableRecords, oilOnDay, recordsAt, setRequestWords, type OilShown } from '../state/store'
import { bidHeldWhy, docGet, openInputDocs, openRequestDocs, replacedCarry, rowDocIds } from '../sync'
import { setLeaveRemarks } from '../../ui/inputedit'
import { KeepWhole } from '../../ui/KeepWhole'
import { EntryBox } from './BidBits'
import { LEAVE_WORDS_REFUSED, LeaveWords, ReqWordsRows, type FlushRef } from './ReqWords'
import { draftOf, patchOf, runEnd, type ReqDraft } from './reqdraft'
import { DecideMark, DeleteChip, MoveChip } from './SheetActions'
import { decideLook } from './bidhelpers'
import { aloneWhy } from './decidedwords'
import { eatSecondTap } from './gridguard'
import { Sheet, SheetX } from './Sheet'
import { changedBoxes } from './sheetcount'
import { askSheet, sheetCountAsks } from './sheetask'
import { PlacedOne } from './PlacedLine'
import { placedFacts } from './placedfacts'
import { dayLabel, enteredDay, shortDate } from './dates'   // one body for the day's list and the one-day sheets ([LW-ISO-DATES])
import { halfWord } from './awardwords'
import { HalfPick } from './CreditForm'
import './bidpicker.css'

const hhmm = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`
const same = (a: Win, b: Win) => a[0] === b[0] && a[1] === b[1]
function partOf(w: Win): string {
  if (same(w, FULL)) return ''
  /* AM / PM, his D1525 (30 Oct 26): the half a line names beside its box, and after a code in a sentence */
  if (same(w, AM)) return 'AM'
  if (same(w, PM)) return 'PM'
  return `${hhmm(w[0])}–${hhmm(w[1])}`
}
/* What a line CALLS a record: the arrows for a half day, a trailing star when
   the app put it there, and the medical markers in the owner's own short form
   — one body, `displayCell`, shared with the grid. `ATT C` keeps its space
   here because a line has room for it where a 2-character box does not. */
const shown = (code: string, auto = false) => {
  const d = displayCell(code, auto)
  return d.replace(/\bC\b/, 'ATT C').replace(/\bB\b/, 'ATT B')
}
/* A code inside a SENTENCE (his D1525): the box's letters, then its half as AM / PM — "LL (AM)" — never the arrows
   `displayCell` gives a box ("<LL"); ATT C keeps its space here, as `shown` gives it */
const inWords = (code: string) => codeInWords(code).replace(/^C\b/, 'ATT C').replace(/^B\b/, 'ATT B')
/* the catalogue's words for a code, without repeating the code itself
   (a medical's label is "medical — ATT C") */
const nameOf = (code: string) => {
  const bare = code.replace(/\*/g, '')
  const lab = codeOf(bare)?.label ?? ''
  return lab.split(' — ').filter(part => part !== shown(bare)).join(' — ')
}

/* ROUND 3 OF THE DAY'S LIST (his D1315, D1327–D1330; drawn by scripts/handpass/lw-twoday-look.mjs): each entry leads with
   its code drawn as its coloured box, as the grid draws it (D1327) — its kind's colour, its fill (approved filled, pending
   hollow, refused struck), its half (the morning the top, the afternoon the bottom), the Inputs page's edge — and beside it
   only what the box does not say: its half, its state, and where an entry filed on the Inputs page is changed (D1328),
   never the kind's long description, which the Legend holds. */
/* the half its window takes, as the grid's box reads it (`portionOf` — matrixrowparts.ts placeOf): a leave with set hours
   inside one half is drawn in that half, where the two exact preset windows alone used to be (the fix round of pull
   request 875, an old fault — Opus 6) */
const placeOfWin = (w: Win): 'whole' | 'top' | 'bot' => { const p = portionOf(w); return p === 'am' ? 'top' : p === 'pm' ? 'bot' : 'whole' }
/* A LEAVE'S TYPED HOURS (his D2968): across noon its `win` is the half its length makes it and `wins` the hours he typed —
   what its line says and where it stands in the list; anything else, the one window it has */
const typedOf = (c: Contrib): Win => (c.kind === 'absence' && isLeaveCode(c.code) && c.wins?.length === 1 ? c.wins[0]! : c.win)
const fillOf = (c: Contrib): 'a' | 'w' | 'r' => (c.kind === 'request' ? (c.state === 'refused' ? 'r' : 'w') : 'a')
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
/** "Morning · approved", "Pending", "09:00–12:00 · change it on the Inputs page" */
const said = (part: string, state: string) => cap([part, state].filter(Boolean).join(' · '))

/* EACH ENTRY KEEPS ITS PLACE WHILE THE LIST IS OPEN. A place: the entry standing in it, or the last that did */
interface Place { entry: Contrib; here: boolean }
/** The places after a change: an entry still there keeps its own, one that Undo or Redo brings back takes its old one, and what comes as another
 *  goes takes the place left (a leave refused, sent back or approved is another record under a new id). Anything else that joins goes last,
 *  so nothing moves under a finger. */
function keepPlaces(was: readonly Place[], now: readonly Contrib[]): readonly Place[] {
  const next = was.map((p): Place => {
    const c = now.find(x => x.id === p.entry.id)
    return !c ? (p.here ? { ...p, here: false } : p) : p.here && p.entry === c ? p : { entry: c, here: true }
  })
  const left = next.filter((p, i) => was[i]!.here && !p.here)
  for (const entry of now.filter(c => !was.some(p => p.entry.id === c.id))) {
    const p = left.shift()
    if (p) next[next.indexOf(p)] = { entry, here: true }
    else next.push({ entry, here: true })
  }
  return next.length === was.length && next.every((p, i) => p === was[i]) ? was : next
}

/** A pending or refused bid's own Remarks and Document row in the list — the bid windows' one row, saved onto the bid as it
 *  changes (the box when it is left or Enter pressed), one `lw.reqmeta` each (setRequestWords) */
function BidWords({ personId, date, rec, onDone, flushRef }: { personId: string; date: string; rec: RequestRec; onDone: (fn: () => boolean | string | null | number) => void; flushRef?: FlushRef }) {
  const [edit, setEdit] = useState<ReqDraft | null>(null)
  const held = draftOf(rec)
  /* words typed and not yet saved go with the list's closing (the bid window's fresh read, 5) — and before an action on
     this entry (round 3's FULL check: an iPhone tap on a button leaves the box focused, so no blur saves them first) */
  const pending = useRef<(() => void) | null>(null)
  useEffect(() => () => { pending.current?.() }, [])
  useEffect(() => {
    if (!flushRef) return
    const flush = () => { const p = pending.current; pending.current = null; if (p) { p(); setEdit(null) } }
    flushRef.current = flush
    return () => { if (flushRef.current === flush) flushRef.current = null }
  }, [flushRef])
  return (
    <ReqWordsRows compact testPrefix={`dl-${rec.id}`} value={edit ?? held} start={date} end={runEnd(personId, date, rec)} who={{ personId, code: rec.code }}
      onChange={(next, how) => {
        if (how === 'type') {
          const p = patchOf(held, next)
          pending.current = p ? () => { setRequestWords(personId, date, rec.id, p) } : null
          return setEdit(next)
        }
        pending.current = null
        /* D4338: a new file past 20 saves nothing (the store's own answer); the remark typed with it stays in the box */
        const rest = tooManyFiles(held.docIds, next.docIds) ? { ...next, docIds: held.docIds } : null
        const later = rest && patchOf(held, rest)
        if (later) pending.current = () => { setRequestWords(personId, date, rec.id, later) }
        setEdit(later ? rest : null)
        const patch = patchOf(held, next)
        if (patch) onDone(() => setRequestWords(personId, date, rec.id, patch))
      }} />
  )
}
/* the schedule's inputs as the war reads them — typed once at the Leave War's edge (absences.ts warInputs) */
const inputRows = (): readonly WarInput[] => warInputs()
/** an entry's remarks and documents, read only — what the Inputs page holds for one filed there (D1315), or another man's:
 *  the typed words as every screen prints them, the "till <date>" after them (D948) — nothing where none were typed */
function readOnly(id: string, row: Pick<WarInput, 'remarks' | 'docId' | 'docIds'>, raw = false): ReactElement | null {
  const words = raw ? String(row.remarks ?? '').trim() : remarksTyped(row.remarks, row) ? remarksShown(row) : ''
  const docs = rowDocIds(row)
  if (!words && !docs.length) return null
  return (
    <div className="bidsheet-row dl-ro" data-testid={`dl-ro-${id}`}>
      {words && <span className="dl-ro-words">“{words}”</span>}
      {/* every document chip on the war opens the document, read only (M4 — the spec's reading 8) */}
      {docs.map(d => <button key={d} type="button" className="docchip" onClick={() => openInputDocs(row)}><span className="docname">{docGet(d)?.name ?? 'document'}</span></button>)}
    </div>
  )
}

// eslint-disable-next-line react-doctor/no-giant-component -- the day's list draws every record of one day, each with its own rights and actions, from one read of the day; split, the order the entries keep (an action never moves one) would be worked out in two places
export function DayListSheet({
  personId, callsign, date, view, role, viewer, period, onMove, onClose, onHold, onRelease, note,
}: {
  personId: string
  callsign: string
  date: string
  view: DayView
  role: Role
  viewer: string | null
  period: Period
  /** Pick ONE record up into the grid's move mode (owner, D266 — "instead of date box it should also be the same move
   *  modality and I can choose what to move"): the matrix closes the list and carries exactly this record, by its id. */
  onMove?: (rec: { personId: string; date: string; id: string }) => void
  onClose: () => void
  /** the award editor is drawn: the grid keeps this list up until it is closed, whatever another line's press leaves on the
   *  day (G1-fix5 item 3 — Matrix.tsx `listHeld`) */
  onHold?: () => void
  /** the list has left the screen, for any reason (closed, its day emptied, another cell opened): the grid's hold goes
   *  with it (G1-fix6 item 1 — Matrix.tsx `listHeld`) */
  onRelease?: () => void
  /** a note the window it replaced was showing — the one-day window's "kept pending — <the reason>" when the bid it placed
   *  made this list open in its place (the fixes' round 3b): it stands here until the next action says something else */
  note?: string
}) {
  const [msg, setMsg] = useState(note ?? '')
  /* the award being edited in place, and its three boxes */
  const [editing, setEditing] = useState<string | null>(null)
  const [eWhy, setEWhy] = useState('')
  const [eWho, setEWho] = useState('')
  const [eDays, setEDays] = useState('')
  /* an HO's half, as the editor holds it (D1164) — the award's own when it is one, else picked when he types 0.5 */
  const [eHalf, setEHalf] = useState<Half | null>(null)
  /* G1-1 — WHAT A DOOR WOULD LOSE OF IT (his D3349, D3613 Q-A, Q-B; the survey
     docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md row 9): only the award editor's four boxes —
     the reason, the giver, the days and an HO's half — against the values Edit… opened it on (kept here as it opens),
     never the `useState` defaults, and only while the editor is drawn (its award still on the day); the rest of the list
     keeps what it holds. Its record: the award's own ledger row,
     `lw.ledger/<id>` (state/store.ts lwDecompose — `editAward` addresses it by that id) */
  const [eOpened, setEOpened] = useState<unknown[]>([])
  /* "EDIT…" PRESSED AGAIN ON THE AWARD ALREADY OPEN ASKS AT TWO BOXES (G1-fix3 item 8 — the second walk's R1; his D3349:
     two boxes are never lost silently): it folded the editor and dropped what was typed, nothing asked. Now "Discard what you
     typed?" first, the card under that "Edit…" — THE COORDINATOR'S READING, by analogy with an Admin row's own name pressed
     again (D3492 160 A), as the OIL credit bar's last man's own name asks (fix round 2's item 2). Keep editing — the editor
     as typed; Discard — it folds, nothing saved; one box — it folds quietly, as before.
     ASK ABOUT THE AWARD EDITOR, THEN DO THE PRESS — ONE HELPER FOR EVERY PRESS OF THIS LIST THAT LOSES IT (G1-fix4 items 5
     and 6 — the fourth reads' Fable F2 and F3, Opus F2 and F3, the security read's aside C; his D3349: two boxes are never
     lost silently). Three presses asked here lose the editor's typing (the fourth reads named them; the fifth found three
     more, below): "Edit…" again on its own award (above); "Edit…" on ANOTHER award
     of the day, which opened that award's editor over it, nothing asked — THE COORDINATOR'S READING, by analogy with
     D3492 160 A (another row opened over a half-typed one asks, as D3413 139 A); and "Move" on another line, which closed
     the whole list straight away (Matrix.tsx onMove) — THE COORDINATOR'S READING: Move is a door (another line's button that
     closes the window), not this editor's Cancel, which D3413 140 A spares. Each now counts the editor as the window's own
     count does (only while it is drawn — its award still on the day): at two boxes "Discard what you typed?" first, the card
     under the button pressed; Keep editing — nothing, the editor as typed; Discard — the press goes on. One box: at once,
     as before.
     THE OTHER LINES' DELETE AND "OK, SEEN" LOSE NOTHING NOW, AND ASK NOTHING (G1-fix5 item 3 — the fifth reads' Opus F3,
     Fable F1): Delete on the leave's line, a bid's Delete and "OK, seen" on a notice, leaving the day with one entry, took
     the whole list away (the grid opens the list only for a day of several — Matrix.tsx `listOpen`), the typing with it,
     nothing asked. The list now tells the grid when its editor is drawn (`onHold`), and the grid keeps it up until the list
     itself is closed: the press goes through, the editor stays as typed — nothing lost, so nothing to ask */
  const editorDrawn = editing !== null && oilOnDay(personId, date).some(r => r.id === editing)
  const holdRef = useRef(onHold)
  useEffect(() => { holdRef.current = onHold })
  useEffect(() => { if (editorDrawn) holdRef.current?.() }, [editorDrawn])
  /* THE HOLD GOES WITH THE LIST (G1-fix6 item 1 — the sixth reads' Fable F1, Opus F2): a day emptied by the list's own
     Deletes took the list off the screen without telling the grid, so its hold stayed on the cell and the first entry to
     arrive swapped the day's own window for the list, its typing gone, nothing asked. The list now says so when it leaves
     the screen, for any reason; a mere re-draw does not (the list is keyed by its cell, so it stays mounted) */
  const releaseRef = useRef(onRelease)
  useEffect(() => { releaseRef.current = onRelease })
  useEffect(() => () => { releaseRef.current?.() }, [])
  const editorCount = () => (editing !== null && oilRecs.some(r => r.id === editing)
    ? { boxes: changedBoxes([eWhy, eWho, eDays, eHalf], eOpened) } : null)
  /* THE PRESS JUDGED AGAIN AFTER THE CARD (G1-fix5 item 2 — the fifth reads' Opus F2, Fable F2; as the war's door helpers,
     G1-fix4 item 1, sheetask.ts): each press hands its own `still` — is it still one that would go through — judged first,
     before anything is asked, and again right after his Discard, before anything closes: false — nothing closed, nothing
     done, the editor as typed, no note. Before, a Discard dropped the editor's two boxes for a Move whose leave had been
     deleted meanwhile, or for another award's "Edit…" after his admin was taken. Required, so a new press cannot leave it
     out (the roll-call in ui/msq-guard-rollcall.test.ts names each one's) */
  const askEditorThen = (btn: HTMLElement, then: () => void, still: () => boolean) => {
    if (!still()) return
    const count = editorCount()
    const panel = btn.closest<HTMLElement>('.bidsheet')
    if (panel && count && sheetCountAsks(count)) { void askSheet(panel, btn, count).then(go => { if (go && still()) then() }); return }
    then()
  }
  /* the three `still`s, read from the war's store as it stands, never the list's props of the press: "Edit…" is an admin's
     (its button is drawn for an admin only); another award's "Edit…" needs that award still on the day; Move needs the
     record still one this role may move — the store's own rule, which reads the role too (`movableRecords`: an admin's
     leave, or a man's own bid — so a member's Move of his own bid is not refused here) */
  const adminNow = () => getState().role === 'admin'
  const awardStill = (id: string) => () => adminNow() && oilOnDay(personId, date).some(r => r.id === id && r.award)
  const moveStill = (id: string) => () => movableRecords([{ personId, date }]).some(m => m.id === id)
  const openEditor = (id: string, rec: OilShown) => {
    setEditing(id); setEWhy(rec.note ?? ''); setEWho(rec.givenBy ?? ''); setEDays(String(rec.days)); setEHalf(rec.half ?? null)
    setEOpened([rec.note ?? '', rec.givenBy ?? '', String(rec.days), rec.half ?? null])
  }
  /* THE AWARD READ AGAIN WHEN ITS EDITOR OPENS (G1-fix5 item 1 — the fifth reads' Opus F1): the editor used to open on the
     record of the PRESS, which after "Discard what you typed?" may be any time later — another admin's change made while the
     card stood was then shown as the old values, and his Save wrote the old days back over it (a wrong OIL figure, nothing
     said). The deferred step reads the award as it stands when it runs; gone — it opens nothing. (The OIL tracker's own
     award switch presses the award's box again after Discard, so it reads the award afresh already; Admin's rows re-read
     through `latest` / `canOpen`; Move hands on ids only.) */
  const openFresh = (id: string) => () => {
    const now = oilOnDay(personId, date).find(r => r.id === id && r.award)
    if (now) openEditor(id, now)
  }
  const editPress = (btn: HTMLElement, id: string) => {
    if (editing === id) askEditorThen(btn, () => setEditing(null), adminNow)
    else askEditorThen(btn, openFresh(id), awardStill(id))
  }
  const deciding = canDecide(role)
  /* a bid of this day may be deleted where the day is open for this person — or, on a day since closed, his own
     PENDING bid (D1225): the store's one rule (`canBidOn`, `ownPendingOnClosedDay`) */
  const editable = canBidOn(personId, date)
  const pendingHere = new Set(ownPendingOnClosedDay(personId, date).map(r => r.id))
  const own = viewer === personId
  const raw = recordsAt(personId, date)
  /* WHICH RECORDS HERE CAN MOVE — the store's one rule (D265, D333): each such line offers the one Move (D334), the
     same button as the one-day and drag-selection sheets; an award, leave filed on the Inputs page, a medical never. */
  const movableIds = new Set(movableRecords([{ personId, date }]).map(m => m.id))
  const moveBtn = (id: string) => (onMove && movableIds.has(id)
    ? [<MoveChip key="mv" testid={`dl-move-${id}`} onClick={e => askEditorThen(e.currentTarget, () => { flushOf(id); onMove({ personId, date, id }) }, moveStill(id))} />]
    : [])
  /* The reader's OWN undecided bids on this day, in the words the box uses —
     what the clash line names so a member can see his leave is still there. A
     refused bid is not live and is nobody's news. */
  const liveBids = view.all
    .filter(c => c.kind === 'request' && c.state !== 'refused')
    .map(c => `${shown(c.code)}${partOf(c.win) ? ` (${partOf(c.win)})` : ''}`)   // "LL (AM)" — his D1525, never "<LL (morning)"
  /* EACH ENTRY'S WORDS SAVED BEFORE ITS ACTION (round 3's FULL check): its words row hands this list a ref; every button of
     the entry's row runs it first, so words still in the box ride with the approval, the send-back, the refusal or the move */
  const flushers = useRef<Record<string, FlushRef>>({})
  const fr = (id: string): FlushRef => (flushers.current[id] ||= { current: null })
  const flushOf = (id: string) => { flushers.current[id]?.current?.() }
  const act = (fn: () => boolean | string | null | number, fail = "Couldn’t change that") => {
    const r = fn()
    if (r === false || r === 0) setMsg(fail)
    else if (typeof r === 'string') setMsg(aloneWhy(r))
    else setMsg('')
  }
  /* A PRESS THAT TAKES ITS ENTRY OR ITS OWN BUTTON AWAY: what comes under the finger, the next entry's "Delete" or "OK, seen", is not pressed
     by the second tap of a double tap (gridguard.ts eatSecondTap; a window in the list's place: useSwapGuard) */
  const actAway: typeof act = (fn, fail) => { act(fn, fail); eatSecondTap() }

  /* EVERY credit on this day, read back one block each (N16, 21 Sep 26) — the schedule's own and every award, however
     many (a day may hold several awards since they are ledger entries — [OIL-AWARD-IS-A-GRANT]). `oilOnDay` is the
     one reader: an award's worth is its amount, never worked back from its FO / HO label. */
  const oilRecs: OilShown[] = oilOnDay(personId, date)
  /* EACH ENTRY KEEPS ITS PLACE (round 3's FULL check — a quick double tap on the list's lit Approve sent BOTH leaves back:
     the first tap turned the morning leave into a bid, the list re-ordered approved leave before bids, and the second tap
     landed on the afternoon's Approve). The list opens in the day's own order, the morning before the afternoon, and keeps
     it while it is open (`keepPlaces`): read again at each change it still moved one, for a refused leave forgets its hours and counts from
     the start of its half (the walk of 25 Dec 26, W1-4). */
  /* …by the window's start, then the longer first (a whole day before a half that starts with it), then the code; the store's
     order (which ranks by kind and state) last. The fresh read's R3: with a tie on the
     start alone, a leave refused beside a half-day award dropped below it, and a quick second tap deleted the award. */
  /* (a leave by its TYPED hours — the fix round of pull request 875, Fable F3 / Opus 5 / Astra 2: by the half it counts in,
     a leave of 09:00–13:00 stood above one of 08:00–09:00) */
  const byDay = view.all.map((c, i) => ({ c, i, w: c.win ? typedOf(c) : undefined })).sort((a, b) => ((a.w?.[0] ?? 0) - (b.w?.[0] ?? 0))
    || ((b.w?.[1] ?? 0) - (a.w?.[1] ?? 0)) || String(a.c.code).localeCompare(String(b.c.code)) || a.i - b.i).map(x => x.c)
  const [places, setPlaces] = useState(() => keepPlaces([], byDay))
  const standing = keepPlaces(places, byDay)
  if (standing !== places) setPlaces(standing)
  const ordered = standing.filter(p => p.here).map(p => p.entry)
  const lines = ordered.map(c => {
    const row0 = c.kind === 'absence' ? inputRows().find(r => String(r.iid) === c.id) : null
    /* PRINTED AS FILED (the absence-record re-test, W1-F4, 26 Sep 26): N1 starts a window filed at exactly 12:00 at
       12:01, so it cannot touch the morning — the minute decides the HALF, it is not what the man filed, and this list
       read "12:01–14:00" where the Inputs page says 12:00. The input's own stored start puts the minute back. */
    /* A LEAVE WITH SET HOURS STILL SAYS ITS HOURS (his D2968): across noon its box is the half its length makes it
       (`c.win`), and the words beside it stay the hours he typed (`wins`), as they read before — never only "AM" */
    const typed: Win = typedOf(c)
    const shownWin: Win = row0 && row0.allday === false && row0.s === 720 && typed[0] === 721 ? [720, typed[1]] : typed
    const part = partOf(shownWin)
    if (c.kind === 'absence') {
      const row = row0
      const isLeave = codeOf(c.code)?.spends != null
      const warOwned = !!row?.lw
      /* an approved leave the war moved says where from (D1177: the moved mark is an approved leave's now — a bid that only
         waits carries none), as the grid's dotted edge does */
      const movedAbs = (c as { movedFrom?: string }).movedFrom ? ` · moved from ${shortDate((c as { movedFrom?: string }).movedFrom!)}` : ''
      /* an Attach says where he is attached (its "To", D1373), as the schedule's row and the Inputs card do — the box says
         only ATCH (the walk's W2 18) */
      const where = row && typeof row.to === 'string' ? row.to.trim() : ''
      const text = said([where, part].filter(Boolean).join(' · '), warOwned ? `approved${movedAbs}` : 'change it on the Inputs page')
      const actions: ReactElement[] = []
      /* NOTHING IS FROZEN NOW (D1177 — the published stage went): the admin sends a leave the war approved back, refuses,
         moves or deletes it at any time, here as on the single-record window. ONE ROW OF ACTIONS, THE WINDOW'S OWN (his
         D1330): Approve shows lit on the approved leave and a second tap sends it back to waiting — "Back to bid" went —
         then Refuse, Move (this one leave into the move mode, no date box — D266) and Delete. */
      if (warOwned && isLeave && deciding) {
        actions.push(
          /* the decided one solid and saying so (his D1361): "Approved" — ringed as the window's picked leave is, Refuse
             beside it grey and still pressable (his D2881) */
          <button key="p" className={`dchip dec approve${decideLook('approved', 'approved')}`} aria-pressed="true" title="Approved — tap again to send it back to waiting"
            data-testid={`dl-approve-${c.id}`} onClick={() => { flushOf(c.id); act(() => changeAbsenceById(personId, date, c.id, 'pending')) }}><DecideMark kind="approve" />Approved</button>,
          <button key="r" className={`dchip dec refuse${decideLook('approved', 'refused')}`} data-testid={`dl-refuse-${c.id}`} onClick={() => { flushOf(c.id); act(() => changeAbsenceById(personId, date, c.id, 'refused')) }}><DecideMark kind="refuse" />Refuse</button>,
          ...moveBtn(c.id),
          <DeleteChip key="d" testid={`dl-remove-${c.id}`} onClick={() => { flushOf(c.id); actAway(() => changeAbsenceById(personId, date, c.id, 'removed')) }} />,
        )
      }
      /* ITS REMARKS AND DOCUMENT (his D1315, D1307 — "Note" went): a leave the war approved, for whoever may change its words
         (D418 narrowed by D1177: the member his own, an admin any), saved onto the leave on the Inputs page; anything else —
         filed on the Inputs page, or another man's — its remarks and documents read only.
         The list shares one message, so a good save clears only the refusal about the words (D850). */
      const words = row && isLeave && warOwned && (role === 'admin' || own)
        ? <LeaveWords row={row} personId={personId} testPrefix={`dl-${c.id}`} flushRef={fr(c.id)}
            onRefused={setMsg} onSaved={() => setMsg(m => m === LEAVE_WORDS_REFUSED ? '' : m)} />
        : row ? readOnly(c.id, row) : null
      const box = <EntryBox code={c.code} fill={fillOf(c)} place={placeOfWin(c.win)} marks={[offWar(c) ? 'raptor' : '', (c as { movedFrom?: string }).movedFrom ? 'moved' : ''].filter(Boolean).join(' ')} />
      return { key: `a-${c.id}`, cls: isLeave ? 'appr' : '', box, text, sub: '', actions, words }
    }
    if (c.kind === 'request') {
      /* Ack is gone (D1158): a bid is pending until it is approved or refused (D1217's word) */
      /* WHERE IT WAS MOVED FROM, on its own line (Fable's scenario S4): the grid's dotted "moved" mark and the one-day
         sheet's "moved from" read the day's TOP record, so a bid moved once bidding had closed onto a day holding an
         award (now possible from every door, D265) left no trace anywhere. The same rule as the mark: shown wherever the
         record carries it (since D1177 a bid that only waits records none when it moves). */
      const src = raw.find(r => r.id === c.id) as RequestRec | undefined
      /* a date INSIDE a sentence reads day-first with its year, as the bid sheet's own "moved from" does — the list's
         header keeps the one-day voice (Fable's final read F3: the same phrase read two ways, one tap apart) */
      const movedFrom = src?.shiftedFrom ? ` · moved from ${shortDate(src.shiftedFrom)}` : ''
      const text = said(part, `${c.state === 'refused' ? 'refused' : 'pending'}${movedFrom}`)
      const actions: ReactElement[] = []
      /* THE SHEETS' ORDER AND WORDS (D264, D331, D332): Approve · Refuse (Ack gone, D1158), then Move, then Delete */
      if (deciding) {
        /* GREYED WHILE A MEDICAL OR LEAVE HOLDS ITS TIME (his D1544; a pending bid's too — D1550): its title the war's own refusal naming the holder —
           "OML holds 11 Nov, so the bid can't be approved"; Refuse and Delete beside it stay */
        const heldWhy = bidHeldWhy(personId, date, c.id)
        /* on a refused bid Approve turns grey beside the lit Refuse, still pressable (his D2881) */
        const refused = c.state === 'refused'
        actions.push(<button key="ap" className={`dchip dec approve${decideLook(c.state, 'approved')}`} disabled={!!heldWhy} title={heldWhy ?? undefined} data-testid={`dl-approve-${c.id}`} onClick={() => { flushOf(c.id); act(() => decideRequestById(personId, date, c.id, 'approved'), 'Couldn’t approve — something else is on that time') }}><DecideMark kind="approve" />Approve</button>)
        /* Refuse always in its place (his D1330: one row wherever it opens — the narrow read's N3: on a refused bid it was left
           out, and the next button slid under a repeated tap). ON A REFUSED BID IT IS LIT (his D1355, D1361): solid red,
           "Refused", and a second tap sends the bid back to waiting, as the lit Approve does */
        actions.push(<button key="rf" className={`dchip dec refuse${decideLook(c.state, 'refused')}`} aria-pressed={refused} title={refused ? 'Refused — tap again to send it back to waiting' : undefined}
          data-testid={`dl-refuse-${c.id}`} onClick={() => { flushOf(c.id); act(() => decideRequestById(personId, date, c.id, refused ? 'pending' : 'refused')) }}><DecideMark kind="refuse" />{refused ? 'Refused' : 'Refuse'}</button>)
      }
      actions.push(...moveBtn(c.id))
      if (editable || pendingHere.has(c.id)) actions.push(<DeleteChip key="cl" testid={`dl-clear-${c.id}`} onClick={() => actAway(() => clearRecordById(personId, date, c.id))} />)
      /* ITS REMARKS AND DOCUMENT (M3 7.3 — D1150, D1159; round 3 — D1315): the window's one row, for whoever may change this
         bid (his own, an admin any), on a closed day too; a pick, a ✕ or the tick is saved to the bid at once, the words when
         the box is left (`lw.reqmeta`, one Undo) — only where the save can land (the fresh read's 6): an admin, an open day,
         or his own pending bid on a closed one, never his refused bid on a closed day, which the commit refuses */
      const canWords = !!src && canEditRow(role, viewer, personId) && (deciding || editable || pendingHere.has(c.id))
      const words = canWords
        ? <BidWords key={`w-${c.id}`} personId={personId} date={date} rec={src!} onDone={act} flushRef={fr(c.id)} />
        : src && (src.remarks || src.docIds?.length) ? readOnly(c.id, { remarks: src.remarks ?? '', docIds: src.docIds ?? [] }, true) : null
      const cls = c.state === 'refused' ? 'ref' : ''
      const box = <EntryBox code={c.code} fill={fillOf(c)} place={placeOfWin(c.win)} marks={src?.shiftedFrom ? 'moved' : ''} />
      return { key: `r-${c.id}`, cls, box, text, sub: '', actions, words }
    }
    if (c.kind === 'credit') {
      const rec = oilRecs.find(r => r.id === c.id)
      /* hours only on the schedule's own credit — an award is not an attendance record (N13) */
      const times = !rec?.award && rec?.spans?.length ? rec.spans.map(([a, b]) => `${hhmm(a)}–${hhmm(b)}`).join(', ') : ''
      /* The same three facts the day window reads back (owner, 21 Sep 26):
         why, who gave it, and — for one the app earned — the hours it was
         measured over. `creditGiver` is shared with the window and the OIL
         tracker so the giver is never worded three ways. */
      const giver = rec ? creditGiver({ auto: !rec.award, ...(rec.via ? { via: rec.via } : {}), ...(rec.givenBy ? { givenBy: rec.givenBy } : {}) }) : ''
      /* THE TWO KINDS ARE NAMED APART (N16, 21 Sep 26). Every credit read
         "OIL earned", which of an award is simply untrue — an award says a
         man is OWED a day, not that he was at work (N13). On a worked
         Saturday the sheet would have shown the same four words twice. */
      const kind = rec && !rec.award ? 'OIL earned' : 'OIL award'
      /* an HO says which half it is in (D1164), as a half day's leave on this list does */
      const half = rec?.half ? `, ${halfWord(rec.half)}` : ''
      /* led by its box too (D1327) — the FO / HO as the grid draws it, the app's own with its star (D1306); beside it what
         the box does not say: an award or earned, its half (D1164), its reason, the hours, who gave it */
      const text = `${cap(kind)}${half}${rec?.note ? ` (${rec.note})` : ''}${times ? `, worked ${times}` : ''}${giver ? ` · given by ${giver}` : ''}`
      const box = <EntryBox code={c.code} fill="a" place={rec?.half === 'am' ? 'top' : rec?.half === 'pm' ? 'bot' : 'whole'} auto={!!c.auto} marks={offWar(c) ? 'raptor' : ''} />
      const actions: ReactElement[] = []
      if (rec?.award && role === 'admin') {
        /* AN AWARD IS EDITABLE WHEREVER IT OPENS (owner, [LW-OIL-DETAIL]).
           On a day holding both, this sheet is the ONLY thing a tap opens —
           the day window never shows for more than one record — so without
           this the ruling quietly stopped being true on exactly the days
           N16 creates. One door: `editAward` writes all three fields as a
           single step, so one undo takes the whole change back. */
        actions.push(<button key="ed" className="dchip" data-testid={`dl-oil-edit-${c.id}`} onClick={e => editPress(e.currentTarget, c.id)}>Edit…</button>)
        actions.push(<DeleteChip key="cl" testid={`dl-clear-${c.id}`} onClick={() => actAway(() => clearRecordById(personId, date, c.id))} />)
      }
      const from = !rec || rec.award ? ''
        : rec.via === 'input' ? 'From a duty input that was accepted.'
          : 'From the published schedule.'
      return { key: `c-${c.id}`, cls: 'sc', box, text, sub: from, actions, words: null }
    }
    // a replaced-bid notice
    const n = raw.find(r => r.id === c.id) as NoticeRec | undefined
    const whose = own ? 'Your' : `${callsign}’s`
    const text = `${whose} ${inWords(n?.code ?? c.code)} bid was replaced by ${n?.byType ?? 'another entry'}${n?.byWho ? ` (${n.byWho})` : ''}`
    const actions: ReactElement[] = []
    /* WHAT THE BID CARRIED (M4 9.3a — M3's leftover (7)): its remarks and its documents, kept on the notice, each document
       opening read only; and, where the leave that replaced it is his and still stands, one tap puts them onto it */
    const carry = n && (role === 'admin' || own) ? replacedCarry(personId, n) : null
    if (carry) actions.push(<button key="carry" className="dchip" data-testid={`dl-carry-${c.id}`} onClick={() => actAway(() => setLeaveRemarks(carry.row, carry.remarks, personId, carry.docIds), LEAVE_WORDS_REFUSED)}>Add to the {String(carry.row.type)}</button>)
    if (n && (role === 'admin' || own)) actions.push(<button key="ok" className="dchip ack" data-testid={`dl-seen-${c.id}`} onClick={() => actAway(() => ackReplacement(personId, n.id))}>OK, seen</button>)
    const kept = n && (n.remarks || n.docIds?.length) ? (
      <span className="dl-ro" data-testid={`dl-kept-${c.id}`}>
        {n.remarks && <span className="dl-ro-words">“{n.remarks}”</span>}
        {(n.docIds ?? []).map(d => (
          <button key={d} type="button" className="docchip" onClick={() => openRequestDocs({ personId, code: n.code, from: date, to: date, docIds: n.docIds!, remarks: n.remarks })}>
            <span className="docname">{docGet(d)?.name ?? 'document'}</span>
          </button>
        ))}
      </span>
    ) : ''
    return { key: `n-${c.id}`, cls: 'warn', box: null, text, sub: kept, actions, words: null }
  })

  /* THE TAIL THAT RAISES THE AMBER (the absence-record re-test, AB6, 26 Sep 26 — Fable F6, confirmed by the phone
     walk). A record running past midnight counts on this date for clashes only (H6): it is never this day's box and
     never charged here, so it was never listed — and an overnight leave that met this morning's published duty left
     the clash sentence below standing over ONE line. Each clashing tail now reads as its own line, with no actions:
     it is changed on the day it belongs to. */
  const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  const tailLines = (view.clashTails ?? []).map(c => ({
    key: `t-${c.id}`, cls: 'warn', box: null, words: null, actions: [] as ReactElement[], sub: 'It runs on from the day before — change it there.',
    text: `${shown(c.code)} — ${nameOf(c.code) || shown(c.code)}, from the day before till ${hm(c.win[1])}`,
  }))
  const facts = new Map(placedFacts(personId, date).map(f => [f.key, f] as const))
  return (
    <Sheet testid="daylist-sheet" label={`${callsign} — ${dayLabel(date)}`} onClose={onClose}
      count={editing === null || !oilRecs.some(r => r.id === editing) ? { boxes: 0 } : {
        boxes: changedBoxes([eWhy, eWho, eDays, eHalf], eOpened),
        record: { coll: 'lw.ledger', id: editing },
      }}>
      <div className="bidsheet-hd">
        <span className="who">{callsign}</span>
        <span className="dt when">{dayLabel(date)}</span>
        <SheetX testid="daylist-close" label="Close" />
      </div>
      {/* WHAT THE CLASH MEANS, TO WHOEVER IS READING IT (CURRENT-STATE item A,
          20 Sep 26). The one line here used to be written for an admin — "an
          admin needs to change one" — whoever opened it. On a member's own day
          that is the wrong news entirely: his box shows the OIL credit with his
          bid behind the corner mark, so the day already reads as though his
          leave had been thrown out, and the only sentence on the sheet talks
          about somebody else's job. Since the owner's ruling that nothing is
          refused for recorded work, his bid IS still live and a person needs
          to be told so in those words. An admin still gets the instruction,
          because for him it IS an instruction. */}
      {view.conflicts.length > 0 && (
        <div className="bidsheet-row">
          <span className="note warn" data-testid="daylist-clash">
            <KeepWhole text={own && liveBids.length > 0
              ? `Your ${liveBids.join(' and ')} ${liveBids.length > 1 ? 'bids are' : 'bid is'} still live — something else on this day covers the same time, so an admin has to decide between them. Nothing has been thrown out.`
              : own
                ? 'Two things on this day cover the same time. An admin has to decide between them — nothing has been thrown out.'
                : 'Two of these can’t both stand on the same time — an admin needs to change one.'} />
          </span>
        </div>
      )}
      {/* the list's outer frame went (round 3): each entry takes the window's full width, a hairline between them */}
      <ul className="daylist flat" data-testid="daylist">
        {[...lines, ...tailLines].map(l => {
          /* WHO PLACED AND DECIDED IT (M4 8.6; his D1315 — what the window shows about what a day holds, it shows for every
             entry): the bid window's own words, under each request and each leave the war approved (the roll-call's
             MISSING, the scenario designer's 18) */
          const fact = /^[ar]-/.test(l.key) ? facts.get(l.key.slice(2)) : undefined
          return (
          <li key={l.key} className={`dl-line${l.box ? ' dl-card' : ''}${l.cls ? ` ${l.cls}` : ''}`} data-testid={`dl-${l.key}`}>
            <div className="dl-head">
              {l.box}
              <div className="dl-text">
                <span className="dl-main">{l.text}</span>
                {l.sub && <span className="dl-sub">{l.sub}</span>}
                {fact && <span className="dl-sub bp-placed" data-testid={`dl-placed-${l.key}`}><PlacedOne f={fact} /></span>}
              </div>
            </div>
            {l.actions.length > 0 && <div className={`dl-acts${l.box ? ' bp-acts' : ''}`}>{l.actions}</div>}
            {l.words}
          </li>
          )
        })}
      </ul>
      {/* THE OIL ON THIS DAY, READ BACK IN THE SAME THREE LINES AS THE DAY
          WINDOW (owner, 21 Sep 26). A locked day — one the published schedule
          earned OIL on — opens this sheet rather than the window, so without
          this the app answered his question on one screen and not the other.
          Read-only here by construction: nothing on a Raptor-owned day is
          edited on the war. */}
      {oilRecs.map(rec => {
        const award = rec.award
        const editing_ = editing === rec.id
        return (
          <div key={`oil-${rec.id}`} className="daylist-oil" data-testid={`oil-detail-${rec.id}`}>
            <div className="bidsheet-row">
              <span className="lab">{award ? 'OIL award' : 'OIL earned'}</span>
              <span className="note" data-testid={`oil-detail-days-${rec.id}`}>
                {creditWorthText({ code: rec.code, days: rec.days })}
                {rec.half ? `, ${halfWord(rec.half)}` : ''}
                {!award && rec.spans?.length
                  ? ` — worked ${rec.spans.map(([a, b]) => `${hhmm(a)}–${hhmm(b)}`).join(', ')}`
                  : ''}
              </span>
            </div>
            <div className="bidsheet-row">
              <span className="lab">Reason</span>
              <span className="note" data-testid={`oil-detail-why-${rec.id}`}>
                {rec.note?.trim() || (award ? 'Not given' : 'Worked this day')}
              </span>
            </div>
            <div className="bidsheet-row">
              <span className="lab">Given by</span>
              <span className="note" data-testid={`oil-detail-given-${rec.id}`}>{creditGiver({ auto: !award, ...(rec.via ? { via: rec.via } : {}), ...(rec.givenBy ? { givenBy: rec.givenBy } : {}) }) || 'Not given'}</span>
            </div>
            {/* WHO ENTERED IT AND WHEN (owner, D200 (2)) — an award's own line, apart from the typed "Given by" */}
            {award && rec.enteredName && (
              <div className="bidsheet-row">
                <span className="lab">Entered by</span>
                <span className="note" data-testid={`oil-detail-entered-${rec.id}`}>{rec.enteredName}{enteredDay(rec.enteredAt) ? ` · ${enteredDay(rec.enteredAt)}` : ''}</span>
              </div>
            )}
            {editing_ && (
              <div className="bidsheet-row oil-edit">
                <input className="notebox" aria-label="Reason" data-testid={`oil-edit-why-${rec.id}`} value={eWhy} onChange={e => setEWhy(e.target.value)} placeholder="Why it was given" />
                <input className="notebox" aria-label="Given by" data-testid={`oil-edit-given-${rec.id}`} value={eWho} onChange={e => setEWho(e.target.value)} placeholder="Given by" />
                <input className="oil-num" aria-label="Days" data-testid={`oil-edit-days-${rec.id}`} value={eDays} onChange={e => setEDays(e.target.value)} placeholder="Days" />
                {/* half a day takes a half (D1164): the award's own, else the day's default until he picks */}
                {Number(eDays.trim()) === 0.5 && (
                  <HalfPick testid={`oil-edit-half-${rec.id}`} value={eHalf ?? defaultAwardHalf(personId, date, rec.id)} onPick={setEHalf} />
                )}
                <button className="dchip approve" data-testid={`oil-edit-save-${rec.id}`} onClick={() => {
                  const n = Number(eDays.trim())
                  if (!eDays.trim() || !Number.isFinite(n)) { setMsg('Type how many days'); return }
                  const problem = editAward(rec.id, { note: eWhy, givenBy: eWho, days: n, ...(eHalf ? { half: eHalf } : {}) })
                  if (problem) setMsg(problem)
                  else { setMsg(''); setEditing(null) }
                }}>Save</button>
              </div>
            )}
          </div>
        )
      })}
      {msg && (
        <div className="bidsheet-row">
          <span className="note warn" data-testid="daylist-msg"><KeepWhole text={msg} /></span>
        </div>
      )}
    </Sheet>
  )
}
