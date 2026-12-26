/* THE PARTS OF AN INPUT'S WINDOW — ONE TABLE (23 Dec 26, the sixth redesign of the open window; his D4359, D4360, D1622).

   A part is one thing a person sets in the window: its kind, its title, its hours. Until now the parts were written down three
   times by hand — the box that asks which of two values to keep (ui/inputedit.tsx), the Undo's note (ui/undofollow.ts), and
   which of them a kind draws (ui/InputWindow.tsx) — and each list was compared BOX AGAINST BOX. Four rounds of fixes each
   found a part missing from one list (the till-date tick), or a box that differed where the save would write the same
   thing (hours left under "all day", Fly unticked and ticked again).

   Each row says everything the window needs to know of one part:
     · `keys`  — the keys of the draft it owns, which following a change copies;
     · `box`   — its word in "Changed while this window was open";
     · `note`  — its word in the Undo's note;
     · `drawn` — for a part only some kinds, or some people, have a box for: is its box drawn? A PART NOT DRAWN IS WORTH WHAT
                 IS SAVED (his D4359, D4360), never blank and never what he had typed in it, so it is settled the moment
                 its box goes, whatever took it away (settleParts);
     · `val`   — WHAT SAVE WOULD WRITE OF IT, as one value to compare, by the save's own normaliser for that part. Two
                 drafts differ in a part only where their saves would;
     · `byBox` — for a part whose value on the record means something whatever its kind: an open window follows it by what its
                 box holds, not by what a save of the record's own kind would write (partUnmoved, below).
   Pure: no store, no session, nothing said. What a save makes of a draft by looking at the record or the people too (one
   man's SANS run cut to his date) is done before this is asked — ui/inputedit.tsx draftSaved. ui/inputparts.test.ts fails
   when a key of the draft belongs to no part. */
import { isFly, isOther, isSansAvail, isUpchit, remarksTyped, tillDefaultISO, tillOfISO, titledKind, titleOf, toOf } from '../engine/inputs'
import { isSpecial } from '../engine/people'
import { hmOK, parseHM } from '../engine/time'

export type PartKey = 'person' | 'type' | 'title' | 'to' | 'goes' | 'sans' | 'hours' | 'docs' | 'remarks' | 'till' | 'start' | 'end'
export type Part = {
  k: PartKey
  keys: readonly string[]
  box: string
  /** the start and the end are said as one, "Dates"; who it is for is said as people, never here */
  note: string | null
  drawn?: (ctx: string, d: any, people: readonly string[]) => boolean
  val: (d: any) => unknown
  byBox?: true
}
/* a new input added from the SANS panel, or from a pending upchit's card, has neither a title, a "To" nor a "Goes to" (`ctx`: the
   panel it was added from) */
const free = (ctx: string) => ctx !== 's' && ctx !== 'up'
/* the hours a save writes: an upchit and "all day" are the whole day whatever stands in the two time boxes; two whole times are
   their minutes (the half-day label is worked out from them); anything else is still being typed */
const hoursVal = (d: any): string => {
  if (isUpchit(d?.type) || d?.allday) return 'all'
  const s = parseHM(d?.sTime), e = parseHM(d?.eTime)
  return hmOK(d?.sTime) && hmOK(d?.eTime) && s != null && e != null ? `${s}-${e}` : `${d?.sTime ?? ''}|${d?.eTime ?? ''}`
}
/* the tick as the save keeps it (engine/inputs.ts tillSettle): a hand choice only where the kind prints a date and the choice
   differs from what the dates say by themselves; null otherwise */
const tillVal = (d: any): boolean | null =>
  tillOfISO(d?.type, d?.start, d?.end) && typeof d?.till === 'boolean' && d.till !== tillDefaultISO(d.type, d.start, d.end) ? d.till : null
const sansVal = (d: any): string =>
  isSansAvail(d?.type) ? Object.keys(d?.sans || {}).filter(k => d.sans[k]).sort().join(',') : ''

/* IN THE WINDOW'S ORDER FROM THE TOP (the Undo's note names them in it) */
export const PARTS: readonly Part[] = [
  { k: 'person', keys: ['person'], box: 'person', note: null, val: d => String(d?.person ?? '') },
  { k: 'type', keys: ['type'], box: 'kind', note: 'Type', val: d => String(d?.type ?? '') },
  { k: 'title', keys: ['title'], box: 'title', note: 'Title', drawn: (ctx, d) => titledKind(d.type) && free(ctx), val: d => titleOf(d?.type, d?.title) },
  { k: 'to', keys: ['to'], box: 'To', note: '“To”', drawn: (ctx, d) => isFly(d.type) && free(ctx), val: d => (isFly(d?.type) ? toOf(d?.to) : '') },
  /* (`byBox`: a course, a duty or a meeting stands somewhere too, though only an Other has the box. Its place changed behind the
     window was "no change", and made an Other it was shown, and filed, where it had stood before — 23 Dec 26, the fifth read) */
  { k: 'goes', byBox: true, keys: ['goes'], box: 'Goes to', note: '“Goes to”', drawn: (ctx, d, people) => isOther(d.type) && free(ctx) && !people.some(p => isSpecial(p)), val: d => (isOther(d?.type) ? d?.goes ?? null : null) },
  { k: 'sans', keys: ['sans'], box: 'Fly / OFT / AMT', note: 'Availability', drawn: (_ctx, d) => isSansAvail(d.type), val: sansVal },
  { k: 'hours', keys: ['allday', 'half', 'sTime', 'eTime'], box: 'hours', note: 'Duration', drawn: (_ctx, d) => !isUpchit(d.type), val: hoursVal },
  { k: 'docs', keys: ['docIds'], box: 'documents', note: 'Document', val: d => (d?.docIds || []).map(String).join(',') },
  { k: 'remarks', keys: ['remarks'], box: 'remarks', note: 'Remarks', val: d => remarksTyped(d?.remarks, d) },
  { k: 'till', keys: ['till'], box: 'till date', note: 'the till-date tick', drawn: (_ctx, d) => !!tillOfISO(d.type, d.start, d.end), val: tillVal },
  { k: 'start', keys: ['start'], box: 'start date', note: 'Dates', val: d => String(d?.start ?? '') },
  { k: 'end', keys: ['end'], box: 'end date', note: 'Dates', val: d => (d?.end && d.end !== d.start ? String(d.end) : '') },
]

/** IS ITS BOX ON THE FORM? — for a draft, the people picked and the panel a new input was added from. A part with no rule of
 *  its own is always drawn (the Dates' calendar is the window's own matter: where it is not drawn the title says them). */
export function partDrawn(k: string, ctx: string, d: any, people: readonly string[]): boolean {
  const p = PARTS.find(x => x.k === k)
  return !p?.drawn || p.drawn(ctx, d, people)
}
/** the part's keys, as a draft holds them */
export const partTake = (p: Part, d: any): Record<string, any> => Object.fromEntries(p.keys.map(k => [k, d?.[k]]))
/** DO TWO DRAFTS HOLD THE VERY SAME IN ITS BOXES? — for taking a part from the record, where a box that differs is put right even
 *  if the save would write the same (hours left under "all day" are still in the box once it is unticked) */
export const partHeld = (p: Part, a: any, b: any): boolean =>
  p.keys.every(k => JSON.stringify(a?.[k] ?? null) === JSON.stringify(b?.[k] ?? null))
/** IS THIS PART THE SAME IN TWO DRAFTS? — would a save of `a` write the same of it with `b`'s value standing in this part's own
 *  box, all else as `a` has it? So a part is never called changed for what ANOTHER part did to it: a titled duty made a leave
 *  is one change, its kind, though the save drops the title too; a day picked that flips what the till-date tick shows by
 *  itself is a change of dates. */
export const partSame = (p: Part, a: any, b: any): boolean =>
  JSON.stringify(p.val(a) ?? null) === JSON.stringify(p.val({ ...a, ...partTake(p, b) }) ?? null)
/** IS IT AS IT WAS, for an open window following its record (ui/InputWindow.tsx "the record behind the window") — asked of the record
 *  then and now, and of his draft against either. As a save would write it; "Goes to" by its box (`byBox`). Whether a save
 *  has anything of his to write is another question: changedParts, below. */
export const partUnmoved = (p: Part, a: any, b: any): boolean => (p.byBox ? partHeld : partSame)(p, a, b)
/* A DRAFT THAT SAYS NOTHING OF A PART DOES NOT CHANGE IT (a caller that never drew its box): silence is no instruction — by the
   save's own reading of silence, part by part: an undefined value, but for THE TILL-DATE TICK, whose key being there is the
   statement ('till' in draft — saveInputEdit). Put back to what its dates say it is written as undefined, and read as
   silence that was thrown away: the window closed and the date stayed off. */
const stated = (p: Part, d: any): boolean =>
  d != null && p.keys.some(k => (p.k === 'till' ? k in d : d[k] !== undefined))

/** WHAT OF AN INPUT A DRAFT CHANGES: the parts whose save would differ from `saved`'s (another draft — the record's own,
 *  ui/inputedit.tsx draftOf). Empty: a Save would write nothing new, so it writes nothing, and the ✕ asks nothing. */
export const changedParts = (draft: any, saved: any): PartKey[] =>
  PARTS.filter(p => stated(p, draft) && !partSame(p, draft, saved)).map(p => p.k)

/** A PART THAT LEAVES THE FORM, OR COMES BACK ONTO IT, IS THE RECORD'S: `next` and its people as they are about to be, with every
 *  part whose box is not drawn both before (`was`, `wasPeople`) and after taken from `rec`, a draft of the record. The same
 *  object where nothing differs. `gone`: the parts so settled. */
export function settleParts(ctx: string, was: any, wasPeople: readonly string[], next: any, people: readonly string[], rec: any): { draft: any; gone: Part[] } {
  const gone = PARTS.filter(p => p.drawn && !(p.drawn(ctx, was, wasPeople) && p.drawn(ctx, next, people)))
  return { draft: gone.reduce((out, p) => (partHeld(p, out, rec) ? out : { ...out, ...partTake(p, rec) }), next), gone }
}
