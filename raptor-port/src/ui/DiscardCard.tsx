/* THE CARD "DISCARD WHAT YOU TYPED?" (G1-2: his D3349, D3364, D3413; the drawings of record — G1-0's
   docs/mock/2026-12-05-g1-discard-card/ and round two's docs/mock/2026-12-07-g1-round2/; the G1-2 brief's Fable check F1,
   F2, F6, F7, F9). Drawn from ui/discard.ts's standing question, once, at the app's top level.

   - WHERE: hanging from the control pressed (D3364, D1626), which stays on screen until the card is answered. Pressed
     inside a menu, the card is drawn INSIDE that menu's own wrapper and above its layer (F1; G1-0's drawing), so a press
     on it is a press inside the menu and the menu stays open under it — today the top bar's squadron menu (.sqm-wrap, 490);
     the ☰ menu's list and the bell's list join with their presses. Anywhere else, in the control's own window or page.
   - THE WORDS: his question; the form's name on the lighter second line, two joined by "·" (ui/discard-names.ts — new
     words, adjusted by a fresh Fable, D2441; wrapped, never cut: NamesLine below); Discard (the danger button, left), Keep editing (filled, right, holding the keys —
     the safe answer last).
   - THE LOOK: look A, "Panel" (his D3365), for this card alone (F7): AskCard's `look`. Every other question card keeps
     today's look until [QCARD-REDESIGN] makes look A the default — two looks stand until then.
   - THE KEYS: Escape = Keep editing, heard before any other Escape (the menus' own — it is the newest of the app's Escape
     list, ui/sheetfocus.ts escCloses); Enter presses the button that holds the keys (Keep editing, never Discard by
     default); Tab and Shift+Tab stay inside the card; a press off the card is Keep editing (AskCard, D3225).
   - KEEP EDITING (142 A; F2): the caret goes back to the box he typed or picked in last (ui/lastcaret.ts) where that box is
     in a form the card named; else the first box of the first form named (the brief's Revision 2 point 4 — ruled D3442, card 154's
     reading 3). The form is brought into view first when the box is out of view: its own part of Admin shown again where
     another part shows (ruled D3442, card 154's reading 1 — never another page), then scrolled, clear of everything pinned
     at the top (round two's 06A). All inside the press's own handler — never after a timer or a smooth scroll — so his
     iPhone raises its keyboard. */
import { useEffect, useLayoutEffect, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { requestAdminUsers, requestAdminSquadrons } from '../state/view'
import { notify } from '../state/store'
import { usersOutOfSight, squadronsOutOfSight } from './guard'
import { AskCard, eatAnswerTwin } from './AskCard'
import { useVersion } from './useStore'
import { discardStanding, discardStale, type DiscardStanding } from './discard'
import { oneName } from './discard-names'
import { lastCaret, caretBack } from './lastcaret'
import { escCloses } from './sheetfocus'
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

/* WHAT STAYS PINNED AT THE TOP while the page scrolls (the top bar, Admin's own strip of jumps on a phone): found by what
   lies at the top of the screen, never by name — round two's 06A found the strip covering the box when only the top bar
   was counted. The card's own menu (still open under it) and the form itself are never counted */
function pinnedOf(el: Element): HTMLElement | null {
  for (let e: Element | null = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    const p = getComputedStyle(e).position
    if (p === 'fixed' || p === 'sticky') return e as HTMLElement
  }
  return null
}
function pinnedBottom(form: HTMLElement, ignore: HTMLElement | null): number {
  if (typeof document.elementsFromPoint !== 'function') return 0
  const xs = [0.2, 0.5, 0.8].map(f => Math.round(window.innerWidth * f))
  let bottom = 0
  for (let y = 1; y < window.innerHeight / 2; y += 6) {
    let hit = false
    for (const x of xs) for (const el of document.elementsFromPoint(x, y)) {
      if (ignore?.contains(el) || form.contains(el)) continue
      const p = pinnedOf(el)
      if (!p || p.contains(form) || ignore?.contains(p)) continue
      bottom = Math.max(bottom, p.getBoundingClientRect().bottom)
      hit = true
    }
    if (!hit && y > bottom) break
  }
  return bottom
}
function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let e = el.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    const s = getComputedStyle(e)
    if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight) return e
  }
  return null
}
/** the form brought into view, only when the box is out of view — the form's top just under everything pinned (06A); a
 *  form taller than the screen, the box itself */
function bringIntoView(form: HTMLElement, box: HTMLElement, ignore: HTMLElement | null): void {
  const top = pinnedBottom(form, ignore) + 10
  const b = box.getBoundingClientRect()
  if (b.top >= top - 10 && b.bottom <= window.innerHeight) return
  const f = form.getBoundingClientRect()
  let dy = f.top - top
  if (b.bottom - dy > window.innerHeight) dy = b.top - top
  const sc = scrollerOf(form)
  if (sc) sc.scrollTop += dy
  else window.scrollBy({ top: dy, behavior: 'instant' as ScrollBehavior })
}
/** where the keys go back: the box typed in last, inside a form the card named; else the first box of the first form */
function caretBox(s: DiscardStanding): { box: HTMLElement; form: HTMLElement } | null {
  const last = lastCaret()
  const forms = s.forms.map(f => f.el()).filter((e): e is HTMLElement => !!e && e.isConnected)
  if (last) { const form = forms.find(f => f.contains(last.box)); if (form) return { box: last.box, form } }
  for (const form of forms) { const box = form.querySelector<HTMLElement>(TYPED); if (box) return { box, form } }
  return null
}

/** Keep editing: the form into view, the keys back in its box, then the answer — in the press's own handler */
function keepEditing(s: DiscardStanding): void {
  const to = caretBox(s)
  if (to) {
    /* THE ☰ MENU IT WAS ASKED FROM CLOSED FIRST (the fix round's item 3, chat 325 — Astra's finding 4; Keep editing closes the
       menu it was asked from, ruled D3442, card 154's reading 2): the menu holds the page still while open and, as it closes
       on the page and squadron it opened on, puts the page's old scroll back (Drawer.tsx). Closed after the form was brought
       into view, it scrolled the form out of sight again; closed here, committed at once, its old scroll is put back first
       and the form is brought into view after it. Every other way the menu closes is as before */
    if (DRAWER && s.at?.closest('#drawer')) flushSync(() => { setDrawer(false); notify() })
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
    bringIntoView(to.form, to.box, s.at?.closest<HTMLElement>(MENU_HOSTS) ?? null)
    caretBack(to.box)
  }
  /* (Keep editing closes the bell's list the question came from, the line left unread — ruled D3442, card 154's reading 2;
     the G1-2b brief's Fable check F5. The bar's menu and the ☰ menu are closed by their own press once it is answered) */
  if (s.at?.closest('.bell-list')) closeBellList()
  s.answer(false)
}
const cardOnPage = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-testid="discard-card"]')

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
  /* Escape: the newest entry of the app's Escape list while it stands, so no menu's Escape is reached first */
  useLayoutEffect(() => {
    if (!s) return
    return escCloses(cardOnPage, () => { const t = discardStanding(); if (t) keepEditing(t) })
  }, [s])
  /* NOTHING MOVES BEHIND IT BEFORE HIS ANSWER (G1-fix2 item 14 — the full check's C-G07(i) on a desktop and a phone, and W-E
     on the Tracker's Crew box; his D3349: Keep editing leaves him where he was, the form as it stood). The browser keeps its
     own text undo for the page: with the card standing, Ctrl+Z emptied the boxes behind it, the card still up, and Ctrl+Y or
     Ctrl+Shift+Z put back what had been undone. While the card stands those keys do nothing — Ctrl or Cmd with Z, Y, or Shift
     and Z — heard on the window first, so neither the browser nor any of the app's own key handlers acts on them; and an undo
     or redo the browser starts another way (a menu, an iPhone's shake) is refused as it begins. Every other key, the card's
     own buttons and Escape, Enter and Tab among them, is as before. (Armed as the card is drawn, before any key can land) */
  useLayoutEffect(() => {
    if (!s) return
    const keys = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return
      const k = e.key.toLowerCase()
      if (k !== 'z' && k !== 'y') return
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    const edits = (e: InputEvent) => { if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') e.preventDefault() }
    window.addEventListener('keydown', keys, true)
    window.addEventListener('beforeinput', edits, true)
    return () => {
      window.removeEventListener('keydown', keys, true)
      window.removeEventListener('beforeinput', edits, true)
    }
  }, [s])
  if (!s) return null
  /* (an answer pressed by a pointer: the second tap of the same double tap presses nothing that arrives under it — G1-fix2
     item 13, AskCard.tsx eatAnswerTwin; a press off the card is already eaten whole there) */
  const keep = () => { eatAnswerTwin(); keepEditing(s) }
  const go = () => { eatAnswerTwin(); s.answer(true) }
  /* Tab and Shift+Tab stay inside the card */
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key !== 'Tab') return
    const btns = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button')]
    if (!btns.length) return
    const i = btns.indexOf(document.activeElement as HTMLButtonElement)
    e.preventDefault()
    btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length]!.focus()
  }
  const host = s.at?.closest<HTMLElement>(MENU_HOSTS) ?? null
  const card = (
    <AskCard at={s.at} onCancel={keep} portal={!host} look="panel" testid="discard-card" label="Discard what you typed?"
      question="Discard what you typed?" sub={<NamesLine names={s.forms.map(f => f.name)} />} onKeyDown={onKeyDown}>
      <button type="button" className="abtn danger" data-testid="discard-go" onClick={go}>Discard</button>
      {/* eslint-disable-next-line react-doctor/no-autofocus -- the card opens only because a press asked it, and its safe answer holds the keys (every question card's rule: the safe one last, filled, holding the keyboard), so Enter never discards by default */}
      <button type="button" className="abtn primary" data-testid="discard-stay" autoFocus onClick={keep}>Keep editing</button>
    </AskCard>
  )
  return host ? createPortal(card, host) : card
}
