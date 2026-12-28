/* THE INPUT'S OWN WINDOW AND ITS PARTS — the components of the input editor, moved whole out of ui/inputedit.tsx on 3 Nov 26
   (the Inputs batch's React Doctor ride, [DOCTOR-INPUTS-RIDE]): a file that draws components exports only components
   (only-export-components), so the editor's window (`InputEditor`), its span and SANS pickers and its document field live
   here, and every rule they apply — the saves, the OIL question, the medical cascades, the drafts — stays in
   ui/inputedit.tsx, imported from there. Nothing in them was reworded. */
import { cxOf, cxWhy, cxSays } from './inputcard-model'
import { FloatWin } from './FloatWindow'
import { bringForward, newNo } from './winorder'
import { holdPageScroll } from './floatwin'
import { placedLineOf } from './placedline'
import { PeoplePick, PlaceholderGroup } from './PeoplePick'
import { followPeople, pickProblem, samePeople, sansFor, type PickPress } from './peoplepick-model'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { inputUnitOf, inputSquadrons, INPUTS, TITLE_MAX, titleOf, DATES, inpId, inpType, isSansAvail, isUpchit, isDownchit, isLeave, needsDoc, defaultAllday, baseYear, remarksTyped, tillOfISO, tillDefaultISO, shortYear, idsOf, leadOf, holds, isPlaceholderInput } from '../engine/inputs'
import { upchitEffects, medClashes } from '../engine/medical'
import { UpchitConfirm } from './UpchitConfirm'
import { MedClashConfirm } from './MedClashConfirm'
import { OilConfirm } from './OilConfirm'
import { DocConfirm } from './DocConfirm'
import { docPick, docGet, rowDocIds } from '../state/docs'
import { ClipIcon, PenIcon, UploadIcon } from './icons'
import { PEOPLE, isSpecial } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { stampChanged } from '../state/inputstamp'
import { notify, heldWindowBand, switchRoleView } from '../state/store'
import { canEditOwn } from '../state/auth'
import { me, isMe, mayEditInput, mayFileGroup, mayMovePlace, pageUnit, adminOfUnit, pageOffered, heldByMemberView } from '../state/perms'
import { todayIso } from '../engine/editlog'
import { UNIT } from '../engine/unitview'
import { MoveBandView } from './MoveBand'
import { holdReadOnly } from './heldro'
import { INPEDIT, INPEDIT_REFOUND, setInpEdit, OILASK, OILDAYS, OILOWN, setOilAsk, setDocView } from './pops'
import { inputDlgDrawn } from './windrawn'
import { CURPAGE, INPVIEW, revealInput, revealMedInput } from '../state/view'
import { endToast, toastAt, toastHeld } from './toast'
import { noteUnlessSeen } from './seen'
import { useVersion } from './useStore'
import { useWarFacts } from '../leavewar/sync'
import { replacedSays, useUndoMark } from './undofollow'
import { undoNoteReplaced } from '../state/undo-wire'
import { RangeCal } from './RangeCal'
import { DateBox } from './DateBox'
import { TypeLegend } from './TypeLegend'
import { clickedOutside } from './outside'
import { useSheet } from './sheetfocus'
import { AskCard, eatAnswerTwin, useQuestion } from './AskCard'
import { discardStanding } from './discard'
import { backToHisBox } from './DiscardCard'
import { CardLines, SharedDeleteCard } from './SharedDeleteCard'
import { TakeOffCard } from './TakeOffCard'
import { deleteForAll, keepsAfterLeaving, leftNote, setOpenWin, takeMeOutOf } from './shareddelete-model'
import { keptNote, keptPeople, offAsked, switchDrops } from './takeoff-model'
import { findScroller } from './edgescroll'
import { lastPressed } from './lastpress'
import { useGuardCount } from './guard'
import { staysRejected, rosterOptions, archivedOptions, fmt, fmtDay, unfmt, hasHalf, spanOf, spanFields, SPANS, SANS_ROWS, sansRefusal, isoOrd, ordISO, applyMedPlan, medKeptSegments, mintMedSegments, typeOptions, draftOf, normalizeInputDraft, docGate, oilGate, mergeOil, oilSaid, oilStands, oilAnswered, oilUnansweredWords, oilSummary, inputAfter, goesOf, draftSaved, sayCut, OIL_BELL_SAID, TYPE_ALLOW, protectedInput, medPlanProtected, medicalLocked, medSegmentsProtected, placeholderRefused, placeholderWhy, commitNewInput, commitInputEdit, medAskFor, saveBatchX, saveBatch, giveBackCuts, askOilIfPending, removeInput, upchitDeleteAsk, sharedRefusal, oneManRefusal, inputWho, howMany, commitInput, fieldSay, progOf, offersFor, whoDoorRefusal, draftImage, stayThenJoin } from './inputedit'
import type { Span } from './inputedit'
import { OIL_CHANGED } from './oilkey'
import { PARTS, type Part, partDrawn, partHeld, partTake, partUnmoved, settleParts, changedParts } from './inputparts'

/* the warning before a shared input is deleted, its buttons' names at this door (ui/SharedDeleteCard.tsx) */
const DEL_IDS = { card: 'inped-delall', yes: 'inped-delall-yes', me: 'inped-delall-me', no: 'inped-delall-no' }
/* THE ROLE CHIP'S SWITCH BACK (the guard rail's plan §4.1 row 5): the held window's own way back to the admin view, so the
   window it is drawn on — the Input window's two rows — is left out of the guard's count, every other row still asked; it
   stands where the badge stands, so a refusal's note hangs there. No press reaches a window the member view holds after
   Build 1 (B16), and Build 2 removes the chip */
const CHIP_SWITCH = { skip: ['inputedit', 'inputdlg'], from: 'bar' as const }
/* THE ROAD A SAVE CAME BY, for the question before people come off (his D4761, drawing 10): "Save" itself (`skipDoc`, once "No document" is
   answered), or the OIL question by its own two buttons or the bell, with the options it is put with */
type SaveRoad = { skipDoc: boolean } | { oil: NonNullable<Parameters<typeof oilGate>[3]>; bell?: boolean }
/* whom he has agreed to take off, on this one try */
type Agreed = readonly string[]
/* THE PARTS THE WINDOW FOLLOWS when its record changes behind it (the calendar plan §3.7): every part of the one table
   (ui/inputparts.ts PARTS — the keys each owns, its words, whether its box is drawn, and what Save would write of it).
   NOT THE PERSON: who it is for is followed as people (peoplepick-model.ts followPeople), never as a field. */
const FOLLOWED: readonly Part[] = PARTS.filter(p => p.k !== 'person')
/* who a record names as a window opens on it: a saved input's own list; a new one's seed its one person, or nobody where it
   names nobody (another squadron's page, §18.6: the list starts on "Pick…") */
const namedIn = (r: any): string[] => (!r ? [] : !r._new ? idsOf(r).map(String) : r.person == null || r.person === '' ? [] : [String(r.person)])
export function SpanPicker({ id, span, onPick }: { id: string, span: Span, onPick: (m: Span) => void }) {
  return <div className="spanpick" id={id} role="group" aria-label="Duration">
    {SPANS.map(([m, label, title]) =>
      <button key={m} type="button" className={'spanbtn' + (span === m ? ' on' : '')}
        aria-pressed={span === m} title={title} data-span={m}
        onClick={() => onPick(m)}>{label}</button>)}
  </div>
}

export function SansPicker({ id, sans, onChange }: { id: string, sans: any, onChange: (next: any) => void }) {
  const set = (k: string, checked: boolean) => {
    const next = { ...(sans || {}) }
    if (checked) next[k] = true; else delete next[k]
    onChange(next)
  }
  return <div className="sanspick" id={id} role="group" aria-label="SANS availability">
    {SANS_ROWS.map(([k, label]) => (
      <label className="sanspick-ck" key={k}>
        <input type="checkbox" checked={!!(sans && sans[k])}
          onChange={e => set(k, e.target.checked)} /> {label}
      </label>
    ))}
  </div>
}

/* THE UPLOAD CONTROL every editor renders when needsDoc(type) — one
   component so the add form, the in-table row editor and the modal cannot
   grow three file inputs with three behaviours. An entry holds SEVERAL
   files now (owner, 1 Sep 26 — "upload several files into a single entry
   and delete or reupload"): each attached file is a chip with a ✕ that
   drops it from the DRAFT list (nothing changes until Save — Cancel stays
   a real cancel, and the store keeps every stored file either way, because
   undo can resurrect a record), and the button appends more. Picking files
   stores each at once (state/docs); a refused file (wrong kind, over the
   cap) toasts and the rest still land.
   A CHIP'S NAME OPENS ITS FILE (his D1292, 24 Oct 26 — "After I upload the document. I should be able to click on the image to
   preview what I uploaded"; [LW-DOCFIELD-CHIP-OPENS]): a tap on the name shows that file in the app's document viewer, over
   the window it sits in — straight after it is picked, nothing saved yet, as well as later; the ✕ beside it only takes it
   off. The viewer opens read only (no "Edit input": the window it was opened from is where the entry changes) on the page
   `viewRow` names — whose, which kind, which days, as the window has them now — every chip's file on it, the one tapped
   shown first. Every caller says what that page is, so no chip can open on a blank one. */
function viewDocFile(row: any, ids: readonly string[], id: string): void {
  if (!row) return
  setDocView({ row: { ...row, docId: undefined, docIds: [...ids] }, readOnly: true, docId: id })
  notify()
}
/* A DOCUMENT CHOSEN LATE (the guard rail's plan §5.4 — the one write that did not stop on `held`): `locked` — the window is
   held (his move at midnight, a right ended) — so a file chosen in a chooser opened before is not stored and changes no
   list; the file box is cleared as before. */
export function DocField({ ids, onIds, viewRow, locked, pick = docPick }: { ids: string[], onIds: (ids: string[]) => void, viewRow: () => any, locked?: boolean, pick?: typeof docPick }) {
  const ref = useRef<HTMLInputElement>(null)
  const have = ids || []
  return <span className="docfield">
    <input ref={ref} type="file" accept="image/*,application/pdf" multiple hidden
      onChange={e => {
        const fs = e.target.files ? [...e.target.files] : []
        e.target.value = ''
        if (locked || !fs.length) return
        /* one pick, one note: a file not kept and a file refused said together, the warning first (state/docs.ts docPick
           — his D3457, D3463) */
        const fresh = pick(fs, (msg, kind) => HOOKS.toast(msg, kind))
        if (fresh.length) onIds([...have, ...fresh])
      }} />
    {have.map(id => {
      const doc = docGet(id)
      return <span key={id} className="docchip" title={doc ? doc.name : 'Document'}>
        <button type="button" className="docname docopen" title={`Open ${doc ? doc.name : 'the document'}`}
          onClick={() => viewDocFile(viewRow(), have, id)}>{doc ? doc.name : 'document'}</button>
        <button type="button" className="docdel" aria-label={`Remove ${doc ? doc.name : 'document'}`}
          onClick={() => onIds(have.filter(x => x !== id))}>✕</button>
      </span>
    })}
    <button type="button" className={'abtn docbtn' + (have.length ? ' has' : '')}
      title={have.length ? 'Attach another file (photo or PDF)' : 'Attach the supporting document (photo or PDF)'}
      onClick={() => ref.current && ref.current.click()}>
      <UploadIcon /><span>{have.length ? 'Add' : 'Document'}</span>
    </button>
  </span>
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the ONE window every door opens (the Inputs page, the week, the board): one draft, its questions and its record-follow kept together so a Save can never write from a half; split it and the draft's rules split with it — a design job of its own, not a tidy-up; moved whole from inputedit.tsx on 3 Nov 26 with this finding already on it (D1534: the area's findings ride with its batch)
export function InputEditor() {
  useVersion()
  /* …AND ON THE WAR'S OWN SIGNAL (23 Dec 26): its OIL lines and their buttons are worked out from the holidays, which are the war's
     facts and are saved without the schedule's signal. A holiday outside the loaded week taken away left "credited…" and
     "Change…" standing until something else drew the window again; the List and the day's list had moved at once. */
  useWarFacts()
  const r = INPEDIT
  const open = !!r
  /* the dialog opens on an EXISTING row for an edit, or on a seed row carrying
     `_new` for the board's + Add — same fields, but Save inserts rather than
     overwrites and there is nothing to Delete (see commitNewInput) */
  const isNew = !!(r && r._new)
  /* which board panel the + Add came from (owner, 19 Aug 26) — 'g' the Ground
     Programme (+ Inputs: activity types only, accepted straight onto the
     programme), 'u' Unavailable (leave/medical/OD only, with a date range),
     's' SANS Availability (the type is fixed, SANS aircrew only). '' is an
     ordinary EDIT, which keeps the full type list — retyping an existing row
     across groups is a real move the app already handles. */
  const ctx = isNew ? (r._ctx || '') : ''
  /* GUARD RAIL (owner, 27 Aug 26): a medical input stays medical. Editing a
     downchit offers ONLY the downchit family (ATT C/B, OML, HL) — never a
     retype into leave or a course, which would strand its mandatory document
     and the trim rules; an upchit edit likewise stays an upchit. The
     cross-group retype the comment above allows is kept for non-medical rows.
     Board + Add keeps its own TYPE_ALLOW list; this only narrows an EDIT. */
  const typeFilter = ctx ? TYPE_ALLOW[ctx]
    : (r && !isNew && isDownchit(r.type)) ? isDownchit
    : (r && !isNew && isUpchit(r.type)) ? isUpchit
    /* and no input already filed is turned INTO SANS availability (D620: it is filed on the SANS calendar only); a
       SANS commitment's own editor keeps the full list, as built */
    : (r && !isNew && !isSansAvail(r.type)) ? TYPE_ALLOW.i
    : undefined
  /* what is typed in the window's fields. WHO IT IS FOR IS NOT AMONG THEM: a person written here is read by nobody — see
     `draft`, below, which every reader takes */
  const [typed, setDraft] = useState<any>(null)
  /* the upchit save-time summary (owner, 27 Aug 26) — effects to show + the
     commit its Save runs; null = no sheet over this dialog */
  const [upConf, setUpConf] = useState<any>(null)
  /* the medical clash sheet (owner, 27 Aug 26) — the clashes to put to the
     filer plus the span ordinals its Save resolves against */
  const [medConf, setMedConf] = useState<any>(null)
  /* the OIL ask (owner, 28 Aug 26) — the oilGate payload, with the options it was asked by (`opts`: the gate is asked again by the
     same — `putOil`, below); null = no sheet */
  const [oilConf, setOilConf] = useState<any>(null)
  /* the medical-document ask (owner, [SYNC-INTEG]) — {who, typeLabel}; null = no sheet */
  const [docConf, setDocConf] = useState<any>(null)
  /* …AND THE TEXT-UNDO KEYS HELD WHILE ONE OF THEM STANDS IN FRONT OF THE FORM (G1-fix4 item 7 — the fourth reads' Fable
     note, reproduced in a real browser: with the OIL question up at Save, Ctrl+Z took the last letters off the Remarks behind
     it). Since G1-fix5 item 8 each of the four sheets holds them itself, wherever it opens (UpchitConfirm, MedClashConfirm,
     OilConfirm, DocConfirm — a row's OIL chip on the Inputs list, the OIL wait and the medical move draw them over this
     window too, reproduced the same way), so the hold this window kept for its own four went into them */
  const box = useRef<HTMLDivElement>(null)
  const keepDraft = useRef(false)
  /* A WINDOW ON THE INPUTS PAGE (owner D641: "an input or a commitment being filed" is one of the windows that drag
     while the page behind works; the plan §3.7: "the input / commitment editor when it is opened on the Inputs page").
     Opened from the board or the week it stays the blocking dialog it was — outside this job's mock-ups.
     A window does not block, so the record it shows CAN be changed behind it. The rule is the plan's: "an editor never
     saves a field its user did not change". `base` is the record as the window last saw it; on every change behind it
     a field he has not touched takes the live value silently, and a field changed BOTH ways is put to him (`clash`).
     `shown` is the record the window holds, for the one-editor-at-a-time question (`swap`). */
  const win = open && CURPAGE === 'inputs'
  /* HELD WHEN ITS PAGE'S SQUADRON CHANGES UNDER IT (state/typing-hold.ts "the schedule side" — the walk of 21 Nov 26, W3-F3;
     his D2243 Q7: a window open across the change is held, the band says so, nothing saved into the new squadron). The
     window remembers the squadron its page showed when it opened — his own pages' (Inputs and its calendars, an upchit's
     own window) or the schedule in view's; once that page shows another (his own move taking effect at midnight) the
     window stays as it stood, its Person list still the squadron it opened on, with the band across its top and "Close",
     and its Add, Save, Delete and "Take me out" do nothing. */
  /* the kind of page it was OPENED on is kept with it: a landing that moves the page under it (D2381 — a squadron he only
     views lands on its View-only Sched) must not make his own page's window judge itself by the schedule's squadron and
     come back live (Fable's read of 23 Nov 26, finding 1) */
  const ownNow = !!r && (isNew ? !!(r._calendar || ctx === 'i' || ctx === 'up') : win)
  /* …AND HELD WHEN ITS OWN PAGE IS NO LONGER OFFERED (the fix rounds' read of 23 Nov 26, the fresh Opus reader's 2 — that
     fix's own gap): a VIEW holder's own pages never leave his squadron, so at a pick of a squadron he only views the
     squadron above stays the same while the page under his window becomes 149's View-only Sched (D2381) — and the window
     stood live over it, no band. A window of his own pages opened while they were offered is held for as long as the
     squadron in view does not offer them (state/perms.ts pageOffered); his own squadron picked again gives it back. */
  const offeredNow = pageOffered('inputs')
  /* THE NOTE STAYS FOR AS LONG AS THE WINDOW SHOWS THE SAME INPUT — judged by the input's id, never by the object (the
     second fix round's fresh Opus read of 23 Nov 26; the third time a held window came back live, D2233). The note used
     to be taken afresh whenever the record became a new object, and an Undo, a Redo and a refused command all put the
     list back as new objects, which the window follows (below, "the record behind the window"): the fresh note read the
     squadron in view NOW and whether the page is offered NOW, so a window held at a pick stood live again over the
     squadron he had picked — Save and the rest working. A new input has no id yet and is never followed, so it is still
     known by its seed object. A fresh note is taken only when a different input is opened or the window closes.
     …AND NOT FOR THE ONE PAINT ANOTHER INPUT IS ASKED FOR (`was`): over unsaved work the window keeps the first input
     and puts it back ("one editor at a time", below), but for that paint the other one IS its record — the note was
     taken afresh for it and again for the first, and the hold was lost the same way. The note it had is kept aside until
     the other input is taken up for good (the seed step drops it), and comes back with the first. */
  type Opened = { key: unknown; unit: string; own: boolean; offered: boolean }
  const [openedOn, setOpenedOn] = useState<(Opened & { was: Opened | null }) | null>(null)
  const openKey: unknown = !r ? null : (isNew || r.iid == null) ? r : String(r.iid)
  const kept = open && openedOn && openedOn.key === openKey ? openedOn : null
  const ownPage = kept ? kept.own : ownNow
  const pageSqn = open ? (ownPage ? pageUnit('own', todayIso()) : UNIT) : ''
  if (!open) { if (openedOn) setOpenedOn(null) }
  else if (!openedOn) setOpenedOn({ key: openKey, unit: pageSqn, own: ownNow, offered: offeredNow, was: null })
  else if (!kept) {
    const { was, ...had } = openedOn
    setOpenedOn(was && was.key === openKey ? { ...was, was: null } : { key: openKey, unit: pageSqn, own: ownNow, offered: offeredNow, was: had })
  }
  const openedSqn = kept ? kept.unit : pageSqn
  const held = open && (openedSqn !== pageSqn || (!!kept && kept.own && kept.offered && !offeredNow))
  /* …HELD BY A PICK (batch 1's second half §16 D2; his D2323 — the drawing f7b): where his pick in the Schedules menu (or a
     bell tap) moved the page, the band reads "This is 142's. You picked 149 — close this to go on." (state/store.ts
     heldWindowBand) and the whole window under it is read only, every control greyed — its title strip with the ✕ (and the
     ✕'s own question), and the band's Close, still working (ui/heldro.ts); picking 142 again gives it back as it was. Held
     any other way (his own move at midnight) it keeps the words and the controls it had. */
  const heldBand = held ? heldWindowBand(openedSqn) : null
  const heldRo = !!heldBand?.ro
  useLayoutEffect(() => {
    const b = box.current
    if (!heldRo || !b) return
    return holdReadOnly((b.closest('.floatwin') as HTMLElement | null) ?? b, '.win-bar, .airpop-head, .saveband.moveband, .inped-xask-at, .inped-rolechip')
  }, [heldRo, win])
  /* OPENED FROM THE SCHEDULE IT TAKES AND KEEPS THE KEYBOARD ([WINDOWS-KEEP-KEYS], reader D2's second pass, 6 Oct 26): Tab
     used to walk on into the schedule behind the dialog, where a box saved on leaving. On the Inputs page it is a window
     the page behind still works with (D641), so it holds nothing there. Its question sheets stack on top (ui/sheetfocus.ts). */
  /* (Escape there is its ✕, as the movable window's is: askClose, below) */
  useSheet(box, open && !win, () => askClose())
  /* THE BLOCKING DIALOG HOLDS A FINGER TOO ([SCHED-INPUT-WINDOW-PHONE], 18 Oct 26 — owner D686: a finger on a window never
     scrolls the page behind it). Opened from the board or the week, a swipe on it used to scroll the schedule behind; the
     same guard as the window on the Inputs page (floatwin.ts holdPageScroll), on the whole dialog, its dimmed edge
     included — that edge is no page to scroll: a press on it closes the dialog. */
  const pop = useRef<HTMLDivElement>(null)
  useEffect(() => { const n = pop.current; if (!n) return; return holdPageScroll(n) }, [win])
  const base = useRef<any>(null)
  const baseOil = useRef('')                                  // …and its OIL answers, for a question standing over the form
  const shown = useRef<any>(null)
  const [clash, setClash] = useState<string[]>([])
  /* WHAT HIS CHANGE WAS MADE OVER, per field (`[CAL-CHECK-SEEN]`, the editor — walker G's X-08, 10 Oct 26). `base` moves
     with every change behind the window, so once a field was in dispute nothing remembered the value he had typed his
     change over: a bar's drag rewrote a leave's "till" word under his typed remark — rightly listed — and when the
     drag was UNDONE the note stayed, "theirs" now the very value the window had opened on. A field whose record is
     back to what his change was made over is not in dispute: it is an ordinary unsaved change again. Kept from the
     first change behind him until the field is settled the other way (he takes theirs, both become the same, the
     window is seeded afresh). For the person, whom his pick was made over — kept only while that is in dispute. */
  const madeOver = useRef<Record<string, any>>({})
  /* HIS OWN UNDOS AND REDOS (his D4359), and how many the window had seen when it last read its record: risen since, what
     changed behind it is what he has just taken back or taken again himself */
  const undoneNow = useUndoMark()
  const undoneSeen = useRef(undoneNow)
  const [, redraw] = useState(0)
  const [swap, setSwap] = useState<any>(null)
  /* Escape over unsaved work asks first (F2 of the 3 Nov 26 re-check) */
  const [escAsk, setEscAsk] = useState(false)
  /* …and it is a question card like every other (ui/AskCard.tsx useQuestion): a press off it (his D3225) and Escape are its
     "Keep editing", Tab stays on its two answers, and the text-undo keys are held behind it (G1-fix3 item 6) */
  const escCard = useRef<HTMLDivElement>(null)
  /* KEEP EDITING, HERE AND AT THE SWAP'S QUESTION, IS "DISCARD WHAT YOU TYPED?"'S OWN (DiscardCard.tsx backToHisBox; his D3413 142 A): the box he
     typed in brought back into sight, the window in front, the keys in it. By its button, by Escape and by a press off the card alike. A
     question that steps down for another, or because nothing is unsaved any more, is no answer of his: it only goes */
  const hisForm = () => box.current?.closest<HTMLElement>('.floatwin') ?? pop.current
  const keepX = () => { backToHisBox([hisForm()], null); setEscAsk(false) }
  const keepSwap = () => { backToHisBox([hisForm()], swapAt.current); setSwap(null) }
  useQuestion(escCard, keepX, escAsk && !swap)
  const swapOk = useRef(false)
  /* THE QUESTION IS ABOUT AN INPUT OF THE SQUADRON IT WAS ASKED ON, AND GOES WITH A PICK (the night of 24 Nov 26, the
     re-walk's C1; his D2323 — ui/msq-pick-swap-question.test.tsx). Left up across a pick, its "Discard and open" took up
     the other input — 142's — as the window's own with 149 in view: the note above was taken for it then, on the squadron
     picked, so it stood live with no band and its Save and Delete changed 142's record under a bar saying 149. The
     squadron the page showed when it asked is kept with it; once the page shows another the question is gone (below, with
     the question whose control went) and its answer opens nothing. The window keeps the first input, held, his words in it. */
  const swapOn = useRef('')
  /* WHO IT IS FOR (owner D654–D656; the plan §3.13). On the Inputs page the Person field is the people picker
     (ui/PeoplePick.tsx): `ppl` in the order picked, `several` its switch. The editor holds the input's ONE record,
     which carries its people (engine/inputs.ts idsOf — D756; until the one-rule build an "entry" worked out on read
     by state/inputgroup.ts, removed) — and a save for more than one person, or of an input that holds more than one,
     is ONE command (commitInput). `basePpl` is the input's people as the window last saw them, for following a change of
     them behind the window (peoplepick-model.ts followPeople). */
  const [ppl, setPpl] = useState<string[]>([])
  const [several, setSeveral] = useState(false)
  const basePpl = useRef<string[]>([])
  const entryIds = useRef<string[]>([])
  const [delAll, setDelAll] = useState(false)
  /* his own "Take me out" or "Take only me out" just changed who is in the input (D4347, D4761): followed below as every change of it is, but no news to him */
  const tookMe = useRef(false)
  /* THE QUESTIONS HANG FROM THE BUTTON PRESSED (owner D1626, D1627, 4 Nov 26): "Delete this input for all N people?" from
     Delete, "Take yourself out?" from Take me out, "Open the other input and lose them?" from the other input pressed on
     the page behind — each a card at the hand (ui/AskCard.tsx), never in the form's flow. (The old flow question opened at
     the form's foot and had to be scrolled into view, both answers with it — [GROUP-INPUT-ONE-ROW]'s walker W2; a card at
     its button stands in view with its button.) */
  const delBtn = useRef<HTMLButtonElement>(null)
  const outBtn = useRef<HTMLButtonElement>(null)
  /* the control that asked for the other input — its bar on the calendar, its card in the opened day, + Input */
  const swapAt = useRef<HTMLElement | null>(null)
  const [takeOut, setTakeOut] = useState(false)
  /* THE QUESTION BEFORE PEOPLE COME OFF (his D4761, drawings 10, 10a, 10b — ui/takeoff-model.ts): who it names and the road its answer goes on
     by. What he agrees to is never kept: it is handed on with that one try, so whatever ends the try ends it and the next "Save"
     asks again. `sw`: whom the "Several people" switch dropped in this window; `saidKept`: whom the note owed once "Keep them" is drawn names */
  const [takeOff, setTakeOff] = useState<{ off: string[]; road: SaveRoad } | null>(null)
  const sw = useRef<{ off: boolean; out: string[] }>({ off: false, out: [] })
  const saveBtn = useRef<HTMLButtonElement>(null)
  const saidKept = useRef<string[] | null>(null)
  /* …and that note while it may still be up: which note it is, whom it names, and the window it was said in */
  const keptUp = useRef<{ note: number; back: string[]; rec: any; win: boolean; yet: boolean } | null>(null)
  const endKept = () => { if (keptUp.current) endToast(keptUp.current.note); keptUp.current = null }
  /* a saved shared input's dates, being re-picked in the window (D681): true between the tap for the new start and the
     tap for the new end — see `datesHere`, below */
  const [midPick, setMidPick] = useState(false)
  /* ...and two more, from the two reads of that door (9 Oct 26). `calKey`: the calendar's month is seeded ONCE, when it
     is put on screen - and it was put on screen with the dates of the input the window held BEFORE (the new record
     arrives a render ahead of its draft), so a December input opened over an October one showed October (Astra A3).
     It is counted up where the draft is re-seeded, so the calendar is made again WITH that draft - and never on a
     tap, which would throw away a month he had turned to. `datesPicked`: he has tapped the calendar since the window
     took its dates. A first tap ON the saved day leaves the dates as they were, and "not different from what was
     saved" read as "not touched": a move made behind the window then replaced his start without a word (Sol 3). */
  const [calKey, setCalKey] = useState(0)
  // eslint-disable-next-line react-doctor/rerender-state-only-in-handlers -- read by the record-follow effect after a paint (below), beside the draft it qualifies; kept as state so the two can never disagree in one render; moved whole from inputedit.tsx on 3 Nov 26 with this finding already on it (D1534: the area's findings ride with its batch)
  const [datesPicked, setDatesPicked] = useState(false)
  /* THE INPUT IS ONE RECORD WITH ITS PEOPLE (the one-rule build, step 2 (g) — owner D756): `rows` is that record while
     it is live (one, or none), and `recPpl` who is in it. "Several people" is asked of the PEOPLE, never of a count of
     records. */
  const rows: any[] = r && !isNew && INPUTS.indexOf(r) >= 0 ? [r] : []
  const recPpl: string[] = rows.length ? idsOf(r).map(String) : []
  /* WHO THE WINDOW IS FOR IS `ppl` AND NOTHING ELSE (three readers of 22 Dec 26; the plan docs/superpowers/plans/
     2026-12-22-msq-faults-486-fix-design-4.md). The draft kept a person of its own beside it, which followed the picker down to
     the last man left and never back: Hex taken out of an input of two and put back left Cinder there, so with Cinder's adding
     undone the window showed Hex and Save gave Cinder the duty. The person of the draft is now read off the people — the
     first of them in the order the save writes — so the two cannot differ. */
  const lead = stayThenJoin(recPpl, ppl)[0] ?? ''
  /* (…AND AN UPCHIT IS ALL DAY, whatever hours stood in Duration under the kind picked before it: they were saved on it unseen,
     and a start he had cleared made Save ask for a time he had no box to type) */
  const draft = useMemo(() => typed && { ...typed, person: lead, ...(partDrawn('hours', ctx, typed, ppl) ? {} : spanFields('all')) }, [typed, lead, ctx, ppl])
  /* …AND WHEREVER A SHARED INPUT IS OPENED FROM (`[GROUP-INPUT-ONE-ROW]`; owner D661, D734 — "the same as doing it in the
     input's own window"; the plan 2026-10-10-group-input-one-row-plan.md §4.5: "the dialog opened from the row or the
     line is the entry's throughout"). The schedule draws a shared input as ONE row, and the dialog a tap on it opened
     was the one-man form: off the Inputs page `picker` was false, so `grouped` was, and Save wrote the one record the
     dialog happened to hold — that man then stood as a row of his own (the re-walk's picture G5b). The dialog of an
     entry of several is the ENTRY's now: its people in the picker, Save the entry's one command, Delete "for all",
     its OIL lines counting every man. Its DATES stay not editable there (`datesHere` asks for the Inputs page): a
     moved span would take the row off the day it was opened from. A one-man input's dialog is the form it was.
     HIS OWN RULE SINCE D748 (11 Oct 26), on seeing the one-man form over a line of four pucks: "when I click on personal
     inputs it just shows a single user to be selected for an input that had multiple inputs. Shouldn't it be the
     same? That it shows multiple inputs to edit from there".
     …OR WHERE SEVERAL ARE PICKED: a window carried to the schedule with two men picked drew the one-man list there, and
     its Save dropped one of them unsaid.
     …AND, FOR A READER THE SCHEDULE'S FORM GIVES NO PERSON BOX (`personBox`: a member), WHERE HE HAS CHANGED WHO IT IS FOR (22 Dec
     26; D654, D655): Hex picked on the Inputs page, then the schedule, was named nowhere and Add filed it for him; two
     picked and one taken out there, and the picker went with him. The people picker he used stays with him; a pop-up whose
     people nobody has touched is the plain one it was. */
  const heldMv = held && heldByMemberView(openedSqn)
  /* who has the schedule's one-person list (drawn below), and so may be told to pick somebody in it (`save`) */
  const personBox = canEditOwn() || heldMv
  const picker = (win || recPpl.length > 1 || ppl.length > 1 || (!personBox && (several || !samePeople(ppl, namedIn(r))))) && ctx !== 'up'
  /* …OR ONE MAN PICKED FOR ANOTHER BY A MEMBER WHO MAY CHANGE ITS LIST (Astra's second read, 28 Dec 26; his D4239, D4492, D763): Ranger's
     meeting held only Hex once he had pressed "Take only me out", with Outlaw picked in his place, and the count of one on each side
     sent his Save to the one-person hand-over, a scheduler's alone, which refused it. It is a change of its list, as it is while a
     second person is still in it. His OWN one-person input stays a scheduler's to move, whoever filed it; so does one whose kind he has
     made a man's own, leave or a medical (D655): asked as a list, its Save spoke of people who were not picked. */
  const relisted = !isNew && !canEditOwn() && ppl.length === 1 && recPpl.length === 1 && !isMe(recPpl[0]) && !samePeople(ppl, recPpl) && mayEditInput(r)
    && !!draft && mayFileGroup(draft.type)
  const grouped = picker && (ppl.length > 1 || recPpl.length > 1 || relisted)
  const csOf = (p: any) => (PEOPLE[p] ? PEOPLE[p].cs : String(p ?? ''))
  /* the placeholder among them, if any: whom its kind is judged for, by the Save and by "Goes to" alike */
  const ph = ppl.find(p => isSpecial(p))
  /* MAY THIS INPUT HOLD A PLACEHOLDER? — the one body, asked of the draft as it stands: its kind and its dates. The
     picker greys its two placeholder pucks by it and the Save refuses with the same sentence (step 3 of the one-rule
     build — owner D750, D753). NOT where the saved input is filed: one under Unavailable that takes a placeholder goes
     back onto the programme at the save (commitInputEdit, commitInput), as it always has. */
  const phWhy = (id: string) => (draft ? placeholderWhy({ ...draft, person: id }) : '')
  /* WHAT OF HIS IS NOT SAVED, against a record's fields and its people: the ✕'s and Escape's "Close it and lose them?" (owner
     D1622), the question before another input opens, and a Save with nothing to write. Every part of the window (ui/inputparts.ts
     changedParts), JUDGED ON WHAT SAVE WOULD WRITE, never on the boxes: hours left under "all day", or Fly unticked and ticked
     again, asked "lose them?" about nothing and stamped an edit (23 Dec 26). And who it is for — ONE thing, compared as people in
     whatever order: a man taken out and put back is no change. (A part its kind has no box for needs no asking: it is the
     record's by then.) …AND ON THE DRAFT AS THE SAVE TIDIES IT for this record and these people (ui/inputedit.tsx draftSaved, his
     D2388): a day picked that is left out of a SANS offer again is no change either. Asked of the record the window SHOWS, for the one
     paint in which `r` is another input's ("one editor at a time", below); a new input is on no record yet, and is all his.
     (`d`, `people`: the draft and the people as they are about to be, where they are not the window's yet.) */
  const typedOver = (saved: any, d: any = draft, people: readonly string[] = ppl): string[] => {
    const rec = shown.current
    return changedParts(rec && !rec._new ? draftSaved(rec, d, people).draft : d, saved).filter(k => k !== 'person')
  }
  const changedFrom = (saved: any, inIt: readonly string[], d: any = draft, people: readonly string[] = ppl) =>
    [...typedOver(saved, d, people), ...(samePeople(people, inIt) ? [] : ['people'])]
  /* WHICH PARTS THE FORM DRAWS, for a draft and its people — asked by the form below and by the Undo's note, which names no part
     that was not on screen as he pressed (Availability once he has picked a leave) */
  const shows = (k: string, d: any, people: readonly string[]): boolean =>
    k === 'dates' ? ctx === 'u' || !!(isNew && r._calendar) || datesHere : partDrawn(k, ctx, d, people)
  /* A PART THAT LEAVES THE FORM, OR COMES BACK ONTO IT, IS THE RECORD'S (ui/inputparts.ts settleParts). Asked wherever the kind or the people
     of the draft change, whoever changes them: a kind picked, people picked, "Take theirs", and the record followed. Picking
     a kind used to blank the title, the half day and the Availability instead: his Undo gave the kind back and not them, and
     the next Save stored the blank. `gone`: those parts, of the draft and people as they are about to be. */
  const gone = (d: any, people: readonly string[]) => settleParts(ctx, draft, ppl, d, people, d).gone
  const settled = (d: any, people: readonly string[], rec: any) => settleParts(ctx, draft, ppl, d, people, rec).draft
  /* …at a press of his: with the record as the window last saw it, and a dispute about such a part over */
  const turned = (d: any, people: readonly string[] = ppl) => {
    const off = new Set<string>(gone(d, people).map(f => f.k))
    for (const k of off) delete madeOver.current[k]
    if (clash.some(k => off.has(k))) setClash(c => c.filter(k => !off.has(k)))
    return settled(d, people, base.current)
  }
  /* re-seed whenever a different row is opened, never on a repaint — a
     re-seed mid-edit would throw away what has been typed. The bell's
     hand-off (pops.OILASK) is consumed HERE: opened on the flagged row, the
     OIL sheet comes straight up over the dialog so the tap lands on the
     question itself — one-shot, cleared as it is read. */
  useLayoutEffect(() => {
    /* the same record, found again after a refused save (stay, below): what he typed is kept */
    if (keepDraft.current) { keepDraft.current = false; shown.current = r; return }
    /* …and the same record found again after a save tried and thrown away (giveBackCuts — D1023): nothing about it
       changed, so nothing typed is thrown away either. Only while it was already this window's record. */
    if (INPEDIT_REFOUND) {
      setInpEdit(r)                                    // consumed: a later re-find is judged afresh
      if (shown.current && r && shown.current.iid != null && String(shown.current.iid) === String(r.iid)) { shown.current = r; return }
    }
    /* ONE EDITOR AT A TIME (the plan §3.7): the page behind a window works, so another input can be asked for while
       this one holds changes nobody has saved. It is not replaced under him: the window keeps the first, and asks. */
    const prev = shown.current
    const other = !!prev && !!r && r !== prev && !(prev.iid && prev.iid === r.iid)
    /* ... and WHO IT IS FOR is his work too (the same bug check - Astra's M2): a third man added to a shared input, and
       nothing else touched, was thrown away without a word when another input was opened. */
    if (win && other && !swapOk.current && draft && base.current && changedFrom(base.current, basePpl.current).length) {
      /* hung from the other input as a whole — its bar, its list row — where the press landed inside one */
      { const p = lastPressed(); swapAt.current = (p?.closest('[data-iid]') as HTMLElement | null) || p }
      swapOn.current = pageSqn
      setSwap(r); keepDraft.current = true; setInpEdit(prev); notify()
      /* ...AND IT ASKS FROM THE FRONT (`[TITLE-CHECK-SEEN]` 4, 10 Oct 26). The press that asked for the other input landed
         on another window first — a card of the opened day — and that window took the front, as any pressed window
         does: this one put its question up BEHIND it. On a phone the day's window is nearly the whole screen, so
         nobody saw a question at all until the day was closed. The window that asks comes forward. */
      /* …unless the press was in another window (a card of the opened day): the question now hangs from that card, drawn
         in that window (D1627), so that window keeps the front and the card stays in view, as drawn for him */
      if (!swapAt.current?.closest('.floatwin')) bringForward('inputedit')
      return
    }
    swapOk.current = false
    shown.current = r
    /* this record is the window's own now: the note kept aside for the input before it (above, `was`) goes */
    setOpenedOn(o => (o && o.was ? { ...o, was: null } : o))
    base.current = r ? draftOf(r) : null; baseOil.current = oilSaid(r)
    undoneSeen.current = undoneNow     // opened on the record as it stands: an Undo before this is no news to it
    madeOver.current = {}
    setClash([]); setSwap(null); setEscAsk(false)   // the unsaved question goes with the record it asked about (the code read of 3 Nov 26, F-A4)
    setDraft(r ? draftOf(r) : null); setUpConf(null); setMedConf(null); setOilConf(null); setDocConf(null)
    const p0 = namedIn(r)                   // who it is for
    setPpl(p0); setSeveral(p0.length > 1); basePpl.current = p0; entryIds.current = r && !r._new ? [r.iid] : []
    setDelAll(false); setTakeOut(false); setTakeOff(null); sw.current = { off: false, out: [] }; saidKept.current = null
    setMidPick(false); setDatesPicked(false); setCalKey(k => k + 1)
    if (r && !r._new && OILASK && r.iid === OILASK) {
      /* …or the question was raised from the input's ROW on the schedule (ui/reqdoor.ts afterPut / replace / rowMove →
         askOilIfPending(r, true); pops.ts OILOWN carries the mark): it is the INPUT's one question (owner D762 —
         D744's "his alone" has nothing left to ask), and the dialog shuts with the sheet (`shut`), answered or not:
         whoever put the person on the row was on the schedule, not in the input's window. Nothing to ask after all
         (the day stopped asking): the dialog is not left standing open for no reason. */
      const one = OILOWN, days = OILDAYS
      setOilAsk(null)
      /* (the record's own draft and people, handed over plainly: the window's state is still the last window's here).
         `days`: the bell's question is about the days it named, and asks no other (pops.ts OILDAYS) */
      /* (nothing is put to a reader who may not change the input: his answer could not be saved — ys's Q1, 22 Dec 26, as the
         bell pressed over an open window, below) */
      const g: ReturnType<typeof oilGate> = readOnly ? { kind: 'none' } : oilGate(draftOf(r), r, idsOf(r).map(String), days ? { days } : {})
      /* the bell's question to a man about his OWN record inside a shared input he did not file: his answer alone */
      /* (the question is the INPUT's — one answer, given by whoever may change it: owner D762. Nobody in it has an
         answer of his own any more.) */
      if (g.kind === 'ask' && days) HOOKS.toast(OIL_BELL_SAID)      // only the bell names days: a filing's question says nothing
      if (g.kind === 'ask') setOilConf({ ...g, opts: days ? { days } : {}, ...(one ? { shut: true } : {}) })
      else if (one) { setInpEdit(null); notify() }
    } else if (OILASK && !r) setOilAsk(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- re-seeds only when a different record is opened; on a repaint it would throw away what he has typed
  }, [r])
  /* THE RECORD BEHIND THE WINDOW. After every paint of the page the window asks what its record now is:
       · GONE (deleted on the page behind, or taken away by an Undo) — the window closes and says so;
       · the same record as a NEW object (a refused command and an Undo both put the list back as new objects) — it
         holds that one, without throwing away what he typed;
       · CHANGED — a field he has not touched takes the live value silently; one changed both ways is listed, with what
         theirs is and what his is, and waits for his choice; Save is refused until he has made it ("Goes to" is never listed for a
         member once a scheduler has set it: `taken`). WHERE IT STANDS is followed
         for every kind, not for an Other alone (ui/inputparts.ts partUnmoved): any of them may be made an Other here;
       · CHANGED BY HIS OWN UNDO OR REDO (his D4359, 22 Dec 26 — "just show the user what this window is undid to") — what the
         step changed shows as it went back to, what he had typed there replaced and nothing asked; the rest of his
         typing stays, and so does a man he has just picked beside the ones it put back.
         Two parts of that are AS BUILT AND NOT WHAT HE RULED (his D4452, 23 Dec 26 — where the change alters who the input is
         for, everything not saved here goes, and the note says what was discarded; not built, [INPUT-SEVEN-ANSWERS]): (a) a
         remark he typed stays when his Undo puts another person back and does not change the remark; (b) each man is counted
         by himself — one he had just added stays beside those put back, one he had taken off stays off — and only where the
         input has one man before and one after is his pick replaced (peoplepick-model.ts followPeople).
     So a Save writes only his own changes over the record as it stands (the plan §3.7). */
  // eslint-disable-next-line react-hooks/exhaustive-deps -- after every paint on purpose (any store change can alter the record behind the window); it sets state only when something differs, so it settles
  useLayoutEffect(() => {
    /* WHEREVER THE WINDOW STANDS, not only on the Inputs page (the walk's finding (f), 22 Nov 26): on a PC the top bar's
       Undo can be pressed over the Inputs page's window, and an Undo whose change is out of view takes the app to Edit
       Schedule (D672), where this same window becomes the schedule's pop-up in the same paint. Followed only while `win`,
       the pop-up went on showing the place the Undo took back, and its Save met the old record object, gone from the
       list the Undo rebuilt: "That input is no longer there", the typed remark lost. A record with no id (a test's
       hand-made one; every loaded input is given one, engine/inputs.ts mintInpIds) is not followed off the Inputs page:
       found by its id, it would be taken for the first other record that has none. */
    if (!open || !r || isNew || !draft || (!win && r.iid == null)) return
    /* NOT WHILE IT IS ASKING. When another input is asked for over unsaved work, the effect above keeps the first one
       and puts it back — but for that one paint `r` IS the other input, and this step took it for the window's own
       record changed behind it: it said "Changed while this window was open: people — X added, Y taken off", said the
       reverse a moment later, and put the saved people back over the ones he had picked (the calendar job's bug check,
       8 Oct 26 — found writing the test for a people-only change). The window follows only the record it is SHOWING. */
    if (shown.current !== r) return
    const now = INPUTS.find((x: any) => x.iid === r.iid)
    if (!now) {
      HOOKS.toast('That input was removed while its window was open, so the window has closed', 'warn'); close(); return
    }
    if (now !== r) { keepDraft.current = true; setInpEdit(now); notify(); return }
    /* read once for each comparison, so an Undo that changed nothing here never answers for a later change that is not his; kept
       only over the turn above, which finds the same record again as the new object an Undo makes of it */
    const byHim = undoneNow !== undoneSeen.current
    undoneSeen.current = undoneNow
    const cur = draftOf(now), b = base.current
    if (!b) { base.current = cur; return }
    const liveP: string[] = idsOf(now).map(String), bp = basePpl.current
    entryIds.current = [now.iid]
    const moved = liveP.join('\u0000') !== bp.join('\u0000')
    const fields = new Set<string>(FOLLOWED.filter(f => !partUnmoved(f, cur, b)).map(f => f.k))
    /* AN ANSWER GIVEN OR TAKEN BACK BEHIND IT is no field of the form, but the OIL question standing over it was asked over the old
       ones: "Answer…" open for a day whose Yes an Undo or a Redo had put back wrote its own over it (D4356; 22 Dec 26) */
    const said = oilSaid(now), answered = said !== baseOil.current
    baseOil.current = said
    /* WHERE IT STANDS IS A SCHEDULER'S ONCE ONE HAS MOVED IT (his D1388, D1398, D1399; state/perms.ts mayMovePlace): shown to its member and
       locked, so a place he had picked before is let go, never put to him — "Keep mine" was kept nowhere (the sixth read) */
    const taken = (f: Part) => f.k === 'goes' && !mayMovePlace(now) && !(byHim && fields.has(f.k))
    if (!moved && !fields.size && !answered && !FOLLOWED.some(f => taken(f) && !partHeld(f, draft, cur))) return
    /* the question before people come off spoke of the input as it stood: any change of it ends that question, and the next Save asks.
       The note after "Keep them" too: something of the input has been saved */
    setTakeOff(null); endKept()
    /* A START AND AN END ARE ONE PART WHERE THE STEP IS HIS: one put back beside the other as he had picked it can end before it starts */
    if (byHim && (fields.has('start') || fields.has('end'))) {
      fields.add('start').add('end'); setMidPick(false); setDatesPicked(false)
      setCalKey(k => k + 1)                   // and the calendar turns to them: it stayed on the month they had been moved to
    }
    let over = answered || (byHim && fields.size > 0)       // a question standing over the form goes (below)
    /* what of his such a step takes, and who the window is for after it: the Undo's note says both (undofollow.ts) — the people
       only where something in the window was his, for a remark typed for Cinder is Hex's now */
    const lost = new Set<string>(), hadHis = changedFrom(b, bp).length > 0
    let pplNow = ppl
    /* ONE LIST OF WHAT IS IN DISPUTE, for the people and the fields alike: an Undo can take back both at once */
    const hit = new Set(clash)
    /* THE PEOPLE, FOLLOWED (peoplepick-model.ts followPeople): a man added or taken off behind the window is added or taken
       off in it, and said once; another man put in place of the one he has replaced himself is put to him */
    if (moved) {
      const bpSet = new Set(bp), liveSet = new Set(liveP)
      const added = liveP.filter(p => !bpSet.has(p)), removed = bp.filter(p => !liveSet.has(p))
      const at = followPeople(bp, liveP, ppl, madeOver.current.person ?? null, typedOver(b).length > 0)
      basePpl.current = liveP
      const byMe = tookMe.current
      tookMe.current = false
      /* …he goes from what he has picked too, or his next Save would put him back; the rest of an unsaved pick stays his to save */
      const left = ppl.filter(p => !isMe(p)), mineOut = byMe && left.length ? left : liveP
      /* his own Undo puts no choice to him: where the people would be in dispute, or are already, they are the ones it put back */
      const people = byMe ? mineOut : byHim && (at.disputed || hit.has('person')) ? liveP : at.people
      if (byMe) { if (samePeople(people, liveP)) { hit.delete('person'); delete madeOver.current.person } }
      else if (at.disputed && !byHim) { hit.add('person'); madeOver.current.person ??= bp }
      else { hit.delete('person'); delete madeOver.current.person }
      setPpl(people)
      { const here = new Set(people); sw.current = { off: sw.current.off && here.size < 2, out: sw.current.out.filter(p => !here.has(p)) } }
      if (people.length > 1) setSeveral(true)
      pplNow = people
      const what = [added.length ? added.map(csOf).join(', ') + ' added' : '', removed.length ? removed.map(csOf).join(', ') + ' taken off' : ''].filter(Boolean).join(', ')
      if (what && !byHim && !byMe) HOOKS.toast('Changed while this window was open: people — ' + what, 'info')
      /* …and the warning before a delete named who it goes for: with others in the input it is over (D4347) */
      if (what) setDelAll(false)
      /* A QUESTION OVER THE FORM WAS ABOUT THE PEOPLE IT NAMED (D762, D783): with others in the input it goes, before anyone
         can press its answer, and the next Save asks afresh. One that owns its window (`shut`) takes the window with it, as its
         Back does. The same people in another order is no change of them. */
      if (what) over = true
    }
    /* …AND AT HIS OWN UNDO, WHATEVER OF THE INPUT IT CHANGED — a field, the people or an answer: the question was asked of the
       input as it stood before — the two that hang from Delete and "Take me out" too */
    if (over) {
      const own = !!oilConf?.shut
      setUpConf(null); setMedConf(null); setOilConf(null); setDocConf(null)
      if (byHim) { setDelAll(false); setTakeOut(false) }
      if (own) { close(); return }
    }
    /* a part of the form that is his: a box not drawn holds nothing of his */
    const his = (f: Part) => shows(f.k, draft, ppl) && !partUnmoved(f, draft, b)
    let next = draft
    for (const f of FOLLOWED) {
      if (taken(f)) { next = { ...next, ...partTake(f, cur) }; hit.delete(f.k); delete madeOver.current[f.k]; continue }
      if (!fields.has(f.k)) {                                               // not changed behind him
        /* (…though its boxes may differ, where the save would write the same: a hand tick the input's new dates have overtaken.
           Untouched by him they are the record's all the same, or it would come back as his with the next date he picks) */
        if (partHeld(f, draft, b) && !partHeld(f, draft, cur)) next = { ...next, ...partTake(f, cur) }
        continue
      }
      const date = f.k === 'start' || f.k === 'end'
      /* a date he has TAPPED is his, even where the tap was on the day already saved (`datesPicked`, above) */
      const tapped = datesPicked && date
      if (byHim) {
        if ((tapped || his(f)) && !partUnmoved(f, draft, cur)) lost.add(date ? 'dates' : f.k)
        next = { ...next, ...partTake(f, cur) }; hit.delete(f.k); delete madeOver.current[f.k]
        continue
      }
      if (!tapped && !his(f)) { next = { ...next, ...partTake(f, cur) }; delete madeOver.current[f.k] } // he has not touched it: theirs, silently
      else if (!partUnmoved(f, draft, cur)) {                             // changed both ways…
        if (!madeOver.current[f.k]) madeOver.current[f.k] = b
        /* …unless the record is BACK to what his change was made over (`madeOver`, above): nothing is in dispute */
        if (partUnmoved(f, cur, madeOver.current[f.k])) hit.delete(f.k)
        else hit.add(f.k)
      }
      else { hit.delete(f.k); delete madeOver.current[f.k] }               // both made the same change
    }
    /* …AND WHAT THE STEP TAKES OFF THE FORM WITH ITS KIND OR ITS PEOPLE: the Title of a leave made a meeting and undone went with
       his words in it, unsaid, and the ✕ then asked about something nobody could see. His own Undo names it with the rest. */
    for (const f of gone(next, pplNow)) {
      if (byHim && his(f) && !partUnmoved(f, draft, cur)) lost.add(f.k)
      hit.delete(f.k); delete madeOver.current[f.k]
    }
    next = settled(next, pplNow, cur)
    /* (`lost` too: a start tapped on the day already saved is his, and no value differs. His dates are always named: where no
       calendar is drawn the window's title says them — `when`, below) */
    if (byHim && (hadHis || lost.size)) undoNoteReplaced(replacedSays([...lost], ppl.map(csOf), pplNow.map(csOf)))
    base.current = cur
    if (next !== draft) setDraft(next)
    /* …AND "CLOSE IT AND LOSE THEM?", OR "OPEN CINDER’S INPUT AND LOSE THEM?", GOES WITH THE LAST OF WHAT IT ASKED ABOUT
       (as the two above that hang from the foot; reached by the keys — a press on the bar is a press off the card): a remark
       typed, the ✕, his Undo of the remark, and it stood asking about changes there were none of. With something of his
       still unsaved it stays. Whoever's change it was: a member's one pick goes as a scheduler takes the place (`taken`). */
    if ((escAsk || swap) && !changedFrom(cur, liveP, next, pplNow).length) { setEscAsk(false); setSwap(null) }
    const wasClash = new Set(clash)
    if (hit.size !== wasClash.size || [...hit].some(k => !wasClash.has(k))) setClash([...hit])
    /* …and where the same ones stay in dispute, the note is drawn again: it prints "theirs" from `base` and `basePpl`, which
       have just moved, and nothing else would repaint it — a second change behind him left the first value on screen
       (found by this batch's own control test, 10 Oct 26). Once: the next pass finds the record as `base` and stops. */
    else if (hit.size) redraw(n => n + 1)
  })
  /* THE TILL-DATE TICK'S DEFAULT FOR THE DATES IN THE WINDOW (owner D951–D953). A hand choice is weighed against it at the
     SAVE, not while the dates are being picked: a range is picked in two taps, and between them the window holds a start
     alone — one day — so a hand untick on a several-day leave would be dropped by the first tap of a re-pick (the
     scenario designer's 1, 17 Oct 26). What is saved is what reading 2 asks: the dates as saved against the default the
     choice was made over — kept where they keep it, replaced where they flip it (engine/inputs.ts tillSettle, run by the
     save's own write). */
  const draftTillDef = draft ? tillDefaultISO(draft.type, draft.start, draft.end) : true
  /* asked before every write, and again after any blocking question (an upchit, OIL or clash sheet) — the record may
     have been changed behind the window while the question stood */
  const undecided = () => {
    if (!open || !clash.length) return false   // the pop-up too: the record can change behind it (finding (f), above)
    setUpConf(null); setMedConf(null); setOilConf(null); setDocConf(null)
    HOOKS.toast('Choose which to keep first — your change, or the one made while this window was open', 'warn')
    return true
  }
  const close = () => { setEscAsk(false); setInpEdit(null); notify() }
  /* anything of his not saved: a field of the window, or who it is for (the swap's own test, above) */
  const unsavedNow = () => !!draft && !!base.current && changedFrom(base.current, basePpl.current).length > 0
  /* WHO IT IS FOR, PICKED — by the picker and by the schedule's one-person list. The very people the input has now settles a
     dispute about them. */
  const settlePerson = () => { setClash(c => c.filter(k => k !== 'person')); delete madeOver.current.person }
  const pick = (people: string[], sev: boolean, says?: PickPress) => {
    /* ("Goes to" leaves the form with ALL AVAIL put in, and comes back as it is saved) */
    if (draft) setDraft(turned(draft, people))
    sw.current = switchDrops(ppl, people, sev, sw.current, says)
    setPpl(people); setSeveral(sev)
    if (clash.includes('person') && samePeople(people, basePpl.current)) settlePerson()
  }
  /* G1-1 — WHAT A DOOR WOULD LOSE OF IT (his D3349; D3413 141 A: in the Input window one change is enough): one box a field
     the ✕'s question counts (typedOver — every part of the window; the documents one field, a file picked counted there — his
     D3613 Q-B2) and one for who it is for; the record its Save would write. Under
     the row of the shape it is drawn in — the window on the Inputs page, the dialog everywhere else (ui/guard.ts) */
  useGuardCount(win ? 'inputedit' : 'inputdlg', open && draft && base.current
    ? { boxes: changedFrom(base.current, basePpl.current).length, ...(!isNew && r?.iid ? { record: { coll: 'inputs', id: String(r.iid) } } : {}) }
    : null)
  /* THE WINDOW'S ✕ ASKS AS ESCAPE DOES (owner D1622, 3 Nov 26): with anything of his not saved, ✕ puts up the same
     "Close it and lose them?" question — a ✕ is easy to hit by mistake; with nothing typed it closes at once. Cancel keeps
     `close` and asks nothing: it already means "throw this away". Pressed again while the question stands it changes
     nothing (the question stays); over the swap's question it asks the close question in its place.
     THE SCHEDULE'S OWN POP-UP ASKS THE SAME (his D3442 reading 14 — "the Input window on the schedule asks after one change
     at a tap on its grey surround, as at its ✕"; card 154 part 1 — "its ✕ and Escape ask the same question the Inputs page's
     window asks, right under the ✕"; G1-6c): its ✕, Escape and the grey surround come here, its own question, never G1's
     card. Only the movable window is brought forward — the pop-up is no window in the order (ui/winorder.ts). */
  const askClose = () => {
    if (unsavedNow()) { setSwap(null); setEscAsk(true); if (win) bringForward('inputedit') }
    else close()
  }
  /* A REFUSED SAVE KEEPS THE WINDOW, ON THE RECORD, WITH WHAT HE TYPED ([INPUT-SAVE-SAYS-OK-WHEN-REFUSED]; the plan
     §3.13: "his Save is refused with the sentence, the window stays"). A refused command puts the list back as new
     objects, so the record this window holds is no longer the one in the list: find it again by its id and hold
     that — WITHOUT re-seeding the draft, which the effect above would do for any newly opened row. A new input's
     seed is in no list and simply stays; a record that is truly gone closes the window, as it always did. */
  const stay = () => {
    if (!r || r._new) return
    const live = INPUTS.find((x: any) => x.iid === r.iid)
    if (!live) { close(); return }
    if (live !== r) { keepDraft.current = true; setInpEdit(live); notify() }
  }
  /* a refusal KEEPS the dialog open, so nothing typed is lost — bar the one
     refusal there is no way back from: the row went (an undo under the modal),
     and there is nothing left to hold the typing for */
  /* THE SAVE AND ITS OWN WORD ARE ONE NOTE (found by the gate run of the design vet's build, 10 Oct 26). The app has one
     passing note, whose words the next one replaces. A save can say something of its own as it is written — the Leave
     War's door: "Ammo's LL replaces the LL bid on 11 Feb", "the leave is cut for the ATT C" — and this window then said
     "Input added" over it in the same instant. While the List had its own add form (which said nothing after a
     one-person add) that sentence was read there; with the form gone (D729, V1) the window is the page's one maker,
     and the sentence would have been covered on every filing. So every save of this window runs inside ONE note
     (engine/hooks.ts toastBatch — the publish command's way): what the save said and "Input added" are said together,
     in order, in the stronger colour. A refused save still says its one sentence alone — nothing is joined to it,
     because the window says "added" only after a save that happened. */
  /* WHAT A SAVE SAYS, AND WHERE IT SAYS NOTHING (owner D851, 14 Oct 26 — "Why 1 needs an input added note? Isint it obvious
     when the input appears after it’s been added?"; D854 — "Yes to all": "Input updated" the same; the design guide's
     §1, D850). The Inputs page shows the input just saved where it stands — the List's row or card, the month's bar,
     the opened day's card — wearing the just-added mark, and where it can be SEEN there the window says nothing more:
     the mark is the feedback, and a screen reader is told the words (ui/seen.ts, which decides it on the screen).
     The words are still said, as they always were:
       · where the page was not asked to show it, or is not the page in front — a save made from the schedule (its row
         there wears no such mark), and "Input added to the Ground Programme", which is never this note's;
       · where the save had a word of its own — a warning that goes with it stays ONE note with these words (above);
       · where, shown, it still cannot be seen (a window over it; a view that does not draw it). */
  /* NOT FROM THE MEDICAL TAB (the code read of [MEDICAL-CARDS-3], 17 Oct 26 — finding 4): asked to show a saved input,
     the page turns the Inputs and SANS calendars to its month; from the Medical tab ("+ Medical", D963) neither calendar
     is in view, so a filing for July turned his November away unseen. There the new card is the feedback and the note
     is said (nothing there wears the just-added mark).
     …UNTIL HIS D1300 (24 Oct 26): the new card wears it now — the Medical tab is asked to show the input (its own reveal,
     which turns no calendar), and where the card can be seen the note is left unsaid, as on the List. */
  const onMedTab = () => CURPAGE === 'inputs' && INPVIEW === 'med'
  const show = (row: any, want: boolean) => want && !!row && (onMedTab() ? revealMedInput(row) : revealInput(row) && CURPAGE === 'inputs')
  const saidSaved = (row: any, shown: boolean, words: string) => {
    if (!shown || toastHeld()) HOOKS.toast(words, 'ok')
    else noteUnlessSeen(String(inpId(row)), words, 'ok')
  }
  /* (…and ONCE MORE, at the write itself, that nobody comes off whom he was not asked about — `agreed`, handed on from the card; an answer
     given in a sheet meanwhile goes with the try, and the card's own answer asks for it again) */
  const doSave = (removals: any[], oilDec?: Record<string, number>, agreed: Agreed = []) => {
    if (!held && !clash.length && asksOff({ skipDoc: true }, agreed)) return
    HOOKS.toastBatch(() => saveNow(removals, oilDec))
  }
  const saveNow = (removals: any[], oilDec?: Record<string, number>) => {
    if (held || undecided()) return
    if (medPlanProtected(removals.map(row => ({ row })))) return medicalLocked()
    /* FOR SEVERAL PEOPLE, OR AN INPUT THAT HOLDS SEVERAL: one command for the one record (commitInput) — the OIL
       answer, asked once, is the input's ONE answer for everyone in it (D762; first D660) */
    if (grouped) {
      const had = new Set(INPUTS.map((x: any) => x.iid))
      const rec = isNew ? null : r
      /* F1 for an input of several too (the code read of 3 Nov 26): every field, its "To" and "Goes to", and who is in it
         as the record has them, no removal riding along, nor an OIL answer that says anything new (oilStands) — the
         window just closes, saying nothing */
      if (rec && !removals.length && (!oilDec || oilStands(rec, oilDec))) {
        if (!changedFrom(draftOf(rec), idsOf(rec)).length) { close(); return }
      }
      if (commitInput(rec, isNew ? { ...draft, u: pickUnit } : draft, ppl, oilDec ? { oil: oilDec } : undefined)) {
        const row = (rec && INPUTS.indexOf(rec) >= 0 ? rec : null) || INPUTS.find((x: any) => !had.has(x.iid))
        /* HE TOOK HIMSELF OFF AND ALL AVAIL STAYS, which still counts him: said in "Take me out"'s own words, for "Input updated" would
           let him think he is out of it (D4761, the words' §2) */
        const left = !isNew && recPpl.some(p => isMe(p)) ? leftNote(row) : ''
        if (left) { show(row, true); HOOKS.toast(left, 'ok'); close(); return }
        saidSaved(row, show(row, true), isNew ? (ppl.length > 1 ? `Input added for ${howMany(ppl)}` : 'Input added') : 'Input updated'); close()
      } else stay()
      return
    }
    if (isNew) {
      let savedRow:any=null
      const ok = saveBatch(() => {
        /* (the squadron it is filed on rides with it: an input of ALL AVAIL / ALL alone is stamped with it — C3, D2243 Q1) */
        const ok = commitNewInput({ ...draft, u: pickUnit }, ctx === 'g', undefined, undefined, row=>{savedRow=row})
        /* the OIL answers land on the just-unshifted row, inside the same
           batch, so the add and its acknowledgment are ONE undo step */
        if (ok && oilDec) savedRow.oil = oilDec
        if (ok && removals.length)
          applyMedPlan(removals.map((lr: any) => ({ row: lr, action: 'delete', why: 'removed with the upchit' })))
        return ok
      })
      if (ok) {
        const shown = show(savedRow, r._calendar || CURPAGE === 'inputs')
        /* the place it is drawn: an input for ALL / ALL AVAIL stands on the Common Programme (owner D955) */
        /* …and from the Ground panel an input filed under Unavailable says so (the code read's F1) */
        if (ctx === 'g') HOOKS.toast(savedRow && savedRow.acc === 'u' ? 'Input filed under Unavailable' : `Input added to the ${progOf(ppl)}`, 'ok'); else saidSaved(savedRow, shown, 'Input added')
        close()
      }
      return
    }
    /* AN OIL ANSWER ALONE IS NOT A CHANGE TO THE INPUT (both readers of the input card's check, 10 Oct 26). "Answer…" and
       "Change…" came through the full save below, which stamps the input's late date with today — so an on-time input
       turned LATE for having its OIL question answered after the cut-off. The desktop row's chip never did that
       (ui/InputsPage.tsx reviseOil), and since the phone's card has no chip (D723) this window is the phone's only
       way to an answer. Where nothing of the input itself differs from the record as it stands, the answer is written
       by itself — the record keeps who last changed it and when, never who answered (D2802), and the late date is not
       moved — one step, one Undo. Anything he has
       also changed goes through the full save, answer and change together, as before. */
    /* A SAVE WITH NOTHING CHANGED CHANGES NOTHING (F1 of the 3 Nov 26 re-check — the Inputs batch [INPUTS-FIXES-1103]):
       Save pressed on an input as it stands wrote "changed by" and the time, an Undo step of its own and the just-changed
       mark — for nothing. Where every field of the window, an Attach's "To" and an Other's "Goes to" included, is the
       record's own, and no OIL answer or medical removal rides the save, the window just closes. (…saying which days were left
       out, where the save's own cut of a SANS run is what leaves nothing to write — D2388, "and state why"; as commitInput does.) */
    /* ONE BODY ASKS "HAS ANYTHING OF THE INPUT CHANGED?" FOR BOTH (ui/inputparts.ts changedParts — Fable's read, 22 Nov 26,
       F2): the 3 Nov fix added "To" and "Goes to" to the nothing-changed check alone, so the OIL shortcut below still
       took an Other moved under Unavailable (or an Attach's new "To") for "nothing changed", wrote the answer by itself
       and said "OIL answer saved" — the move thrown away. Any real change now goes through the full save with the
       answer: one step, one Undo. */
    const unchanged = !changedFrom(draftOf(r), idsOf(r)).length
    if (!oilDec && !removals.length && unchanged) {
      const { note } = draftSaved(r, draft, ppl)
      if (note) sayCut(note)
      close(); return
    }
    if (oilDec && !removals.length && unchanged) {
      if (oilStands(r, oilDec)) { close(); return }   // …and so does the answer that stands, given again
      if (!mayEditInput(r) || protectedInput(r)) { stay(); return }
      const s = saveBatchX(() => { r.oil = mergeOil(r, oilDec); stampChanged(r); return true })
      if (s.ok) { if (CURPAGE === 'inputs' && !onMedTab()) revealInput(r); HOOKS.toast('OIL answer saved', 'ok'); close() }
      else if (s.refused) stay()
      else if (INPUTS.indexOf(r) < 0) close()
      return
    }
    const s = saveBatchX(() => {
      const ok = commitInputEdit(r, draft)
      if (ok && oilDec) r.oil = mergeOil(r, oilDec)
      if (ok && removals.length)
        applyMedPlan(removals.map((lr: any) => ({ row: lr, action: 'delete', why: 'removed with the upchit' })))
      return ok
    })
    if (s.ok) { saidSaved(r, show(r, CURPAGE === 'inputs'), 'Input updated'); close() }
    else if (s.refused) stay()
    else if (INPUTS.indexOf(r) < 0) close()
  }
  /* the clash sheet's Save — resolve the choices into kept segments, file
     the draft as the first and mint the rest, all one undo step */
  const doMedSave = (choices: string[], keepTail: any[]) => HOOKS.toastBatch(() => medSaveNow(choices, keepTail))
  const medSaveNow = (choices: string[], keepTail: any[]) => {
    /* (held across a pick with the medical question up — it is drawn outside the window's lock: nothing saved, as `save`) */
    if (held || undecided()) return
    const segs = medKeptSegments(medConf.a, medConf.b, medConf.clashes, choices)
    if (!segs.length) return          // toasted; the form stays open, unwritten
    if (medSegmentsProtected({ ...draft, yr: isNew ? baseYear() : r.yr }, segs, keepTail, medConf.b, isNew ? null : r)) return medicalLocked()
    const g0 = segs[0]
    const d2 = {
      ...draft,
      start: ordISO(g0.startOrd),
      end: g0.endOrd > g0.startOrd ? ordISO(g0.endOrd) : '',
      remarks: remarksTyped(draft.remarks, draft),     // the date is printed from the dates (D948)
    }
    let savedRow:any=isNew?null:r
    const s = saveBatchX(() => {
      const ok = isNew ? commitNewInput(d2, ctx === 'g', keepTail, medConf.b, row=>{savedRow=row}) : commitInputEdit(r, d2, keepTail, medConf.b)
      /* the commit's own trim only cuts rows the first segment overlaps —
         all of them chosen losers, since kept rows sit outside every
         segment; the later segments land as sibling rows, each trimmed the
         same way. keepTail carries the filer's per-leftover Remove/Keep so a
         tail is minted only where kept (owner, 28 Aug 26) */
      if (ok) mintMedSegments(savedRow, segs.slice(1), keepTail, medConf.b)
      return ok
    })
    if (s.ok) { saidSaved(savedRow, show(savedRow, r._calendar || CURPAGE === 'inputs'), isNew ? 'Input added' : 'Input updated'); close() }
    else if (s.refused) stay()
    else if (!isNew && INPUTS.indexOf(r) < 0) close()
  }
  /* `skipDoc` is reserved for the DocConfirm "No document" resume (owner,
     [SYNC-INTEG]); a plain click/Enter must pass FALSE, never React's event
     object — see the bindings below (SYNC-002). */
  /* THE WINDOW'S OWN REFUSALS, IN ONE BODY: "Save" asks them first, and so does every road on which the question before people come off
     would stand — never that question first, and then a refusal of what he had agreed to. true: refused, and he was told why */
  const refusesSave = (): boolean => {
    /* A NEW INPUT WITH NO DATE PICKED IS REFUSED FIRST, in the List's own old sentence (D729 — V1: the List's "+ Input"
       opens this window with no date). Before every question: the OIL and the medical questions below would otherwise
       be asked about a day nobody chose (a blank date reads as the loaded week's Monday — engine fmt). */
    if (isNew && r._calendar && draft && !draft.start) { HOOKS.toast('Pick a start date on the calendar first', 'warn'); return true }
    /* an input for ALL AVAIL / ALL that may not be saved is refused FIRST — before the picker's own line, the document
       question and every sheet ([INPUT-ALL-AVAIL]) */
    if (draft && placeholderRefused({ ...draft, person: ph ?? draft.person })) return true
    /* AN INPUT NAMING NOBODY — opened on another squadron's page, where its Person box starts on "Pick…" (the guard
       rail's plan §18.6), and carried to the schedule or not — is refused in the app's own words for an empty choice
       (ui/inputedit.ts commitInput, the "Several people" save's), never filed for whoever the window would fall back on. Only
       of someone who has that box: a member's own draft naming nobody is his (commitNewInput). */
    if (draft && !ppl.length && (picker || personBox)) { HOOKS.toast('Pick at least one person', 'warn'); return true }
    if (picker && draft) {
      /* nothing is substituted for what he picked: people he may not file this kind for refuse the save, in the
         picker's own sentence */
      const pb = pickProblem(ppl, several, draft.type, phWhy)
      if (pb) { HOOKS.toast(pb.why, 'warn'); return true }
    }
    /* WHOM MAY HE FILE THIS DRAFT FOR, ASKED BEFORE THE GATE (the reshape plan §3.3 C6; D2221 as D2240 and D2241 read it):
       the commit gate's own who-rule, of the record as this save would leave it — a new input and an existing one's save
       alike, so Kestrel saving a change to Ranger's leave across his move from 149's list is told why here, the window
       staying open, instead of the gate's bare "Blocked: nothing was kept". Not where nothing would change (the save
       just closes, below). His approved words for leave across a move (ui/inputedit.ts whoDoorRefusal), in the grey
       refusal note as drawn (docs/mock/2026-11-20-multi-sqn-reshape/ 8b). */
    if (draft && !unchangedSave()) {
      const why = whoDoorRefusal(isNew ? null : r, draftImage(isNew ? null : r, doorDraft(), whoFor()))
      if (why) { HOOKS.toast(why, 'blocked'); return true }
    }
    /* NEVER INTO A MEDICAL ENTRY FOR SEVERAL (Astra's read of the calendar job's bug check, 8 Oct 26 — R1, seen
       failing in `groupeditor.test.tsx`): the save for several asks no document, no upchit summary and no
       medical-clash question, and a shared meeting whose kind was changed to a medical one and whose people were cut
       to one was SAVED through it with none of them asked. A medical entry is one person's own: the others are taken
       out and saved first, and the kind is changed after — by the one-person save, which asks them all. */
    if (grouped && draft && (needsDoc(draft.type) || isUpchit(draft.type))) {
      HOOKS.toast('A medical entry is one person’s own. Take the other people out and save, then change its kind.', 'warn')
      return true
    }
    return false
  }
  /* DOES THIS SAVE TAKE PEOPLE OFF WHOM HE HAS NOT BEEN ASKED ABOUT? (ui/takeoff-model.ts offAsked) Then its card comes up, or the refusal
     that would have met him after it, and this try stops here: true. BEFORE the OIL question on every road, so no answer is given and
     then lost. A road that asks nothing is as it was: its refusals come where they always came. */
  const asksOff = (road: SaveRoad, agreed: Agreed = []): boolean => {
    if (isNew || !draft || !r) return false
    const off = offAsked(r, ppl, sw.current.out), yes = new Set(agreed)
    if (off.every(p => yes.has(p))) return false
    if (!refusesSave() && normalizeInputDraft(draft, r, ppl.length > 1)) { setEscAsk(false); setDelAll(false); setTakeOut(false); setTakeOff({ off, road }) }
    return true
  }
  /* THE OIL QUESTION BY A ROAD OF ITS OWN ("Answer…", "Change…", the bell's line): its answer saves the whole draft, whoever comes off it too */
  const oilRoad = (oil: NonNullable<Parameters<typeof oilGate>[3]>, bell = false, agreed: Agreed = []) => {
    if (held || asksOff({ oil, bell }, agreed)) return
    if (putOil(oil, agreed) === 'ask' && bell) HOOKS.toast(OIL_BELL_SAID)
  }
  /* the card's two answers: on by the very road he came, with the very people agreed to; or picked again, and nothing saved */
  const takeThem = () => {
    const t = takeOff
    setTakeOff(null)
    if (!t || held) return
    if ('oil' in t.road) oilRoad(t.road.oil, t.road.bell, t.off); else save(t.road.skipDoc, t.off)
  }
  const keepThem = () => {
    const t = takeOff
    setTakeOff(null)
    if (!t || held) return
    saidKept.current = t.off
    pick(keptPeople(ppl, t.off), true)
  }
  /* …SAID ONLY WHERE THE WINDOW DOES NOT SHOW IT (his drawing 10a; D850, D672): asked of the People row as it now stands — the count and each
     face picked again wholly in sight, between the window's own edges and clear of its bar of buttons. On a phone the note stands
     under the window's title, as drawn; on a desktop at the foot of the screen, clear of the window (ui/toast.ts clearOfWindow).
     "NOTHING IS SAVED YET." ONLY WHERE SOMETHING IS NOT, asked here as the window's ✕ asks it, of the form as it now stands: ALL AVAIL coming
     back takes "Goes to" off the form, and with it what may have been his one other change (the code read of 29 Dec 26).
     IT GOES THE MOMENT WHAT IT SPEAKS OF IS OVER (the walks of 29 Dec 26: "Nothing is saved yet." stood on over an input just saved): the window closed,
     carried to another page or given another input, or one it names picked no more; and one that said "Nothing is saved yet." with the last
     thing not saved (`yet`: he clears the remark he had typed). That note alone, never one raised since (endToast).
     (`shown`, not `r`: for one paint `r` can be another input asked for over unsaved work) */
  useEffect(() => {
    const k = keptUp.current
    if (!k) return
    const here = new Set(ppl)
    if (!open || win !== k.win || shown.current?.iid !== k.rec || k.back.some(p => !here.has(p)) || (k.yet && !unsavedNow())) endKept()
  })
  useEffect(() => {
    const back = saidKept.current, pp = back && box.current?.querySelector('[data-testid="pp"]')
    if (!back || !several) return
    saidKept.current = null
    const s = pp && findScroller(pp, 'y'), bar = box.current?.querySelector('.airpop-foot')?.getBoundingClientRect()
    const lo = s && !s.isDoc ? s.el.getBoundingClientRect().top : 0, hi = Math.min(s && !s.isDoc ? s.el.getBoundingClientRect().bottom : window.innerHeight, bar && bar.height ? bar.top : Infinity)
    const row = pp ? [pp.querySelector('.pp-top'), ...back.map(p => pp.querySelector(`[data-pp="${CSS.escape(p)}"], [data-ph="${CSS.escape(p)}"]`))] : []
    const seen = row.length > 0 && row.every(e => { const b = e?.getBoundingClientRect(); return !!b && b.height > 0 && b.top >= lo - 1 && b.bottom <= hi + 1 })
    const yet = unsavedNow()
    if (!seen) keptUp.current = { back, rec: shown.current?.iid, win, yet, note: toastAt(keptNote(back, yet), { under: () => box.current?.closest('.floatwin')?.querySelector<HTMLElement>('.win-bar') ?? box.current?.querySelector<HTMLElement>('.airpop-head') ?? null, edge: 'left', below: 'self', title: true }, 'ok') }
  })
  const save = (skipDoc = false, agreed: Agreed = []) => {
    /* PRESSING ADD CLOSES "CLOSE IT AND LOSE THEM?" AT ONCE (his D3287, 4 Dec 26 — question F37's A: "You chose to add, so
       that question is over"). Reached by the keyboard only — the ✕ card up, the keys moved to Add (or Save) and Enter: a
       mouse press on Add with the card up is a press off the card, which only closes it (D3286). Before this the OIL
       question opened in front with the card still up behind it, and the first press on its "Yes" was that card's
       "Keep editing" and nothing else. Whatever the save does next — saved, asked about, refused — the card is answered:
       THE FIRST LINE, ahead of every return (the read's GPT-6 Astra F2 / fresh Opus F2, chat 275 — it stood under the
       two returns below, so a Save refused for a field changed behind the window, "Choose which to keep first", or
       from a held window, left the card up). Pinned by inpwin-add-closes-xcard.test.tsx. */
    setEscAsk(false)
    /* held across his squadron change: the band over the window says why, and nothing is saved (above) */
    if (held || undecided()) return
    if (refusesSave()) return
    if (asksOff({ skipDoc }, agreed)) return
    if (grouped && draft) {
      /* ONE QUESTION FOR THE ENTRY (D660): the days and the hours are every man's alike, so the amounts are. A man
         added to an entry already answered is answered for by whoever adds him — the sheet comes back, with the
         standing answers ticked */
      /* (a medical kind never comes this way, whose questions this branch does not ask: refusesSave, above) */
      /* ONE QUESTION, ONE ANSWER, FOR THE INPUT (owner D762): asked of the one record against the new hours. Someone
         ADDED follows the answer the input carries — nothing is asked for him where it is answered (D755 (1)). */
      /* (`agreed` goes on with the OIL question alone: an input that holds several always comes this way, so no other sheet stands
         between the card and its write) */
      if (putOil({}, agreed) === 'none') doSave([], undefined, agreed)
      return
    }
    /* THE DOCUMENT ASK runs FIRST (owner, [SYNC-INTEG]): saving a NEW medical
       with no certificate opens [Upload] / [No document] before anything else,
       so "No document" then flows on through the upchit-summary / downchit-clash
       / OIL pipeline exactly as an attached one would. */
    if (!skipDoc && draft && docGate(draft, isNew ? null : r) === 'ask') {
      setDocConf({
        who: PEOPLE[draft.person] ? PEOPLE[draft.person].cs : String(draft.person || ''),
        typeLabel: draft.type,
        leave: isLeave(draft.type),
      })
      return
    }
    /* an upchit is NEVER saved silently (owner, 27 Aug 26): the summary sheet
       runs first — what it ends, and an explicit Keep/Remove on every
       later-dated entry. A missing date skips straight to the commit, whose
       own refusal says so; the removals ride doSave's batch as one undo step
       (the nested batch's inner push is a no-op under the outer). */
    if (draft && isUpchit(draft.type) && draft.start) {
      /* run the shared refusals FIRST — a missing document or a junk upchit
         should toast at once, not after the summary was already shown */
      if (!normalizeInputDraft(draft, isNew ? null : r)) return
      /* moved later, it gives days back (D999) — and each leave and bid of his those days will cut is said here too
         (D1023): the same ask the calendar's drag puts (medAskFor), which tries the save the sheet's Save runs; a new
         upchit gives nothing back */
      const ask = isNew ? null : medAskFor(r, { ...draft })
      if (ask === 'refused') return
      setUpConf(ask && ask.kind === 'up'
        ? { who: ask.who, dateLabel: ask.dateLabel, effects: ask.effects, cuts: ask.cuts }
        : {
          who: PEOPLE[draft.person] ? PEOPLE[draft.person].cs : String(draft.person || ''),
          dateLabel: fmt(draft.start),
          effects: upchitEffects(draft.person, isoOrd(draft.start), isNew ? null : r),
          cuts: [],
        })
      return
    }
    /* a DIFFERENT-type medical overlap is asked about, never resolved
       silently (owner, 27 Aug 26 — the clash sheet); same refusal-first
       order as the upchit path */
    if (draft && isDownchit(draft.type) && draft.start) {
      if (!normalizeInputDraft(draft, isNew ? null : r)) return
      /* the days the save will take — `isoOrd`, as `medAskFor` reads them (the record's old year is not theirs) */
      const a = isoOrd(draft.start)
      const b = isoOrd(draft.end || draft.start)
      const clashes = medClashes(draft.person, draft.type, a, b, isNew ? null : r)
      if (clashes.length) {
        setMedConf({
          who: PEOPLE[draft.person] ? PEOPLE[draft.person].cs : String(draft.person || ''),
          newType: draft.type,
          /* printed as the sheet's body prints its dates: day first, the year two digits where it is another (D1096) */
          span: fmtDay(draft.start) + (draft.end && draft.end !== draft.start ? ' – ' + fmtDay(draft.end) : ''),
          clashes, a, b,
        })
        return
      }
    }
    /* a duty-&-commitments input over a weekend/PH is never credited — or
       skipped — silently (owner, 28 Aug 26): the OIL ask runs before the
       write, and its decisions ride doSave's batch. Disjoint from the two
       medical branches by type, so at most one sheet ever gates a save. */
    if (putOil() === 'none') doSave([])
  }
  /* a shared input is deleted for everyone only after it is asked (the day's own question — the plan §3.13) */
  const del = () => {
    if (held) return
    if (recPpl.length > 1) { setDelAll(true); return }
    /* an upchit whose delete gives a downchit its days back says so first (D1022); any other delete goes at once (D792) */
    const back = upchitDeleteAsk(r)
    if (back) { setUpConf({ ...back, del: true }); return }
    delNow()
  }
  /* THE DELETE SPEAKS IN ONE BATCH WITH ITS RULES, as a save does (doSave): leave a give-back now covers is cut by the Leave
     War's rules inside the same command, and their warning must not be wiped out by "Input deleted" (the fresh read of
     18 Oct 26, finding 1 — D1022) */
  /* (…and never from a held window: the upchit's own question, drawn outside the window's lock, can be up across a pick —
     the night of 24 Nov 26, C1's sibling doors; a belt, as every other write here stops on `held`) */
  const delNow = () => HOOKS.toastBatch(() => { if (held) return; if (removeInput(r)) { HOOKS.toast('Input deleted', 'ok'); close() } else stay() })
  /* (the card's two answers: ui/shareddelete-model.ts, one body with the Delete key's) */
  const delEntry = () => {
    if (held) return
    setDelAll(false)
    if (deleteForAll(r)) close(); else stay()
  }
  /* HE TAKES HIMSELF OUT: "Take me out" (his D4761, drawing 9), and "Take only me out" on the warning before a delete (D4347), one body.
     Nothing of his that is not saved is saved by this press, not a word, nor anyone picked. Whoever may still change the input once he is
     out of it (keepsAfterLeaving: whoever filed it, an admin) keeps the window with it; everyone else's right goes with him, so the
     window closes, and the question he answered had said that it would be lost (`losesWork`). Until 29 Dec 26 the window stayed
     with words no Save would take. */
  const meOut = () => {
    if (held) return
    setDelAll(false); setTakeOut(false)
    const keep = unsavedNow() && keepsAfterLeaving(r)
    tookMe.current = keep
    if (!takeMeOutOf(r)) { tookMe.current = false; stay() } else if (!keep) close()
  }
  /* WHO THE WINDOW IS TITLED BY: its one person; for several, the first A TO Z and how many more — never whoever joined
     first (the card and the OIL question in this same window name them A to Z — D721, D727; found re-expressing the
     tests, 12 Oct 26: the list is kept in joined order since the one record, and the title had followed it). */
  const who = recPpl.length > 1 ? inputWho(r)
    : r ? csOf(isNew ? r.person : leadOf(r)) : ''
  /* READ ONLY for an input its reader may not change (the absence-record re-test, W1-F3, 26 Sep 26): a member reaching
     another man's input — the calendar's chip, the day popover's row — was shown Delete and Save, each refused only
     when pressed. The write path's own rule (perms.ts mayEditInput), asked before the form is drawn: he may still
     READ it (D211 — type, remarks, documents), with nothing offered that he cannot use. */
  /* …AND AN ADMIN READS ANOTHER SQUADRON'S INPUT READ ONLY (step A — the second-half plan §2): Hunter, 142's admin with View
     of 149, opening Osprey's input on 149's View-only Sched was offered Save and Delete, each refused at the save door.
     Where the input's own squadron (engine/inputs.ts inputUnitOf — the squadron its save is judged in first) is one he is
     not an admin of, and it is not his own input, nothing is offered. A leave of 142's man running into 149 stays his to
     try — its refusal has its approved words (D2240, the save door). A member's window is unchanged (canEditOwn false). */
  /* (…"stays his to try" for an admin of EITHER side of the move: the full unit run of chat 142 found Kestrel, 149's admin,
     opening Saber's 142 leave of Ranger running into Ranger's 149 days read only — the C6 test wants the editable window
     and its approved refusal. So the squadrons asked are the input's own and every squadron a man named in it is in on
     any of its days — engine/inputs.ts inputSquadrons, the gate's own reading; foreign only where he is an admin of none
     of them.) */
  const foreign = !isNew && !!r && canEditOwn() && !(idsOf(r).length <= 1 && isMe(leadOf(r)))
    && (() => {
      const u = inputUnitOf(r)
      if (u == null) return false
      return ![u, ...inputSquadrons(r)].some(x => adminOfUnit(x))
    })()
  const roNow = !isNew && !!r && (!mayEditInput(r) || foreign)
  /* HELD BY THE SWITCH TO THE MEMBER VIEW IT KEEPS THE FORM IT HAD (his D2389, D2400 — the drawing
     docs/mock/2026-11-24-msq-new-words/img/i1-*.png: every box, Save and Delete there, greyed by the band). The role in force
     is a member's now, and on another man's input that would swap the form for a member's plainer read-only one under the
     band; the switch back would swap it again. What it had before the switch is noted on each render while not so held
     ("adjust state while rendering"); nothing can be pressed under the band, and every write above still stops on `held`. */
  const [roKept, setRoKept] = useState<boolean | null>(null)
  if (!heldMv && roKept !== roNow) setRoKept(roNow)
  const readOnly = heldMv && roKept != null ? roKept : roNow
  /* THE WAY BACK STAYS PRESSABLE (the night of 24 Nov 26, the walk's F3): the band says "Switch back to the admin view", but
     this dialog's shade stands over the top bar, so the role chip could not be pressed or reached by Tab, and a press there
     closed the window and lost his words. While so held the same chip is drawn at its own place above the shade, in the
     dialog's Tab order — no new control to see, the chip itself lifted. Where the bar shows no chip (a phone) nothing is. */
  const [chipAt, setChipAt] = useState<{ left: number; top: number; width: number; height: number; text: string } | null>(null)
  const liftChip = heldMv && !win
  useLayoutEffect(() => {
    if (!liftChip) return
    const read = () => {
      const c = document.getElementById('roleBadge')
      const b = c?.getBoundingClientRect()
      setChipAt(c && b && b.width > 0 ? { left: b.left, top: b.top, width: b.width, height: b.height, text: c.textContent ?? '' } : null)
    }
    read()
    window.addEventListener('resize', read)
    return () => { window.removeEventListener('resize', read); setChipAt(null) }
  }, [liftChip])
  /* WHERE IT GOES IS A SCHEDULER'S once he has moved it (his D1388): the member's window shows where it stands, picked,
     and offers neither button — as a rejected one already does (G5) */
  const goesLocked = !isNew && !!r && !mayMovePlace(r)
  /* "TAKE ME OUT" IS OFFERED TO EVERYONE NAMED in an input of several (his D4761, drawing 9; D755 (3)): one who may change it for everyone,
     an admin among them, and one who may only read it (a shared leave, the members' switch off), for whom it is the one thing of his. */
  const inIt = recPpl.length > 1 && recPpl.some(p => isMe(p))
  /* …and leaving it would lose what he has not saved, for the right to save it goes with him */
  const losesWork = inIt && !readOnly && unsavedNow() && !keepsAfterLeaving(r)
  /* …said, and done, by the opened day's own question about this input too (ui/InputsCal.tsx), and its delete, whoever may press it there */
  useLayoutEffect(() => {
    if (!open || !win || held || isNew || r?.iid == null) return
    setOpenWin({ iid: String(r.iid), loses: losesWork, meOut, del: recPpl.length > 1 ? delEntry : delNow })
    return () => setOpenWin(null)
  })
  /* THE DATES OF A SAVED SHARED INPUT ARE CHANGED HERE (owner D681, 9 Oct 26 — `[CAL-SHARED-DATES]`, found by Astra's
     read of the calendar job's bug check). "One shared input, shown and edited as one thing" (D655) — and no door
     changed its dates: the List's shared row opens this window (it has no edit in place: that would act on the first
     man's record alone), the window drew its date picker for a NEW input only, and a bar's drag keeps the length. So
     the window carries the same two-tap calendar for a saved entry of more than one man — on the Inputs page, and only
     for a reader who may change it for EVERYONE (`readOnly` is the write path's own rule; since D4760 everyone named in it
     too): a man in it who may not keeps his one thing — "Take me out" — and no more. Nothing new is written: the input's ONE command
     (`commitInput`; `commitGroup` until the one-rule build) always took the dates from the draft, asks the input's one
     OIL question against the new days (D762; first D660, D682) and follows the remark's "till" word
     (`commitInputEdit`) — only the control was missing. The board's and the week's dialogs are as they were: there a
     moved span would take the row off the day it was opened from.
     AND AN ORDINARY ONE-PERSON INPUT'S TOO (owner D718, D723, 10 Oct 26 — `[INPUT-LIST-AS-DAY-CARD]`; the plan
     docs/superpowers/plans/2026-10-10-input-card-plan.md §3.1). D681's reading (7) left it "the ways it already has
     (its row in the List)" — and that row's pencil, the ONLY form that changed a saved one-person input's dates, went
     with D718 ("the edit and cross is not needed because … u can click on it to edit it"). So the window carries the
     same calendar for every saved input its reader may change. Again nothing new is written: the one-person save
     (`commitInputEdit`) always took the dates from the draft, and `save` asks every question the pencil's row asked —
     the document, the upchit's summary, the medical clash, OIL. NOT for one man's SANS commitment, which is on no
     list (D620) and keeps its own way: deleted and added again on the SANS calendar. */
  const datesHere = win && !isNew && !readOnly && ctx !== 'up' && !(recPpl.length < 2 && !!r && isSansAvail(r.type))
  /* who the window's Person list offers beyond the roster (below) */
  /* …AND FOR A NEW INPUT OF THE INPUTS PAGE, since the List's own add form went (D729 — V1, 10 Oct 26): that form was
     "where such leave is filed" — its Person list carried this group — and the window a new input opens in did not,
     so with the form gone no door could file an input for a man who has posted out. Found by the door inventory made
     before the form was removed (docs/superpowers/plans/2026-10-10-inputs-vet-plan.md §2). Not on the SANS calendar's
     "+ Commitment", nor on a pending upchit's own window: neither ever offered it. */
  /* WHOSE PEOPLE THE PICKERS OFFER (multi-squadron step 3): a new input on the Inputs page or its calendars (`_calendar`)
     is filed among the signed-in person's own squadron (D2132 — those pages stay on his own); one added from a schedule's
     panel among the schedule in view's; a saved input among its own unit's (engine/inputs.ts inputUnitOf) */
  /* (the Inputs page's own squadron is the page's — state/perms.ts pageUnit('own'), the reshape plan §3.2 A-ii: his home, or
     the pick for a master admin or an admin holding Plan of it; equal to his home until the Schedules menu exists) */
  /* (…as the page stood when the window opened: a window held across his own move keeps the list it opened with — above) */
  const pickUnit = isNew ? openedSqn : (inputUnitOf(r) ?? UNIT)
  /* …ON THE DRAFT'S FIRST DAY, and only the men the whole draft with him added lets be saved (the reshape plan §3.3 C6 —
     ui/inputedit.ts offersFor, the gate's own who-rule): Ranger, 149's from Thu 16 Jul, is offered to Hunter for 14 Jul
     and not once the draft runs to 17 Jul. Asked on every draw, so again whenever the draft's dates or people change. A
     man already picked stays (nothing is substituted for what he picked). */
  /* (a draft naming nobody, where there is no Person box, is its filer's own — commitNewInput files it so) */
  const whoFor = (): string[] => (ppl.length || picker ? ppl : draft ? [me()] : [])
    .filter(p => p != null && p !== '').map(String)
  const firstDay = (draft && draft.start) || todayIso()
  /* the draft as the save hands it on — a new one with the squadron its window files on (saveNow) — so the Person list,
     the save door and the save judge one image (ui/inputedit.tsx draftImage; the fix round of 22 Nov 26) */
  const doorDraft = () => (isNew && draft ? { ...draft, u: pickUnit } : draft)
  /* THE OIL QUESTION, FOR WHOEVER THIS WINDOW'S SAVE LEAVES, from its Save, "Answer…" and "Change…" alike (chat 507's rows 4
     and 15). The two buttons handed over nobody, so a man just added or taken out was priced, and asked, by the list as it
     was saved. */
  const askOil = (opts?: Parameters<typeof oilGate>[3]): ReturnType<typeof oilGate> => {
    if (!draft) return { kind: 'none' }
    const who = whoFor()
    /* ("Change…" stays the way to an answer already given: `force`) */
    if (!isNew && !opts?.force && staysRejected(r, doorDraft(), who)) return { kind: 'none' }
    return oilGate({ ...doorDraft(), person: lead || who[0] }, isNew ? null : r, who, opts)
  }
  /* …and PUT, where it asks; what it answered. One way in for the window's four doors, so every question standing over the form
     can be asked again exactly as it was put (ui/OilConfirm.tsx `again`) */
  const putOil = (opts: Parameters<typeof oilGate>[3] = {}, agreed: Agreed = []): 'none' | 'refused' | 'ask' => {
    const g = askOil(opts)
    if (g.kind === 'ask') setOilConf({ ...g, opts, agreed })
    return g.kind
  }
  /* THE BELL PRESSED WHILE ITS INPUT'S WINDOW IS ALREADY OPEN (22 Dec 26 — D769, D762): the record is the same one, so the
     hand-off taken up where a record comes in (above) never ran — "confirm your OIL" was said and nothing asked. Taken up
     here, over the draft as it stands: what he has typed stays, and is saved with the answer. Nothing left to ask in this
     draft, a question already up, or a window that cannot save one: the hand-off is let go, so it can never open by itself
     later. The window was his before the press, so it does not shut with the question (OILOWN).
     · ONLY FOR THE INPUT THE WINDOW SHOWS (`shown`): another asked for over unsaved work is `r` for one paint, and its
       question was put over the first one's draft and saved onto it. "Discard and open" brings the other in, and the step
       above asks it; "Keep editing" lets it go (`swap` gone).
     · WHICH DAYS: with nothing changed, the bell's own, so the question is the same whether this window was open or not;
       once anything is, every day the save would leave open — its answer saves the whole draft, and a Yes the new hours
       made stale went unasked (the four readers of 22 Dec 26). */
  useEffect(() => {
    if (!OILASK || !r || shown.current !== r) return
    if (r.iid !== OILASK) { if (!swap) setOilAsk(null); return }
    const days = OILDAYS
    setOilAsk(null)
    if (isNew || !draft || held || readOnly || oilConf || upConf || medConf || docConf || takeOff) return
    oilRoad(!unchangedSave() ? { days: 'open' } : days ? { days } : {}, !!days)
  })
  const offers = draft && !readOnly ? offersFor(isNew ? null : r, doorDraft(), whoFor(), picker && several) : undefined
  /* a save that would change nothing just closes (saveNow, below) — so the door above asks nothing of it */
  const unchangedSave = (): boolean => {
    if (isNew || !r || !draft) return false
    return !changedFrom(draftOf(r), idsOf(r)).length
  }
  const archivedHere = win && (!isNew || ctx === 'i') && canEditOwn() && ctx !== 's' && !(draft && isSansAvail(draft.type)) ? archivedOptions(pickUnit, firstDay).filter(id => !offers || offers(id)) : []
  /* the days whose OIL question nobody has answered, in words (every one of them — his D4357), for the line that says so
     (below); '' where there is none */
  /* …asked of the input's ONE record, which carries everyone in it (the one-rule build, D756). Before it, of EVERY record
     of the entry, not of the one the window happened to be opened on (walker C's find, 10 Oct 26 — Astra's scenario 69:
     a shared duty whose first man had answered from his own bell read "no OIL … Change…", with no word that another man
     of it was still unanswered) */
  /* THE RECORD THE OIL LINES SPEAK FOR: the input's ONE record, wherever the window was opened from — its line states
     the input's one answer for everyone in it (`oilSummary`; owner D762, which changed D731 (4): `oilSummaryOf`'s
     "credited for 2 of 3" and a man's own line are gone, and since D748 the schedule's dialog on an input of several is
     the input's, not one man's row). The line shows while the input has an answer.
     ONE SCOPE FOR BOTH LINES (Astra's read of this batch, 10 Oct 26 — finding 2): "Not answered yet" was asked of every
     record of the entry wherever the editor stood, so the schedule's dialog on Ace's row named RANGER as unanswered —
     beside a button that answers for Ace alone. It is asked of the same record the line above it speaks for.
     …AND THAT IS THE INPUT AS HIS SAVE WOULD LEAVE IT (22 Dec 26; `saves` — ui/inputedit.tsx inputAfter), as their two buttons ask
     about it; with nothing of his in the window it is the record itself. */
  const saves = draft && r ? inputAfter(isNew ? null : r, doorDraft(), whoFor()) : null
  const oilRow = isNew || !r ? null : !saves || unchangedSave() ? r : saves
  const anyAnswered = oilAnswered(oilRow)
  const unanswered = oilUnansweredWords(oilRow)
  /* a NEW row's dates live on the DRAFT (the range picker moves them); an
     edit's stay on the row — and so does the TITLE's date, which says what is saved, while the line under the picker
     says what a Save would write. DATES HE HAS PICKED ARE NEVER OUT OF SIGHT (22 Dec 26; his D4359): where that picker is not
     drawn — the window carried to the schedule, a SANS offer his Undo left to one man — the title says the dates the
     Save would write; none picked, those are the saved ones. */
  const savedWhen = !r ? '' : fmtDay(unfmt(r.date, r.yr)) + (r.endDate ? ' → ' + fmtDay(unfmt(r.endDate, r.yr)) : '')
  const when = !r ? '' : (isNew && draft && draft.start)
    /* (printed: the kept label's year in two digits — owner D1096) */
    ? shortYear(fmt(draft.start)) + (draft.end && draft.end !== draft.start ? ' → ' + shortYear(fmt(draft.end)) : '')
    /* the stored month-first labels said day-first, as the rest of the Inputs page speaks ([LW-ISO-DATES], 28 Sep 26 —
       the window's title read "Tally · Jul 24") */
    /* …AS THE SAVE WOULD WRITE THEM (inputAfter): one man's SANS run that starts before his date is saved from that date (D2388),
       and the title named the day the Save leaves out */
    : !isNew && saves && draft.start && !shows('dates', draft, ppl)
      ? fmtDay(unfmt(saves.date, saves.yr)) + (saves.endDate ? ' → ' + fmtDay(unfmt(saves.endDate, saves.yr)) : '')
      : savedWhen
  /* WHERE THE SAVE WILL LEAVE IT, which "Goes to" shows: it read the draft's own mark, so a rejected duty a scheduler made an
     Other said "Rejected by a scheduler" while its Save put it on the Ground Programme (D1399) */
  const lands = saves ? goesOf(saves) : 'g'
  const span = draft ? spanOf(draft.allday, draft.half) : 'all'
  /* the roster a context-bound add offers — SANS Availability is refused for
     anyone else at commit (sansRefusal), so the list should not offer them */
  const peopleFor = () => rosterOptions(pickUnit, firstDay).filter(id => (ctx !== 's' || sansFor(id, firstDay)) && (!offers || offers(id)))   // (SANS on the draft's first day — D2340)

  /* the form itself — the same fields, checks and buttons whichever chrome it stands in */
  const inner = (<>
        {draft && <div className="airpop-body inped-body" inert={readOnly || undefined}>
          {/* SCHEDULER ONLY (owner, 14 Aug 26 — "allow Unavailable to be
              editable too... even down to changing the puck"). A member
              opening their own input never reaches this dialog at all today
              (the buttons that open it only render in an admin's edit mode),
              but the gate is repeated here anyway rather than trusted to
              that — canEditOwn() is the same check every other
              admin-only control in this dialog's callers already uses. */}
          {/* the upchit context comes FROM a pending card, so its person is a
              value, not a choice — the fixed-type idiom below, one row up */}
          {ctx === 'up'
            ? <div className="inped-f">
              <span className="inped-k">Person</span>
              <span className="inped-v" id="inpEditPersonFixed">{PEOPLE[draft.person] ? PEOPLE[draft.person].cs : draft.person}</span>
            </div>
            : picker
            /* ON THE INPUTS PAGE: the people picker — one person from the list, or several as pucks (D656) */
            ? <PeoplePick people={ppl} several={several} type={draft.type} sansOnly={ctx === 's' || isSansAvail(draft.type)} unit={pickUnit} iso={firstDay} offers={offers}
              lockOne={!isNew && !canEditOwn()} readOnly={readOnly}
              /* THE POSTED-OUT / ARCHIVED PEOPLE, for an admin changing a SAVED input ([INPUT-LIST-AS-DAY-CARD], 10 Oct 26 —
                 Astra's scenario 57). The List's pencil offered them in its own Person list (clearing leave is filed
                 for a man who has posted out — [ARCH-STACK] step 4, H5) and the pencil is gone (D718): without this
                 no form could move a saved input to an archived man. A NEW input's window offers them too since the
                 List's Add form — where such leave was filed — went (D729; `archivedHere`, above). */
              more={archivedHere.length ? <optgroup label="Posted out / archived">{archivedHere.map(id => <option key={id} value={id}>{PEOPLE[id].cs}</option>)}</optgroup> : undefined}
              moreIds={archivedHere.length ? archivedHere : undefined}
              phWhy={phWhy}
              onChange={pick} />
            /* (held by the member view it keeps the line it had, as drawn — i1-desk-input-window.png; the band's lock holds it) */
            : personBox && <label className="inped-f">
              <span className="inped-k">Person</span>
              {/* it shows the man the Save would write, always — the picker's two extra lines (ui/PeoplePick.tsx): "Pick…" while
                  nobody is picked, and a man no longer on offer (archived since) by his own name; without them a list box shows
                  the first name it has. Nobody else who is archived is offered. */}
              {(ids => <select id="inpEditPerson" aria-label="Person" value={lead} onChange={e => pick([e.target.value], false)}>
                {!lead && <option value="">Pick…</option>}
                {!!lead && !isSpecial(lead) && !ids.includes(lead) && <option value={lead}>{csOf(lead)}</option>}
                <PlaceholderGroup type={draft.type} current={lead} />
                {ids.map(id => <option key={id} value={id}>{PEOPLE[id].cs}</option>)}
              </select>)(peopleFor())}
            </label>}
          {/* the SANS panel's add is not a choice of type at all, so a dropdown
              with one entry would only pretend it was — the type reads as a
              plain value there (owner, 19 Aug 26) */}
          {ctx === 's' || ctx === 'up'
            ? <div className="inped-f">
              <span className="inped-k">Type</span>
              <span className="inped-v" id="inpEditTypeFixed">{draft.type}</span>
            </div>
            /* ON THE INPUTS PAGE THE "?" STANDS BESIDE "TYPE" (owner D729 — V1, 10 Oct 26; ui/TypeLegend.tsx): what each
               kind means lived only in the List's own add form, which went. It is outside the field's <label>, so a
               press on the card is never a press on the list of kinds. NOT where the form cannot be used: the form
               of an input its reader may not change is inert, and a "?" inside it would be a button that is seen and
               does nothing (Astra's scenario design, 10 Oct 26) — a reader chooses no kind, and the card is one press
               away under "+ Input". */
            : <div className="inped-f">
              {win && !readOnly
                ? <span className="inped-kh"><label className="inped-k" htmlFor="inpEditType">Type</label><TypeLegend shut={!!(docConf || upConf || medConf || oilConf)} /></span>
                : <label className="inped-k" htmlFor="inpEditType">Type</label>}
              <select id="inpEditType" aria-label="Type" value={draft.type}
                onChange={e => {
                  /* NOTHING IS BLANKED HERE. A typed title stays with a kind that takes one; a part the new kind has no box
                     for is the record's from this press on (`turned`), so a title typed before a leave was picked never
                     comes back ([INPUT-OWN-TITLE]), and the saved one is there again with its box. What a kind cannot
                     hold the save leaves out by itself: a title, a "To", a half day (worked out from the hours), the
                     Fly / OFT / AMT of a SANS offer. */
                  const t = e.target.value, d = turned({ ...draft, type: t })
                  /* re-seed the All day default on a brand-new add only, so the
                     board add agrees with the Inputs form (defaultAllday): a
                     personal commitment opens timed, leave/medical/SANS all-day.
                     An EDIT keeps whatever the saved record already carries. */
                  setDraft(isNew ? { ...d, allday: defaultAllday(t) } : d)
                }}>{typeOptions(typeFilter)}</select>
            </div>}
          {/* THE INPUT'S OWN TITLE (owner D715, 9 Oct 26 — "select the type of input and it gives the user the option to
              change the name of the input … if event Is selected, event shows as the title which can be edited"; D716:
              the "Duty & other commitments" kinds only). The box SHOWS the kind's own name until something else is
              typed, so choosing a kind fills it in and changing the kind changes it — and a box nobody touched saves
              nothing (titleOf). The KIND above goes on deciding every rule; this is the name people read. */}
          {/* ENTER IS USED UP BY THE SAVE (`[TITLE-CHECK-SEEN]` 5, 10 Oct 26 — here and in Remarks, below). The save closes
              the window and the keyboard goes back to the button that opened it ("+ Input"); the SAME key press, still
              in flight, then pressed that button, and a blank "New input" opened again. `preventDefault` on the key
              down is what stops the browser handing the press on (seen in a real browser: e2e/inputs-batch2.spec.ts). */}
          {shows('title', draft, ppl) && <label className="inped-f">
            <span className="inped-k">Title</span>
            {/* its id is NOT `inpEditTitle`: that is the dialog's own heading where this editor opens from the schedule or
                the board, and the two shared one id there (the check's walk, walker C — W3) */}
            {/* THE PENCIL INSIDE THE BOX, AT ITS RIGHT END (owner D918 — "an edit pencil icon beside the title to indicate
                that people can edit it"; D919, his pick P1 of the drawing scripts/handpass/mock-input-defaults.mjs). A
                drawing, not a button: hidden from a screen reader, and the stylesheet lets a press through it to the box
                (`.inped-pen` pointer-events) — a tap on it IS a tap on the box. The ui/icons.tsx line style, never the ✏
                glyph, which an iPhone draws as a coloured emoji. None on an input its reader may only read. */}
            <span className="inped-title">
              <input id="inpEditOwnTitle" aria-label="Title" maxLength={TITLE_MAX} autoComplete="off"
                value={draft.title == null ? inpType(draft.type) : draft.title} placeholder={inpType(draft.type)}
                onChange={e => setDraft({ ...draft, title: e.target.value })}
                onFocus={e => { if (draft.title == null) e.target.select() }}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); save(false) } }} />
              {!readOnly && <span className="inped-pen" aria-hidden="true"><PenIcon solo /></span>}
            </span>
          </label>}
          {/* AN ATTACH SAYS WHERE TO (his D1373 — "Attach · 145 Sqn"; drawn by scripts/handpass/lw-1025-q7.mjs, SET att): one
              short box, free words, optional, shown in its name on the schedule */}
          {shows('to', draft, ppl) && <label className="inped-f">
            <span className="inped-k">To</span>
            <span className="inped-title">
              <input id="inpEditTo" aria-label="Attached to" maxLength={TITLE_MAX} autoComplete="off" placeholder="Squadron, job or exercise"
                value={draft.to ?? ''} disabled={readOnly}
                onChange={e => setDraft({ ...draft, to: e.target.value })}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); save(false) } }} />
            </span>
          </label>}
          {/* AN OTHER ASKS WHERE IT GOES (his D1356, D1367–D1369; drawn by lw-1025-q7.mjs, SET q1n look C): Ground Programme
              (amber, the schedule's colour for it) or Unavailable (red) — the picked one solid with dark words, ordinary
              letters, 36 tall — and one grey line saying what the Leave War does with it (D1368, no separate tick). Not for
              ALL AVAIL / ALL, which is never under Unavailable — nor where either is among the people picked (G3). */}
          {shows('goes', draft, ppl) && <div className="inped-f">
            <span className="inped-k">Goes to</span>
            <div className="inped-goes">
              <div className="goespick" role="group" aria-label="Goes to">
                {([['g', 'Ground Programme'], ['u', 'Unavailable']] as const).map(([k, words]) => (
                  <button key={k} type="button" className={`goesbtn goes-${k}${lands === k ? ' on' : ''}`} data-testid={`inpEdit-goes-${k}`}
                    aria-pressed={lands === k} disabled={readOnly || goesLocked || (lands === 'r' && !canEditOwn())} onClick={() => setDraft({ ...draft, goes: k })}>{words}</button>
                ))}
              </div>
              {/* …a rejected one says so and picks neither; only a scheduler moves it (G5) */}
              <span className="inped-goesline" data-testid="inpEdit-goes-line">
                {lands === 'r' ? 'Rejected by a scheduler'
                  : goesLocked ? `A scheduler moved it here: ${lands === 'u' ? 'counted as away on the Leave War' : 'still counted in the Leave War’s manning'}`
                  : lands === 'u' ? 'Counted as away on the Leave War' : 'Still counted in the Leave War’s manning'}
              </span>
            </div>
          </div>}
          {/* an upchit is ONE date (the write path refuses a range), picked
              plainly — defaulting to today, editable for a certificate
              signed a day or two back (owner, 27 Aug 26) */}
          {/* eslint-disable-next-line react-doctor/label-has-associated-control -- it wraps the app's own date box (DateBox), which names its control itself (its `label`); moved whole from inputedit.tsx on 3 Nov 26 with this finding already on it (D1534: the area's findings ride with its batch) */}
          {ctx === 'up' && <label className="inped-f">
            <span className="inped-k">Date</span>
            {/* the app's own date box (owner D796, D797 — over its form) */}
            <DateBox id="inpEditUpDate" label="Upchit date" value={draft.start}
              onChange={v => setDraft({ ...draft, start: v, end: '' })} />
          </label>}
          {/* the F/O/A ticks sit ABOVE the standard timing controls now, not
              in place of them (owner rework, 14 Aug 26) — SANS Availability
              is a normal timed input with one extra field, and its single
              window is the SAME 'When' block below every other half-day
              type already uses (hasHalf('SANS Availability') is true). */}
          {shows('sans', draft, ppl) && <div className="inped-f">
            <span className="inped-k">Availability</span>
            <SansPicker id="inpEditSans" sans={draft.sans} onChange={sans => setDraft({ ...draft, sans })} />
          </div>}
          {/* an upchit has no hours — the date above is the whole record, so
              the When row would only offer controls that mean nothing */}
          {shows('hours', draft, ppl) && <div className="inped-f">
            {/* "Duration" — the Leave War's windows and this one ask it in the same word (D1212) */}
            <span className="inped-k">Duration</span>
            <div className="inped-when">
              {hasHalf(draft.type)
                ? <SpanPicker id="inpEditSpan" span={span} onPick={m => {
                  const f = spanFields(m)
                  setDraft({
                    ...draft, allday: f.allday, half: f.half,
                    /* Custom keeps whatever is already in the boxes — the
                       point of it is to adjust the times you can see */
                    ...(m === 'custom' ? {} : { sTime: f.sTime, eTime: f.eTime }),
                  })
                }} />
                : <label className="inped-ad"><input type="checkbox" id="inpEditAllday" checked={draft.allday}
                  onChange={e => setDraft({ ...draft, allday: e.target.checked, half: '' })} /> all day</label>}
              <span className="inped-t" hidden={draft.allday}>
                <input type="time" id="inpEditStart" aria-label="Start time" value={draft.sTime}
                  onChange={e => setDraft({ ...draft, sTime: e.target.value, half: '' })} />
                <input type="time" id="inpEditEnd" aria-label="End time" value={draft.eTime}
                  onChange={e => setDraft({ ...draft, eTime: e.target.value, half: '' })} />
              </span>
            </div>
          </div>}
          {/* the mandatory supporting document (owner, 27 Aug 26) — drawn for
              exactly the types whose commit demands one (needsDoc is the one
              body for both), so the button never appears where the file is
              not wanted and never hides where it is */}
          {/* …FOR EVERY KIND since M3 7.4 (owner D1150): a leave shows it was applied for and approved in the official
              leave system; a medical's is still the one asked and guarded (needsDoc) */}
          <div className="inped-f">
            <span className="inped-k">Document</span>
            {/* a chip opens its file (D1292, D1159 — the one Document button everywhere): the page the window's own fields
                name now, a file not yet saved included; who placed it and changed it last, from the saved entry, and for whom: everyone in
                the window, in the order its Save would leave them, so the page says what the List's paperclip says (D629, D655). A new
                input, which nobody has placed, keeps its one person */}
            <DocField ids={draft.docIds} onIds={ids => setDraft({ ...draft, docIds: ids })} locked={held}
              viewRow={() => ({
                ...(isNew ? { person: draft.person } : { people: stayThenJoin(recPpl, ppl).map(p => ({ p })) }),
                type: draft.type, allday: draft.allday, date: fmt(draft.start),
                ...(draft.end && fmt(draft.end) !== fmt(draft.start) ? { endDate: fmt(draft.end) } : {}),
                remarks: draft.remarks || '',
                ...(r && !r._new && r.by != null ? { by: r.by, at: r.at, modBy: r.modBy, modAt: r.modAt } : {}),
              })} />
          </div>
          {/* THE REMARKS BOX HOLDS ONLY WHAT A PERSON TYPES (owner D948, 16 Oct 26 — his D946: "a dedicated remarks box just
              for free text that is empty and easy to select and the editable till date is always after the remarks"):
              the "till <date>" stands after the box in grey, from the dates in the window the moment it opens — a day
              already picked on the Inputs calendar included — and follows every pick. It is changed by changing the
              dates; nothing writes it into the box. Not for SANS availability or an upchit (engine/inputs.ts tillOfISO). */}
          {/* …AND A TICK BEFORE THE DATE TURNS IT ON OR OFF (owner D953, 17 Oct 26 — "1B", the drawing of record
              docs/img/handpass/2026-10-17-till-switch, frames B): the window's own "all day" tick, the date its label;
              unticked, the date is struck through here and no screen prints it. Ticked by default, except a one-day duty
              or other commitment (D951, D952); a hand choice is kept only where it differs from that default, and a
              date or kind that flips the default replaces it, weighed at the save (above). The row is a div, not a label: a tick
              cannot sit inside the box's own label, so the heading names the box by `htmlFor`. */}
          <div className="inped-f">
            <label className="inped-k" htmlFor="inpEditRmk">Remarks</label>
            <span className="inped-rmk">
              <input id="inpEditRmk" aria-label="Remarks" maxLength={200} value={draft.remarks} autoComplete="off"
                onChange={e => setDraft({ ...draft, remarks: e.target.value })}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); save(false) } }} />
              {(t => {
                if (!t) return null
                const on = typeof draft.till === 'boolean' ? draft.till : draftTillDef
                return <label className="inped-ad inped-tl" data-testid="inped-tl">
                  <input type="checkbox" id="inpEditTill" checked={on}
                    onChange={e => setDraft({ ...draft, till: e.target.checked === draftTillDef ? undefined : e.target.checked })} />
                  <span className={'inped-till' + (on ? '' : ' off')} data-testid="inped-till">{t}</span>
                </label>
              })(tillOfISO(draft.type, draft.start, draft.end))}
            </span>
          </div>
          {/* THE DATES STAND BELOW WHAT IS STILL TO BE FILLED IN (owner D920, 15 Oct 26 — his first idea, D913 drawing A:
              "move the time and remarks above the calendar since I can already select the dates through the initial
              inputs calendar"): SANS availability's F / O / A, When, a Document and Remarks come first, the calendar —
              which keeps showing (D916) — after them, for every kind and every door; the List's "+ Input", with no
              dates yet, fills in the time first, and its save still refuses an input with no dates. An upchit's one
              date box (above) is not a calendar and keeps its place. */}
          {/* the Unavailable add takes a RANGE (owner, 19 Aug 26 — "I can
              select a date range as well"): the same two-click calendar the
              Inputs page uses. A pick never touches the remark (owner D948): the
              "till <date>" after the Remarks box follows the dates by itself. */}
          {/* ...and a SAVED shared input's (D681 — `datesHere`, above). A saved input's dates are a finished range, so
              the first tap is always the NEW START and the next the new end — "a tap for the start, a tap for the end";
              a one-day input is handed to the calendar as a range of one day until that first tap, or its first tap
              would stretch it instead (`midPick`). Its remark is not rewritten here: the save follows the "till" word
              itself, and a remark the picker had touched would read as his own change to the window. */}
          {shows('dates', draft, ppl) && <div className="inped-f">
            <span className="inped-k">Dates</span>
            <div className="inped-dates">
              <RangeCal key={'cal-' + calKey} idPrefix="inpEd" startHolds start={draft.start}
                end={datesHere && !midPick ? (draft.end || draft.start) : draft.end}
                onPick={(s2, e2) => {
                  if (datesHere) { setMidPick(!e2); setDatesPicked(true); setDraft({ ...draft, start: s2, end: e2 }); return }
                  setDraft({ ...draft, start: s2, end: e2 })
                }} />
              <div className="rc-read">{draft.start ? (shortYear(fmt(draft.start)) + (draft.end && draft.end !== draft.start ? ' → ' + shortYear(fmt(draft.end)) : '')) : 'pick a start date'}</div>
            </div>
          </div>}
          {/* REVISE A RECORDED OIL ANSWER (owner, 29 Aug 26 — a mistaken "No
              OIL" used to be revisable only by nudging the input's times).
              Drawn off the input as the save would leave it (oilRow — no
              per-render normalize), priced off the same draft (oilGate force);
              the sheet's Save runs the same doSave as the gate, one batch, one
              undo step. */}
          {/* NO "CHANGE…" FOR A READER (`[CAL-CHECK-SEEN]`, the editor — 10 Oct 26): his form is inert, so the button was
              one that is seen and cannot be pressed — as the "?" beside Type was until D729. The line still says what
              stands: the input's one answer (owner D762), which whoever may change the input changes, one named in it
              too (D4760). */}
          {anyAnswered && <div className="inped-f">
            <span className="inped-k">OIL</span>
            <div className="inped-oil">
              <span className="inped-oilsum">{oilSummary(oilRow)}</span>
              {!readOnly && <button type="button" className="abtn ghost" data-testid="oil-revise"
                onClick={() => oilRoad({ force: true })}>Change…</button>}
            </div>
          </div>}
          {/* …AND THE QUESTION NOBODY HAS ANSWERED YET (the plan docs/superpowers/plans/2026-10-10-input-card-plan.md
              §3.2; `oilUnansweredDay` — Fable F6, 22 Sep 26). The List's "OIL?" chip was the one sign, outside the bell
              of the man himself, that a weekend request's question was asked and put away unanswered; the phone's
              list is cards now and a card has no chips (D723), so the window says it — and answers it.
              Only for a reader who may change the input. Said while the input, as his Save would leave it, has a day
              nobody answered, so its button has something to ask, or a half-typed time to name (one question for everyone in it, D762, so the line names nobody), and
              beside an answered line too (one day answered, another not) — with its own button there as well (his D4356):
              "Answer…" asks the unanswered days alone, the answers given and the names signed over them left as they
              are; "Change…" asks about every day. */}
          {!isNew && r && unanswered && <div className="inped-f" data-testid="oil-unanswered">
            <span className="inped-k">OIL</span>
            <div className="inped-oil">
              <span className="inped-oilsum">Not answered yet: {unanswered}</span>
              {!readOnly && <button type="button" className="abtn ghost" data-testid="oil-answer"
                onClick={() => oilRoad({ days: 'open' })}>Answer…</button>}
            </div>
          </div>}
          {/* who placed this input and when, and its last change — the editor's small print (owner D629; the one line
              is ui/placedline.ts). Not on a new input, which nobody has placed yet. */}
          {!isNew && r && placedLineOf([r]) && <div className="inped-placed" data-testid="inped-placed">{placedLineOf([r])}</div>}
          {/* a shared input its reader may NOT change for everyone says nothing here about dates: the line beside the
              buttons already says who can change it, and "changed on the Inputs page" sent him to the page he is on */}
          {/* …and since the window carries the dates of EVERY saved input (D718), no reader of another person's input is
              sent "to the Inputs page" for them either: he is on it, and they are not his to change */}
          {/* THE PARAGRAPH OF INSTRUCTIONS IS GONE FROM THE INPUTS PAGE'S WINDOW (owner D729 — the design vet's V3,
              10 Oct 26; D726: "I don't like too wordy interface"). A new input said "Choose the dates and the hours.
              Save adds one input covering the whole date range." and a saved one "To change its dates, tap the new
              start on the calendar above, then the new end …" — the line under the calendar already shows what a Save
              will write. ONE short line stays, on a saved SHARED input: its dates change for every man in it, which
              nothing else in the window says. `hint` is '' where there is nothing to say, and then no line is drawn.
              NOT TOUCHED (D729 reading 2 — only what the page showed): the SANS calendar's own lines, and every line
              of the dialogs the schedule and the board open. */}
          {(hint => hint && <div className="inped-hint">{hint}</div>)(win && !isNew && readOnly ? '' : isNew
            ? r._calendar
              /* "your available hours" is the SANS calendar's wording — on the Inputs calendar the same window files
                 a meeting or a leave (Opus's own read of the build, step 0, 7 Oct 26) */
              ? isSansAvail(draft.type)
                ? 'Choose the dates and your available hours. Save adds one input covering the whole date range.'
                : ''
              : ctx === 'up'
              ? 'Pick the day he is fit for full duty and attach the upchit document — the medical entry ends the day before, and a summary asks before anything is changed.'
              : ctx === 'u'
              ? 'Pick the dates on the calendar. A leave syncs to the Inputs page and Leave War.'
              /* (…where the Save files it under Unavailable instead — a course, an Attach, an Other sent there — its date alone: it said
                 "straight onto the Ground Programme" of an input that does not go there; the fifth read, 23 Dec 26) */
              : ctx === 'g' && lands === 'u'
                ? `Added on ${when}.`
              : ctx === 'g'
                ? `Added on ${when}, straight onto the ${progOf(ppl)}. For a multi-day span, use the Inputs page.`
                : `Added on ${when}. For a multi-day span, use the Inputs page.`
            /* a SANS commitment is on no list of the Inputs tab (D620), so "the Inputs page" is no place to change its
               dates — and this editor changes none: it is deleted and added again (the calendar job's bug check, 8 Oct 26).
               Not said while dates of his are in the title, for his Save does change them */
            : datesHere
              ? recPpl.length > 1 ? (recPpl.some(p => isSpecial(p)) ? `Date changes apply to ${howMany(recPpl)}.` : `Date changes apply to all ${recPpl.length}.`) : ''
            : isSansAvail(draft.type)
              ? when !== savedWhen ? '' : 'To change its dates, delete it and add it again on the SANS calendar.'
            /* (…and a member whose people picker stands here and saves, as over an input he filed for several: the walk of 28 Dec 26) */
            : canEditOwn() || heldMv || (picker && !readOnly)
              ? 'The dates are changed on the Inputs page.'
              : 'The person and the dates are changed on the Inputs page.')}
        </div>}
        {/* "Take me out"'s question — outside the form, so it is live over a read-only one */}
        {inIt && draft && takeOut && (
          <AskCard at={outBtn.current} onCancel={() => setTakeOut(false)} testid="inped-takeout-ask" label="Take yourself out?"
            question={<>Take yourself out of this input? It stays for {recPpl.some(p => isSpecial(p)) ? howMany(recPpl.filter(p => !isMe(p))) : `the other ${recPpl.length - 1 === 1 ? 'person' : `${recPpl.length - 1} people`}`}.</>}
            sub={losesWork ? <CardLines loses /> : undefined}>
            <button type="button" className="abtn danger" data-testid="inped-takeout-yes" onClick={meOut}>Take me out</button>
            <button type="button" className="abtn primary" data-testid="inped-takeout-no" onClick={() => setTakeOut(false)}>Stay in</button>
          </AskCard>
        )}
        {delAll && (
          <SharedDeleteCard r={r} at={delBtn.current} ids={DEL_IDS} loses={losesWork} onDelete={delEntry} onMeOut={meOut} onKeep={() => setDelAll(false)} />
        )}
        {takeOff && <TakeOffCard off={takeOff.off} at={saveBtn.current} onTake={takeThem} onKeep={keepThem} onCancel={() => setTakeOff(null)} />}
        <div className="airpop-foot">
          {/* nothing to delete on a row that does not exist yet (the board's
              + Add) — the button is simply absent in that mode */}
          {!isNew && !readOnly && <button className="abtn danger" id="inpEditDel" ref={delBtn} aria-expanded={delAll || undefined} onClick={del}>Delete</button>}
          {/* it stays in sight while its question hangs from it (D1627); pressed again, the question stays */}
          {inIt && <button className="abtn" data-testid="inped-takeout" ref={outBtn} aria-expanded={takeOut || undefined} onClick={() => setTakeOut(true)}>Take me out</button>}
          {/* ITS DOCUMENT, OPENED FROM HERE ([INPUT-LIST-AS-DAY-CARD], 10 Oct 26 — Astra's scenario 60). The paperclip of the
              List's row is how a medical input's paperwork is read — by EVERY account (owner, 27 Aug 26) — and a phone's
              card carries no paperclip (D723): the form above names a document and cannot open it, and for a reader who
              may not change the input the form is inert besides. So the paperclip stands here, beside the buttons and
              outside the form, for any saved input that has a document; it opens the same viewer.
              ONLY FOR ONE WHO MAY ONLY READ (his D4761, "It goes, as you agreed"; D3177): whoever may change the input opens its files by
              their names under Document in the form, and "Take me out" has the room. */}
          {readOnly && !isNew && r && rowDocIds(r).some(id => !!docGet(id)) && <button type="button" className="abtn inped-doc" data-testid="inped-docview"
            aria-label="View the document" title="View the document" onClick={() => { setDocView({ row: r }); notify() }}><ClipIcon /></button>}
          {readOnly && <span className="inped-ro" data-testid="inped-ro">{recPpl.length > 1 || (!!r && isPlaceholderInput(r))
            /* an input of several, or one for ALL AVAIL, says who may change it for everyone, or why nobody but an admin may —
               its kind, or the members' switch. One body with every other door: ui/inputedit.tsx sharedRefusal (D4761). */
            ? sharedRefusal(r, 'change')
            /* one man's: him, whoever filed it for him while he may, an admin (his D2856, D2855 — round 3's F3) */
            : r ? oneManRefusal(r, 'change this') : `Only ${who || 'its owner'} or an admin can change this.`}</span>}
          <span style={{ flex: 1 }}></span>
          <button className="abtn ghost" id="inpEditCancel" onClick={close}>{readOnly ? 'Close' : 'Cancel'}</button>
          {!readOnly && <button className="abtn primary" id="inpEditSave" ref={saveBtn} aria-expanded={!!takeOff || undefined} onClick={() => save(false)}>{isNew ? 'Add' : 'Save'}</button>}
        </div>
  </>)
  /* the questions that must be answered before going on stay BLOCKING, over the form (the plan §3.7: "It does not
     carry: a question that must be answered before going on") */
  const sheets = (<>
      {/* the upchit save-time summary rides OVER this dialog (its z sits one
          layer up) — Save commits with the ticked removals, Cancel returns
          to the still-open form with nothing written */}
      {upConf && <UpchitConfirm who={upConf.who} dateLabel={upConf.dateLabel} effects={upConf.effects} cuts={upConf.cuts} deleting={!!upConf.del}
        onCancel={() => setUpConf(null)}
        onSave={removals => {
          setUpConf(null)
          /* the question before a delete (D1022): its button deletes — the give-back rides inside removeInput's one command */
          if (upConf.del) { delNow(); return }
          doSave(removals)
        }} />}
      {/* the medical clash sheet, same layer and same contract — Save
          resolves the choices, Cancel returns to the untouched form */}
      {medConf && <MedClashConfirm who={medConf.who} newType={medConf.newType} span={medConf.span}
        clashes={medConf.clashes} aOrd={medConf.a} bOrd={medConf.b}
        onCancel={() => setMedConf(null)}
        onSave={(choices, keepTail) => { setMedConf(null); doMedSave(choices, keepTail) }} />}
      {/* the OIL ask, same layer and same contract — Save commits the input
          with the day decisions in one batch, Cancel returns to the form */}
      {/* HEADED FOR WHOEVER THE ANSWER IS WRITTEN FOR (`[CAL-CHECK-SEEN]`, the editor — 10 Oct 26). A shared input's
          question is asked once and its answer goes on every man's record (D660, D682): the save's own door headed it
          "Saber +2", while "Change…", "Answer…", the bell and the question that follows a bar's drag headed it with
          the one man whose record the window happened to hold. ONE place decides it now, for every door: the group —
          its first name and how many more, the words of the window's own title — unless the question is a man's own
          (`own`: his record alone, inside an input he did not file). */}
      {/* …and the first name is the entry's first A TO Z, whatever order its people were picked in — the name the saved
          input's title leads with (the walk's find, 10 Oct 26: a NEW group asked as "Ranger +2", the man picked
          first, and was "Ace +2" from the moment it was saved). */}
      {oilConf && <OilConfirm who={grouped && ppl.length > 1 ? inputWho({ people: ppl.map(p => ({ p })) }) : oilConf.who} typeLabel={oilConf.typeLabel}
        plan={oilConf.plan} total={oilConf.total} prev={oilConf.prev}
        /* the gate asked again over the form as it stands. Only of the record the window is SHOWING: for one paint `r` can be another
           input asked for over unsaved work (the follow step's own rule, above) */
        asked={oilConf} again={() => (shown.current === r ? askOil(oilConf.opts) : oilConf)}
        /* its right-hand button says what the form's own does — "Add" for a new input, "Save" for a change (the
           sheet's default); the left-hand one is "Back" for both (the design look's L4, owner D830) */
        yesLabel={isNew ? 'Add' : undefined}
        onCancel={() => { const shut = oilConf.shut; setOilConf(null); if (shut) close() }}
        /* THE SAME QUESTION, OR NOTHING, and he is told: a Save that writes nothing is never silent. A holiday taken away behind the
           question, or the day moved by somebody else, left its answer to be written for a day the input is not asked about */
        onSave={(dec, same) => {
          const shut = oilConf.shut
          setOilConf(null)
          if (same) { doSave([], dec, oilConf.agreed); return }
          HOOKS.toast(OIL_CHANGED, 'warn')
          if (shut) close()
        }} />}
      {/* the medical-document ask (owner, [SYNC-INTEG]): "No document" resumes
          the SAME save through the rest of the pipeline (skipDoc); "Upload"
          dismisses so the filer can attach a certificate and save again */}
      {docConf && <DocConfirm who={docConf.who} typeLabel={docConf.typeLabel} leave={!!docConf.leave}
        onUpload={() => setDocConf(null)}
        /* the keyboard back inside the window before the save closes it, so the window hands it on to the button that opened
           it (FloatWindow.tsx returns focus only from inside itself — M3's browser check: a new leave's "No document" left it
           nowhere) */
        onNoDoc={() => { setDocConf(null); document.getElementById('inpEditSave')?.focus(); save(true) }} />}
  </>)
  /* A CANCELLED INPUT'S OWN WINDOW SAYS SO (owner D771, 12 Oct 26 — "Yes for both"): the card's own small red CX tag and
     the reason in red, beside the window's title, in both of its shapes — FOLLOWING the title, not standing by the ✕
     (owner D849, 14 Oct 26 — "2 yes": in the movable window it had been drawn as one of the head's tools, at the right). A MARK, never a control — only a scheduler
     cancels an input or brings it back, on its row on the schedule (D760 reading 2); what the input SAYS is still its
     owner's to change while it is cancelled. Read off the live record, so it goes the moment the input is brought back. */
  const cxRec: any = r && !isNew ? (INPUTS.find((x: any) => x.iid === r.iid) || r) : null
  const cxMark = cxRec && cxOf(cxRec)
    ? <span className="inped-cx" data-testid="inped-cx" title={cxSays(cxRec)}><span className="icx">CX</span>{cxWhy(cxRec) && <span className="icx-why">{cxWhy(cxRec)}</span>}</span>
    : null
  /* the control the swap's question hangs from gone with its window (the opened day closed under it): the question goes
     too — never left standing where nobody can see it, to take the next Escape ("adjust state while rendering") */
  if (swap && swapAt.current && !swapAt.current.isConnected) setSwap(null)
  /* …and gone with a pick: it asked about an input of the squadron the page showed then (above, `swapOn`) */
  else if (swap && swapOn.current !== pageSqn) setSwap(null)
  /* A CARD NEVER STAYS UP BEHIND ONE OF THE WINDOW'S BLOCKING QUESTIONS (chat 275, with his D3287 — the same fault by the
     window's other doors; this chat's reading of it, told to him, not his words). The OIL question, the document ask, the
     upchit summary and the medical clash stand IN FRONT of the form (`sheets`, above), and the keyboard can open one with
     a card still up — the ✕ card up and Enter on "Answer…" or "Change…"; "Delete this input for all N people?" up and
     Enter on Save. The first press on the question in front was then a press off the card behind it: it closed the card
     and did nothing else (ui/AskCard.tsx useOffCard). The card is answered as its Cancel — Keep editing, Keep, Stay in —
     the moment the question in front opens ("adjust state while rendering"). */
  /* …NOR BESIDE "DISCARD WHAT YOU TYPED?" (G1-6c; the brief's "one card, the door's, never two"): a door reached by the keys
     while its own "Close it and lose them?" stands — a squadron pick, the view switch, Logout, an Undo that removes its
     input — asks G1's card about this very window, and closes it by its quiet close on Discard. Its own card steps down as
     its "Keep editing" the moment G1's card is up, as it does when a press lands on another card (ui/AskCard.tsx useOffCard):
     one question on screen at a time, in both shapes (G1-6c's report names why). Nothing typed is lost by it: it stays in
     the window until G1's card is answered. */
  if (escAsk && discardStanding()) setEscAsk(false)
  if (docConf || upConf || medConf || oilConf) {
    if (escAsk) setEscAsk(false)
    if (swap) setSwap(null)
    if (delAll) setDelAll(false)
    if (takeOut) setTakeOut(false)
    if (takeOff) setTakeOff(null)
  }
  if (takeOff && (held || readOnly)) setTakeOff(null)
  /* the band of a window held across his squadron change (above) — the Leave War windows' own band and look
     (ui/MoveBand.tsx); "Close" closes the window, nothing saved */
  const moveBand = heldBand ? <MoveBandView band={heldBand} onClose={close} testid="inped-moveband" closeClass="abtn" /> : null
  /* ESCAPE OR ✕ OVER UNSAVED WORK (F2 of the 3 Nov 26 re-check; ✕ since D1622). A SMALL CARD HANGING FROM THE ✕
     (owner D1626, 3 Nov 26, design C — "if u want to close, you position your hand to reach it"): the question
     stands where the hand already is, pointing at the ✕, and covers the form's top only while it is up. Its
     anchor has no height and sticks to the top of the window's body, so the form never moves and a scrolled
     form still shows the card under the ✕. ONE CARD, DRAWN IN BOTH SHAPES (G1-6c — his D3442 reading 14, card 154 part 1;
     drawn: round three's 09a, 09b): in the schedule's pop-up it stands right under the pop-up's head, under its ✕.
     ITS STYLE IS EVERY QUESTION CARD'S (his D4346): the same classes, so the one set of rules (27-ask-card.css); its own class
     only places it. */
  /* (its two answers, and the swap question's: the second tap of a double tap presses nothing that arrives under the finger — his design
     lesson 51, ui/AskCard.tsx eatAnswerTwin. "Keep editing" twice lit an answer on the OIL list behind it, "Discard and close" twice
     opened the input under it — the walk of 23 Dec 26) */
  const xCard = escAsk && !swap && (
    <div className="inped-xask-at">
      {/* eslint-disable-next-line react-doctor/prefer-html-dialog -- a question inside this window: it leaves the page behind working (D641) and hangs from the window's own ✕; a <dialog> would open in the top layer over every window */}
      <div ref={escCard} className="inped-xask ac-panel" data-testid="inped-escask" role="alertdialog" aria-label="Unsaved changes">
        <span className="inped-xask-q askcard-q">This input has unsaved changes. Close it and lose them?</span>
        <span className="inped-xask-btns askcard-btns">
          <button type="button" className="abtn danger" data-testid="inped-escask-go" onClick={() => { eatAnswerTwin(); close() }}>Discard and close</button>
          <button type="button" className="abtn primary" data-testid="inped-escask-stay" onClick={() => { eatAnswerTwin(); keepX() }}>Keep editing</button>
        </span>
      </div>
    </div>
  )
  if (win) return (<>
    <FloatWin id="inputedit" title={(isNew ? 'New input' : who) + (when ? ' · ' + when : '')} shows={isNew ? newNo(r) : String(r?.iid)} testid="win-inputedit" className="inpedwin" onClose={askClose}
      mark={cxMark || undefined}>
      <div id="inpEditPop" className="inpedbox inped-win" ref={box}>
        {moveBand}
        {/* ONE EDITOR AT A TIME: another input was asked for while this one holds unsaved changes */}
        {swap && (
          /* it hangs from what was pressed on the page behind, over every window (portal): on a phone the opened day stands
             in front of this window, and the card must show at the card tapped there (D1627) */
          <AskCard at={swapAt.current} portal onCancel={keepSwap} testid="inped-swap" label="Unsaved changes"
            question={<>This input has unsaved changes. Open {swap._new ? 'a new input' : `${inputWho(swap) || 'the other'}’s input`} and lose them?</>}>
            <button type="button" className="abtn danger" data-testid="inped-swap-go"
              onClick={() => { eatAnswerTwin(); if (swapOn.current !== pageSqn) { setSwap(null); return } const to = swap._new ? swap : (INPUTS.find((x: any) => x.iid === swap.iid) || null); swapOk.current = true; setSwap(null); setInpEdit(to); notify() }}>Discard and open</button>
            <button type="button" className="abtn primary" data-testid="inped-swap-stay" onClick={() => { eatAnswerTwin(); keepSwap() }}>Keep editing</button>
          </AskCard>
        )}
        {xCard}
        {/* A FIELD CHANGED BOTH WAYS — his, in the window, and someone's on the page behind it: listed, each with its
            two values and a choice. Nothing of his is thrown away, and nothing is saved over theirs unasked. */}
        {clash.length > 0 && draft && (
          <div className="inped-ask" data-testid="inped-clash" role="alert">
            <b className="inped-ask-h">Changed while this window was open</b>
            {clash.map(k => {
              /* the person's two sides are the two lists of people, never the draft's one (its joined names as the passing note's) */
              const ppls = k === 'person'
              const f = PARTS.find(x => x.k === k)!
              const [theirs, yours] = ppls ? [basePpl.current, ppl].map(l => l.map(csOf).join(', ')) : [base.current, draft].map(d => fieldSay(k, d))
              return (
                <div key={k} className="inped-clash-row">
                  <span className="inped-ask-q">{f.box} — theirs {theirs}, yours {yours}</span>
                  <button type="button" className="abtn" data-testid={'inped-clash-mine-' + k} onClick={() => { if (ppls) settlePerson(); else setClash(c => c.filter(x => x !== k)) }}>Keep mine</button>
                  <button type="button" className="abtn" data-testid={'inped-clash-theirs-' + k}
                    onClick={() => {
                      if (ppls) { pick([...basePpl.current], basePpl.current.length > 1); return }
                      setDraft(turned({ ...draft, ...partTake(f, base.current) })); setClash(c => c.filter(x => x !== k)); delete madeOver.current[k]
                      /* dates taken back from the record are a FINISHED range again: the next tap is a new start, not
                         the end of a pick he has just given up (Astra's read of the date door, 9 Oct 26 - A4) */
                      if (k === 'start' || k === 'end') { setMidPick(false); if (!clash.some(x => x !== k && (x === 'start' || x === 'end'))) setDatesPicked(false) }
                    }}>Take theirs</button>
                </div>
              )
            })}
          </div>
        )}
        {inner}
      </div>
    </FloatWin>
    {sheets}
  </>)
  /* the dialog's second shape, off the Inputs page: drawn while inputDlgDrawn() — !!INPEDIT && CURPAGE !== 'inputs', the
     one predicate the guard reads too (ui/windrawn.ts); here `win` is false, so it is `open` exactly as before */
  return (
    // eslint-disable-next-line react-doctor/no-static-element-interactions -- a press on the veil around the schedule's pop-up closes it (a click outside, D1 of the pop-up rule), asking first over unsaved work (his D3442 reading 14); the keyboard closes it with Escape; moved whole from inputedit.tsx on 3 Nov 26 with this finding already on it (D1534: the area's findings ride with its batch)
    <div className="airpop" id="inpEditPop" hidden={!inputDlgDrawn()} ref={pop}
      onClick={e => { if (clickedOutside(e, 'inpEditPop')) askClose() }}>
      <div className="airpop-box inpedbox" ref={box} tabIndex={-1} style={{ outline: 'none' }}>
        <div className="airpop-head">
          <b id="inpEditTitle">{isNew ? 'New input' : who}{when ? ' · ' + when : ''}</b>
          {cxMark}
          <button className="x" id="inpEditClose" aria-label="Close" onClick={askClose}>✕</button>
        </div>
        {xCard}
        {chipAt && (
          <button type="button" className="abtn rolechip tgl inped-rolechip" data-testid="inped-rolechip" title="Back to the admin view"
            style={{ position: 'fixed', left: chipAt.left, top: chipAt.top, width: chipAt.width, height: chipAt.height, margin: 0 }}
            onClick={() => { void switchRoleView(CHIP_SWITCH) }}>{chipAt.text}</button>
        )}
        {moveBand}
        {inner}
      </div>
      {sheets}
    </div>
  )
}
