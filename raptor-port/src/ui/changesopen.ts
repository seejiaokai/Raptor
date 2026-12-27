/* OPENING THE ONE CHANGES WINDOW ([DRAFT-PENDING], 28 Sep 26) — from a day's chip or the board's History button (that day),
   or the admin's top-bar icon (the week — D171), each on the tab `doorTab` below names. Its own small module so the doors
   (the click router, the top bar, the board) need not import the window, and the window need not import them back. An open
   window keeps where he put it — only what it shows changes (the ALL AVAIL window's rule). */
import { notify } from '../state/store'
import { CHGWIN, setChgWin, type ChgWin } from '../state/view'
import { isMember } from '../state/perms'
import { countOpen } from './floatwin'
import { forward, gone } from './winorder'

/* WHICH TAB A DOOR OPENS ON (his D4290, D4585), and the only place a first tab is chosen. `pending` — a day's "N pending" —
   opens on what will go out; every clock — `history`, a day's own; `board`, in the Scheduler Board's bar; `top`, Edit
   Schedule's, the week — on "All changes". */
export type ChgDoor = 'pending' | 'history' | 'board' | 'top'
export function doorTab(door: ChgDoor): ChgWin['tab'] { return door === 'pending' ? 'out' : 'all' }

export function openChanges(day: string, tab: ChgWin['tab']) {
  if (!isMember()) return
  const was = CHGWIN
  /* Item first and the default (D345); "Affects schedule" / "Everything" as he last chose while it is open (D4204) */
  setChgWin({ day, tab, group: was ? was.group : 'item', ...(was?.view ? { view: was.view } : {}) })
  countOpen('chg')
  forward('chg')   // in the window order as well as in front (the code reads of 17 Nov 26, C — availopen.ts)
  notify()
}
/* CLOSING IT — ONE BODY for its ✕, its Escape and the toggle (the code reads of 17 Nov 26, E — availopen.ts closeAvailWin) */
export function closeChanges(): void {
  setChgWin(null)
  gone('chg')
  notify()
}
/* the board's History button and the admin's icon toggle it */
export function toggleChanges(day: string, tab: ChgWin['tab']) {
  if (CHGWIN) { closeChanges(); return }
  openChanges(day, tab)
}
