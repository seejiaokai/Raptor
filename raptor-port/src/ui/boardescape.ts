/* ESCAPE CLOSES THE SCHEDULER BOARD, AS ✓ DONE DOES ([BOARD-ESCAPE-CLOSE], found by the walk of 24 Oct 26; built 30 Oct 26).
   The design guide §2 (D812): Escape closes what opened last — and with nothing open over it, the board is what opened
   last. D349's reading (a), told to him with "✓ Done only", was that Escape still closes the board; it never did.
   NEVER OVER WORDS HE HAS TYPED. In one of the board's own boxes, changed and not saved, Escape is that box's: it puts the old
   time or words back and leaves the box (D1011, ui/textedit.ts routeKeyDown) and the board stays — the next Escape
   closes it. A box he has typed nothing in takes the press too, and is only left (as it always was; D4258's own test holds
   it). One he typed in and saved with Enter, or put back by hand, is done with: the board closes at once (walk W1's E-02,
   23 Dec 26 — a time saved with Enter took the next Escape for itself). The board's search box has nothing to put back, so Escape there only leaves it (its words, and the
   highlight they make, stay). A drop-down (a wave's name, a sign-off) the same; a switch or a tick box is a button, and the board closes:
   taken for boxes he types in, neither answered Escape at all (the read of 23 Dec 26).
   AND ONLY WITH NOTHING OVER THE BOARD. Every window, sheet and menu that can lie over it answers its own Escape, or
   ignores it, first: a window that closes on Escape (ui/sheetfocus.ts), a question sheet, the ⋯ menu, a
   date box's calendar, and since 3 Nov 26 the Traffic and day-details windows and the small menus of + Block, Templates,
   the plans selector, a jet's stores and + Wave (sheetfocus.ts escCloses, [VEILED-WINDOWS-BAR]), and since 17 Nov 26 the
   changes and ALL AVAIL windows ([ALLAVAIL-ESCAPE], his D2112). The bell's list takes its Escape before the board
   hears it (chat 481, 20 Dec 26). A seat picked (ARM) is
   put down first, as the reference's Escape always did; a drag under way is left alone.
   WHY TWO LISTENERS. What stands over the board is read as the key goes DOWN, at the window's capture, before
   document handlers can close it. The board closes as the key comes back UP the tree, at the
   window — the last to hear it — and only if no window, sheet, menu or box took the press on the way (a listener that
   stops it never lets it arrive; one that answers it marks it done). A held key's repeats are not a second press: a
   window closed by the first must not take the board with it on the second.
   THE KEYBOARD COMES BACK (the design guide §2): when the board closes, by Escape or ✓ Done, the keyboard goes back to
   where it was when the board opened, if that is still on the page (SchedBoard.tsx). */
import { SBDAY, CURPAGE } from '../state/view'
import { windowOverSchedule } from './pops'
import { STOPS, doneWith, escUp, inNewer, topSheet, typingBox } from './sheetfocus'
import { closeScheduler } from './board'

const TYPING = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]'
/* something stands over the board, and Escape is its to answer */
export function overBoard(): boolean {
  /* the app's one list (ui/sheetfocus.ts) knows whatever is up, a picked seat and a puck in the hand too; `windowOverSchedule`, what is asked for and not drawn yet */
  return windowOverSchedule() || escUp()
}

type Want = '' | 'close' | 'leave'
/* what this Escape is for, read where the keyboard is and what stands over the board as the key goes down */
export function boardEscapeWants(target: EventTarget | null): Want {
  if (SBDAY == null || CURPAGE !== 'editsched' || overBoard()) return ''
  const t = target as HTMLElement | null
  if (t && t.nodeType === 1 && typeof t.closest === 'function') {
    if (t.closest('.floatwin')) return ''        // the keys inside a movable window: its Escape (the code read of chat 165)
    if (t.id === 'searchB' && t.closest('#schedBoard')) return 'leave'
    const box = t.closest<HTMLElement>(TYPING) ?? (t.isContentEditable ? t : null)
    if (box?.matches('select')) return 'leave'
    if (box) return !typingBox(box) || doneWith(box) ? 'close' : ''
  }
  return 'close'
}

/* TAB STAYS ON THE BOARD WHILE IT IS OPEN (owner D1646, 5 Nov 26 — [BOARD-KEYS-LEFT] (2), the [WINDOWS-KEEP-KEYS] kind;
   the pattern is sheetfocus.ts keepKeys). The board lies over the whole page, the top bar too, and Tab walked on past its
   last control into the week hidden behind it — the keys out of sight, a box behind it typed in unseen. While it is open:
   Tab from its last stop goes round to its first, Shift+Tab from its first to its last, and a Tab pressed with the keys
   nowhere or on the page behind it comes back onto it. Every other Tab is the browser's own, or the schedule's own Tab
   route through the board's boxes (schedule-tab.ts), as before. What lies OVER the board keeps its own keys: a question
   sheet holding them (topSheet) answers first, and with the keys in a menu, a movable window, the bell's list, a date
   box's calendar or a veiled window, this stands aside. A stop is a control the keys can land on and the eye can see
   (in a browser test — jsdom draws nothing, and there every stop counts). */
const BOARD_STOPS = `${STOPS},[contenteditable="true"],[contenteditable=""]`
export function keepTabOnBoard(e: KeyboardEvent): void {
  if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return
  if (SBDAY == null || CURPAGE !== 'editsched' || topSheet()) return
  const board = document.getElementById('schedBoard')
  if (!board || board.hidden) return
  const at = document.activeElement as HTMLElement | null
  const inBoard = !!at && board.contains(at)
  if (!inBoard && at && at !== document.body && (inNewer(0, at) || at.closest?.('[data-bystander]'))) return
  const drawn = board.getClientRects().length > 0
  const stops = [...board.querySelectorAll<HTMLElement>(BOARD_STOPS)].filter(n => n.tabIndex >= 0 && !(n as HTMLButtonElement).disabled
    && !n.closest('[hidden], [inert]') && (!drawn || n.getClientRects().length > 0))
  const first = stops[0], last = stops[stops.length - 1]
  if (!first || !last) return
  const go = (n: HTMLElement) => { e.preventDefault(); n.focus({ preventScroll: false }) }
  if (!inBoard) { go(e.shiftKey ? last : first); return }
  if (!e.shiftKey && at === last) { go(first); return }
  if (e.shiftKey && at === first) go(last)
}

export function wireBoardEscape(): () => void {
  let want: Want = ''
  const down = (e: KeyboardEvent) => {
    want = e.key === 'Escape' && !e.repeat && !e.isComposing && !e.defaultPrevented ? boardEscapeWants(e.target) : ''
    /* in a box he is done with the board takes the press here: the box would take it for its own, and only let the keys go */
    if (want !== 'close' || !(e.target as Element).closest?.(TYPING)) return
    want = ''; e.stopPropagation(); e.preventDefault()
    closeScheduler()
  }
  const up = (e: KeyboardEvent) => {
    const w = want; want = ''
    if (e.key !== 'Escape' || !w || e.defaultPrevented) return
    e.preventDefault()
    if (w === 'leave') { (e.target as HTMLElement).blur(); return }
    closeScheduler()
  }
  window.addEventListener('keydown', down, true)
  window.addEventListener('keydown', up)
  /* …and, while the board is open, Tab kept on it (keepTabOnBoard, above) */
  document.addEventListener('keydown', keepTabOnBoard, true)
  return () => { window.removeEventListener('keydown', down, true); window.removeEventListener('keydown', up); document.removeEventListener('keydown', keepTabOnBoard, true) }
}
