/* A LEAVE AS A LINE OF "CHANGES" SAYS IT (his D4419): its code, then its half where it is half a day — "LL (AM)", "LL (PM)" —
   even when it is the day's only leave; a whole day the code alone. One body for every line about an input's leave
   (state/changelines.ts) and for the words of its Undo and Redo (undo/describe.ts), the letters from the one fold every
   sentence of the war uses (engine/codes.ts codeInWords, his D1525).

   A leave with SET HOURS that are neither half says no half: the war counts it as one (absences.ts rowPortion), but the
   person never took one. It gives its hours instead, "LL (08:00–09:00)", so two such leaves on one morning can be told apart
   (his D4434). Only leave: a medical, a SANS availability or a duty is
   named as it always was. */
import { inpKindTag, inpLabel, isLeave } from '../engine/inputs'
import { codeInWords } from './engine/codes'

export type LeaveHalf = 'am' | 'pm' | null
/** WHICH PART OF ITS DAY a leave takes, as one value: '' a whole day (and anything that is not leave), a picked half, or its set
 *  hours, "10:00–11:00" */
export type LeavePart = '' | 'am' | 'pm' | `${number}:${string}`
export const isSetHours = (p: LeavePart): boolean => p !== '' && p !== 'am' && p !== 'pm'
/** what is read of an input here: its kind, and the hours it is kept with */
type InputHours = { type?: unknown; allday?: unknown; half?: unknown; s?: unknown; e?: unknown } | null | undefined
/** which half of the day this leave is; 'hours' where it has set hours that are neither; null for a whole day, and for
 *  anything that is not leave */
export function leaveCut(inp: InputHours): LeaveHalf | 'hours' {
  if (!inp || !isLeave(inp.type) || inp.allday) return null
  if (inp.half === 'am' || inp.half === 'pm') return inp.half
  if (inp.s == null || inp.e == null) return null
  /* (the two halves' own hours, typed as hours) */
  const s = Number(inp.s), e = Number(inp.e)
  return s === 0 && e === 720 ? 'am' : s === 721 && e === 1439 ? 'pm' : 'hours'
}
export function leaveHalf(inp: InputHours): LeaveHalf { const c = leaveCut(inp); return c === 'hours' ? null : c }
const clock = (m: unknown) => { const n = Number(m), two = (x: number) => String(x).padStart(2, '0'); return `${two(Math.floor(n / 60) % 24)}:${two(n % 60)}` }
/** the hours of a leave of set hours, "08:00–09:00"; '' for every other */
export function leaveHours(inp: InputHours): string { return leaveCut(inp) === 'hours' ? `${clock(inp!.s)}–${clock(inp!.e)}` : '' }
/** a name with the part of the day it is about; a whole day, the name alone */
export function withPart(name: string, part: LeavePart): string {
  return part === 'am' || part === 'pm' ? codeInWords(name, false, part) : part ? `${name} (${part})` : name
}
/** the part of an input's day */
export const leavePart = (inp: InputHours): LeavePart => (leaveHalf(inp) ?? leaveHours(inp)) as LeavePart
/** the part of a bid, by its grid code */
export const codePart = (code: unknown): LeavePart => { const c = String(code ?? ''); return c.startsWith('*') ? 'am' : c.endsWith('*') ? 'pm' : '' }
/** an input by its name, a half-day leave with its half and one of set hours with its hours; `part` where a line is about less
 *  than the whole of it */
export function labelWithHalf(inp: InputHours, part: LeavePart = leavePart(inp)): string {
  return withPart(inpLabel(inp), part)
}
/** WHAT A LINE'S ROW KEEPS OF THE INPUT IT NAMES: its kind, its own title, the part of its day and its group. One body for the
 *  writer (state/changelines.ts lineAbout) and for the guard that holds a line to it (state/perms.ts elogOwnLeaveOk) */
export function rowNames(inp: (NonNullable<InputHours> & { grp?: unknown }) | null | undefined): { itype: string; iname?: string; part?: string; grp?: string } {
  return { itype: String(inp?.type || ''), iname: inpKindTag(inp) ? inpLabel(inp) : undefined, part: leavePart(inp) || undefined, grp: inp?.grp ? String(inp.grp) : undefined }
}
