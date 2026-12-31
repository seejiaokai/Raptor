/* THE SECOND PRESS THAT COUNTS ONLY AFTER HALF A SECOND, in the drag window: Delete (D4272), and the way out his words were refused at (D4276).
   Judged by when he made it, never by when a busy page heard it (ui/presses.ts). */
import { ageOf, pressCount } from '../../ui/presses'

export const SECOND_TAP_MS = 500
export const tapClock = { now: (): number => performance.now() }
/** a question as he first sees it: when, and how many presses had gone down by then */
export type Asked = { at: number; before: number }
export const askedNow = (): Asked => ({ at: tapClock.now(), before: pressCount() })
/** this press began before the time was over, or was already down as the question came. No event: it is taken as made now */
export const tooSoon = (e: Event | undefined, q: Asked): boolean => tapClock.now() - (e ? ageOf(e, q.before) : 0) - q.at < SECOND_TAP_MS
