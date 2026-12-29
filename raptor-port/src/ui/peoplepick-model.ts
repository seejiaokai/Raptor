/* THE PEOPLE PICKER'S READINGS — who the picker offers and what is wrong with the people picked (ui/PeoplePick.tsx is the
   picker itself; its account of who may pick whom is there). Moved out of that file whole on the night of 6 Nov 26 (React
   Doctor's only-export-components: a file of components keeps Fast Refresh only when it exports components alone);
   nothing in them changed. */
import { PEOPLE, isSpecial, sansFiler, sansOnP } from '../engine/people'
import { isUpchit, needsDoc, placeholderProblem, shapeProblem } from '../engine/inputs'
import { canEditOwn } from '../state/auth'
import { mayFileGroup, mayFileInputFor, me } from '../state/perms'
import { fileForOtherRefusal, rosterOptions, sansRunTrim } from './inputedit'

export const cs = (id: any): string => (PEOPLE[id] ? String(PEOPLE[id].cs) : String(id ?? ''))
const az = (ids: string[]) => [...ids].sort((a, b) => cs(a).localeCompare(cs(b), undefined, { sensitivity: 'base' }))

/** the people this picker offers: today's list (no archived man, no placeholder puck), SANS people only on the SANS
 *  calendar — a SANS availability is refused for anyone else at the save */
/*  (of one squadron — the window passes whose: the signed-in person's own on the Inputs page, the schedule in view's on
    the schedule; multi-squadron step 3) */
/*  (…read on the draft's FIRST DAY, and — where the window hands in `offers` — only the men the draft with him added
    passes: one whole-draft answer, so the picker never offers whom the save refuses — the reshape plan §3.3 C6) */
/*  (…a SANS man by the draft's first day when it has one — owner D2340: a man posted out as SANS from a date ahead is
    offered on a day from that date the moment the posting is saved; with no day yet, SANS today or by such a posting) */
/*  (…or, for a run of days, one whose SANS date the run reaches: the save takes the days from that date on — owner D2388) */
export const pickRoster = (sansOnly?: boolean, unit?: string, iso?: string, offers?: ((id: string) => boolean) & { runTo?: string }): string[] =>
  az(rosterOptions(unit, iso).filter(id => !PEOPLE[id].special
    && (!sansOnly || sansFor(id, iso) || (!!iso && !!offers?.runTo && !!sansRunTrim(id, iso, offers.runTo)))
    && (!offers || offers(id))))
export const sansFor = (id: string, iso?: string): boolean => (iso ? sansOnP(PEOPLE[id], iso) : sansFiler(PEOPLE[id]))

/* ---- "ALL AVAIL" AND "ALL" AS A CHOICE ([INPUT-ALL-AVAIL]; owner D700, D702, D711, D712, D713 — 9 Oct 26) ------------
   His words: "Can the inputs have an all avail and all selection too? Only allowed for duty and other commitments."
   The schedule's two placeholders are offered in the ONE-PERSON list, under a heading that says what both mean (D702:
   each "stands for whoever is free" — and neither takes ground crew, D52, so "everyone" would be false). Which kinds
   may carry one, and that it is one day, is ONE body — engine/inputs.ts placeholderProblem — asked here, at every save
   door and by the save boundary's hard check.
   AND IN "SEVERAL PEOPLE" TOO (step 3 of the one-rule build, 12 Oct 26 — owner D750: "'Several people' takes ALL AVAIL
   / ALL, so the puck is one of the input's own people"; D753: "offered only where the input is a single day; and an
   input takes ALL or ALL AVAIL, never both"; the plan 2026-10-11-one-rule-plan.md §4.5). Until then a placeholder was
   filed on its own and "Several people" refused one. Now the two are pucks of their own above the groups, under the
   same heading: one may be picked beside the people; where this input cannot hold one — longer than a day, or not one
   of the seven kinds (six until D778, 12 Oct 26) — they are drawn greyed with the reason under them (`phWhy`: the window's own answer, of its
   draft's kind and dates). */
export const PLACEHOLDER_IDS = (): string[] => Object.keys(PEOPLE).filter(id => PEOPLE[id].special)
export const PLACEHOLDER_HEADING = 'Whoever is free that day'

/** the same people, in whatever order */
export const samePeople = (a: readonly any[], b: readonly any[]): boolean => { const s = new Set(a.map(String)); return a.length === b.length && b.every(p => s.has(String(p))) }

/* WHO AN OPEN INPUT WINDOW IS FOR, ONCE ITS RECORD'S PEOPLE HAVE CHANGED BEHIND IT (22 Dec 26 — the plan docs/superpowers/
   plans/2026-12-22-msq-faults-486-fix-design-4.md, C1; the calendar plan §3.7: an editor never saves over a change it has
   not shown). `seen`: the people as the window last saw them; `live`: as they stand; `mine`: as he has them; `over`: whom his
   pick was made over, while it is in dispute; `alsoTyped`: something else of his is unsaved. In this order:
     · he has the very people it has now: theirs, and any dispute is over;
     · in dispute already: his stay whole, nobody mixed in, until he chooses — or the input is back to whom he picked over;
     · he made no pick (out and back is none): theirs;
     · one man each way, his not theirs: the two are one choice made twice, so his stays and he is asked;
     · otherwise a man taken off leaves his list and a man added joins it: different men cannot collide. Where that leaves
       nobody, theirs — but asked where he has typed something, which was meant for the man he picked. */
export function followPeople(seen: readonly string[], live: readonly string[], mine: readonly string[], over: readonly string[] | null, alsoTyped: boolean): { people: string[]; disputed: boolean } {
  const theirs = { people: [...live], disputed: false }
  if (samePeople(mine, live)) return theirs
  if (over) return { people: [...mine], disputed: !samePeople(live, over) }
  if (samePeople(mine, seen)) return theirs
  if (seen.length === 1 && live.length === 1 && mine.length === 1) return { people: [...mine], disputed: true }
  const had = new Set(seen), still = new Set(live), his = new Set(mine)
  const people = [...mine.filter(p => still.has(p) || !had.has(p)), ...live.filter(p => !had.has(p) && !his.has(p))]
  if (people.length) return { people, disputed: false }
  return alsoTyped ? { people: [...mine], disputed: true } : theirs
}

/** may he pick someone other than himself for this kind at all? (an admin: yes; a member: a kind he may file for others) */
export const mayPickOthers = (type: any): boolean => canEditOwn() || mayFileInputFor('\u0000another', type)

/** WHAT A PRESS IN THE PICKER SAYS, where it says more than the faces do: 'switch' — "Several people", which names nobody; 'out' — "Take ALL
 *  AVAIL out", which names who goes; 'only' — "Keep Hex only", "File it for me only", which name who alone stays. The question before
 *  people come off goes by it (ui/takeoff-model.ts switchDrops; his D4761). */
export type PickPress = 'switch' | 'out' | 'only'

/** What is wrong with the people picked for this kind, and the one press that corrects it — or null. */
export function pickProblem(people: readonly string[], several: boolean, type: any, phWhy?: (id: string) => string): { why: string; fix: string[]; fixLabel: string; says: PickPress } | null {
  const mine = me()
  /* A PLACEHOLDER PICKED ([INPUT-ALL-AVAIL]; one of an input's people since step 3 of the one-rule build — D750, D753).
     Where this input cannot hold one — a kind it may not carry, or longer than a day (`phWhy`, where the caller knows
     its dates; the kind alone where it does not, and the save says the rest by the same body) — the sentence is the
     one body's. The one press: beside other people, it is taken out; alone, a MEMBER files it for himself. Never both
     of them (D753), however that came about. */
  const phs = people.filter(p => isSpecial(p))
  const ph = phs[0]
  if (phs.length > 1) return { why: shapeProblem({ type, people: people.map(p => ({ p })) }) || `This input already has ${cs(ph)}`, fix: people.filter(p => p !== phs[1]), fixLabel: `Take ${cs(phs[1])} out`, says: 'out' }
  if (ph != null) {
    const why = phWhy ? phWhy(ph) : placeholderProblem({ person: ph, type })
    if (why && people.length > 1) return { why, fix: people.filter(p => p !== ph), fixLabel: `Take ${cs(ph)} out`, says: 'out' }
    /* the one press is a MEMBER's ("File it for me only" — what he may always do); an admin is offered none: he
       picks the name it is really for from the list (Astra's scenario design, 9 Oct 26 — the admin was being offered
       to file another kind's input for HIMSELF) */
    if (why) return { why, fix: !canEditOwn() && mine != null ? [mine] : [], fixLabel: 'File it for me only', says: 'only' }
  }
  if (several && people.length > 1 && !mayFileGroup(type)) {
    if (canEditOwn()) return {
      why: `${isUpchit(type) ? 'An upchit' : needsDoc(type) ? 'A medical entry' : 'This'} is filed for one person at a time — each needs its own document`,
      fix: [people[0]], fixLabel: `Keep ${cs(people[0])} only`, says: 'only',
    }
    return { why: fileForOtherRefusal(type), fix: mine != null ? [mine] : [people[0]], fixLabel: 'File it for me only', says: 'only' }
  }
  const other = people.find(p => !isSpecial(p) && !mayFileInputFor(p, type))
  if (other != null && !canEditOwn()) return { why: fileForOtherRefusal(type), fix: mine != null ? [mine] : [], fixLabel: 'File it for me only', says: 'only' }
  return null
}
