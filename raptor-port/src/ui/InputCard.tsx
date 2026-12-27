/* THE INPUT CARD — one body for the Inputs calendar's opened day and for the Inputs list on a phone (owner D718–D724,
   10 Oct 26 — `[INPUT-LIST-AS-DAY-CARD]`; the plan docs/superpowers/plans/2026-10-10-input-card-plan.md §2.1; the
   pictures of record docs/mock/img/input-card-final/day-final.png, list-final.png). What it says is worked out by the
   pure `inputcard-model.ts`; this draws it.

     THE TOP LINE   the colour square · who · the KIND in small grey capitals · LATE · OIL? · the hours.
     THE WORDS      the title at the left on a row of its own (D722), a remark after it in grey — both at the card's
                    full width, wrapping, never cut by what stands at the right (D719); "By Saber" at the row's right
                    end (D720, D723, D724), under the words where the two do not fit.
     NOTHING MORE   a card with no title, no remark and no "By" is ONE line.

   HOW THE NAMES WRAP (D721 — "Instead of doing a +1 hiding the info … Like wrap text"): the LATE-and-hours corner
   FLOATS at the right of the first line and the names are plain inline text beside it, so a shared input's names run
   on under the corner at the card's full width. That is why the corner is first in the markup, and why the card's
   button is a span with a button's role, not a <button>: a real button is laid out as a box, and a box that does not
   fit beside the corner drops whole to the next line — the names would start under the hours.

   The card's BUTTON is its names (what a keyboard and a screen reader meet — its label says the card whole); a press
   anywhere else on the card opens the input too. LATE is its own button: pressed, it says the cut-off that was missed
   (D646) and does not open the input. Anything the screen adds under the card (the day's "Delete this input?") comes
   as `children`.

   A CANCELLED INPUT (owner D767, 12 Oct 26 — look B of his pictures with his two changes; the picture of record
   docs/mock/2026-10-12-one-rule/cancelled-B-desk-card.png): a small red CX tag BEFORE the title, the title struck
   through, the reason after it in red, then the remark in its ordinary grey. Nothing else of the card changes — the
   names, LATE, the hours and "By Saber" read as on any card. An input with no title of its own goes by its kind's
   name, so THAT is struck (the top line's small capitals) and the tag and reason lead the words row.

   THE "OIL?" TAG (owner D777, 12 Oct 26 — the pictures of record docs/mock/2026-10-12-oil-ask/): where nobody has
   answered the input's OIL question, a small OUTLINED tag in the corner, after LATE and left of the hours. A MARK, not
   a button — a press on it opens the input like a press anywhere on the card, and the input's window is where
   "Answer…" is. Whether it shows, and for whom, is the caller's one predicate (ui/inputedit.tsx oilSignDay). With LATE
   beside it on a phone the corner is wider, so a long list of names wraps a line sooner — as his picture shows. */
import { useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import type { CardFacts } from './inputcard-model'
import { ClipIcon } from './icons'

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- one card for the list, the opened day and the OIL list (D718–D724): each mark is one condition on its own facts (LATE, OIL?, the document, a cancel, a title, a remark, "By"); split, the one card would become several that can drift apart
export function InputCard({ id, facts, when, late, oil, tid, row, onOpen, onDoc, onKey, flash, action, children }: {
  /** the input's address — its record's id */
  id: string
  facts: CardFacts
  /** its hours, as the corner says them (inputcard-model.ts cardWhen) */
  when: string
  /** the LATE tag's note; '' where it is not late (inputcard-model.ts lateNoteOf) */
  late: string
  /** the "OIL?" tag's note — nobody has answered its OIL question, and this reader may; '' or absent: no tag
   *  (ui/inputedit.tsx oilSignWords) */
  oil?: string
  /** the prefix of its test ids — 'idy' on the opened day, 'inl' on the list */
  tid: string
  /** it is the Inputs list's row for this input: it carries `data-iid`, by which the page finds a just-saved input to
   *  bring it on screen (ui/InputsPage.tsx). The opened day's card does not — the list stays mounted under the calendar,
   *  and two elements answering to one id would send that look-up to the wrong one. */
  row?: boolean
  onOpen: () => void
  /** its paperclip's press: the document viewer (the desktop list's own) — where absent, no paperclip is drawn */
  onDoc?: () => void
  /** a key on the card's button that is not Enter or Space — the day's Delete */
  onKey?: (e: ReactKeyboardEvent) => void
  /** just saved, changed or brought back: it wears the app's one just-added mark for its six seconds (`.innew`), on the
   *  list and in the opened day alike, and says which input the mark is for (`data-fresh` — ui/seen.ts reads it to
   *  decide whether the save's passing note is still needed: owner D851, D854) */
  flash?: boolean
  /** the card's own buttons, at the right of its words row — the one list's "Yes · HO" / "No" ([OIL-ASK-NOTIFY], owner
   *  D783: "one line an input, on the input's own card"; ui/OilDayList.tsx). A press on one is the button's own. */
  action?: ReactNode
  children?: ReactNode
}) {
  const [lateOpen, setLateOpen] = useState(false)
  const { names, kind, title, remark, by, tone, cx, why } = facts
  const label = [names, title, kind, when].filter(Boolean).join(', ') + (cx ? ', cancelled' + (why ? ' — ' + why : '') : '')
    + (late ? ', late' : '') + (oil ? ', OIL question not answered' : '') + (by ? `, placed by ${by}` : '')
  return (
    // eslint-disable-next-line react-doctor/no-static-element-interactions, react-doctor/click-events-have-key-events -- a press anywhere on the card opens it, for a finger; the keyboard's and a screen reader's way in is the card's button, its names (`.icard-open`, below), which Enter and Space press
    <div className={'icard ' + tone + (flash ? ' innew' : '')} data-popiid={id} data-iid={row ? id : undefined} data-fresh={flash ? id : undefined} data-testid={`${tid}-row-${id}`}
      onClick={ev => { if (!(ev.target as HTMLElement).closest('button')) onOpen() }}>
      <div className="icard-top">
        <span className="icard-corner">
          {late && <button type="button" className="sd-late" data-testid={`${tid}-late`} aria-expanded={lateOpen} title={late}
            onClick={() => setLateOpen(o => !o)}>LATE</button>}
          {oil && <span className="oiltag" data-testid={`${tid}-oil`} title={oil}>OIL?</span>}
          {facts.doc === 'has' && onDoc && <button type="button" className="icard-doc" data-testid={`${tid}-doc`} title="View the document" aria-label="View the document" onClick={onDoc}><ClipIcon /></button>}
          {facts.doc === 'none' && <span className="icard-nodoc" data-testid={`${tid}-nodoc`}>No document</span>}
          <span className="icard-hrs" data-testid={`${tid}-when`}>{when}</span>
        </span>
        {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a real <button> is laid out as a box, and a box that does not fit beside the corner drops whole to the next line: a shared input's names would start under the hours, not wrap round them (D721 — this file's head) */}
        <span className="icard-open" role="button" tabIndex={0} data-testid={`${tid}-open`} aria-label={label}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); return }
            if (onKey) onKey(e)
          }}>
          {/* in its kind's colour, filled for an absence, outlined for a commitment (his D1384, D1396) */}
          <span className={'icard-sq ' + (facts.colour ? 'kd k-' + facts.colour : 'duty')} aria-hidden="true" />
          <b className="icard-who" data-testid={`${tid}-who`}>{names}</b>
        </span>
        <span className={'icard-kind' + (cx && !title ? ' is-cx' : '')} data-testid={`${tid}-kind`}>{kind}</span>
      </div>
      {late && lateOpen && <div className="sd-latenote icard-latenote" data-testid={`${tid}-latenote`} role="status">{late}</div>}
      {(title || remark || by || cx || action) && (
        <div className={'icard-words' + (action ? ' has-act' : '')}>
          {(title || remark || cx) && (
            <span className="icard-text">
              {cx && <span className="icx" data-testid={`${tid}-cx`}>CX</span>}
              {title && <b className={'icard-title' + (cx ? ' is-cx' : '')} data-testid={`${tid}-title`}>{title}</b>}
              {cx && why && <span className="icx-why" data-testid={`${tid}-why`}>{why}</span>}
              {(title || (cx && why)) && remark && <span className="icard-rmk" aria-hidden="true"> · </span>}
              {remark && <span className="icard-rmk" data-testid={`${tid}-rmk`}>{remark}</span>}
            </span>
          )}
          {by && <span className="icard-by" data-testid={`${tid}-by`}>By {by}</span>}
          {action && <span className="icard-act">{action}</span>}
        </div>
      )}
      {children}
    </div>
  )
}
