import { useLayoutEffect, useRef, useState } from 'react'
import { subscribeUndo, undoMark } from '../../undo'
import { undoDecision } from '../../ui/topstate'
import { onToast, replaceToast } from '../../ui/toast'
import { eatAnswerTwin } from '../../ui/AskCard'
import { codeInWords } from '../engine'
import type { ApprLine } from '../approvals'
import { getState } from '../state/store'
import { rosterCallsign } from '../sync'
import { datesWords } from './approvaldates'

type Note = { words: string; step: number; visit: string }
const windowSelector = '[role="dialog"], .floatwin, .airpop:not([hidden]), [data-testid="bell-list"], dialog[open]'

// Drafts for the wording read (D4127). Only the successful outcomes count.
export function decisionWords(done: ApprLine[], total: number, to: 'approved' | 'refused') {
  if (done.length < total) return `Approved ${done.length} of ${total} bids`
  if (done.length > 1) return `Approved ${done.length} bids`
  const l = done[0]!
  const name = getState().people.find(p => p.id === l.personId)?.callsign || rosterCallsign(l.personId) || l.personId
  return `${to === 'approved' ? 'Approved' : 'Refused'} ${name}'s ${codeInWords(l.code)} · ${datesWords('', l.from, l.to, false)}`
}

export const emptyPeriodWords = (name: string) => `Nothing pending in ${name}.`

/* WHAT BRINGS THE NOTE OR TAKES IT IS ONE PRESS (his design lesson 51; the look-back's OIL check, 28 Dec 26). The second tap of a double tap
   presses nothing on what came or on what was under it: Give FO pressed twice took the OIL straight back by the note's Undo, and that Undo
   pressed twice opened a day of the grid. Held here, not on a button, so every note built on this hook has it. Nothing "stood under the
   finger" before, so nothing is spared; a key or a timer arms nothing; an Undo pressed on purpose a moment later works (givetwice.test.tsx). */
const nothingStood = () => false

export function useDecisionNote(visit: string, visible: boolean) {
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
    eatAnswerTwin(nothingStood)
    replaceToast()
    live.current = { step, words, visit }
    setNote(live.current)
  }
  function take() {
    if (!current || live.current !== current) return
    eatAnswerTwin(nothingStood)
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
    // The guard has first refusal at window capture.
    const elsewhere = (e: Event) => {
      const action = e.target instanceof Element && e.target.closest('button:enabled, a[href], select, input, [role="tab"], [role="button"]')
      if (action && action !== button.current) close()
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
  return { current, show, take, button }
}
