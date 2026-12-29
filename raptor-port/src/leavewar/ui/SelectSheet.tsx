// The sheet a DRAG-SELECTION opens (owner, 27 Aug 26). One selection, many
// cells across many people; this acts on the whole block at once. It is the
// BidPicker's sibling — same Sheet chassis, same `bidsheet-*` / chip classes,
// same portion+leave+medical+PO vocabulary — just batched, so it reads as the
// multi-cell version of the thing the squadron already knows.
//
// Sections are CONTEXTUAL to role and to the open dates (D1177), the same gates the single-cell path uses: everyone
// fills (a member only his open days from today — the rest counted skipped); medical and PO are the admin's; Decide
// (Ack/Approve/Refuse) is the admin's, at any time. Delete and Move act on whatever the selection holds that
// this role may change — every RECORD, not each day's top one (D265): a bid
// beside an OIL award moves alone; Delete takes the admin's OIL awards in it
// too, and names them first (owner, D260, 27 Sep 26). Its rows follow the
// one-day sheet's order and look (D264, D331): Decide, Selected (Move ·
// Delete — SheetActions.tsx), How much, Which leave, PO.
//
// THE ASK BEFORE A BALANCE GOES BELOW ZERO IS CARRIED HERE TOO (his ruling D418, 29 Sep 26 — "Drag asks too"). It was
// left out at first, on the reasoning that a block spanning ten people asking ten "are you sure" questions would be
// worse than a balance running negative — and a three-day drag from a balance of 0 wrote -3 with no word, where a
// one-day bid of the same leave would have asked. It asks ONCE for the whole block, naming everyone the fill would
// take below zero in one sentence (`belowzero.ts`, the one-day sheet's words), and the same leave tapped again goes
// ahead. Never a refusal — a balance may run negative.
//
// IT DOES NOT BLOCK THE GRID (owner, D642, 7 Oct 26 — brought into line with D641's windows): `Sheet`'s
// `modal={false}` form. No veil, a press outside does not close it, the grid behind it works. While it is up a NEW
// drag on the grid replaces what it acts on (Matrix keys this sheet by its selection, so it starts afresh); a plain
// click on a cell closes this panel before opening the day. As at ✕ and Escape, a refused save now waits
// for a second press (D4276). Move hands the block to the grid's move mode, where an empty tap outside
// still cancels the MOVE (D262) — that is the move, not this panel. The war's other windows keep blocking
// (`OUTSTANDING.md` `[LW-WINDOWS-NONBLOCKING]`).

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent as ButtonClick } from 'react'
import { formatCell, LEAVE_TYPES, type BidState, type Portion, type PostOutcome } from '../engine'
import { OutcomeChips, PostAct, PostField, PostLine, PostWarn, usePostingFocus } from './OutcomeChips'
import { useAppVersion } from './useStore'
import { isPhoneWidth, keepCellAboveSheet, releaseCellRoom } from './cellinsight'
import { noSansFrom, outcomeLine, outcomeOffered } from './outcomewords'
import '../../ui/postout.css'
import {
  grantOilDays, MAX_GIVEN_BY, MAX_REASON, awardsIn, clearCells, clearCommandOf, decidableIn, deletableIn,
  fileStraight, movableCells, placeApproved, postingBlocked, postingEndsPlan, setBidStates, setCells, type WarPressType,
} from '../state/store'
import { ApproveSwitch, MoreButton, useApproveMemory } from './BidBits'
import { compactSpan } from './bidhelpers'
import { DecideMark, DeleteChip, MoveChip } from './SheetActions'
import { awardsClause } from './awardwords'
import { skipWhy } from './bidskip'
import { belowZeroAsk, goesBelow, type BalanceAfter, type BelowZero } from './belowzero'
import { Sheet, SheetX } from './Sheet'
import { leavingBy, whileLeavingBy, type FormCount, type WayOut } from '../../state/guard'
import { HOOKS } from '../../engine/hooks'
import { changedBoxes } from './sheetcount'
import { DateBox } from '../../ui/DateBox'
import { AskCard } from '../../ui/AskCard'
import { KeepWhole } from '../../ui/KeepWhole'
import { isLwOnScreen, subLwScreen } from '../state/screen'
import { useCloseOnCellClick } from './gridclick'
import { useFootNoteGuard } from './gridguard'
import type { Selection } from './select'
import './bidpicker.css'
import { worstWhatIf, type DayWhatIf } from '../engine/whatif'
import { DayLine } from './DayLine'
import { dayLineCode } from './daylinecode'
import { DutyButtons, GrantOilButton, LeaveButtons } from './LeaveButtons'
import { OilAmount } from './OilAmount'
import { useGrantOil, type OilDeeds } from './useGrantOil'
import { postingDim, usePostingChoice } from './usePostingChoice'
import { decidedWords } from './decidedwords'
import { ReqWordsRows } from './ReqWords'
import { emptyDraft, TILL_DEFAULT, wordsOf, type ReqDraft } from './reqdraft'
import { getState, recordsAt, reqRunOn, type WhyOf } from '../state/store'
import { addDays } from '../engine'
import { leaveInputsAt } from '../sync'
import { remarksTyped, tillShown } from '../../engine/inputs'
import { inputDates } from '../absences'
import { keptByWeek, pressWithWords, saveWordsAlone, wordsHaveHome, wordsStopped, type WordsAlone } from './wordskeeper'
import { placedFacts, type PlacedFacts } from './placedfacts'
import { PlacedLed } from './PlacedLine'
import { replacedBids } from './refusedfacts'
import { refusedBelowZero, refusedNote, type NoteFacts } from './refusedwords'
import { useKeepBelowStill, useKeepRowStill } from './keepbelow'
import { askedNow, tooSoon, type Asked } from './secondtap'
import { BlockedNote } from './BlockedNote'
import { sayOilLeft } from './oilleftsay'
import { sheetCountAsks } from './sheetask'
import { blockedWords, hearing, isWeekWhy, lockedWeekOf, PART_DELETED, refusedDays, weekRefusal, type BlockedFacts, type Refusal } from './blockedwords'

type Slot = 'head' | 'acts' | 'leave' | 'oil' | 'post'
const pressedRows = {
  acts: '.bp-acts', leave: '[aria-label="Which leave"]', extra: '.bp-extra', oil: '.oil-amount', post: '.po-foot',
}
/** the first press of a way out his words were refused at (D4276), kept in the note that told him: see `setBlocked` */
type Told = Asked & { way: WayOut; draft: ReqDraft }
type Blocked = { at: Slot; text: string; held: boolean; told?: Told }
/** The words row hands back a fresh object as its box is left or Enter is pressed, changed or not. Copying his words is no edit. */
const sameDraft = (a: ReqDraft, b: ReqDraft) =>
  a.remarks === b.remarks && a.till === b.till && a.docIds.length === b.docIds.length && a.docIds.every((id, i) => id === b.docIds[i])

/** WORDS A CLOSING WINDOW COULD NOT KEEP, with what tells them from the days' own: whether the remark and the till are his to
 *  save though they read as the window opened, and what of them is already on the days */
export type UnkeptWords = { words: ReqDraft; own: boolean; till: boolean; kept: { t: string; till: boolean | undefined; docs: ReadonlySet<string> } }
/** WHAT A CLOSING WINDOW HANDS TO A FRESH DRAG OF THE SAME CELLS: those words, and what he had picked or typed in Grant OIL, which
 *  nothing asked about and nothing saved — never anything the app had filled in, which goes with the Duration it was filled for (D1394) */
export type Carried = { unkept: UnkeptWords | null; oil: OilDeeds | null }

const PORTIONS: { portion: Portion; label: string; testid: string }[] = [
  { portion: 'full', label: 'Whole day', testid: 'sel-portion-full' },
  { portion: 'am', label: 'AM', testid: 'sel-portion-am' },
  { portion: 'pm', label: 'PM', testid: 'sel-portion-pm' },
]

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the drag window's fill, delete, decide, posting and words rows share one selection and one set of asks (the below-zero ask, the Delete's confirm); split, its hooks and the order its effects run in would move
export function SelectSheet({
  sel,
  people,
  wouldLeave,
  dayLine,
  role,
  canDecide,
  onDone,
  onMove,
  onPostOut,
  onPostIn,
  hasAccount,
  onClose,
  flushRef,
  carry,
}: {
  sel: Selection
  /** callsign per person id, for the header when the selection is small */
  people: (id: string) => string
  /** What one person's balance would read after this leave is written on these of his days, or `null` for leave that
   *  spends nothing — the matrix's `balanceAfter`, the one-day sheet's own question (D418) */
  wouldLeave?: (personId: string, dates: readonly string[], code: string) => BalanceAfter | null
  /** What the leave would do to manning on one person's days (D1144, D1213 — the day line): the matrix's `bidDayLine` */
  dayLine?: (personId: string, dates: readonly string[], code: string) => DayWhatIf[]
  role: 'admin' | 'member'
  /** admin && closed — the batch Decide row */
  canDecide: boolean
  /** Report the write back. `keepOpen` says a PARTIAL write left a note on the
   *  sheet the person still has to read ("3 written. 4 skipped — locked…") —
   *  the matrix closes the sheet only when it is absent, or the note died
   *  with the sheet in the same tap that set it (27 Aug 26 overnight find). */
  onDone: (changed: boolean, keepOpen?: boolean) => void
  /** enter move-mode (the matrix owns the ghost + the drop) */
  onMove: (sel: Selection) => void
  /** admin, single-person selections only: post that one person out */
  onPostOut?: (personId: string, fromDate: string, outcome: PostOutcome, refused?: (r: { reason: string; message?: string }) => void) => string | void
  /** admin, single-person selections only: post that one person in — Post out's twin, as on the one-day window (his
   *  D1326; [LW-DRAG-MORE-MENU]); the reason, where it is refused */
  onPostIn?: (personId: string, fromDate: string) => string | void
  /** whether that one person has an account (the posting's line names it only then) */
  hasAccount?: (personId: string) => boolean
  onClose: () => void
  /** the grid's way to keep the typed words when a NEW drag replaces this window (the night's code read, R4); it hands back
   *  what could not be kept */
  flushRef?: { current: (() => Carried | void) | null }
  /** …which the window of a fresh drag over the SAME cells opens with (D4276: his words stay for him to copy or save) */
  carry?: Carried | null
}) {
  useAppVersion()   // the amber line over Post out reads who may do what
  const [portion, setPortion] = useState<Portion>('full')
  /* "APPROVE WHAT I ENTER" (D1147, D1187's reading: the drag-selection window too) — the one-day window's switch and its
     one memory: left off in either window, it opens off in both (D1302, BidBits.tsx) */
  const [approve, setApprove] = useApproveMemory()
  const approving = role === 'admin' && approve
  /* THE DAY LINE across a drag: each man's days read on their own, then the worst person-day of them all — his callsign
     before the date where the drag holds several men (the agent's reading, M3 §7.1) */
  const st = getState()
  const line = useMemo(() => {
    if (!dayLine) return { days: [] as DayWhatIf[], label: undefined as string | undefined }
    const whose = new Map<DayWhatIf, string>()
    const all: DayWhatIf[] = []
    for (const pid of sel.people) {
      const ds = sel.cells.filter(c => c.personId === pid).map(c => c.date)
      for (const d of dayLine(pid, ds, dayLineCode(portion))) { whose.set(d, pid); all.push(d) }
    }
    const w = worstWhatIf(all)
    return { days: w ? [w, ...(all.length > 1 ? [all.find(d => d !== w)!] : [])] : [], label: w && sel.people.length > 1 ? people(whose.get(w)!) : undefined }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!dayLine, sel, portion, st])
  const [note, setNote] = useState('')
  const [confirmDel, setConfirmDel] = useState(false)
  /* the question as he first sees it: its half second runs from the drawing, not from the press (secondtap.ts) */
  const asked = useRef<Asked>({ at: 0, before: 0 })
  useLayoutEffect(() => { if (confirmDel) asked.current = askedNow() }, [confirmDel])
  const delEarly = (e: Event) => confirmDel && tooSoon(e, asked.current)
  /* what the below-zero ask SAID — the leave and each man's figure (D418) — the same leave tapped again goes ahead only
     while that still holds; any other control on the sheet (How much, Delete, Decide, PO) drops it (Astra's final read,
     F2, 29 Sep 26 — a portion changed away and back kept the ask armed) */
  /* a ref, not state: the ask is never drawn from it — it is read only when the leave is tapped again (the note says the ask) */
  const confirming = useRef<string | null>(null)
  /* WHERE THE ONE NOTE IS DRAWN — beside the button that raised it, as on the one-day sheet (D264, one format and one
     look): a Delete's confirm above the Selected row, a leave's (the below-zero ask, a partial write) above Which leave,
     and a decision's or a posting's at the foot, where they always were */
  /* …or, where a leave would replace a refused bid, in the note's own place above the Duration row (`'top'` — his D4185,
     D4112, as on the one-day window) */
  const [noteAt, setNoteAt] = useState<'sel' | 'leave' | 'end' | 'top'>('end')
  /* the awards the confirm NAMED — the Delete takes these and no other (Astra's round-2 read, R2-02) */
  const delAwardIds = useRef<string[]>([])   // a ref: never drawn, read only by the Delete that follows the confirm
  const [poOpen, setPoOpen] = useState(false)
  const [poDate, setPoDate] = useState(sel.from)
  /* [POST-OUT-OUTCOMES]: which posting it is (D229) — the one saved on him and not yet run, else Overseas Sqn
     (usePostingChoice.ts); a Delete asks twice (D287 (3)) */
  const poChoice = usePostingChoice(sel.people[0]!)
  /* the day decides whether SANS is offered, and what is still on offer is what counts, as on the one-day sheet (BidPicker, D2163).
     A SANS posting saved HERE and run at once, the window kept open because its words were refused (finishPosting), keeps its
     choice, as an existing posting's own window does: it is what stands on him, not a choice withdrawn (D4439) */
  const poNoSans = noSansFrom(getState().people.find(x => x.id === sel.people[0]), poDate, poChoice.savedHere)
  const poOutcome = outcomeOffered(poChoice.picked, poNoSans)
  /* the amber line above "Post out": why it would wait, else what it would leave nobody to plan (his D4720) */
  const poAmber = poOpen ? postingBlocked(sel.people[0]!, poOutcome) || postingEndsPlan(sel.people[0]!, poOutcome, poDate) : null
  const [delArmed, setDelArmed] = useState(false)
  /* the Post out button: a Delete posting's question hangs from it (owner D1628) */
  const poBtn = useRef<HTMLButtonElement>(null)
  /* the posting itself — from Post out, or from the Delete of its question */
  const postNow = (o: PostOutcome) => {
    /* a refused posting keeps the sheet and says why (AB5) — it used to report done whatever the store said */
    // D4240. Even a Delete due now goes first. Only entries it leaves can take the words.
    begin('post')
    setDelArmed(false)
    if (postingDisabled('out', o)) return
    let failure: Pick<Refusal, 'reason' | 'message'> | undefined
    const h = hearing(() => onPostOut?.(sel.people[0], poDate, o, r => { failure = r }))
    if (failure) return sayBlocked('post', { ...failure, heard: h.heard })
    h.say()
    if (h.out) { setNoteAt('end'); setNote(h.out); return }
    finishPosting('out', poDate)
  }
  /* a "Tap again to delete" left armed is taken back when the Leave War leaves the screen — the page is kept mounted, so
     this sheet can wait open across a page switch for a tap from someone who no longer knows it was the second (the
     reason D1102's date ask is taken back there too) */
  /* [LW-ARMS-PAGE-LEAVE-REST] (27 Oct 26): every armed second tap here is taken back when the Leave War leaves the screen — the
       page is kept mounted, so the question could wait across a page switch for a tap from someone who no longer knows it
       was the second (the reason the posting doors' asks are taken back too, D1102) */
  useEffect(() => subLwScreen(() => { if (!isLwOnScreen()) { setBlocked(null); setDelArmed(false); setConfirmDel(false); confirming.current = null; setNote('') } }), [])
  /* POST IN, dated from the drag's first day as Post out is ([LW-DRAG-MORE-MENU], his report of 26 Oct 26) */
  const [piOpen, setPiOpen] = useState(false)
  const [piDate, setPiDate] = useState(sel.from)
  // D4433. The one-day window's own answer (usePostingChoice.ts), asked again at the press.
  function postingDisabled(direction: 'in' | 'out', outcome = poOutcome) {
    return postingDim(sel.people[0]!, direction, direction === 'in' ? piDate : poDate, outcome)
  }
  /* GRANT OIL OVER THE DRAG (his D1394, 26 Oct 26): one grant on each day picked, one reason for all — an admin's, the
     third place of the row under the leaves as on the one-day window (D1349). Its amount is the one control (D1392, D1395
     H — OilAmount.tsx), opening on half a day for a morning or afternoon Duration and a day for a whole one (D1394). */
  /* THE PANEL (useGrantOil.ts, the one-day window's too, so the two cannot drift): kept, only what he picked or typed; what it opens
     on is worked out from the Duration lit as it opened. Each drag has a window of its own (Matrix.tsx gives each a new key), so the
     days never change under this one. Dragged again over the same cells, the new window starts on Whole day and opens the panel on
     what he had picked or typed, nothing else. */
  const oil = useGrantOil({ days: sel.from + '–' + sel.to + ' ' + sel.people.join(), several: true, portion }, carry?.oil)
  const oilOpen = oil.isOpen
  /* THE NOTE OWNS THE FIRST PRESS (D4276, D4339). "Tap ✕ again to close without saving it" is true exactly while that note
     stands, so the press it speaks of lives in it, set and cleared by `setBlocked` alone. What takes the note away (a press
     that runs, another note, the Leave War leaving the screen, the window going) takes the press with it; what leaves the
     note standing (the Duration, a click in the Remarks box to copy his words, the "Discard what you typed?" card) leaves it.
     Edited words are another `draft`, the object itself and never its text, so words typed and typed back are saved again.
     A listener on the window's clicks once did the forgetting: it took the card's own Discard for a change of mind, and the
     window could not be closed at all. */
  const [blocked, setBlockedNote] = useState<Blocked | null>(null)
  const waiting = useRef<Told | null>(null)
  const setBlocked = (next: Blocked | null) => {
    waiting.current = next?.told ?? null
    setBlockedNote(next)
  }
  /* (its half second too runs from when he can see the note) */
  useLayoutEffect(() => { if (waiting.current) Object.assign(waiting.current, askedNow()) }, [blocked])
  const head = useRef<HTMLDivElement>(null)
  // D4276. Holding Enter on a button is still the first press.
  useEffect(() => {
    const held = (event: KeyboardEvent) => {
      if (waiting.current && event.repeat && event.key === 'Enter' && event.target instanceof Element && event.target.closest('button')) {
        event.preventDefault()
      }
    }
    document.addEventListener('keydown', held, true)
    return () => document.removeEventListener('keydown', held, true)
  }, [])
  const begin = (at?: keyof typeof pressedRows) => {
    holdRow(at ? head.current?.closest('.bidsheet')?.querySelector<HTMLElement>(pressedRows[at]) ?? null : null)
    // D4339. Without a row it is only a form being opened: his words are unchanged, so a waiting way out still stands.
    if (at || !waiting.current) setBlocked(null)
    oil.say('')
    setNote('')
    setConfirmDel(false)
  }
  const refusalText = (at: Slot, refusal: Refusal, more: Partial<BlockedFacts>) => {
    /* the days the refusal itself is about, where it knows them (a leave may run into a damaged week the drag does not
       touch), else the days picked; the first in a read-only week names it (D4273) */
    const about = refusedDays(refusal)
    const week = refusal.heard.some(([, kind]) => kind === 'blocked') ? lockedWeekOf(about.length ? about : sel.cells.map(c => c.date)) : null
    return blockedWords(refusal, {
      span, several: nPeople > 1, admin: role === 'admin', canPickDay: at === 'leave',
      week: week?.monday && compactSpan(week.monday, week.monday), lock: week?.lock, ...more,
    })
  }
  const sayBlocked = (at: Slot, refusal: Refusal, more: Partial<BlockedFacts> = {}, held = false, told?: Told) => {
    confirming.current = null
    setConfirmDel(false)
    setNote('')
    oil.say('')
    const text = refusalText(at, refusal, more)
    setBlocked({ at, text, held, ...(told ? { told } : {}) })
    return text
  }
  const blockedAt = (at: Slot) => blocked?.at === at && <BlockedNote text={blocked.text} testid="sel-blocked" />
  const blockedRow = (at: Slot) => blocked?.at === at && <div className="bidsheet-row">{blockedAt(at)}</div>
  const openOil = () => { begin(); confirming.current = null; oil.open() }
  const giveOil = () => {
    begin('oil')
    confirming.current = null
    /* the amount the button names (useGrantOil's one amount: the figure in the box, else the lit pick — one is always lit) */
    const n = oil.n
    if (!Number.isFinite(n)) { oil.say('Type how many days'); return }
    const result = press('lw.award', () => grantOilDays(sel.cells, n, { note: oil.note, givenBy: oil.given }), answer => typeof answer !== 'string', 'words first')
    if (!result.went) {
      if (result.why === 'refused') return sayBlocked('oil', result.refusal)
      const why = typeof result.out === 'string' ? result.out : ''
      /* every day picked is a deleted man's from his delete on: the app's grey note, above the days (D4491, D1668) */
      if (why.startsWith('Blocked:')) return setBlocked({ at: 'oil', text: why, held: false })
      return oil.say(why)
    }
    onDone(true)
    /* someone deleted was left out: the window closes, so a second press cannot give everyone else theirs twice (D82), and the
       note says who, with its Undo (D4491) */
    if (result.out && typeof result.out === 'object') sayOilLeft(result.out)
  }
  /* THE ENTRIES THE DRAG COVERS AND THEIR REMARKS (his D1347, D1362 — "A grey line each", 25 Oct 26; drawn in
     docs/img/handpass/2026-10-25-lw-drawings/drag-remarks/): over one man's days, each separate entry — a run of bids
     with one set of words (the store's own run, `reqRunOn`), or one leave approved on the war (one input) — with its
     remark and its dates. A refused bid counts as a separate entry so another entry's remark cannot be carried onto
     its replacement (D4097). Only a live entry supplies words for the box or the grey lines. Typing replaces them all (D1341). */
  const st0 = getState()
  const entriesNow = () => {
    type Entry = { key: string; remark: string; refused: boolean; hidden: boolean }
    const out: (Entry & { from: string; to: string })[] = []
    if (sel.people.length !== 1) return out
    const pid = sel.people[0]!
    for (const d of [...new Set(sel.cells.map(c => c.date))].sort()) {
      const here: Entry[] = []
      for (const r of recordsAt(pid, d)) if (r.kind === 'request') {
        here.push({ key: `b${reqRunOn(pid, d, r)}`, remark: String(r.remarks ?? '').trim(), refused: r.state === 'refused', hidden: r.till === false })
      }
      for (const row of leaveInputsAt(pid, d)) if (row.lw) {
        here.push({ key: `a${row.iid}`, remark: String(remarksTyped(row.remarks, row) ?? '').trim(), refused: false, hidden: !tillShown(row) })
      }
      for (const h of here) {
        const last = [...out].reverse().find(e => e.key === h.key)
        if (last && addDays(last.to, 1) === d) last.to = d
        else out.push({ ...h, from: d, to: d })
      }
    }
    return out
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const entries = useMemo(entriesNow, [sel, st0])
  const different = entries.some(e => e.remark !== entries[0]!.remark)
  const listed = different ? entries.filter(e => !e.refused && e.remark) : []
  const prefill = different ? '' : entries.find(e => !e.refused)?.remark ?? ''
  /* a request's Document and Remarks (M3 5.9, 5.10): written with the fill, where the drag holds ONE person — across
     several, each man's paper is his own (the agent's reading, M3 §7 point 2) */
  /* the tick opens as these entries' own windows show it (D1226, D953): off where every one hides its date */
  const [opened] = useState(() => ({
    words: { ...emptyDraft(), remarks: prefill, ...(entries.length && entries.every(e => !e.refused && e.hidden) ? { till: false } : {}) } as ReqDraft,
  }))
  const [words, setWords] = useState<ReqDraft>(() => carry?.unkept?.words ?? opened.words)
  /* D3613, D1341 — typing back the opening words changes nothing until this window has saved other
     words. After that, typing the opening words again is itself an edit. */
  const [savedPosting, setSavedPosting] = useState(() => ({ poDate, piDate }))
  const wroteOwn = useRef(!!carry?.unkept?.own)
  const wroteTill = useRef(!!carry?.unkept?.till)
  const kept = useRef<UnkeptWords['kept']>(carry?.unkept?.kept ?? { t: '', till: undefined, docs: new Set() })
  const ownNow = () => wroteOwn.current || words.remarks.trim() !== opened.words.remarks.trim()
  const tillOf = (draft: ReqDraft) => draft.till ?? TILL_DEFAULT
  const ownTill = () => wroteTill.current || tillOf(words) !== tillOf(opened.words)
  const carried = () => ({
    t: nPeople === 1 && ownNow() ? words.remarks.trim() : '',
    till: nPeople === 1 && ownTill() ? tillOf(words) : undefined,
    docs: nPeople === 1 ? words.docIds : [],
  })
  // D4240. A refused press cannot make the opening values count as later edits.
  const remember = (c: ReturnType<typeof carried>) => {
    if (c.t) wroteOwn.current = true
    if (c.till !== undefined) wroteTill.current = true
    kept.current = {
      t: c.t || kept.current.t,
      till: c.till ?? kept.current.till,
      docs: new Set([...kept.current.docs, ...c.docs]),
    }
  }
  // Only a successful write or an exact match can count as already kept at the next press.
  const press = <T,>(type: WarPressType, act: () => T, did: (out: T) => boolean, order: 'words first' | 'act first', places?: string, putsBack?: boolean) => {
    const c = carried()
    const result = pressWithWords({ type, cells: sel.cells, words: c, act, did, order, places, putsBack })
    if (result.went && (result.words === 'saved' || result.words === 'unchanged')) remember(c)
    return result
  }
  /* D1362, D1346, D4097 — only a single live entry can lend its remark to a stretch. Look again at
     the press, since an earlier press in this same window may have refused or replaced that entry. */
  const fillWords = () => {
    if (ownNow()) return words
    const now = entriesNow()
    return { ...words, remarks: now.length === 1 && !now[0]!.refused ? now[0]!.remark : '' }
  }
  /* a tap on a grid day closes it — keeping the typed words, as ✕ and Escape do (`closeKeeping`, below) */
  useCloseOnCellClick(() => whileLeavingBy('day', closeKeeping))

  const nPeople = sel.people.length
  const nDays = new Set(sel.cells.map(c => c.date)).size
  const who = nPeople === 1
    ? people(sel.people[0])
    : nPeople <= 3
      ? sel.people.map(people).join(', ')
      : `${nPeople} people`
  /* the dates in the title's short voice — "9–11 Nov", as round 3 drew it (today "9 Nov 26 – 11 Nov 26"), the one-day
     window's "Tue 3 Nov" carrying no year either (BidBits.tsx compactSpan) */
  const span = compactSpan(sel.from, sel.to)
  // Delete and Move only make sense when the box actually holds a movable bid —
  // a purely-empty selection (Fill only) hides them, so Move never opens on
  // nothing to move (owner, 27 Aug 26).
  const hasBids = movableCells(sel.cells).length > 0
  /* Delete only where it would change something (D332; the house rule for a control that could not work) — the same
     gates the Delete itself runs (`deletableIn` mirrors `clearCells`) */
  const canDelete = deletableIn(sel.cells) > 0
  /* DECIDE ONLY WHERE THE DAYS HOLD A BID (round 3's drawing): over days with nothing to decide Approve and Refuse only
     said so when pressed — the house rule for a control that could not work. `decidableIn` is `setBidStates`'s own
     eligibility, as the one-day window's range asks it. */
  const decideHere = canDecide && decidableIn(sel.cells) > 0
  /* THE AWARDS THE DELETE WILL TAKE (owner, D260, 27 Sep 26 — "B": it removes everything in the block, awards included,
     and the confirm names each award first). Read before anything goes, from the store's own question (`awardsIn` —
     the admin's awards; a member's Delete takes none). A block of awards alone now offers Delete too: it is not an
     empty box, and Delete is the one door to clear it; Move stays off — an award never moves (it is dated the day he
     earned it). */
  const awards = awardsIn(sel.cells)

  /* why cells were skipped, in the words of what can refuse a cell now (M1's walk, B-N1 — the bidding window is gone) */
  const skipNote = (verb: string, written: number, skipped: number) => {
    const why = skipWhy(verb, role)
    return written === 0
      ? `Nothing could be ${verb}. Those cells are ${why}.`
      : `${written} ${verb}. ${skipped} skipped: ${why}.`
  }

  /** Everyone this fill would take below zero, in the block's own order — one line each, for the one ask. */
  const belowZero = (code: string): BelowZero[] => {
    if (!wouldLeave) return []
    const out: BelowZero[] = []
    for (const pid of sel.people) {
      const dates = sel.cells.filter(c => c.personId === pid).map(c => c.date)
      const r = dates.length ? wouldLeave(pid, dates, code) : null
      if (goesBelow(r)) out.push({ callsign: people(pid), counter: r.counter, after: r.after })
    }
    return out
  }

  const fill = (code: string) => {
    /* ASK ONCE BEFORE TAKING ANYONE BELOW ZERO (D418): the first tap names each man and writes nothing; the same leave
       again goes ahead. A different leave (or a different half) asks afresh, as on the one-day sheet. */
    begin('leave')
    /* a leave's line takes the note's place above the Duration row while that note stands (D4185, D4112) */
    setNoteAt(standing ? 'top' : 'leave')
    const below = code ? belowZero(code) : []
    const token = `${code}|${JSON.stringify(below)}`
    if (below.length && confirming.current !== token) {
      confirming.current = token
      /* ONE AMBER LINE SAYS BOTH (his D4112, D2994, D4116): everyone the fill takes below zero, and only those whose
         refused bid this very leave would replace — the second tap does everything */
      const going = replacedBids(sel.cells, portion, people, code)
      setNote(going.length ? refusedBelowZero(noteFacts(going), below, code) : belowZeroAsk(below))
      return
    }
    confirming.current = null
    // D1341, D4240. Even a partial fill carries the edits on the other half in the same step.
    const own = ownNow()
    const type = !code ? clearCommandOf(sel.cells) : approving ? 'lw.placeApproved' : 'lw.edit'
    /* (Auto-approve over days that already hold this very bid, none approved, placed nothing and approved nothing: it
       did nothing — `placed`, never `written`, which counts those days so they are not called skipped) */
    const result = press(type, () => writeFill(code), out => out.did, 'act first', code)
    if (!result.went && result.why === 'refused') return sayBlocked('leave', result.refusal)
    const r = result.out
    if (result.went && code && own) wroteOwn.current = true
    if (result.went && !r.skipped && !r.pending.length) return onDone(true)
    if (code && approving) {
      const parts: string[] = []
      if (r.skipped) parts.push(!r.changed && r.pending.length ? `${r.skipped} skipped: ${skipWhy('written', role)}` : skipNote('written', r.changed, r.skipped).replace(/\.$/, ''))
      /* the door's own reason where it gave one ("He posted out on 1 Mar: refuse or delete it" — the fixes' round 2, R2-4),
         over several men each named before his (round 3, R3-4) */
      if (r.pending.length) parts.push(`${r.pending.length} day${r.pending.length === 1 ? '' : 's'} kept pending — ${r.why.length ? reasons(r.why, r.whyBy) : 'not approved (a locked week, or leave or a medical already there)'}`)
      setNote(parts.join('. ') + '.')
    } else setNote(skipNote(code ? 'written' : 'cleared', r.written, r.skipped))
    if (result.went) onDone(true, true)
  }

  /* (`did` — whether the fill itself changed anything, said by the one place that knows which writer ran) */
  const writeFill = (code: string) => {
    const draft = code && nPeople === 1 ? wordsOf(fillWords()) : undefined
    if (code && approving) {
      const out = placeApproved(sel.cells, code, draft, carried().till)
      return { ...out, did: out.placed > 0 || out.approved > 0 }
    }
    const counts = code ? setCells(sel.cells, code, draft) : clearCells(sel.cells)
    return { ...counts, changed: counts.written, pending: [], why: [], whyBy: [], did: counts.written > 0 }
  }

  /* ROUND 2 (his D1318, D1324): a course, an overseas duty or the unforeseen absence filed straight on every day of every man
     picked — no bid, nothing to approve; one man's words go with it, as with a leave. A day not his to change is named. */
  const fileDuty = (code: string) => {
    begin('extra'); confirming.current = null; setNoteAt('leave')
    /* an Other and an Attach take the window's Duration (his D1365, D1380); a course and an overseas duty whole days.
       The ONE entry's words the box opened with (D1362) are that entry's, not a new filing's (the M3 code read's Q6 — a
       leave's "Wedding" was filed onto a course over the same drag). Only his own words go with it (D1341). */
    const own = ownNow() ? words : { ...words, remarks: '' }
    const result = press('lw.file', () => fileStraight(sel.cells, code, nPeople === 1 ? wordsOf(own) : undefined, code === 'OTH' || code === 'ATCH' ? portion : 'full'),
      out => out.done > 0, 'words first')
    if (!result.went && result.why === 'refused') return sayBlocked('leave', result.refusal)
    const r = result.out
    if (result.went && !r.skipped) return onDone(true)
    setNote(r.why[0] ?? skipNote('written', r.done, r.skipped))
    if (result.went) onDone(true, true)
  }


  const del = (e: ButtonClick<HTMLButtonElement>) => {
    if (delEarly(e.nativeEvent)) return
    begin('acts')
    confirming.current = null
    setNoteAt('sel')
    if (!confirmDel) {
      setConfirmDel(true)
      delAwardIds.current = awards.map(a => a.id)
      const incl = awards.length ? `, including ${awardsClause(awards, people)}` : ''
      setNote(`Delete ${nDays === 1 ? 'this day' : `${nDays} days`} for ${who}${incl}? Tap Delete again.`)
      return
    }
    const ids = delAwardIds.current
    const result = press(clearCommandOf(sel.cells, ids), () => clearCells(sel.cells, ids), out => out.written > 0, 'act first')
    if (!result.went && result.why === 'refused') return sayBlocked('acts', result.refusal, {}, true)
    const { written, skipped, left = 0, why = [], part } = result.out
    if (result.went && !skipped) return onDone(true)
    /* a leave that stays says its own reason, never "already decided, or filed on the Inputs page" */
    const kept = why.some(isWeekWhy) ? keptByWeek(sel.cells) : null
    if (!result.went && kept) return sayBlocked('acts', weekRefusal(kept.days), {}, true)
    const rest = skipped - left
    setNote(left
      ? [part ? '' : written ? `${written} deleted.` : 'Nothing could be deleted.', `${part ? PART_DELETED : `${left} not deleted: `}${kept?.words ?? why.join('. ')}.`, rest > 0 ? `${rest} skipped: ${skipWhy('deleted', role)}.` : ''].filter(Boolean).join(' ')
      : skipNote('deleted', written, skipped))
    if (result.went) onDone(true, true)
  }

  /* D1339, D1341, D3249, D953 — on one man's drag every bid and war-approved leave on those days takes his typed
     remark, added files and choice of till (the keeper: wordskeeper.ts). Adding a file (D3249) or choosing till (D953)
     saves that change on its own; neither makes the opening remark his to write onto a replacement bid (D4097). */
  // D4240. Postings have their own history. Save the words separately after a successful posting,
  // or on the way out when there is no other press to carry them.
  const saveWords = (): WordsAlone => {
    const c = carried()
    const w = saveWordsAlone(sel.cells, c)
    if (w.kept === 'saved' || w.kept === 'unchanged') remember(c)
    return w
  }
  const unsaved = () => {
    const c = carried()
    return c.till === undefined && !c.docs.length ? 'remark' : 'changes'
  }
  const finishPosting = (direction: 'in' | 'out', date: string) => {
    const w = saveWords()
    if (w.kept !== 'refused') return onDone(true)
    // D3613. The posting itself is already saved. Its date and outcome must not
    // ask him to discard them when he follows the instruction to retry the words.
    setSavedPosting(prev => direction === 'in' ? { ...prev, piDate: date } : { ...prev, poDate: date })
    if (direction === 'out') poChoice.saved()
    // Re-read after the posting and the failed metadata command's rollback. A Delete
    // may leave just the earlier days, or none. Show the draft itself if he must copy it.
    const canRetry = wordsHaveHome(sel.cells)
    if (!canRetry) { setPoOpen(false); setPiOpen(false) }
    sayBlocked('post', w.refusal, {
      remark: unsaved(),
      posting: { who, direction, date: compactSpan(date, date), canRetry },
    })
  }
  // A new drag or a squadron change cannot wait. The command's own warning was
  // held with the press, so give its reason once where it can still be seen.
  const flushWords = (): Carried => {
    const w = saveWords()
    if (w.kept === 'refused') HOOKS.toast(refusalText('head', w.refusal, { remark: unsaved() }), 'blocked')
    return {
      unkept: w.kept === 'refused' || w.kept === 'nowhere' ? { words, own: ownNow(), till: ownTill(), kept: kept.current } : null,
      /* only what he picked or typed: an amount the app lit goes with the Duration it was lit for (D1394) — the new drag starts on Whole day */
      oil: oil.carry,
    }
  }
  if (flushRef) flushRef.current = flushWords
  const closeKeeping = (): boolean => {
    const way = leavingBy()
    if (!way) { flushWords(); onClose(); return true }
    const last = waiting.current
    /* D4279 — words another squadron's day would refuse count as lost, so where two boxes or more would go "Discard what you
       typed?" has just been answered, at a tap on a day too (Sheet.tsx useGridDayClose asks by the same count): one press, one question */
    if (nPeople === 1 && sheetCountAsks(count) && wordsStopped(sel.cells)) { onClose(); return true }
    if (last && last.way === way && last.draft === words) {
      /* (the ways out hand over no press: it is the one being heard) */
      if (tooSoon(window.event, last)) return false
    } else {
      const w = saveWords()
      if (w.kept === 'refused') {
        holdRow(head.current)
        /* D4276, "He can copy his words before leaving": an open posting form steps aside, so the Remarks box stands in sight
           under the note. What he picked in the form is kept for when he opens it again. */
        setPoOpen(false)
        setPiOpen(false)
        setDelArmed(false)
        const text = sayBlocked('head', w.refusal, { remark: unsaved(), again: way }, false, { way, draft: words, ...askedNow() })
        if (!isLwOnScreen() || way === 'create') HOOKS.toast(text, 'blocked')
        return false
      }
    }
    onClose()
    return true
  }

  /* THE RULES' REASONS, EACH A SENTENCE OF ITS OWN (the fixes' round 3, R3-4): run together they read as one; and the door's
     words were written for an Approvals line, which already names the man — so over several men each is named first
     ("Ranger: He posted out on 11 Feb: refuse or delete it. Rocky: …") */
  const reasons = (why: readonly string[], by: readonly WhyOf[]): string =>
    sel.people.length > 1 && by.length ? by.map(w => `${people(w.personId)}: ${w.why}`).join('. ') : why.join('. ')

  const decide = (bid: BidState) => {
    begin('acts')
    confirming.current = null
    setNoteAt('end')
    /* (the till tick this press chose goes with an approval — D953: a tick turned back on is held against a neighbouring
       leave whose date is hidden, which the bid itself cannot keep) */
    const tick = carried().till
    const result = press('lw.decide', () => setBidStates(sel.cells, bid, tick === undefined ? undefined : { till: tick }), out => out.decided > 0, 'words first', undefined, bid !== 'approved')
    if (!result.went && result.why === 'refused') return sayBlocked('acts', result.refusal)
    const res = result.out
    const { skipped, already, why } = res
    if (result.went && !skipped && !already) return onDone(true)
    /* (a Refuse a damaged week stopped names the week, as Delete does) */
    const kept = why.some(w => isWeekWhy(w)) && bid !== 'approved' ? keptByWeek(sel.cells) : null
    if (kept && !result.went && !already && why.every(isWeekWhy)) return sayBlocked('acts', weekRefusal(kept.days))
    setNote(decidedWords(res, bid, kept, reasons))
    if (result.went) onDone(true, true)
  }

  /* everyone fills: a member's fill writes his open days from today and counts the rest skipped (D1177, D1211) */
  const canFill = true
  /* WAY C over a drag (his D2653 a, d; D2732 Q2): a posting open, the sheet is the posting's alone — the leave's parts step
     aside and the head names the act, "Cinch  Post out"; the range's first day stands in the "PO from" box */
  const posting: 'Post out' | 'Post in' | null = nPeople === 1 && onPostOut && poOpen ? 'Post out' : nPeople === 1 && onPostIn && piOpen ? 'Post in' : null
  /* ON A PHONE ONE MAN'S PICKED DAYS STAY IN SIGHT (his D1290 — "the day just tapped or the days just picked"; chat 197,
     Astra's blind read): as the window opens over one man's days, and again as it becomes a posting, whose sheet is
     taller. The first day picked is the one kept above it; never on a store update or an Undo (D672). Over several men
     the window stays as it was. */
  useLayoutEffect(() => {
    if (nPeople !== 1) return
    const wide = !isPhoneWidth()
    if (!wide || blocked || confirmDel) keepCellAboveSheet(sel.people[0]!, sel.from, { room: true, wide })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a change of sheet or note, never an unrelated grid update
  }, [posting, blocked, confirmDel])
  useEffect(() => releaseCellRoom, [])
  const poForm = usePostingFocus(posting)
  /* THE NOTE BEFORE A LEAVE IS TAPPED (his D4069, D4185, D4116 — round 15, step 5): one amber line directly above the
     Duration row while a leave placed now would replace a refused bid on any picked day of any picked man — naming only
     those whose bid goes, nothing of the others. The store's one question (state/refusednote.ts), so it never promises
     what the fill would not do; it follows the Duration and asks for no second tap. */
  const noteFacts = (hits: NoteFacts['hits']): NoteFacts => ({ role, portion, hits, days: nDays, people: nPeople })
  const standing = posting ? '' : refusedNote(noteFacts(replacedBids(sel.cells, portion, people)))
  const pressLine = note && noteAt === 'top' ? note : ''
  const topLine = pressLine || standing
  const durRow = useRef<HTMLDivElement>(null)
  useKeepBelowStill(durRow, topLine)
  const holdRow = useKeepRowStill(blocked ?? note)
  const footNote = noteAt === 'end' ? note : ''
  useFootNoteGuard(footNote)
  /* THE REFUSED BIDS ON THE PICKED DAYS, ONE LINE EACH UNDER THE NAMES (his D4120): only a picked man with a refused bid
     gets a line — his name first where several are picked, then its leave and half and who placed and refused it, in the
     one-day window's form (D4113, D4114, D4119); nothing for the others. A refused leave of several days is one line. */
  const refusedLines: Array<{ key: string; who?: string; f: PlacedFacts }> = []
  for (const pid of sel.people) {
    const seen = new Set<string>()
    for (const c of sel.cells) {
      if (c.personId !== pid) continue
      for (const f of placedFacts(pid, c.date)) {
        if (!f.refused) continue
        const k = reqRunOn(pid, c.date, f.refused)
        if (seen.has(k)) continue
        seen.add(k)
        refusedLines.push({ key: `${pid}-${f.key}`, ...(nPeople > 1 ? { who: people(pid) } : {}), f })
      }
    }
  }

  /* G1-1 — WHAT A DOOR WOULD LOSE OF THIS WINDOW (his D3349; D3613 Q-A "a Leave War sheet that loses its words", Q-B one
     control one box, a pick too, Q-B2 a file picked always asks, Q-G what is kept is not lost; the survey docs/superpowers/
     briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md row 2). A door closes it by `closeKeeping`, which keeps one man's
     typed words on the bids and the war's leave of his days — so the words count only where they have nowhere to go (his
     days empty); the Duration, Grant OIL's reason, giver and amount (the pick and its "other" box one box, against what
     the panel opens on — useGrantOil.ts) and any unsaved posting choices go. No record: it acts on
     the cells dragged. */
  const lostWords = nPeople === 1 && !wordsHaveHome(sel.cells) ? words : opened.words
  const count: FormCount = {
    boxes: changedBoxes(
      [lostWords.remarks, lostWords.till, lostWords.docIds, portion, ...oil.boxes, poChoice.picked, poDate, piDate],
      [opened.words.remarks, opened.words.till, opened.words.docIds, 'full', ...oil.opened, poChoice.opened, savedPosting.poDate, savedPosting.piDate],
    ),
    ...(lostWords.docIds.length ? { always: true } : {}),
  }

  // D3413, D3613. A restore cannot save on close. Count only the edits still waiting
  // when Undo or Redo asks. A press already on the Undo list carries its own words (D4240).
  const lost = (): FormCount | null => {
    if (nPeople !== 1 || !wordsHaveHome(sel.cells)) return null
    const c = carried()
    const docs = c.docs.some(id => !kept.current.docs.has(id))
    const remark = c.t && c.t !== kept.current.t
    const till = c.till !== undefined && c.till !== kept.current.till
    const extra = (remark ? 1 : 0) + (till ? 1 : 0) + (docs ? 1 : 0)
    return extra ? { boxes: count.boxes + extra, ...(docs || count.always ? { always: true } : {}) } : null
  }

  return (
    /* its spoken name follows what it is — "Post out" / "Post in" while a posting (chat 197, the fresh Opus read's 4) */
    /* (`goesAt`: every applied Undo or Redo drops the picked days, so the Undo's question asks about this panel — G1-4, his
       D3413: an Undo or Redo that would close the form asks first; drawn for this panel on card 154 part 1) */
    <Sheet testid="select-sheet" label={posting ?? 'Selected days'} onClose={closeKeeping} closeMayStay modal={false} count={count} lost={lost} goesAt="restore" closeOnSignOut>
      {blockedRow('head')}
      <div className="bidsheet-hd" ref={head}>
        <span className="who" data-testid="sel-who">{who}</span>
        {posting ? <PostAct act={posting} testid="sel-po-title" />
          : <span className="dt when" data-testid="sel-span">{span} · {nDays} day{nDays === 1 ? '' : 's'}</span>}
        {role === 'admin' && !posting && <ApproveSwitch testid="sel-approve-tick" on={approve} onChange={v => { setApprove(v); confirming.current = null }} />}
        <SheetX testid="sel-cancel" label="Cancel" />
      </div>
      {!posting && (<>
      {refusedLines.length > 0 && (
        <div className="bidsheet-row bp-placed" data-testid="sel-placed">
          {refusedLines.map(l => <PlacedLed key={l.key} f={l.f} who={l.who} />)}
        </div>
      )}
      <DayLine days={line.days} label={line.label} />

      {/* ONE FORMAT AND LOOK FOR THE TWO SHEETS (owner, D264; his order, D331 "1 A"): the same rows in the same order as
          the one-day sheet — what is already there first (Decide, then Selected: Move · Delete), then placing new leave
          (How much, Which leave) — and the same two buttons for Move and Delete (SheetActions.tsx). The drag IS this
          sheet's selection, so it has no How many (the one-day sheet's, D335). */}
      {note && noteAt === 'sel' && <div className="bidsheet-row"><span className="note warn" data-testid="sel-note"><KeepWhole text={note} /></span></div>}
      {blockedRow('acts')}
      {(decideHere || hasBids || canDelete) && (
        <div className="bidsheet-row bp-acts" data-testid="sel-actions" role="group" aria-label="Actions">
          {/* grey at rest, their words in their colours (his D1361) — over a drag nothing is lit: its days may hold
              different answers */}
          {/* a picked range is never one decided state, so these only ever wait: each its drawn tick or cross (his D2881) */}
          {decideHere && <button className="dchip dec approve" data-testid="sel-approve" onClick={() => decide('approved')}><DecideMark kind="approve" />Approve</button>}
          {decideHere && <button className="dchip dec refuse" data-testid="sel-refuse" onClick={() => decide('refused')}><DecideMark kind="refuse" />Refuse</button>}
          {hasBids && <MoveChip testid="sel-move" onClick={() => {
            begin('acts')
            confirming.current = null
            const w = saveWords()
            if (w.kept === 'refused') return sayBlocked('acts', w.refusal)
            onClose()
            onMove(sel)
          }} />}
          {canDelete && <DeleteChip testid="sel-delete" armed={confirmDel} held={blocked?.held} onClick={del} early={delEarly} />}
        </div>
      )}

      {canFill && (
        <>
          {listed.length > 0 && (
            <div className="bidsheet-row sel-rmks" data-testid="sel-remarks-list">
              {listed.map(e => <span key={`${e.key}-${e.from}`} className="dl-ro-words sel-rmk-line" data-testid="sel-remark-line">“{e.remark}” · {compactSpan(e.from, e.to)}</span>)}
            </div>
          )}
          {/* Matrix also retires the posting controls when the person has gone. */}
          {blockedRow('post')}
          {nPeople === 1 && <ReqWordsRows compact value={words} onChange={w => setWords(was => sameDraft(was, w) ? was : w)} start={sel.from} end={sel.to} testPrefix="sel" who={{ personId: sel.people[0]! }} />}
          {/* the note's line, directly above the Duration row (D4185) — no room kept for it, no `aria-live` (D3071) */}
          {topLine && (
            <div className="bidsheet-row bp-refnote" data-testid="sel-refnote-row">
              <span className="note warn" data-testid={pressLine ? 'sel-note' : 'sel-refused-note'}><KeepWhole text={topLine} /></span>
            </div>
          )}
          <div className="bidsheet-row bp-dur" role="group" aria-label="Duration" ref={durRow}>
            {PORTIONS.map(p => (
              <button key={p.portion} data-testid={p.testid}
                className={`pchip${portion === p.portion ? ' on' : ''}`}
                aria-pressed={portion === p.portion}
                onClick={() => {
                  if (noteAt === 'top' || noteAt === 'leave') setNote('')
                  setPortion(p.portion); confirming.current = null
                }}>
                {p.label}
              </button>
            ))}
          </div>

          <div className="bidsheet-row" role="group" aria-label="Which leave">
            {blockedAt('leave')}
            {/* the one-day window's buttons (M3 5.2–5.6): his figures where the drag holds one man, none across several
                (the below-zero ask still names each — the agent's reading, M3 §7.2) */}
            {/* THE LINE STANDS ABOVE THE LEAVE BUTTONS, NOT UNDER THEM (his D2030, 13 Nov 26 — "can u make the buttons i
                clicked to not move?"). The window stands on the foot of the screen and grows upward (bidpicker.css), so
                whatever appears lifts all that is above it and nothing below it: under the buttons, the below-zero ask
                raised them by its own height and the second tap it asks for missed (e2e/leavewar.spec.ts, "stays put"). */}
            {note && noteAt === 'leave' && <span className="note warn" data-testid="sel-note"><KeepWhole text={note} /></span>}
            <LeaveButtons portion={portion} onPick={fill} filled={approving} testPrefix="sel"
              figure={wouldLeave && nPeople === 1 ? code => { const r = wouldLeave(sel.people[0]!, sel.cells.map(c => c.date), code); return r ? (r.notTyped ? 'nt' : r.after) : null } : undefined} />
          </div>

          {/* No Medical row: medical is member-filed only (owner, 13 Sep 26) —
              the war never creates it, whatever the role. */}
        </>
      )}

      {/* PO only for a single person (posting several out from one drag is too
          heavy an act for one tap; the PO flow picks its own date anyway). "PO", as on the one-day sheet (the mock-up's
          reading, uncorrected — D331). */}
      {/* behind the ⋯ in the fourth place of the row under the leaves, as on the one-day window (his D1326) */}
      {!poOpen && !piOpen && !oilOpen && (
        <div className="bidsheet-row bp-extra" data-testid="sel-extra-row">
          {/* CSE · OD in the first two places (round 2); the third is the one-day window's Grant OIL (not offered over a
              drag); the ⋯ the fourth — Other (an admin's, his D1356 / D1365: filed under Unavailable on the Duration
              picked) and, for one man, Post out */}
          <DutyButtons onFile={fileDuty} testPrefix="sel" />
          {role === 'admin' && <GrantOilButton testid="sel-oil" label="Grant OIL" title="Grant OIL — one grant on each day picked, one reason for all" onPick={openOil} />}
          {/* Attach first, for everyone (his D1378, D1379) — a member's ⋯ holds it alone */}
          <MoreButton testid="sel-more" items={[
            { key: 'atch', testid: 'sel-file-ATCH', label: 'Attach', title: 'Attach: attached to another squadron, a job or an exercise — filed under Unavailable on the schedule, for the Duration picked; where to is added on the Inputs page', onPick: () => fileDuty('ATCH') },
            ...(role === 'admin' ? [{ key: 'oth', testid: 'sel-file-OTH', label: 'Other', title: 'Other: out of the manning — filed under Unavailable on the schedule, for the Duration picked', onPick: () => fileDuty('OTH') }] : []),
            ...(role === 'admin' && onPostOut && nPeople === 1 ? [{ key: 'po', testid: 'sel-postout', label: 'Post out', title: 'Post out — their last day in the squadron',
              /* the leave's note steps aside with the leave's parts — a decision's words never stand under the posting's
                 button (chat 197: the fresh Opus and Fable reads, F2 / C) */
              onPick: () => { begin(); setNoteAt('end'); poChoice.open(); setPoOpen(true); confirming.current = null } }] : []),
            /* …and its twin, Post in, as the one-day window's ⋯ holds them (his D1326; [LW-DRAG-MORE-MENU]) */
            ...(role === 'admin' && onPostIn && nPeople === 1 ? [{ key: 'pi', testid: 'sel-postin', label: 'Post in', title: 'Post in — their first day in the squadron',
              onPick: () => { begin(); setNoteAt('end'); setPiOpen(true); confirming.current = null } }] : []),
          ]} />
        </div>
      )}
      {role === 'admin' && oilOpen && (
        <>
          <div className="bidsheet-row postout">
            <input className="oil-text" maxLength={MAX_REASON} data-testid="sel-oil-why" aria-label="Reason" placeholder="why — any reason"
              value={oil.note} onChange={e => oil.onNote(e.target.value)} />
            <input className="oil-text given" maxLength={MAX_GIVEN_BY} data-testid="sel-oil-given-by" aria-label="Given by" placeholder="given by (optional)"
              value={oil.given} onChange={e => oil.onGiven(e.target.value)} />
          </div>
          {blockedRow('oil')}
          <OilAmount testPrefix="sel-oil" pick={oil.pick} other={oil.other} err={oil.err} onPick={oil.onPick} onOther={oil.onOther} onGive={giveOil} />
        </>
      )}
      </>)}
      {onPostIn && nPeople === 1 && piOpen && (
        <div className="po-form" ref={poForm}>
          <PostField label="PI from">
            {/* the app's own date box, as the one-day window's "PI from" (owner D796, D797) */}
            <DateBox className="dateinput" testid="sel-pi-date" label={`Post ${people(sel.people[0])} in from`} value={piDate} onChange={v => { setNote(''); setPiDate(v) }} />
          </PostField>
          <PostLine>
            Their first day in the squadron. Days before it are blank and count nobody —
            leave can still be dated there.
          </PostLine>
          {blockedRow('post')}
          <div className="po-foot">
            <button className="dchip po-main" data-testid="sel-pi-confirm" disabled={postingDisabled('in')}
              onClick={() => {
                // D4240. Post in normally returns true even when its lw.edit rolls back.
                // Own that command here so the words wait for the final answer.
                begin('post')
                setNoteAt('end')
                if (postingDisabled('in')) return
                /* (a posting has its own history — D350: it carries no words; they are saved after it, by finishPosting) */
                const result = pressWithWords({ type: 'lw.edit', cells: sel.cells, words: { t: '', till: undefined, docs: [] },
                  act: () => onPostIn(sel.people[0], piDate), did: () => true, order: 'act first' })
                if (!result.went) return result.why === 'refused' ? sayBlocked('post', result.refusal) : undefined
                if (result.out) return setNote(result.out)
                finishPosting('in', piDate)
              }}>
              Post in
            </button>
          </div>
        </div>
      )}
      {onPostOut && nPeople === 1 && poOpen && (
        <div className="po-form" ref={poForm}>
          {/* the choices first, then the date, the one line, the button — as on the one-day sheet (way C, D2653; D229,
              D294, D298, D300) */}
          <OutcomeChips value={poOutcome} testid="sel-po" noSans={poNoSans} onChange={o => { setNote(''); poChoice.pick(o); setDelArmed(false) }} />
          <PostField label="PO from">
            {/* the app's own date box, as the one-day sheet's "PO from" (owner D796, D797) */}
            <DateBox className="dateinput" testid="sel-po-date" label={`Post ${people(sel.people[0])} out from`} value={poDate} onChange={v => { setNote(''); setDelArmed(false); setPoDate(v) }} />
          </PostField>
          {poOutcome !== 'none' && outcomeLine(poOutcome, poDate, !!(hasAccount && hasAccount(sel.people[0]))) && (
            <PostLine testid="sel-po-line">{outcomeLine(poOutcome, poDate, !!(hasAccount && hasAccount(sel.people[0])))}</PostLine>
          )}
          {poAmber && <PostWarn testid="sel-po-blocked">{poAmber}</PostWarn>}
          {blockedRow('post')}
          <div className="po-foot">
            {/* a Delete asks twice (D287 (3)), its second ask a card hanging from this button (owner D1628); the app's blue
                main button (D2653 b) */}
            <button ref={poBtn} className="dchip po-main" data-testid="sel-po-confirm" disabled={postingDisabled('out')} aria-expanded={delArmed || undefined}
              onClick={() => {
                if (poOutcome === 'delete') {
                  if (postingDisabled('out')) return
                  begin('post')
                  setDelArmed(true)
                  return
                }
                postNow(poOutcome)
              }}>
              Post out
            </button>
          </div>
          {delArmed && (
            <AskCard at={poBtn.current} onCancel={() => setDelArmed(false)} testid="sel-po-delete-ask" label={`Delete ${who}?`} question={`Delete ${who}?`}
              sub={outcomeLine('delete', poDate, !!(hasAccount && hasAccount(sel.people[0])))} warn={poAmber || undefined}>
              {/* the app's reddish Delete, as on the one-day sheet's card (his D4660) */}
              <button type="button" className="abtn danger" data-testid="sel-po-delete-go" onClick={() => postNow('delete')}>Delete</button>
              <button type="button" className="abtn primary" data-testid="sel-po-delete-cancel" onClick={() => setDelArmed(false)}>Cancel</button>
            </AskCard>
          )}
        </div>
      )}

      {footNote && <div className="bidsheet-row"><span className="note warn" data-testid="sel-note"><KeepWhole text={footNote} /></span></div>}
    </Sheet>
  )
}
