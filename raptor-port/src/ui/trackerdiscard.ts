/* "DISCARD WHAT YOU TYPED?" FOR THE TRACKER'S THREE FORMS — the app's asker, handed into the Tracker's bridge (G1-6b: his
   D3413 140 A, "✕ and Escape ask on every window as a tap outside does … Cancel never"; D3613 121 A; D3436 152 A; the G1-6
   brief's Revision 3 and its second Fable check, F1, F2, F7).

   The Tracker is a third app that never imports this one (tracker/role.js's head), so its three forms — "Edit details",
   "Edit poke-ball" and the flex settings — ask through its bridge: at their surround (the flex settings' scrim), at Escape
   and at the flex settings' ✕, the Tracker calls role.js trackerDiscardAsk with the window's TRK_WINDOWS id and the way's
   own control (the flex ✕), or none; this file, loaded once with the app (ui/App.tsx), answers. The form is the guard's `trk`
   row's count of that very window (ui/guard.ts formsAtRisk, the Tracker's bridge trackerFormWindow); no count that asks →
   null, and the Tracker closes it at once, in the same turn, as before. Else the one helper's card (ui/discard.ts): its
   name the window's heading (ui/guard.ts discardName — "ST-02 details", "Edit poke-ball", "Flex settings"), still open while
   that window still reports this count, its box for Keep editing's caret.

   WHERE THE CARD STANDS (F1, F2): never inside the Tracker's page — its stylesheet dresses every button there as the
   Tracker's (tracker.css, `#page-tracker button`), so Discard and Keep editing would lose the card's own look (his D4346).
   The card is hung instead from a STAND-IN on the page's body, which ui/AskCard.tsx finds in no window and no page, so it
   draws the card on the body, above the Tracker's surround and windows:
   - "Edit details" and "Edit poke-ball" have no ✕ — his D3436 (152 A): the card "at the window's top right corner, where a ✕
     would be". The stand-in is 44px wide and no height, its right edge 8px in from the window's and its lower edge 39px
     under the window's top; AskCard's own rule (9px under the control, right edges together) then puts the card 8px in and
     48px down, as round three's picture 10 draws it;
   - the flex settings: laid exactly over its ✕ (the second Fable check's F2), so the card hangs from where the ✕ stands —
     the ✕ pressed (his D1626), and at Escape and a tap on the scrim, which press no control, that same ✕ (not in his
     words: READING D1628 — the fix round's item 7, Fable's F5).
   The stand-in shows nothing and takes no press; it is taken away as the question is answered. */
import { formsAtRisk, discardName, TRK_FORM_EL } from './guard'
import { askDiscard, discardStanding } from './discard'
import { setTrackerDiscardAsk, setTrackerCardStanding, trackerFormWindow } from '../tracker/role.js'

/* each form's own window on the page, or its row in Show All: the one its count came from (ui/guard.ts's one table; until 23 Dec 26 this file
   kept a second, and Export was missing from it) */
const winOf = (win: string): HTMLElement | null => (TRK_FORM_EL[win] ? document.querySelector<HTMLElement>(TRK_FORM_EL[win]!) : null)

/** the stand-in on the body: over `over` where given, else at the window's corner (F1); null with neither on the page */
function standIn(win: string, over: Element | null): HTMLElement | null {
  const r = over && over.isConnected ? over.getBoundingClientRect() : null
  const w = r ? null : winOf(win)?.getBoundingClientRect() ?? null
  if (!r && !w) return null
  const s = document.createElement('span')
  s.setAttribute('aria-hidden', 'true')
  s.setAttribute('data-trk-askat', win)
  const box = r ? { left: r.left, top: r.top, width: r.width, height: r.height } : { left: w!.right - 8 - 44, top: w!.top + 39, width: 44, height: 0 }
  Object.assign(s.style, {
    position: 'fixed', display: 'block', pointerEvents: 'none', visibility: 'hidden', margin: '0', padding: '0', border: '0',
    left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px',
  })
  document.body.appendChild(s)
  return s
}

/** the Tracker's ask: null — nothing to ask; else the card's answer, true for Discard */
export function trackerAsk(win: string, over: Element | null): Promise<boolean> | null {
  const risk = formsAtRisk([], row => row.id === 'trk').filter(f => trackerFormWindow(f.count) === win)
  if (!risk.length) return null
  /* (only once the question is coming: with something held it is not, and the list must not move: his D4980) */
  let at: HTMLElement | null = null
  const ready = () => { if (!over && win === 'showAllOpen') winOf(win)?.scrollIntoView?.({ block: 'nearest' }); return (at = standIn(win, over)) }
  const forms = risk.map(f => ({ name: discardName(f), open: () => trackerFormWindow(f.count) === win, el: () => winOf(win) }))
  const p = askDiscard({ forms, at: ready })
  const gone = () => { at?.remove() }
  p.then(gone, gone)
  return p
}
setTrackerDiscardAsk(trackerAsk)
/* any card standing, whichever press asked it — a door's as well as the Tracker's own: its Ctrl+Z and Delete stand aside
   under it (the fix round's item 1, chat 325 — Astra's finding 1; tracker/role.js trackerCardStanding) */
setTrackerCardStanding(() => discardStanding() != null)
