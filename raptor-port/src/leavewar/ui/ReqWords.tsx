/* A LEAVE REQUEST'S DOCUMENT AND REMARKS ROWS (owner D1210, D1226, D1150, D1159; the Leave War overhaul's M3, 5.9 and 5.10)
   — one piece for the one-day window, the drag-selection window (one person) and the closed-day window, so the three
   cannot grow three remarks boxes:
   · Document — the app's one Document button, as the Inputs page's input window draws it (D1159): the upload arrow and
     "Document", "Add" once a file is there, each file a chip with its ✕ (`ui/inputedit.tsx DocField`, reached through
     `sync.ts` — the war's one seam to Raptor);
   · Remarks — the box holds only what is typed; after it, in grey, "till <its last day>" from the request's dates, with
     a tick before it — ticked by default for leave (D952); unticked, the date is struck through and no screen prints it;
     a hand choice is kept only where it differs from the default (D953); a two-digit year (D1095). Exactly the Inputs
     page's box (`inped-rmk`, `inped-tl` — D1226).
   The rows only draw and report. The window decides when a change is saved: on an empty day the words go with the bid
   the leave tap writes; on a day holding a bid each change is saved to it at once — a pick, a ✕, the tick — and the
   typed words when the box is left or Enter pressed (`commit`), one `lw.reqmeta` command each. */

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { remarksTyped, tillShown } from '../../engine/inputs'
import { setLeaveRemarks, rowInputOf } from '../../ui/inputedit'
import { inputDates, type WarInput } from '../absences'
import { tooManyFiles } from '../engine'
import { DocField, type docPick, inputById, requestDocRow, rowDocIds, tillOfISO, usePlanVersion } from '../sync'
import { TILL_DEFAULT, type ReqDraft } from './reqdraft'
import { warBand } from '../../state/typing-hold'

/* THE BOX GROWS WITH ITS WORDS (his D1333): one line tall to start; as the words wrap it grows a line at a time, so a long
   remark is read whole, never hidden in one line that scrolls sideways. Measured after each change of the words (the
   height set back to auto first, so it shrinks again too). */
export function useGrow(value: string) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const fit = () => {
    const t = ref.current
    if (!t) return
    t.style.height = 'auto'
    if (t.scrollHeight > 0) t.style.height = `${t.scrollHeight + (t.offsetHeight - t.clientHeight)}px`
  }
  useLayoutEffect(fit, [value])
  /* …and whenever its WIDTH changes — a file added or taken off moves the box to a row of its own and back, a phone turned
     (the fresh read's R4: a long remark typed beside a file lost its last lines when the file was taken off). Watched on
     the width alone, so the height it sets cannot set it off again. */
  useEffect(() => {
    const t = ref.current
    if (!t || typeof ResizeObserver === 'undefined') return
    let w = t.clientWidth
    const ro = new ResizeObserver(() => { if (t.clientWidth !== w) { w = t.clientWidth; fit() } })
    ro.observe(t)
    return () => ro.disconnect()
  }, [])
  return ref
}

/** ROUND 3's ONE ROW (his D1311, approved D1332): the dark Remarks box (D1308), the words "Remarks" inside it until he types
 *  (no label beside it), its "till <date>", then the app's one Document button — the bid windows' and the day's list's.
 *  Enter saves the words, as before; it never starts a new line (a remark is one run of words that wraps — D1333). */
export function WordsRow({ value, onChange, till, tillOn, onTill, viewRow, testPrefix = 'bid', readOnlyDocs = false, pick }: {
  pick?: typeof docPick
  value: { remarks: string; docIds: string[] }
  onChange: (next: { remarks: string; docIds: string[] }, how: 'type' | 'commit') => void
  /** "till <date>" — '' where the entry prints none */
  till: string
  tillOn: boolean
  onTill?: (on: boolean) => void
  /** the page a Document chip's file opens on in the viewer (his D1292) — whose, which kind, which days */
  viewRow: () => any
  testPrefix?: string
  readOnlyDocs?: boolean
}) {
  const ref = useGrow(value.remarks)
  return (
    <div className={`bidsheet-row bp-words${value.docIds.length ? ' has-docs' : ''}`} data-testid={`${testPrefix}-rmk-row`} role="group" aria-label="Remarks and document">
      <span className="inped-rmk bp-rmk dark">
        <textarea
          ref={ref}
          id={`${testPrefix}-remarks`}
          data-testid={`${testPrefix}-remarks`}
          aria-label="Remarks"
          placeholder="Remarks"
          rows={1}
          maxLength={200}
          autoComplete="off"
          value={value.remarks}
          onChange={e => onChange({ ...value, remarks: e.target.value.replace(/\n/g, ' ') }, 'type')}
          onBlur={() => onChange(value, 'commit')}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onChange(value, 'commit') } }}
        />
        {till && (
          <label className="inped-ad inped-tl" data-testid={`${testPrefix}-tl`}>
            <input type="checkbox" data-testid={`${testPrefix}-till`} checked={tillOn} disabled={!onTill}
              onChange={e => onTill?.(e.target.checked)} />
            <span className={'inped-till' + (tillOn ? '' : ' off')} data-testid={`${testPrefix}-tilldate`}>{till}</span>
          </label>
        )}
      </span>
      <span className="bp-doc" data-testid={`${testPrefix}-doc-row`}>
        <DocField pick={pick} ids={value.docIds} viewRow={viewRow} onIds={ids => { if (!readOnlyDocs) onChange({ ...value, docIds: ids }, 'commit') }} />
      </span>
    </div>
  )
}

export function ReqWordsRows({ value, onChange, start, end, who, testPrefix = 'bid', compact = false, pick }: {
  pick?: typeof docPick
  value: ReqDraft
  /** `commit`: a change to save now on a held request (a file, a ✕, the tick, the box left or Enter); `type`: a keystroke */
  onChange: (next: ReqDraft, how: 'type' | 'commit') => void
  /** the request's first and last day (ISO), for its "till <date>" */
  start: string
  end?: string
  /** whose request and its kind ('' while none is picked) — the page a Document chip opens on (his D1292: a file just added
   *  opens in the viewer straight away, before it is placed) */
  who: { personId: string; code?: string }
  testPrefix?: string
  /** round 3's one row (the bid windows and the day's list); the closed-day window keeps its two labelled rows */
  compact?: boolean
}) {
  const till = tillOfISO('LL', start, end)
  const on = typeof value.till === 'boolean' ? value.till : TILL_DEFAULT
  const viewRow = () => requestDocRow({ personId: who.personId, code: who.code ?? '', from: start, to: end ?? start, docIds: value.docIds, remarks: value.remarks })
  if (compact) {
    return (
      <WordsRow testPrefix={testPrefix} value={value} till={till} tillOn={on} viewRow={viewRow} pick={pick}
        onChange={(next, how) => onChange({ ...value, ...next }, how)}
        onTill={v => { const { till: _drop, ...rest } = value; onChange(v === TILL_DEFAULT ? rest : { ...rest, till: v }, 'commit') }} />
    )
  }
  return (
    <>
      <div className="bidsheet-row" data-testid={`${testPrefix}-doc-row`}>
        <span className="lab">Document</span>
        <DocField ids={value.docIds} viewRow={viewRow} onIds={ids => onChange({ ...value, docIds: ids }, 'commit')} />
      </div>
      <div className="bidsheet-row" data-testid={`${testPrefix}-rmk-row`}>
        <label className="lab" htmlFor={`${testPrefix}-remarks`}>Remarks</label>
        <span className="inped-rmk bp-rmk">
          <input
            id={`${testPrefix}-remarks`}
            data-testid={`${testPrefix}-remarks`}
            type="text"
            maxLength={200}
            autoComplete="off"
            value={value.remarks}
            onChange={e => onChange({ ...value, remarks: e.target.value }, 'type')}
            onBlur={() => onChange(value, 'commit')}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onChange(value, 'commit') } }}
          />
          {till && (
            <label className="inped-ad inped-tl" data-testid={`${testPrefix}-tl`}>
              <input
                type="checkbox"
                data-testid={`${testPrefix}-till`}
                checked={on}
                onChange={e => {
                  const v = e.target.checked
                  const { till: _drop, ...rest } = value
                  onChange(v === TILL_DEFAULT ? rest : { ...rest, till: v }, 'commit')
                }}
              />
              <span className={'inped-till' + (on ? '' : ' off')} data-testid={`${testPrefix}-tilldate`}>{till}</span>
            </label>
          )}
        </span>
      </div>
    </>
  )
}

/** AN APPROVED LEAVE'S OWN ROW (his D1307 — shown straight away, for whoever may change it, in place of "Note"; D1308 the
 *  dark box; D1333 it wraps): the words, the till tick and the documents of the Raptor INPUT the leave is, saved onto that
 *  input through the one remarks save (`ui/inputedit.ts setLeaveRemarks` → commitInputEdit, which carries the member-own /
 *  admin-any gate) — a remark typed when the box is left or Enter pressed, a file, a ✕ or the tick at once. On one man's
 *  cell of a leave filed for several the remark is his alone, as the remarks window always made it (setLeaveRemarks). */
/** WORDS TYPED AND NOT YET SAVED, SAVED BEFORE AN ACTION (round 3's FULL check, 24 Oct 26 — the scenario designer's S15): an
 *  iPhone keeps the box focused when a button is tapped, so no blur saves the words first, and an action that closes the
 *  window — or turns the bid into a leave, or a leave back into a bid — went ahead without them. A words row hands its
 *  window this ref; the window calls it before it acts, so the words ride with what the action does. */
export type FlushRef = { current: (() => void) | null }
function useFlush(flushRef: FlushRef | undefined, pending: { current: { save: () => void } | null }) {
  useEffect(() => {
    if (!flushRef) return
    const flush = () => { const p = pending.current; pending.current = null; p?.save() }
    flushRef.current = flush
    return () => { if (flushRef.current === flush) flushRef.current = null }
  }, [flushRef, pending])
}

export const LEAVE_WORDS_REFUSED = 'That could not be saved — change it on the Inputs page.'

export function LeaveWords({ row, personId, testPrefix = 'bid', onRefused, onSaved, onFull, flushRef }: {
  /** the Raptor input the cell derives from (`sync.ts leaveInputAt`) */
  /* the leave's own input as the war reads it (absences.ts WarInput — the schema's Input with the war's own fields) */
  row: WarInput | null | undefined
  personId: string
  testPrefix?: string
  /** a save the one gate refused says why (a control that silently does nothing is the worst of the three outcomes) */
  onRefused?: (why: string) => void
  /** D850: only a successful save clears the refusal. Typing again leaves it in view. */
  onSaved?: () => void
  /** D4338: a new file would make more than 20 on a leave the war approved, so nothing was saved: the window says so (`would`
   *  and the leave's first day). Without it the leave takes the file, as before: the day's list, which has no note for it. */
  onFull?: (would: number, day?: string) => void
  /** the window's way to save words typed and not yet saved before an action (`useFlush`) */
  flushRef?: FlushRef
}) {
  /* THE INPUT AS IT NOW STANDS (the night's walk, W1): a remarks or document save leaves the war's cells as they were, so
     nothing above redraws this row — it listens to the Inputs' own change signal and reads the input afresh by its id; a
     document removed or a till ticked again then shows at once, not only after the window is opened again */
  usePlanVersion()
  /* …and once his first save has given him a leave of his own out of a shared one, the window reads HIS leave — never
     the shared one it was opened on, which now holds only the others and their words (inputedit.tsx rowInputOf; chat
     170's night walk, W3, the same address on the Board's row) */
  row = (row && (rowInputOf(inputById(row.iid), personId) || inputById(row.iid))) || row
  const typed = remarksTyped(row?.remarks, row)
  const docIds = rowDocIds(row)
  const [edit, setEdit] = useState<string | null>(null)
  /* words typed and not yet saved go with the window's closing — ✕, Escape, a tap outside — as a held bid's do (the bid
     window's fresh read, 5): the latest of them kept here, saved once as the row leaves the screen, or before an action */
  const pending = useRef<{ text: string; save: () => void } | null>(null)
  useEffect(() => () => { pending.current?.save() }, [])
  useFlush(flushRef, pending)
  const dates = row ? inputDates(row) : []
  const till = dates.length ? tillOfISO(row?.type ?? 'LL', dates[0], dates[dates.length - 1]) : ''
  const save = (remarks: string, ids: string[], tillTo?: boolean) => {
    /* UNDER THE MIDNIGHT BAND NOTHING IS SAVED (his D2243 Q7; the fix read of the reshape — astra-3 F4's rule, for the
       approved leave's own box as for a bid's, BidPicker.tsx onWords): the band across the window is the refusal, and the
       words typed stay in the box */
    if (warBand()) return setEdit(remarks)
    if (setLeaveRemarks(row, remarks, personId, ids, tillTo)) onSaved?.()
    else onRefused?.(LEAVE_WORDS_REFUSED)
  }
  return (
    <WordsRow testPrefix={testPrefix} till={till} tillOn={tillShown(row)}
      /* the leave's own file opens on the leave itself, as its read-only chips do (openInputDocs) */
      viewRow={() => row ?? null}
      value={{ remarks: edit ?? typed, docIds }}
      onChange={(next, how) => {
        if (how === 'type') {
          pending.current = next.remarks.trim() !== typed.trim() ? { text: next.remarks, save: () => { setEdit(null); save(next.remarks.trim(), docIds) } } : null
          return setEdit(next.remarks)
        }
        pending.current = null
        const full = onFull && row?.lw ? tooManyFiles(docIds, next.docIds) : 0
        if (full) {
          /* what he typed is no file: it stays in the box and is saved as the window closes */
          if (next.remarks.trim() !== typed.trim()) pending.current = { text: next.remarks, save: () => { setEdit(null); save(next.remarks.trim(), docIds) } }
          return onFull?.(full, dates[0])
        }
        setEdit(null)
        if (next.remarks.trim() !== typed.trim() || next.docIds.join('|') !== docIds.join('|')) save(next.remarks.trim(), next.docIds)
      }}
      onTill={v => { pending.current = null; save(edit ?? typed, docIds, v) }} />
  )
}
