import { AskCard } from './AskCard'
import { deleteWords } from './shareddelete-model'

/* THE LINES UNDER A CARD'S QUESTION, each on its own (his D4761, drawing 9): the names, then what an answer costs him. Where the names are
   longer than a short screen shows they scroll, and that last line stays in sight under them (27-ask-card.css .ac-lose). */
export const UNSAVED_LOST = 'Your unsaved changes will be lost.'
export function CardLines({ names, loses }: { names?: string; loses?: boolean }) {
  return <>{names && <span className="ac-line">{names}</span>}{loses && <span className="ac-line ac-lose">{UNSAVED_LOST}</span>}</>
}

/* THE WARNING BEFORE A SHARED INPUT IS DELETED (his D4347): who it goes for, by name, and a way to take only himself out. The same
   card from the window's Delete and from the Delete key, for a member and a scheduler. The first focus is on Keep (the main
   button — ui/AskCard.tsx useQuestion), so Enter by habit deletes nothing. `ids`: the button names each door had already. `loses`: the
   window has something of his not saved, which both of its first two answers would lose (D4761). */
export function SharedDeleteCard({ r, at, ids, loses, onDelete, onMeOut, onKeep }: {
  r: any
  at: HTMLElement | null
  ids: { card: string; yes: string; me: string; no: string }
  loses?: boolean
  onDelete: () => void
  onMeOut: () => void
  onKeep: () => void
}) {
  const w = deleteWords(r)
  return (
    <AskCard at={at} onCancel={onKeep} testid={ids.card} label="Delete for everyone?" question={w.question} sub={w.names || loses ? <CardLines names={w.names} loses={loses} /> : undefined}>
      <button type="button" className="abtn danger" data-testid={ids.yes} onClick={onDelete}>Delete</button>
      {w.mine && <button type="button" className="abtn" data-testid={ids.me} onClick={onMeOut}>Take only me out</button>}
      <button type="button" className="abtn primary" data-testid={ids.no} onClick={onKeep}>Keep</button>
    </AskCard>
  )
}
