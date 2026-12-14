/* The plans manage modal (owner, 15 Aug 26; "Plan" rename 15 Sep 26) — opened
   from the plans menu's pencils (board.ts's planMenu), and SCOPED TO ONE DAY:
   drafts are per-day alternate blobs, so unlike DayTplModal's global library
   this modal manages exactly the day whose menu opened it. Same shape
   otherwise: pops.ts flag, hidden shell when closed, App.tsx mount, tabs
   across the entries, and no content editor — a draft's content is edited by
   selecting it and using the board / edit week themselves, which is the whole
   design (the live day IS the selected draft).
   The name commits on blur, Enter or a press of any of the window's buttons
   (L5, below) rather than per keystroke: draftRename
   REFUSES empty and duplicate names, and refusing mid-keystroke would make
   the box fight the typist — so the draft keeps its old name until a valid
   one is committed, and a refusal says why in a toast. */
import { useEffect, useRef, useState } from 'react'
import { notify } from '../state/store'
import { schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { dayApproved } from '../engine/publish'
import { dayDrafts, curDraftId, draftRename, draftDelete, MAX_DRAFT_NAME } from '../engine/drafts'
import { switchDraft } from './board'
import { carryTimeRed } from './timegap-paint'
import { DRAFTSEDIT, setDraftsEdit, OILLIST } from './pops'
import { useVersion } from './useStore'
import { clickedOutside } from './outside'
import { useSheetFocus, useEscClose } from './sheetfocus'
import { draftsDrawn } from './windrawn'
import { useGuardOpen } from './guard'
import { closingForDoor } from '../state/guard'

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- the day's saved plans, their rename, delete and bring-out share one set of state and one order of effects; split, that order would move
export function DraftsModal() {
  useVersion()
  const [sel, setSel] = useState<string | null>(null)
  /* the typed-but-uncommitted name; null = mirror the model. Reset whenever
     the selection or the open-target changes, so a half-typed rename never
     bleeds onto another draft's box. */
  const [nm, setNm] = useState<string | null>(null)
  const open = DRAFTSEDIT
  const openDi = open && open.di, openId = open && open.id
  useEffect(() => {
    if (openId) setSel(openId)
    setNm(null)
  }, [openDi, openId])
  /* it takes and keeps the keyboard while it is up, Escape closes it, and the keyboard goes back to the button that
     opened it ([BOARD-MODALS-ESCAPE], [WINDOWS-KEEP-KEYS] — ui/sheetfocus.ts); a name half typed is dropped, as Escape does in every box;
     before the early return, as hooks must be */
  const boxRef = useRef<HTMLDivElement>(null)
  const up = draftsDrawn()   // !!DRAFTSEDIT && !(SESSION && !canEditSched()) && CURPAGE === 'editsched' — the one predicate the guard reads too (ui/windrawn.ts)
  useSheetFocus(boxRef, up)
  useEscClose(boxRef, up, () => { setNm(null); setDraftsEdit(null); notify() })
  /* …and a door closes it the same way, a name half typed in the box let go (step KR — his D2825; the plan §3's `drafts`
     row). The box is left first, while the squadron is still in view (KR-2's closing step), so a name it takes renames
     this day's plan, as leaving the box does; one it refuses is dropped silently (closingForDoor, in commitName) */
  useGuardOpen('drafts', up, () => { setNm(null); setDraftsEdit(null); notify() })
  /* self-hide for a non-admin, not just at the admin-gated opener (bug hunt,
     31 Aug 26 — point-2 authority sweep): DRAFTSEDIT survives toggleRole's
     admin→member peek (the old toggleRole's peek, gone with [ACCOUNTS]; its successor since D292, 27 Sep 26, is the admin's switch to the member view — state/store.ts switchRoleView, which does not close this sheet either), so without this an admin who opened the drafts manager
     and flipped to member view kept live rename/delete controls (draftRename/
     draftDelete) that carry no write-path gate. The test is `SESSION && role !==
     'admin'`, so a sessionless test/boot is not mistaken for a member. */
  /* …and it belongs to EDIT SCHEDULE, the only page that opens it: the admin's View-as-member
     round trip lands on View-only Sched, where the editor used to come back with a Select that
     could not act (switchDraft needs the edit page) and said nothing ([HUMAN-RETEST] walk W2-F8,
     24 Sep 26). Hidden there, it returns with its context when he goes back to Edit Schedule. */
  if (!up || !open) return <div className="modal" id="draftsModal" hidden />

  const di = open.di
  const d: any = DAYS[di]
  const list = dayDrafts(di)
  const selId = curDraftId(di)
  const t = list.find((x: any) => x.id === sel) || list[0] || null
  const isLive = !!t && t.id === selId

  const close = () => { setDraftsEdit(null); notify() }
  /* WHAT WAS UNDER THE FINGER STAYS UNDER IT ([BANNER-OLD-FINDS] L5, the D3272 walk of 4 Dec 26 — W1: Done needed a second
     press 2 times in 12 on a desktop, 4 in 12 at 402). The name went in as a press BEGAN — the name box lost the keys and
     its blur committed it — so the plan tabs re-wrapped (the note under the box can grow a line too), the centred window
     changed height, and the control moved from under the finger before the press ended: it landed on the window's foot.
     So a press on any button here leaves the keys in the name box (its mousedown, which a finger's tap sends too, is not
     allowed to move them), and each button commits the name itself as its press ENDS, before its own work — the order
     the blur gave, one rename one undo step. Escape still drops a half-typed name; a press on the shade still commits. */
  const keepKeys = (e: React.MouseEvent) => e.preventDefault()   // on each button of the window
  /* BOTH NOTES SAID — L5's own fault (Astra's code read, 4 Dec 26): Select and Delete plan say a note of their own ("Monday is
     now …", "… plan deleted"), and the note is one line whose words are replaced — so a name the rename refused, put in
     by the same press, lost its "why" at once and the name stayed as it was unexplained. Each runs inside HOOKS.toastBatch,
     which says every note of the press as one line, the refusal first. Done, ✕ and a tab say nothing of their own. */
  const commitName = () => {
    if (!t || nm == null) return
    if (nm.trim() === t.name) { setNm(null); return }
    /* [ARCH-STACK] follow-up #1 (row F): route the rename through a
       sched.draft.rename command (was HOOKS.histPush direct). schedWriteValue
       carries back the success bool the toast branch reads (R2-11); the rename +
       histPush run inside so the command captures the draft-blob change. */
    if (schedWriteValue(SCHED_TYPES.draftRename, () => {
      const ok = draftRename(di, t.id, nm)
      /* renaming is schedule bookkeeping the undo stack should carry — the
         blobs ride histSnap, so one push makes it one ordinary undo step */
      if (ok) HOOKS.histPush()
      return ok
    })) {
      /* renamed — nothing more */
    } else if (!closingForDoor()) {
      /* (a door going through: nobody is left to read why — the name is dropped silently, the plan keeps its own: step KR) */
      HOOKS.toast(nm.trim() ? 'Another plan on this day already has that name' : 'A plan needs a name', 'warn')
    }
    setNm(null); notify()
  }

  return (
    /* role="presentation": the shade is nothing a screen reader should name; the keyboard's way out is Escape and the ✕ */
    <div className="modal" id="draftsModal" role="presentation" onClick={e => { if (clickedOutside(e, 'draftsModal')) close() }}>
      <div className="modal-box" ref={boxRef} tabIndex={-1} style={{ width: 460, outline: 'none' }}>
        <div className="modal-head"><b>Plans — {d ? d.dow : ''}</b><button className="x" id="draftsClose" aria-label="Close" onMouseDown={keepKeys} onClick={() => { commitName(); close() }}>✕</button></div>
        <div className="modal-body">
          {list.length
            ? <>
                <div className="tpl-tabs">
                  {list.map((x: any) => (
                    <button key={x.id} className={'tpl-tab' + (t && x.id === t.id ? ' on' : '')} onMouseDown={keepKeys}
                      onClick={() => { commitName(); setSel(x.id); setNm(null) }}>{x.name}{x.id === selId ? ' ●' : ''}</button>
                  ))}
                </div>
                <input className="tpl-name" value={nm ?? (t ? t.name : '')} maxLength={MAX_DRAFT_NAME}
                  aria-label="Plan name"
                  onChange={e => setNm(e.target.value)}
                  onBlur={commitName}
                  onKeyDown={e => { if (e.key === 'Enter') commitName() }} />
                <div className="wm-note" style={{ padding: '6px 0' }}>
                  {/* the note changes register once the day is published (owner,
                      15 Aug 26): the live draft is no longer "what publishes" —
                      the day already went out — it is what the next AL's
                      differences are measured from */}
                  {dayApproved(di)
                    ? (isLive
                      ? `"${t!.name}" is the live ${d ? d.dow : 'day'} — its differences from the issued schedule go out as the next AL.`
                      : `A stored alternative — Select makes it the live ${d ? d.dow : 'day'}; its differences from the issued schedule become pending.`)
                    : (isLive
                      ? `"${t!.name}" is the live ${d ? d.dow : 'day'} — publishing the day publishes it.`
                      : `A stored alternative — Select makes it the live ${d ? d.dow : 'day'}. The selected plan is what publishes.`)}
                </div>
              </>
            : <div className="sb-empty" style={{ padding: '14px 0' }}>
                No plans on this day yet — choose "+ Alt Plan" in the plans
                menu to plan an alternative over a copy.
              </div>}
        </div>
        <div className="modal-foot">
          <button className="abtn danger" style={{ marginRight: 'auto' }} disabled={!t || isLive} onMouseDown={keepKeys}
            title={isLive ? 'This plan is the live day — switch to another plan first' : 'Delete this plan'}
            onClick={() => HOOKS.toastBatch(() => {   // see BOTH NOTES SAID above
              if (!t) return
              commitName()   // L5 above: what the blur did as the press began
              /* [ARCH-STACK] follow-up #1 (row F): route the delete through a
                 sched.draft.delete command (was HOOKS.histPush direct). The delete
                 + histPush run inside; the UI updates below stay outside. */
              const tid = t.id, liveWas = curDraftId(di)
              if (!schedWriteValue(SCHED_TYPES.draftDelete, () => {
                const ok = draftDelete(di, tid)
                /* deletion rides the undo stack like the rename above; any frozen
                   preview of the deleted plan falls out through prunePreviews'
                   daySnapOf test on the next paint. Deleting down to one clears the
                   day's plans (engine B1), so dayDrafts may now be empty — setSel
                   falls back to null and the modal shows its empty state. */
                if (ok) HOOKS.histPush()
                return ok
              })) return
              /* [END-TIME-GUARD] down to one plan, the survivor is the plain working copy again: its red goes with it
                 (D2853 — ui/timegap-paint.ts carryTimeRed) */
              if (liveWas != null && curDraftId(di) == null) carryTimeRed(di, String(liveWas), '')
              const name = t.name
              setSel(dayDrafts(di)[0] ? dayDrafts(di)[0].id : null)
              setNm(null)
              notify()
              /* the menu's own create/select actions already toast (board.ts's
                 draftDup/switchDraft) — deleting was the one silent one left */
              HOOKS.toast(`"${name}" plan deleted`, 'ok')
            })}>Delete plan</button>
          <button className="abtn" disabled={!t || isLive} onMouseDown={keepKeys}
            title={isLive ? 'Already the live day' : 'Make this plan the live day'}
            onClick={e => HOOKS.toastBatch(() => {   // see BOTH NOTES SAID above
              commitName()   // L5 above: what the blur did as the press began
              const listWas = OILLIST
              const surface = e.detail === 0
                ? document.querySelector('#schedBoard:not([hidden])') ?? document.getElementById('eWeek')
                : null
              if (!t || !switchDraft(di, t.id, surface)) return
              /* a switch that brought back an input needing an OIL answer opens the day's one list (owner D865); it
                 would sit under this window's backdrop, out of reach until "Done" (the walk, 15 Oct 26) — the plan is
                 switched, so this window's work is done: it closes and the list is in front. Only when THIS switch
                 opened it (the fresh read, F1): a list already up — it does not block the page — leaves the editor
                 open for its other work. */
              if (OILLIST && OILLIST !== listWas) close(); else notify()
            })}>Select</button>
          <button className="abtn primary" onMouseDown={keepKeys} onClick={() => { commitName(); close() }}>Done</button>
        </div>
      </div>
    </div>
  )
}
