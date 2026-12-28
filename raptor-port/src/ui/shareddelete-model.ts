/* THE WARNING BEFORE A SHARED INPUT IS DELETED, AND WHAT ITS BUTTONS DO (his D4347, 22 Dec 26, "a member" read as anyone who
   presses it, a scheduler too; the words D4345; the drawing docs/mock/2026-12-22-shared-delete/). ONE BODY for both doors: the
   window's Delete (ui/InputWindow.tsx) and the Delete key on an opened day's line (ui/InputsCal.tsx). Each had its own words, its
   own count and its own way to take a person out until 28 Dec 26. The card itself: ui/SharedDeleteCard.tsx. No right is decided
   here: commitInput and removeInput ask state/perms.ts. */
import { INPUTS, idsOf, inputSpanIso, peopleOf } from '../engine/inputs'
import { PEOPLE, isSpecial, sansOn } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { isMe, mayEditInput, me } from '../state/perms'
import { commitInput, draftOf, howMany, removeInput } from './inputedit'
import { peopleAZ } from './inputscal-model'

const cs = (p: string): string => (PEOPLE[p] ? String(PEOPLE[p].cs) : p)
const listed = (xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs.join(''))

/** What the card says: the question, the names under it ('' where the question holds them all), and whether the presser is in it by
 *  name, so that he may take only himself out. The people AS SAVED, never the picker's unsaved ones. */
export function deleteWords(r: any): { question: string; names: string; mine: boolean } {
  const all = peopleAZ(r), named = all.filter(p => !isSpecial(p)), ph = all.filter(p => isSpecial(p)).map(cs)
  const mine = named.some(p => isMe(p)), n = named.length
  const who = !ph.length ? (n === 2 ? 'both people' : `all ${n} people`)
    : listed([...(n > 1 ? [`${n} people`] : n ? [mine ? 'you' : cs(named[0])] : []), ...ph])
  const names = n > 1 ? listed([...named.filter(p => !isMe(p)).map(cs), ...ph, ...(mine ? ['you'] : [])]) : ''
  return { question: `Delete this input for ${who}?`, names, mine }
}

/** Who a question was asked about: with anyone else in the input, that question is over. */
export const askedOf = (r: any): string => (r ? idsOf(r).map(String).sort().join(',') : '')

/** The input as it stands now: an Undo behind an open question hands back another object for the same one. */
export const liveOf = (r: any): any => (INPUTS.indexOf(r) >= 0 ? r : r?.iid != null ? INPUTS.find((x: any) => x.iid === r.iid) ?? null : null)

/** MAY HE STILL CHANGE IT ONCE HE HAS LEFT IT (D4760, D4761): whoever filed it and an admin, never one who might only because he was named
 *  in it. The one rule asked of the input without him; his unsaved changes are his to save after, or lost with the right. */
export function keepsAfterLeaving(r: any): boolean {
  const live = liveOf(r)
  return !!live && mayEditInput({ ...live, people: peopleOf(live).filter((e: any) => !isMe(e.p)) })
}

/** HE TAKES HIMSELF OUT, by any of the three doors ("Take me out" in the window and on the Delete key's question, "Take only me out"
 *  on the warning): the one writer with everyone but him. It never becomes a delete: with nobody else left there is nothing to
 *  take him out of, and nothing happens. */
export function takeMeOutOf(r: any): boolean {
  const live = liveOf(r)
  if (!live) return false
  const rest = idsOf(live).map(String).filter(p => !isMe(p))
  if (!rest.length || rest.length === idsOf(live).length || !commitInput(live, draftOf(live), rest)) return false
  HOOKS.toast(leftNote(live) || 'You are out of this input', 'ok')
  return true
}

/** WHAT HE IS TOLD WHOSE NAME IS OFF AN INPUT THAT STILL HOLDS ALL AVAIL (or ALL), by "Take me out" or by unpicking himself and "Save" (D4761);
 *  '' where he is out of it. Either still takes in whoever is free, him too: said, or "out" would be untrue. Not to one of the ground
 *  crew, whom neither ever counts; and a man who is SANS that day is counted by either only when he is free and a scheduler has put him
 *  on that day's programme (his D2329; leavewar/sync.ts availableFor, the one body for both). Such an input is one day long (D711). */
export function leftNote(live: any): string {
  const ids = live ? idsOf(live).map(String) : [], ph = ids.find(p => isSpecial(p)), mine = me()
  if (!ph || mine == null || ids.some(p => isMe(p)) || PEOPLE[mine]?.pers) return ''
  return `Your name is off this input. ${cs(ph)} ${sansOn(mine, inputSpanIso(live)?.[0]) ? 'counts you only when you are free and on the programme that day' : 'still counts you when you are free'}.`
}

/** The whole input goes, for everyone in it. Where it no longer may, or is gone, removeInput says so. */
export function deleteForAll(r: any): boolean {
  const live = liveOf(r) ?? r, ids = idsOf(live).map(String), named = ids.filter(p => !isSpecial(p))
  /* one person beside ALL AVAIL is said by name; "you" where he is the one pressing */
  const n = howMany(ids), who = named.length === 1 && isMe(named[0]) ? n.replace(cs(named[0]), () => 'you') : n
  if (!removeInput(live)) return false
  HOOKS.toast(`Input deleted for ${who}`, 'ok')
  return true
}
