/* THE QUESTION BEFORE PEOPLE COME OFF A SHARED INPUT: when it is asked and what it says (his D4761, drawings 10, 10a and 10b, 28 Dec 26;
   the words: docs/superpowers/plans/2026-12-29-shared-input-keeps-plan.md §6). One "Save" of the input's window could take eight
   people off without a word, and the "Several people" switch took all but one off by one press that names nobody. No right is
   decided here: commitInput asks state/perms.ts. The card: ui/TakeOffCard.tsx; the window that asks: ui/InputWindow.tsx. */
import { idsOf } from '../engine/inputs'
import { isSpecial } from '../engine/people'
import { isMe } from '../state/perms'
import { cs, type PickPress } from './peoplepick-model'

const and = (xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs.join(''))
/* A TO Z, then ALL AVAIL (or ALL), then himself — the order of the warning before a delete (ui/shareddelete-model.ts) */
const parts = (ids: readonly string[]) => ({
  others: ids.filter(p => !isSpecial(p) && !isMe(p)).map(cs).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })),
  ph: ids.filter(p => isSpecial(p)).map(cs),
  mine: ids.some(p => !isSpecial(p) && isMe(p)),
})

/** Whom this save would take off the input as it stands, and must ask about first; [] where it asks nothing: an input of one person (to
 *  hand it to another is no taking off), nobody off, or one alone whom he unpicked himself. Two or more are always asked about, ALL
 *  AVAIL or ALL counting as one; one alone where the "Several people" switch, or the one-person list after it, dropped him (`switched`), for that press does not name him. */
export function offAsked(r: any, picks: readonly string[], switched: readonly string[]): string[] {
  const has = r ? idsOf(r).map(String) : [], keep = new Set(picks.map(String)), sw = new Set(switched)
  if (has.length < 2) return []
  const off = has.filter(p => !keep.has(p))
  return off.length > 1 || off.some(p => sw.has(p)) ? off : []
}

/** …AND WHOM THE SWITCH DROPPED, kept as he picks: turned off, it drops all but the first, and a name then chosen from the list drops the one
 *  before it. Picked again, by whatever way, he is dropped no more; one unpicked with the switch on never was.
 *  THE PICKER'S OWN CORRECTION IS NOT THE SWITCH (`says`; 29 Dec 26): taken for it, "Take ALL AVAIL out" was asked again at "Save". One that
 *  names who goes drops nobody unseen; one that names who alone stays speaks for everybody else, whoever the switch had dropped too.
 *  THE ONE-PERSON LIST EITHER LEAVES (`off`) IS THE SAME LIST: a name chosen from it says nothing of the one it drops, so he is asked about. */
export function switchDrops(was: readonly string[], now: readonly string[], sevNow: boolean, sw: { off: boolean; out: readonly string[] }, says?: PickPress): { off: boolean; out: string[] } {
  const off = !sevNow && (sw.off || !!says), here = new Set(now)
  const unseen = off && (says === 'switch' || !says)
  const out = says === 'only' ? [] : unseen ? [...new Set([...sw.out, ...was])] : [...sw.out]
  return { off, out: out.filter(p => !here.has(p)) }
}

export interface TakeOffWords { question: string; names: string; yes: string; no: string }
export function takeOffWords(off: readonly string[]): TakeOffWords {
  const { others, ph, mine } = parts(off)
  const n = others.length + (mine ? 1 : 0)
  if (off.length === 1) {
    const one = others[0] ?? ph[0]
    return one
      ? { question: `Take ${one} off this input?`, names: '', yes: `Take ${one} off`, no: `Keep ${one}` }
      : { question: 'Take yourself off this input?', names: '', yes: 'Take me off', no: 'Keep me' }
  }
  /* the question names two at most; more are counted, and named under it */
  const all = n + ph.length <= 2
  const who = all
    ? and(mine && !others.length ? ['yourself', ...ph] : [...others, ...ph, ...(mine ? ['yourself'] : [])])
    : and([`${n} people`, ...ph])
  return { question: `Take ${who} off this input?`, names: all ? '' : and([...others, ...ph, ...(mine ? ['you'] : [])]), yes: 'Take them off', no: 'Keep them' }
}

/** THE PEOPLE AS "KEEP THEM" LEAVES THEM: those taken off are picked again beside everyone he has, new names too. An input holds ALL AVAIL or
 *  ALL, never both (D753), so the one that comes back takes the other out. */
export function keptPeople(picks: readonly string[], off: readonly string[]): string[] {
  const back = off.some(p => isSpecial(p)), gone = new Set(off)
  return [...picks.filter(p => !gone.has(p) && !(back && isSpecial(p))), ...off]
}

/** …and the note that says so where the window does not show it. `unsaved`: something else of his is not saved yet; without it "yet"
 *  would send him looking for something to save. */
export function keptNote(back: readonly string[], unsaved: boolean): string {
  const { others, ph, mine } = parts(back)
  const n = others.length + (mine ? 1 : 0), named = back.length <= 3
  const who = named ? and([...others, ...ph, ...(mine ? ['you'] : [])]) : and([`${n} people`, ...ph])
  const one = back.length === 1 && !mine
  return `${mine && back.length === 1 ? 'You' : who} ${one ? 'is' : 'are'} picked again.${unsaved ? ' Nothing is saved yet.' : ''}`
}
