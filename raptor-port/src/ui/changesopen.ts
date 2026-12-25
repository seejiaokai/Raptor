/* OPENING THE ONE CHANGES WINDOW ([DRAFT-PENDING], 28 Sep 26) — from a day's chip or the board's History button (that day),
   or the admin's top-bar icon (the week — D171), each on the tab `doorTab` below names. Its own small module so the doors
   (the click router, the top bar, the board) need not import the window, and the window need not import them back. An open
   window keeps where he put it — only what it shows changes (the ALL AVAIL window's rule). */
import { notify } from '../state/store'
import { CHGWIN, setChgWin, type ChgWin } from '../state/view'
import { isMember } from '../state/perms'
import { CURWEEK } from '../engine/waves'
import { weekDates } from '../engine/editlog'
import { linesFor, weekNew } from './changesmodel'
import { dayNewToYou } from './html'
import { countOpen } from './floatwin'
import { forward, gone } from './winorder'

/* WHICH TAB A DOOR OPENS ON — his D4290 (20 Dec 26; [DRAFT-COUNT-HANDOVER] step 5a part 1), and the only place a first tab
   is chosen: no count and no clock opens on an empty "New to you".
   The doors: `new` and `pending` — a day's "N new" and "N pending"; `history` — a day's own clock, View-only Sched's issued
   face too; `board` — History in the Scheduler Board's bar, that day; `top` — Edit Schedule's top clock, the week.
   One question decides: is anything there new to the person looking? It is asked of the very number the heading, its gold
   dot and the top clock show, never counted again here, so a door cannot disagree with what it says; a number that cannot
   be worked out reads as nothing new.
   THE NUMBER ALONE IS NOT ENOUGH: the window's own list must hold a new line too (the read of 25 Dec 26). An input's unseen
   change is counted on every day the input now covers, and listed there only while its man is this squadron's that day; his
   posting left "1 new", or a dot, on a line the list leaves out, and the press opened "Nothing new to you". The door then goes
   where it goes with nothing new. The number itself is not touched here.
   A day's own clock never asks: it stands where no count does, and beside the issued
   face, which counts nothing, the working copy may well hold something new. */
export type ChgDoor = 'new' | 'pending' | 'history' | 'board' | 'top'
export function doorTab(door: ChgDoor, day: string): ChgWin['tab'] {
  if (door === 'history') return 'all'
  const week = weekDates(CURWEEK), n = day === 'week' ? weekNew() : dayNewToYou(week.indexOf(day), false)
  if (n > 0 && linesFor(day === 'week' ? week : [day]).some(l => l.fresh)) return 'new'
  return door === 'pending' ? 'out' : 'all'
}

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
