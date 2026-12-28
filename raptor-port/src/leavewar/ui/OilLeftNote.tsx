/* "OIL granted, except to Ranger on 18–19 Jul…" WITH UNDO (his D4491; drawn 24 Dec 26, docs/mock/2026-12-24-lookback-questions/img/q1-a-*).
   The Approvals page's own note, whole: its look, its six seconds, and an Undo that takes back the step it speaks of and no later
   one (apprnote.ts). It keeps its state here and not in Matrix, so its coming and going never redraws the grid; the windows that
   give OIL close as they give it, so they say it through `sayOilLeft` (oilleftsay.ts). */
import { useEffect, useEffectEvent, useSyncExternalStore } from 'react'
import { eatAnswerTwin } from '../../ui/AskCard'
import { isLwOnScreen, subLwScreen } from '../state/screen'
import { useDecisionNote } from './apprnote'
import { isPhoneWidth } from './cellinsight'
import { onSayOilLeft } from './oilleftsay'
import './approvals.css'

/* WHAT BRINGS THE NOTE OR TAKES IT IS ONE PRESS (his design lesson 51; the look-back's OIL check, 28 Dec 26). The second tap of a double tap
   presses nothing on what came or on what was under it: Give FO pressed twice took the OIL straight back by the note's Undo, and that Undo
   pressed twice opened a day of the grid. Nothing "stood under the finger" before, so nothing is spared; a key arms nothing; an Undo pressed
   on purpose a moment later works (givetwice.test.tsx). */
const nothingStood = () => false
const oncePress = () => eatAnswerTwin(nothingStood)

export function OilLeftNote({ visit }: { visit: string }) {
  const onScreen = useSyncExternalStore(subLwScreen, isLwOnScreen)
  const { current: note, show, take, button } = useDecisionNote(visit, onScreen, oncePress)
  const say = useEffectEvent(show)
  useEffect(() => onSayOilLeft((step, words) => say(step, words)), [])
  if (!note) return null
  return (
    <div className={`appr-note${isPhoneWidth() ? ' ph' : ''}`} data-testid="oil-left-note" key={note.step}>
      <span data-testid="oil-left-words">{note.words}</span>
      <button type="button" ref={button} className="appr-undo" data-testid="oil-left-undo" onClick={take}>Undo</button>
    </div>
  )
}
