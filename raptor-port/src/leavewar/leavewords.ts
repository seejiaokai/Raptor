/* A LEAVE AS A LINE OF "CHANGES" SAYS IT (his D4419): its code, then its half where it is half a day — "LL (AM)", "LL (PM)" —
   even when it is the day's only leave; a whole day the code alone. One body for every line about an input's leave
   (state/changelines.ts) and for the words of its Undo and Redo (undo/describe.ts), the letters from the one fold every
   sentence of the war uses (engine/codes.ts codeInWords, his D1525).

   A leave with SET HOURS that are neither half says no half: the war counts it as one (absences.ts rowPortion), but the
   person never took one. Its hours are told where a line gives them. Only leave: a medical, a SANS availability or a duty is
   named as it always was. */
import { inpLabel, isLeave } from '../engine/inputs'
import { codeInWords } from './engine/codes'

export type LeaveHalf = 'am' | 'pm' | null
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
/** an input by its name, a half-day leave with its half; `half` where a line is about less than the whole of it */
export function labelWithHalf(inp: InputHours, half: LeaveHalf = leaveHalf(inp)): string {
  return half ? codeInWords(inpLabel(inp), false, half) : inpLabel(inp)
}
