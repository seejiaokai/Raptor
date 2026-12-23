/* THE OIL ASK (owner, 28 Aug 26 — "it will ask the user if the duty and
   commitment deserves an applicable OIL"). A duty-&-commitments input whose
   span covers a weekend or public holiday is NEVER credited silently: every
   editor that can save one opens this sheet BEFORE anything is written, and
   the answer rides the same writeInputsBatch as the save — one undo step.
   Cancel writes nothing. No default where the decision is real (the
   UpchitConfirm doctrine): Save stays disabled until a choice is made, and
   an unanswered day credits nothing at all.

   The content comes from leavewar/sync.ts:oilAskPlan — the same body the
   credit pass reads — so what this sheet offers and what the wire then
   posts cannot disagree. The suggested amount is the INPUT's own standing
   (all-day = FO, ≤6h = HO, >6h = FO); the cell finally posted may still
   upgrade where published schedule work stretches the same day's
   start-to-finish envelope (owner, 29 Aug 26).

   A single-day plan is a plain Yes / No. A multi-day plan offers All days /
   Only some days… / No OIL — "some" opens a calendar where only the
   applicable days are tappable; tap to select, tap again to deselect (owner's
   exact ask), then Save.

   THAT CALENDAR IS THE APP'S ONE DATE CALENDAR (owner D923, 15 Oct 26 — shown
   it beside the app's one calendar: "use the new calendar format but allow to
   tap separate days for this function"; [OIL-CONFIRM-DAYGRID]). It drew a
   small month of its own, a near-copy of the calendar every other date pick
   left in calendar step two. Now it is ui/DateCal.tsx in its several-days mode,
   drawn inside the sheet as a form draws it (D797): its head, its lists, its
   Today icon and its sideways finger, the input's non-working days the only
   dates that take a tap and every other date faint. What a tap does and which
   days earn are as they were — the picked days are this sheet's `sel`. */
import { useEffect, useLayoutEffect, useState, useRef } from 'react'
import { clickedSurround } from './outside'
import { useSheetFocus } from './sheetfocus'
import { dowLabel, oilDayWords } from './oildaywords'
import { DateCal } from './DateCal'
import { eatAnswerTwin, useNoTextUndoBehind } from './AskCard'
import { useSameAsk } from './oilkey'
import { useWarFacts } from '../leavewar/sync'
import type { OilAsked } from '../state/view'

/* `lead`, `noLabel`, `yesLabel` — THE QUESTION PUT BEFORE A CHANGE ([OIL-ASK-NOTIFY], owner D783 — the pictures of
   record docs/mock/2026-10-12-oil-notify/*-swap-3-question-waits.png): a swap, an add or a move that raises the
   question is not made until it is answered, so the sheet says what is waiting ("Swapping Tally and Ranger" — a
   statement above the question, never a second question) and its two buttons say what each does ("Don’t swap" /
   "Swap"). Without them it is the input's own save: Back / Save, or Back / Add where the form behind it is adding a new
   input — never "Cancel", which over the form's own Cancel read as if it might throw the input away (the design look's
   L4, owner D830, 13 Oct 26). Drawn by ui/OilWaitSheet.tsx.

   THE WORDS ARE THE WRITING GUIDE'S (owner D837, D839 — 14 Oct 26; the wordings of record
   docs/superpowers/briefs/2026-10-13-wording-recheck.md): the title "OIL: Tally, Range brief", the reason and the question
   as one ordinary sentence (it was a heading in capitals — the look's L3), "Yes: credit HO", "…can raise the credit".
   THE SEVERAL-DAYS FORM KEEPS ITS WORDS: it was not on the page he approved, and goes to the whole-app words pass (D808) —
   but for its count line's empty state, "tap the highlighted days" → "tap a day": since D923 the days that take a tap are
   no longer tinted (17 Oct 26; put to him with its picture).

   THE ANSWERS SIT FLAT UNDER THE QUESTION (L1): they were wrapped in `.seg`, which is also the week strip's rule
   (02-shell.css) — so they wore its patch and its line, inside the boxed row of the upchit sheet: a box in a box. They
   have a row of their own now (`.oilconf-answers`). A PICKED ANSWER TAKES THE OUTLINE LOOK (L5, `.on-pick`): filled as
   solid as the main button, the eye no longer knew which to press — the right-hand button stays the one solid one.
   THE FIRST ANSWER TAKES THE KEYBOARD AS THE SHEET OPENS (K7), and the ✕ is the last Tab stop (L2 — ui/sheetfocus.ts).
   Picking an answer answers nothing by itself: the right-hand button still has to be pressed. */
/* `total` — HOW MANY NON-WORKING DAYS THE INPUT COVERS, where the question is about some of them only (the bell's, "Answer…",
   the List's "OIL?" — ui/inputedit.tsx oilGate): the sentence then says WHICH days it asks about (owner D4357, 22 Dec 26;
   ui/oildaywords.ts), and what the input covers where it asks about all of them. Without it, the days asked are all. */
/* `asked`, `again` — THE QUESTION AS ITS GATE PUT IT, AND THE GATE ASKED AGAIN, both required (23 Dec 26 — his D762, D783, D4356):
   the input behind the question can change while it stands, and an answer is good only for the question it was given to. The
   sheet watches that itself (ui/oilkey.ts useSameAsk) and hands `same` on with the decisions, so no screen that draws it can
   leave the check out; what is written, and what is said where it is not the same, is each host's own. */
export function OilConfirm({ who, typeLabel, plan, total = plan.length, prev, asked, again, onSave, onCancel, lead, noLabel, yesLabel }: {
  who: string
  typeLabel: string
  plan: { iso: string, amt: 0.5 | 1 }[]
  total?: number
  prev: Record<string, number>
  asked: OilAsked
  again: () => OilAsked | null
  onSave: (decisions: Record<string, number>, same: boolean) => void
  onCancel: () => void
  lead?: string
  noLabel?: string
  yesLabel?: string
}) {
  /* THE TEXT-UNDO KEYS HELD WHILE IT STANDS, WHEREVER IT OPENS (G1-fix5 item 8 — Fable's note on fix round 4, reproduced in a
     real browser: the Input window open on the Inputs list, Remarks typed, a row's "OIL" chip pressed — this question over
     the page — and Ctrl+Z took the Remarks back behind it). The hold lives in the sheet itself, as every question card's
     does (AskCard.tsx), so no door that draws it can leave it out; it has no box to type in */
  useNoTextUndoBehind(true)
  useWarFacts()                                              // a holiday saved behind it is the war's own change: watched too
  const same = useSameAsk(asked, again)
  const multi = plan.length > 1
  const amt = plan[0].amt                                    // one window → one standing for every day
  const amtWord = amt === 1 ? 'FO — a full day' : 'HO — half a day'          // the several-days form's, left whole (D808)
  const amtName = amt === 1 ? 'FO, a full day' : 'HO, half a day'             // the one-day question's (D837)
  /* the forced choice — unset until the filer picks, even on a re-ask; the
     prior answers only pre-seed WHICH days "some" starts from */
  const [mode, setMode] = useState<'' | 'yes' | 'no' | 'all' | 'some' | 'none'>('')
  const [sel, setSel] = useState<Set<string>>(
    () => new Set(plan.filter(p => (prev[p.iso] ?? 0) > 0).map(p => p.iso)))
  const ready = mode !== ''
  const toggle = (d: string) => setSel(s => {
    const n = new Set(s); n.has(d) ? n.delete(d) : n.add(d); return n
  })
  /* WHAT TAKES THE SHEET AWAY IS ONE PRESS: Save, Back, the ✕, the grey around it (his design lesson 51; ui/AskCard.tsx eatAnswerTwin).
     The second tap of a double tap on its Save opened the input under it — the walk of 23 Dec 26 */
  const back = () => { eatAnswerTwin(); onCancel() }
  const save = () => {
    eatAnswerTwin()
    const dec: Record<string, number> = {}
    for (const p of plan) {
      const yes = mode === 'yes' || mode === 'all' || (mode === 'some' && sel.has(p.iso))
      dec[p.iso] = yes ? p.amt : 0
    }
    onSave(dec, same())
  }
  /* its own Escape = cancel THIS sheet only — the UpchitConfirm idiom */
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onCancel() } }
    document.addEventListener('keydown', esc, true)
    return () => document.removeEventListener('keydown', esc, true)
  })
  const seg = (k: typeof mode, label: string, tid: string) => (
    <button type="button" className={'upconf-seg' + (mode === k ? ' on-pick' : '')} data-testid={tid} aria-pressed={mode === k}
      onClick={() => setMode(k)}>{label}</button>
  )
  /* the sheet takes the keyboard when it opens (W12 — ui/sheetfocus.ts), on its first answer (K7) */
  const boxRef = useRef<HTMLDivElement>(null)
  useSheetFocus(boxRef, true, box => box.querySelector<HTMLElement>('.oilconf-answers .upconf-seg'))
  /* "ONLY SOME DAYS…" BRINGS ITS CALENDAR INTO VIEW (the code read of 17 Oct 26, F1). The card is at most 80% of the
     screen's height with its foot pinned (14-input-editors.css); on a phone held on its side the one calendar opened
     below that foot, only its title in sight, its dates to be scrolled to. Where the calendar runs under the foot, the
     card scrolls by what it runs under — but never so far that the calendar's top leaves the card. Where it already
     fits (a phone held upright, a desktop) nothing moves. At once, not smoothly: it is the answer's own result. */
  const calRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const cal = calRef.current, box = boxRef.current
    if (mode !== 'some' || !cal || !box) return
    const foot = box.querySelector('.airpop-foot')
    const c = cal.getBoundingClientRect(), b = box.getBoundingClientRect()
    const bottom = foot ? foot.getBoundingClientRect().top : b.bottom
    const under = c.bottom - bottom
    if (under > 0) box.scrollTop += Math.min(under, c.top - b.top)
  }, [mode])
  return (
    /* role="presentation": the shade is nothing a screen reader should name; the sheet's ✕ and buttons take the keys */
    <div className="airpop upconf-pop oilconf-pop" data-testid="oilconf" role="presentation"
      onClick={e => { if (clickedSurround(e, 'upconf-pop')) back() }}>
      <div className="airpop-box upconf-box" ref={boxRef} tabIndex={-1} style={{ outline: 'none' }}>
        <div className="airpop-head"><b>OIL: {who}, {typeLabel}</b>
          <button className="x" aria-label="Close" onClick={back}>✕</button></div>
        <div className="airpop-body upconf-body">
          {lead && <div className="oilconf-what oilconf-lead" data-testid="oilconf-lead"><b>{lead}</b></div>}
          {multi ? <>
            <div className="upconf-h">{plan.length < total ? `This asks about ${oilDayWords(plan.map(p => p.iso), total, true)}` : `This input covers ${total} non-working days`} (weekend / PH)</div>
            <div className="oilconf-what">Each confirmed day earns <b>{amtWord}</b> of OIL. Which days does it deserve?</div>
            <div className="oilconf-answers">
              {seg('all', 'All days', 'oil-all')}
              {seg('some', 'Only some days…', 'oil-some')}
              {seg('none', 'No OIL', 'oil-none')}
            </div>
            {mode === 'some' && <>
              <div className="dcal-inline oilconf-cal" ref={calRef}>
                <DateCal mode="many" tid="oilcal" only={plan.map(p => p.iso)} picked={[...sel]} at={plan[0].iso} onToggle={toggle} />
              </div>
              {/* "the highlighted days" became "a day": the days that take a tap are no longer tinted — they are the dates
                  in full ink, every other date faint (the one calendar's look for a date that may not be picked) */}
              <div className="oilconf-count" data-testid="oil-count">
                {sel.size ? `${sel.size} of ${plan.length} days selected — tap a day to change it` : 'No days selected — tap a day to credit it'}
              </div>
            </>}
          </> : <>
            <div className="oilconf-what" data-testid="oilconf-ask">This input falls on {dowLabel(plan[0].iso)}, a non-working day (weekend/PH). Does it deserve <b>{amtName}</b> of OIL?</div>
            <div className="oilconf-answers">
              {seg('yes', `Yes: credit ${amt === 1 ? 'FO' : 'HO'}`, 'oil-yes')}
              {seg('no', 'No OIL', 'oil-no')}
            </div>
          </>}
          {/* (NO SMALL PRINT HERE, AND NO "CHOOSE AN OPTION ABOVE" IN THE FOOT — owner D846, 14 Oct 26: he circled both on the
              built question, "these are the examples of things u can delete and they are self explanatory". The sentence said
              where the credit lands and that published work the same day can raise it — how the app works, not what to do;
              the Leave War shows the credit as it ends up. The hint said a button was waiting with the answers right above
              it. The design guide's §1 carries the rule; the upchit question and the day's one list keep their hint until he
              has seen them.) */}
        </div>
        <div className="airpop-foot upconf-foot">
          <span style={{ flex: 1 }}></span>
          <button className="abtn ghost" data-testid="oilconf-cancel" onClick={back}>{noLabel || 'Back'}</button>
          <button className="abtn primary" data-testid="oilconf-save" disabled={!ready} onClick={save}>{yesLabel || 'Save'}</button>
        </div>
      </div>
    </div>
  )
}
