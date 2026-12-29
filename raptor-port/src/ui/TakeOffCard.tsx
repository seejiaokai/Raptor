import { AskCard } from './AskCard'
import { CardLines } from './SharedDeleteCard'
import { takeOffWords } from './takeoff-model'

/* THE QUESTION BEFORE PEOPLE COME OFF A SHARED INPUT, hanging from "Save" (his D4761, drawings 10 and 10b): who comes off, by name, and a
   way to have them back. The first focus is on "Keep them" (the main button — ui/AskCard.tsx useQuestion), so Enter by habit takes
   nobody off. A press off the card or Escape only closes it, his picks as he left them (D3225): "Keep them" is the one that
   picks them again. When it is asked and what it says: ui/takeoff-model.ts. */
export function TakeOffCard({ off, at, onTake, onKeep, onCancel }: {
  off: readonly string[]
  at: HTMLElement | null
  onTake: () => void
  onKeep: () => void
  onCancel: () => void
}) {
  const w = takeOffWords(off)
  return (
    <AskCard at={at} onCancel={onCancel} testid="inped-takeoff" label="Take people off?" question={w.question} sub={w.names ? <CardLines names={w.names} /> : undefined}>
      <button type="button" className="abtn danger" data-testid="inped-takeoff-yes" onClick={onTake}>{w.yes}</button>
      <button type="button" className="abtn primary" data-testid="inped-takeoff-no" onClick={onKeep}>{w.no}</button>
    </AskCard>
  )
}
