import { AskCard } from './AskCard'
import { deleteWords } from './shareddelete-model'

/* THE WARNING BEFORE A SHARED INPUT IS DELETED (his D4347): who it goes for, by name, and a way to take only himself out. The same
   card from the window's Delete and from the Delete key, for a member and a scheduler. The first focus is on Keep (the main
   button — ui/AskCard.tsx useQuestion), so Enter by habit deletes nothing. `ids`: the button names each door had already. */
export function SharedDeleteCard({ r, at, ids, onDelete, onMeOut, onKeep }: {
  r: any
  at: HTMLElement | null
  ids: { card: string; yes: string; me: string; no: string }
  onDelete: () => void
  onMeOut: () => void
  onKeep: () => void
}) {
  const w = deleteWords(r)
  return (
    <AskCard at={at} onCancel={onKeep} testid={ids.card} label="Delete for everyone?" question={w.question} sub={w.names || undefined}>
      <button type="button" className="abtn danger" data-testid={ids.yes} onClick={onDelete}>Delete</button>
      {w.mine && <button type="button" className="abtn" data-testid={ids.me} onClick={onMeOut}>Take only me out</button>}
      <button type="button" className="abtn primary" data-testid={ids.no} onClick={onKeep}>Keep</button>
    </AskCard>
  )
}
