/* A PAGE'S FILTER AND SEARCH GO WHEN THE SQUADRON IT SHOWS CHANGES ([USERS-SWITCH-CLEARS-FILTER] — his D3316, 5 Dec 26,
   "each sqn is separated"; D3317 "Keep it clearing": never kept per squadron; D3318 "Fable's way": the page in use and its
   tab stay). Admin → Users does it inline (ui/UsersPanel.tsx, his D3315 — its landing reads the cleared values in the same
   draw), Quals in its own `wordsSqn` block (ui/QualsPage.tsx), the SANS calendar's Highlight where every entry passes
   (state/store.ts enterSquadron); Inputs, Logic and the Leave War's Balances ask this one question, each of the squadron IT shows — Logic
   the squadron picked (`pageUnit('schedule')`), the others `pageUnit('own')` or the Leave War's world — so a page whose
   squadron did not change keeps its filter (D3318), and every way the squadron changes counts alike: the squadron menu,
   a bell line or "Edit on 142 →" bringing another squadron, his own move at midnight, the member-view switch where it
   moves the page, an Undo. The week's three search boxes are wiped in the shell (ui/Shell.tsx — `SEARCH` itself already
   goes at every change, state/store.ts enterWeek).
   HELD WHILE DRAWING, as Users holds its `listUnit`, never an effect a frame late: true in the one draw where the squadron
   differs from the one last drawn, the caller clearing its own state in that same draw (React draws again at once, so no
   frame shows the new squadron narrowed). */
import { useState } from 'react'

export function useSquadronChanged(unit: string): boolean {
  const [drawnFor, setDrawnFor] = useState(unit)
  if (drawnFor === unit) return false
  setDrawnFor(unit)
  return true
}
