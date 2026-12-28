/* THE BID WINDOWS' PLAIN HELPERS — moved out of BidBits.tsx so that file exports only its components (React's quick reload
   keeps a component's state only in a file of components): the "Approve what I enter" memory's key and read, and the drag
   window's short dates. BidBits.tsx's head comment still describes each. */

import { getState } from '../state/store'

/** the key his choice is kept under — per person on the device (one admin's choice is never another's) */
export const approveKey = (viewer: string | null | undefined) => `lw:approve:${viewer || '-'}`   // '-': an admin with no row of his own on the war (D1223's URHO) keeps it for the device

/** the admin's "Approve what I enter", as last left on this device (on where he never changed it — D1186) */
export function readApprove(viewer = getState().viewer): boolean {
  try { return localStorage.getItem(approveKey(viewer)) !== 'off' } catch { return true }
}

/** a decide button's look for the state it stands in (his D2881 — the war's one decided look, SheetActions.tsx's head):
 *  the decided one solid and ringed, the other grey, nothing while waiting — `mine` is the state the button decides
 *  ("approved" for Approve) */
export function decideLook(state: string | null | undefined, mine: 'approved' | 'refused'): string {
  if (state !== 'approved' && state !== 'refused') return ''
  return state === mine ? ' lit dec-ring' : ' dec-off'
}

/** "9–11 Nov" (one month), "30 Nov – 2 Dec" (one year), "30 Dec 26 – 2 Jan 27" (across a year's end, where only the year
 *  tells the span from its mirror); one day reads "9 Nov". The window's own title — the one-day window's "Tue 3 Nov"
 *  carries no year either. */
export { compactSpan } from '../engine/compactspan'
