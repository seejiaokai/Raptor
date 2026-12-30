/* THE CARD "DISCARD WHAT YOU TYPED?" (G1-2: his D3349, D3613, D3413; the drawings of record — G1-0's
   docs/mock/2026-12-05-g1-discard-card/ and round two's docs/mock/2026-12-07-g1-round2/; the G1-2 brief's Fable check F1,
   F2, F6, F7, F9). Drawn from ui/discard.ts's standing question, once, at the app's top level.

   - WHERE: hanging from the control pressed (D3613, D1626), which stays on screen until the card is answered. Pressed
     inside a menu, the card is drawn INSIDE that menu's own wrapper and above its layer (F1; G1-0's drawing), so a press
     on it is a press inside the menu and the menu stays open under it — today the top bar's squadron menu (.sqm-wrap, 490);
     the ☰ menu's list and the bell's list join with their presses. Anywhere else, in the control's own window or page.
   - THE WORDS: his question; the form's name on the lighter second line, two joined by "·" (ui/discard-names.ts — new
     words, adjusted by a fresh Fable, D2441; wrapped, never cut: NamesLine below); Discard (the danger button, left), Keep editing (filled, right, holding the keys —
     the safe answer last).
   - THE LOOK: every question card's one style (his D4346; ui/scheduler/27-ask-card.css .ac-panel): this card has none of its own.
   - THE KEYS: Escape = Keep editing, heard before any other Escape (the menus' own — it is the newest of the app's Escape
     list, ui/sheetfocus.ts escCloses); Enter presses the button that holds the keys (Keep editing, never Discard by
     default); Tab and Shift+Tab stay inside the card; a press off the card is Keep editing (AskCard, D3225).
   - KEEP EDITING (142 A; F2): the caret goes back to the box he typed or picked in last (ui/lastcaret.ts) where that box is
     in a form the card named; else the first box of the first form named (the brief's Revision 2 point 4 — ruled D3442, card 154's
     reading 3). The form is brought into view first when the box is out of view: its own part of Admin shown again where
     another part shows (ruled D3442, card 154's reading 1 — never another page), then scrolled, clear of everything pinned
     at the top (round two's 06A). All inside the press's own handler — never after a timer or a smooth scroll — so his
     iPhone raises its keyboard. */
import { useEffect } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { requestAdminUsers, requestAdminSquadrons } from '../state/view'
import { notify } from '../state/store'
import { usersOutOfSight, squadronsOutOfSight } from './guard'
import { AskCard } from './AskCard'
import { useVersion } from './useStore'
import { discardStanding, discardStale } from './discard'
import { oneName } from './discard-names'
import { lastCaret, caretBack } from './lastcaret'
import { keptClear } from './kbscroll'
import { closeBellList } from './topstate'
import { bringForward } from './winorder'
import { DRAWER, setDrawer } from './pops'

/* the menus a card hangs INSIDE, above their own layer (F1) — 27-ask-card.css lifts a card drawn in each: the top bar's
   squadron menu; the ☰ menu's panel (G1-3 — Logout's card, round two's drawing 02, the phone: a host added, the helper's
   behaviour unchanged) */
/* …and the bell's list (G1-2b — card 154's 04a: the card under the line, the list open under it; a portal into the list, so a
   press on the card is a press inside it and the list's own press-outside closer leaves it) */
/* …and the ☰ menu's squadron list (G1-2b — card 154's 01: the nearest host is taken, so a row of that list hangs its card
   inside `.drawer-sqn`, whose own focus-leaving closer then never closes the list as the card takes the keys) */
const MENU_HOSTS = '.sqm-wrap, #drawer .drawer-sqn, #drawer .drawer-panel, .bell-list'
const TYPED = 'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [contenteditable]:not([contenteditable="false"])'

/* WHO SCROLLS WHAT, FOR WHICH FORM: one body (24 Dec 26; his D3413 142 A). It was asked of the FORM, answered with one scroller or
   none, and measured against the screen alone. That failed twice: the page was pulled up for a window fixed to the screen (walks W21,
   W27), and a Leave War window that is itself the box that scrolls was never moved, its Remarks left out of sight (the read of 24 Dec
   26). It is asked of the BOX he typed in, of every box that scrolls round it, innermost first, each against its OWN sight:

     the form                                      | scrolled by                 | in sight means                     | what moves
     on the page (Admin's rows)                    | the page                    | under all pinned at the top of the | the form's top to just under
                                                   |                             | screen, above its foot             | them; too tall, the box
     in a box that scrolls, on the page            | that box, then the page     | within the box, under what is      | the same, in each
                                                   |                             | stuck at its head; then as above   |
     a window fixed to the screen, nothing in it   | nobody                      | (not asked)                        | nothing, and never the page
     scrolling (the drag window)                   |                             |                                    |
     a fixed window that scrolls itself (the one-  | the window                  | within the window, under its own   | the box, by the shorter way;
     day window grown long, a Tracker window)      |                             | stuck head                         | never the page
     a fixed window with a box that scrolls in it  | that box (the window too,   | within that box, under what is     | the box (a form lying whole
     (a floating window's body, a dialog's box,    | where it scrolls as well)   | stuck at its head                  | in the box: by its top);
     the OIL tracker's list)                       |                             |                                    | never the page

   So the page is scrolled only where nothing round the box is fixed to the screen, and a box out of sight inside a window is brought
   back by that window's own scroll. A box that scrolls ends above the row of buttons stuck to its foot (the Input window's, a holiday's). */
type Scroller = HTMLElement | Window
/** every box that scrolls round `box`, innermost first, up to the window fixed to the screen; then the page, where none is */
function scrollersOf(box: HTMLElement): Scroller[] {
  const out: Scroller[] = []
  for (let e = box.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    const s = getComputedStyle(e)
    if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight) out.push(e)
    /* (a window fixed to the screen is not moved by the page's scroll: the page is never scrolled for a box in one) */
    if (s.position === 'fixed') return out
  }
  return [...out, window]
}
/* what stays put at the top of a scroller while it scrolls: of the page, whatever is fixed or stuck (the top bar, Admin's own strip of
   jumps on a phone); of a box, what is stuck to its head (a window's title strip, a list's heading rows; never a column stuck to its side) */
function pinnedOf(el: Element, within: HTMLElement | null): HTMLElement | null {
  for (let e: Element | null = el; e && e !== within && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    const s = getComputedStyle(e)
    if (within ? s.position === 'sticky' && s.top !== 'auto' : s.position === 'fixed' || s.position === 'sticky') return e as HTMLElement
  }
  return null
}
/** THE SIGHT A SCROLLER GIVES: from under everything pinned at its top to its foot. Found by what lies there, never by name: round two's
 *  06A found Admin's strip covering the box when only the top bar was counted. Never counted: the card's own menu (still open under it),
 *  whatever holds the box, and, where the scroller moves the form whole (`whole`), the form itself */
function sightOf(sc: Scroller, form: HTMLElement, box: HTMLElement, ignore: HTMLElement | null): { top: number; foot: number; whole: boolean } {
  const own = sc instanceof HTMLElement ? sc : null, r = own ? own.getBoundingClientRect() : null
  const head = own && r ? r.top + own.clientTop : 0, high = own ? own.clientHeight : window.innerHeight
  const whole = !own || (own !== form && own.contains(form))
  /* WHAT REACHES THE FOOT IS NOT PINNED AT THE TOP (walk W27, 24 Dec 26): nothing can be brought clear below it. A window's own shade is
     such a thing, fixed over the whole screen and drawn beside the window, not round it: counted, it put every box of the one-day window
     "out of view", and Keep editing pulled the page up 243 pixels */
  const end = own ? head + high : document.documentElement.clientHeight || window.innerHeight
  let bottom = head
  if (typeof document.elementsFromPoint === 'function') {
    /* THE PAGE IS ASKED ACROSS THE FORM'S OWN COLUMNS (25 Dec 26, the look of the redesign): what is pinned beside a form covers none of it.
       Asked across the whole screen, Admin's column of sections, which stays put at the page's side, was taken to lie over the form
       wherever a place fell on it (a window 1229 wide): all down to its foot, 286 of 420, was "out of sight", so a box in plain sight
       was moved (against 142 A) and a name line stood 135 lower than it need. (A form with no width, not drawn: the screen's, as before) */
    const fr = own ? null : form.getBoundingClientRect()
    const across = r ?? (fr && fr.width > 0 ? fr : { left: 0, width: window.innerWidth })
    const xs = [0.2, 0.5, 0.8].map(f => Math.round(across.left + across.width * f))
    for (let y = head + 1; y < head + high / 2; y += 6) {
      let hit = false
      for (const x of xs) for (const el of document.elementsFromPoint(x, y)) {
        if (ignore?.contains(el) || (whole && form.contains(el)) || (own && (el === own || !own.contains(el)))) continue
        const p = pinnedOf(el, own)
        /* (a question card goes with its answer, so it is never something pinned: this one still stands while the page is measured) */
        if (!p || p.contains(box) || ignore?.contains(p) || p.matches('.askcard')) continue
        const pb = p.getBoundingClientRect().bottom
        if (Math.ceil(pb) >= end) continue
        bottom = Math.max(bottom, pb)
        hit = true
      }
      if (!hit && y > bottom) break
    }
  }
  /* WHAT IS STUCK TO A BOX'S FOOT COVERS IT TOO (24 Dec 26): Remarks brought "10 above the foot" stood behind Delete / Cancel / Save. How much
     is asked of kbscroll.ts keptClear, never measured again here: the keyboard's lift goes by the same answer, so the two can never put one
     box in two places. The page keeps its whole foot */
  return { top: bottom, foot: head + high - (own ? keptClear(own).bottom : 0), whole }
}
/** the box brought into sight, only where it is out of it, by each scroller round it in turn. A form the scroller moves whole: its top
 *  just under everything pinned (06A), and the box itself where the form is too tall. A form that holds the scroller, or is it: the box,
 *  by the shorter way.
 *
 *  THE SIGHT IS READ AGAIN WHERE THE MOVE LEFT THE PAGE (25 Dec 26, the walk's R2-4; his D3413 142 A). What is pinned is found by what lies
 *  at the scroller's top as it stands, and a part that sticks only once the page has moved is not there yet: with Admin → Users' list at
 *  its top the search row stands at rest under the page's heading, so the top bar alone was counted, the row's name line was sent to just
 *  under the bar, and the search row, pinned by that very move, covered it (on a phone the top of his box too). No guess at what will pin
 *  is made: the move is made, the sight is read again, and where it is no longer the sight the move was aimed by, the move is aimed again
 *  by the new one. All of it inside the press, before the browser draws: one move to the eye (D991), and the keys still his iPhone's */
const LOOKS = 3
function bringIntoView(form: HTMLElement, box: HTMLElement, ignore: HTMLElement | null): void {
  for (const sc of scrollersOf(box)) {
    const own = sc instanceof HTMLElement ? sc : null
    const at = (): number => (own ? own.scrollTop : window.scrollY)
    let aimed: { top: number; foot: number } | null = null
    for (let look = 0; look < LOOKS; look++) {
      const { top, foot, whole } = sightOf(sc, form, box, ignore), aim = top + 10
      /* (the sight the last move was aimed by still stands: the move was right) */
      if (aimed && Math.abs(top - aimed.top) < 1 && Math.abs(foot - aimed.foot) < 1) break
      const b = box.getBoundingClientRect()
      /* nothing moves while the box is in sight (142 A); a form moved whole is, after its move, asked for its first line instead */
      if (b.top >= top && b.bottom <= foot && !(aimed && whole)) break
      /* WHERE THE SIGHT IS HARDLY TALLER THAN HIS BOX, WHAT IS LEFT IS SHARED (the walk of 29 Dec 26): on a phone on its side 50 stood clear above what the Holidays
         form says, and 10 kept above a box of 42 put its foot 2 under the words. With 20 to spare or more it is the 10 it was */
      const boxAim = top + Math.max(0, Math.min(10, (foot - top - b.height) / 2))
      let dy: number
      if (whole) {
        dy = form.getBoundingClientRect().top - aim
        if (b.bottom - dy > foot) dy = b.top - boxAim
      } else dy = b.top < top ? b.top - boxAim : Math.min(b.bottom - foot + 10, b.top - boxAim)
      const was = at()
      if (own) own.scrollTop += dy
      else window.scrollBy({ top: dy, behavior: 'instant' as ScrollBehavior })
      /* (at its end, or not a scroller that answers: nothing more to read) */
      if (at() === was) break
      aimed = { top, foot }
    }
  }
}
/** where the keys go back: the box typed in last, inside a form the card named; else the first box of the first form. A form with nothing to type
 *  in ("Every Monday", buttons and dates alone): its first row of choices, at the one that is lit */
function caretBox(els: readonly (HTMLElement | null)[]): { box: HTMLElement; form: HTMLElement } | null {
  const last = lastCaret()
  const forms = els.filter((e): e is HTMLElement => !!e && e.isConnected)
  if (last) { const form = forms.find(f => f.contains(last.box)); if (form) return { box: last.box, form } }
  for (const form of forms) { const box = form.querySelector<HTMLElement>(TYPED) ?? form.querySelector<HTMLElement>('[aria-pressed="true"]'); if (box) return { box, form } }
  return null
}

/** KEEP EDITING, WHATEVER QUESTION ASKED: the form into view, the keys back in its box, in the press's own handler, before the question goes.
 *  `forms`: their own boxes on the page, the first the one meant where he typed in none. `at`: the control the question hangs from. This
 *  card's, and the Input window's own two questions' (InputWindow.tsx), which left the box out of sight and the keys on the cross */
// eslint-disable-next-line react-doctor/only-export-components -- the one body of "Keep editing", beside the card it was made for and the measuring only it uses; the Input window's own two questions call it too
export function backToHisBox(forms: readonly (HTMLElement | null)[], at: HTMLElement | null): void {
  const to = caretBox(forms)
  if (to) {
    /* THE ☰ MENU IT WAS ASKED FROM CLOSED FIRST (the fix round's item 3, chat 325 — Astra's finding 4; Keep editing closes the
       menu it was asked from, ruled D3442, card 154's reading 2): the menu holds the page still while open and, as it closes
       on the page and squadron it opened on, puts the page's old scroll back (Drawer.tsx). Closed after the form was brought
       into view, it scrolled the form out of sight again; closed here, committed at once, its old scroll is put back first
       and the form is brought into view after it. Every other way the menu closes is as before */
    if (DRAWER && at?.closest('#drawer')) flushSync(() => { setDrawer(false); notify() })
    /* THE FORM'S OWN PART OF ADMIN SHOWN FIRST (ruled D3442, card 154's reading 1 — Keep editing brings Users back into view
       with the cursor in his box when he had moved to Squadrons, "on another part of Admin too"; the G1-2b brief's Fable check
       F8): both lists stay mounted while another section shows, so the form keeps its words; Admin takes one outside request
       for its section (state/view.ts), committed at once so the box can be measured and take the keys in this same press.
       Read by the guard's own section report, so his iPhone's "‹ back to the list of sections" is caught too. Never another
       page: both are true only while Admin is mounted */
    const sec = to.form.closest('#admUsers, #admSquadrons')
    if (sec?.id === 'admUsers' && usersOutOfSight()) flushSync(() => { requestAdminUsers(false); notify() })
    else if (sec?.id === 'admSquadrons' && squadronsOutOfSight()) flushSync(() => { requestAdminSquadrons(); notify() })
    /* THE FORM'S OWN FLOATING WINDOW BROUGHT IN FRONT (the fix round's item 2, chat 325 — Astra's finding 3; his D3413 142 A):
       giving a box the keys brings no window forward (only a press on it does), so a settings window under the Calendar it
       opened kept the keys hidden under it — on a phone the Calendar fills the screen. Brought forward by the windows' own
       order (winorder.ts bringForward, a no-op when it is in front already), committed at once, before it is measured */
    const win = to.form.closest<HTMLElement>('.floatwin[data-winid]')?.getAttribute('data-winid')
    if (win) flushSync(() => { bringForward(win) })
    bringIntoView(to.form, to.box, at?.closest<HTMLElement>(MENU_HOSTS) ?? null)
    caretBack(to.box)
  }
  /* (Keep editing closes the bell's list the question came from, the line left unread — ruled D3442, card 154's reading 2;
     the G1-2b brief's Fable check F5. The bar's menu and the ☰ menu are closed by their own press once it is answered) */
  if (at?.closest('.bell-list')) closeBellList()
}

/* THE SECOND LINE, WRAPPED, NEVER CUT (a fresh Fable's read of the names — docs/superpowers/briefs/
   2026-12-08-msq-guard-g1-2a-names-fable.md, "A long name at 300px"): the name is the only reason the line is there, so no
   "…". Each name is a piece of its own (27-ask-card.css .askcard-sub .dn), so the line breaks between names first and a
   name holds together where it fits on a line by itself; the " ·" sits at the end of the name before it, held to it
   (.dn-sep), never at the start of the next line; a name longer than the line breaks at its spaces, a word with no space
   anywhere. The words read as one line, "A · B" (discard-names.ts discardLine). */
function NamesLine({ names }: { names: readonly string[] }) {
  /* (a key by the name and how many of that name came before it: two forms may share a name) */
  const seen = new Map<string, number>()
  const keyed = names.map(n => { const k = seen.get(n) ?? 0; seen.set(n, k + 1); return { n, key: `${n}#${k}` } })
  return (<>
    {keyed.map(({ n, key }, i) => (
      <span key={key} className="dn">{n.startsWith('⁣') ? n.slice(1) : oneName(n)}{i < keyed.length - 1 ? <span className="dn-sep"> ·</span> : null}</span>
    )).flatMap((el, i) => (i ? [' ', el] : [el]))}
  </>)
}

export function DiscardCard() {
  useVersion()
  const s = discardStanding()
  /* read again on every change of the store: no longer standing for what it asked → Keep editing, dropped (ui/discard.ts) */
  useEffect(() => { if (s && discardStale()) s.answer(false) })
  /* (Escape is Keep editing: every question card's own, AskCard.tsx useQuestion) */
  /* NOTHING MOVES BEHIND IT BEFORE HIS ANSWER (G1-fix2 item 14): the text-undo keys are held while the card stands — since
     G1-fix3 item 6 by the card itself, as every question card holds them (AskCard.tsx useNoTextUndoBehind) */
  if (!s) return null
  /* (an answer pressed by a pointer: the second tap of the same double tap presses nothing that arrives under it — G1-fix2
     item 13, and every question card's since 23 Dec 26, AskCard.tsx eatAnswerTwin; a press off the card is already eaten whole there) */
  const keep = () => { backToHisBox(s.forms.map(f => f.el()), s.at); s.answer(false) }
  const go = () => s.answer(true)
  const host = s.at?.closest<HTMLElement>(MENU_HOSTS) ?? null
  const card = (
    <AskCard at={s.at} onCancel={keep} portal={!host} testid="discard-card" label="Discard what you typed?"
      question="Discard what you typed?" sub={<NamesLine names={s.forms.map(f => f.name)} />}>
      <button type="button" className="abtn danger" data-testid="discard-go" onClick={go}>Discard</button>
      <button type="button" className="abtn primary" data-testid="discard-stay" onClick={keep}>Keep editing</button>
    </AskCard>
  )
  return host ? createPortal(card, host) : card
}
