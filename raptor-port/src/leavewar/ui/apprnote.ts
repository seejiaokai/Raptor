import { useLayoutEffect, useRef, useState } from 'react'
import { subscribeUndo, undoMark } from '../../undo'
import { undoDecision } from '../../ui/topstate'
import { onToast, replaceToast } from '../../ui/toast'
import { ignore, pressOf } from '../../ui/presses'
import { codeInWords } from '../engine'
import type { ApprLine } from '../approvals'
import { getState } from '../state/store'
import { rosterCallsign } from '../sync'
import { datesWords } from './approvaldates'

type Note = { words: string; step: number; visit: string }
const windowSelector = '[role="dialog"], .floatwin, .airpop:not([hidden]), [data-testid="bell-list"], dialog[open]'

/* A PRESS THAT WENT DOWN ON THE NOTE IS THE NOTE'S: IT ENDS ON THAT NOTE OR DOES NOTHING (chat 666, 30 Dec 26). The note stands over the page for six
   seconds and goes by itself, or the next one takes its place, while a finger is still on it; the click then fell on what stood beneath: a line's Refuse
   on Approvals, a day of the grid. The list's guard refused it only where the press had begun on the Undo button (apprmotion.ts), and the grid's note had
   no guard. One rule for both notes (the page's own, and OilLeftNote.tsx over the grid), asked of the app's record of presses (ui/presses.ts, whose own
   listener is heard before this one): what the press of this click went down on. A key's click is no press's and passes. */
if (typeof window !== 'undefined') window.addEventListener('click', e => {
  const note = pressOf(e)?.path.find(n => n.matches('.appr-note'))
  if (note && !(note.isConnected && e.target instanceof Node && note.contains(e.target))) { ignore(e); e.preventDefault(); e.stopImmediatePropagation() }
}, true)

// Drafts for the wording read (D4127). Only the successful outcomes count.
export function decisionWords(done: ApprLine[], total: number, to: 'approved' | 'refused') {
  if (done.length < total) return `Approved ${done.length} of ${total} bids`
  if (done.length > 1) return `Approved ${done.length} bids`
  const l = done[0]!
  const name = getState().people.find(p => p.id === l.personId)?.callsign || rosterCallsign(l.personId) || l.personId
  return `${to === 'approved' ? 'Approved' : 'Refused'} ${name}'s ${codeInWords(l.code)} · ${datesWords('', l.from, l.to, false)}`
}

export const emptyPeriodWords = (name: string) => `Nothing pending in ${name}.`

/** `oncePress`: what guards the second tap of the press that brings the note, and of the press on its Undo, where the page has no guard of its own. The
 *  Approvals page has (apprmotion.ts): it spares a line that did not move, so two decisions pressed quickly on neighbouring lines both count. */
export function useDecisionNote(visit: string, visible: boolean, oncePress?: () => void) {
  const [note, setNote] = useState<Note | null>(null)
  const live = useRef<Note | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const current = visible && note?.visit === visit ? note : null
  function retire() {
    live.current = null
    setNote(null)
  }
  function show(step: number, words: string) {
    if (step !== undoMark()) return
    oncePress?.()
    replaceToast()
    live.current = { step, words, visit }
    setNote(live.current)
  }
  function take() {
    if (!current || live.current !== current) return
    oncePress?.()
    retire()
    undoDecision(current.step)
  }
  useLayoutEffect(() => {
    if (!note) return
    if (!current) { retire(); return }
    const close = () => { if (live.current === current) retire() }
    const check = () => { if (undoMark() !== current.step) close() }
    const off = subscribeUndo(check)
    const stop = onToast(close)
    const timer = setTimeout(close, 6000)
    // A click, not a down: scrolling across a button leaves the note alone.
    // The guard has first refusal at window capture. One line's own Approve or Refuse takes it away itself (ApprovalsPage.tsx `apply`): let go here, the page was
    // drawn once with no note before the next came, and the line it had covered, sliding up under his thumb, waited as if the note had gone (D4891). A click taken from
    // it, as where it only closes "Pick dates…", is a tap elsewhere like any other.
    const elsewhere = (e: Event) => {
      const action = e.target instanceof Element && e.target.closest('button:enabled, a[href], select, input, [role="tab"], [role="button"]')
      if (action && action !== button.current && (e.defaultPrevented || !action.matches('.appr-ok, .appr-no'))) close()
    }
    document.addEventListener('click', elsewhere, true)
    // A window can also open without a click (keys, another part of the app).
    const observer = new MutationObserver(records => {
      for (const r of records) {
        if (r.type === 'attributes' && r.target instanceof Element && r.target.matches(windowSelector)) { close(); return }
        for (const n of r.addedNodes) {
          if (n instanceof Element && (n.matches(windowSelector) || n.querySelector(windowSelector))) { close(); return }
        }
      }
    })
    observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ['hidden', 'open'] })
    return () => {
      clearTimeout(timer)
      stop(); off(); observer.disconnect()
      document.removeEventListener('click', elsewhere, true)
    }
  }, [current, note])
  return { current, show, take, retire, button }
}
