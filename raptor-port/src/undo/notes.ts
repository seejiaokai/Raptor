/* EVERY SENTENCE OF A NOTE ABOUT A CHANGE THAT CAN NO LONGER BE UNDONE OR REDONE HERE (his D4590, D4611), and how one is chosen: in one place, handed plain facts
   (state/access-change.ts endedOf), so the words are changed here and nowhere else.
   ONLY WORDS HE HAS SEEN ARE SAID. Approved so far: View or Plan of one man, after a later change of access (his drawings 1a, 1b and 1c). Every other kind says "…"
   where its words will stand, so no stand-in is ever taken for a wording: raptor-port/docs/superpowers/briefs/2026-12-27-undo-notes-words.md holds the reviewed words
   of the rest, which wait for him. */
export type Way = 'undo' | 'redo'
/* one thing his change changed: what he would have (`want`), what his change left (or took, for a Redo: `other`), and what stands today; `who` and `of` as read on screen */
export interface NoteThing { kind: string; who: string | null; of: string | null; want: unknown; other: unknown; now: unknown }
export interface EndedNote {
  dir: Way
  things: NoteThing[]
  /* the later change that ended it ('none': no access change is undone at all, his D4613's fallback, whose words he has not seen): its kind, and the number of the squadron it was made on (null: that squadron is gone) */
  later: 'squadron' | 'place' | 'roster' | 'access' | 'none'
  on: string | null
  /* what has become of the man it is about */
  man: 'archived' | 'deleted' | 'master' | null
}

const LEVEL: Record<string, string> = { view: 'View', admin: 'Plan' }
const LATER: Record<EndedNote['later'], string> = { access: 'changed access', squadron: '…', place: '…', roster: '…', none: '…' }

/* "Ranger still has View of 149." "Hunter no longer has Plan of 149." "Hunter has View of 149 now."; the page only after "still", and only where a button there does it */
function rightWords(t: NoteThing, man: EndedNote['man']): string {
  const now = LEVEL[String(t.now)], other = LEVEL[String(t.other)], want = LEVEL[String(t.want)]
  if (man === 'master' || (want && other)) return '…'
  const page = man ? '' : ' Change it back on Admin → Users.'
  if (t.now === t.other) return other ? `${t.who} still has ${other} of ${t.of}.${page}` : `${t.who} still has no ${want} of ${t.of}.${page}`
  return now ? `${t.who} has ${now} of ${t.of} now.` : `${t.who} no longer has ${other} of ${t.of}.`
}

export function endedNote(n: EndedNote): string {
  if (n.later === 'none') return '…'
  const one = n.things.length === 1 ? n.things[0]! : null, middle = one?.kind === 'right' && one.who && n.dir === 'undo' ? rightWords(one, n.man) : '…'
  /* (all of it as he would have it: there is nothing left to take back) */
  if (n.things.every(t => t.now === t.want) && n.man !== 'master') return `Already ${n.dir === 'undo' ? 'undone' : 'redone'}. ${middle}`
  return `Can’t ${n.dir} that, because you’ve ${LATER[n.later]}${n.on ? ` on ${n.on}` : ''} since. ${middle}`
}

/** the tail of anything said once: the change the very next press takes */
export const again = (dir: Way, label: string): string => (dir === 'undo' ? ` Press Undo again for your older change: ${label}.` : ` Press Redo again for: ${label}.`)
