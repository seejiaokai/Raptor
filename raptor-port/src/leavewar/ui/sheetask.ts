/* "DISCARD WHAT YOU TYPED?" AT A LEAVE WAR WINDOW'S OWN WAYS OUT (G1-6a — his D3413 140 A: "✕ and Escape ask on every window
   as a tap outside does … Cancel never"; D3613 121 A: a tap outside a sheet that closes on it asks too; D3349: two or more
   boxes; the brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-6-brief.md, Revision 3, and its second Fable check
   …-g1-6b-brief-fable-check.md F1, F3, F4, F5). The few small pieces the window frame (Sheet.tsx) and the OIL tracker
   (OilTracker.tsx) share — each asks through the app's one helper (ui/discard.ts askDiscard), which counts nothing and
   closes nothing: the caller asks at its own way out, never inside the window's close (the first check's F3 — that close is
   also its Cancel's, its Save's and the doors' own). */
// eslint-disable-next-line react-doctor/no-flush-sync -- commit blur before counting and the close before a day can open or be pressed again. Neither action runs a View Transition.
import { flushSync } from 'react-dom'
import { askDiscard } from '../../ui/discard'
import { sheetFormName } from '../../ui/discard-names'
import { guardRow, countAsks, closeAsADoor, closeNamedForm, pageLostIds } from '../../ui/guard'
import { askDiscardAt, warSheetCounts, warSheetKeyOf, warSheetGoesAt, closeWarAll, closeWarPicked, warPickedOpen, whileLeavingBy, type WayOut, type FormCount, type GuardOpts } from '../../state/guard'

/** a Leave War window's count asks (two boxes, a file picked, or any change of the event window, D4992 — the guard's own threshold for its `lwsheet` row) */
export function sheetCountAsks(c: FormCount | null | undefined): boolean {
  const row = guardRow('lwsheet')
  return !!c && !!row && countAsks(row, c)
}

/** ask about one Leave War window: named by its head as a person sees it (the names table, ui/discard-names.ts — the
 *  second check's part 1b: not discardName, which traces a count back to its panel; the window has its panel in hand).
 *  A WINDOW OF TWO FORMS NAMES EACH THAT ASKS (G1-fix2 item 6 — the second reads' Fable F5, Astra 5, Opus F3; his D3442
 *  readings 13 and 16, D3413 144 A): where its count hands its forms apart (`parts` — the OIL tracker's award editor and
 *  credit bar), the card names each part whose own count asks, in the window's order (the editor first), by the one name
 *  rule a door's card uses (discard-names.ts sheetFormName) — the bar alone at risk is "OIL credits · Cinch", never the
 *  editor's "OIL tracker"; Keep editing finds each part's own place (`sel`). Discard still closes the whole window */
export function askSheet(panel: HTMLElement, at: HTMLElement | null, count?: FormCount | null): Promise<boolean> {
  const parts = (count?.parts ?? []).filter(p => sheetCountAsks(p))
  const forms = parts.length
    ? parts.map(p => ({ name: sheetFormName(panel, p.name), open: () => panel.isConnected, el: () => (p.sel ? panel.querySelector<HTMLElement>(p.sel) : null) ?? panel }))
    : [{ name: sheetFormName(panel), open: () => panel.isConnected, el: () => panel }]
  return askDiscard({ forms, at })
}

// D4240. Finish the panel's own close while its original dates still belong to this period.
const keepPicked = (way: WayOut): boolean => closeAsADoor(() => whileLeavingBy(way, () => closeWarPicked(flushSync)))

/** D4276. Commit before the day's handler or the document's bubble listener can see the panel again. */
export function closeForDay(close: () => boolean | void): boolean {
  return flushSync(() => whileLeavingBy('day', close)) !== false
}

/* A WAR SWITCH ASKS FIRST (G1-fix2 item 7 — the second reads' Opus F2): "Selected days" and the Required panel leave the grid
   and the page's bar working (D641, D642), and a press that puts another war on screen drops them, the page's own grid
   reading the war (Matrix.tsx). A bell line about the other war of his own squadron (sync.ts openWarAt — his D3349 names a
   bell line), the Period picker and a clash line of the other war (Chrome.tsx — presses on the page that close the panel, as
   a press that closes a sheet asks, D3613 121 A: THE COORDINATOR'S READING, put to him) ask "Discard what you typed?"
   first where a Leave War window would lose two boxes. `differs` — whether the press changes the war on screen; none, it
   goes at once. Keep editing: nothing (`go` never runs — a bell line stays unread). Discard: the Leave War windows closed
   as a door closes them, then `go`, its press carrying his answer (`pass.discard`). Fewer boxes: it goes, as before */
/* ONE PRESS, ONE QUESTION (G1-fix3 item 3 — the third reads' Fable F1, Opus F2; his D3436 "one press, one question", D3413
   144 A): `alsoPage` — the press changes the page too (a bell line pressed from another page, sync.ts openWarAt). The forms
   that page change loses are named on this same card beside the Leave War windows, so the page door, finding them in his
   answer (`a.named`, carried), asks nothing more and its closing closes them. Asked separately, the first card's Discard had
   already closed "Selected days" when the page door's second card was answered Keep editing — the press never made, the
   panel gone. Keep editing leaves both forms alone. When only the page's form asks, Discard still
   closes Selected days before changing periods, as it would if neither form asked. */
/* THE PRESS JUDGED BEFORE ANYTHING CLOSES (G1-fix4 item 1 — the fourth reads' security S2, Fable F1, Opus F1, and all three
   tidiness notes; his D3349: "Discard closes the form … and the press goes through"). Three rounds of reads found doors whose
   rights or validity check sat inside `go`, after the windows had already closed, so a Discard dropped the typing for a step
   that then never happened (an admin made a member while the card stood; a period made meanwhile over the same dates). So
   each caller hands its own `still` — is this press still one that would go through — and it is judged FIRST, before
   anything is asked (on the road with no card too), and AGAIN right after his answer, before anything closes: false —
   nothing closed, nothing done, no note (as the pick's own check is silent: state/pick.ts mayRead). The checks inside each
   `go` stay, as the belt. One options object, never bare booleans (the tidiness notes) */
export type DoorAsk = {
  /** the control pressed: the card hangs from it */
  at?: HTMLElement | null
  /** is the press still one that would go through — judged before the card and again after his answer, before anything
   *  closes; none — nothing that can change under the card would stop it (the roll-call in
   *  ui/msq-guard-discard-warswitch.test.tsx names why, for each caller) */
  still?: () => boolean
}
export type WarSwitchAsk = DoorAsk & {
  /** Only View chooses from a list. The bell, clash, Approvals and schedule use the link wording. */
  way?: 'period' | 'link'
  /** whether the press changes the war on screen — none, it goes at once */
  differs: boolean
  /** the press's own opts, carried to `go` with his answer */
  pass?: GuardOpts
  /** the press changes the page too: the forms that page change loses are named on the same card */
  alsoPage?: boolean
  /** said when his Discard finds the press no longer stands (`still` false after his answer, nothing closed) — a refusal
   *  that must say why (G1-fix5 item 4 — the fifth reads' Opus F4: a Create refused in silence reads as broken); none —
   *  silent, as the pick's own rights check is (a lost right, the clash line) */
  refused?: () => void
}
const stands = (still?: () => boolean): boolean => !still || still()
export function askWarSwitch(o: WarSwitchAsk, go: (pass: GuardOpts) => void): void {
  const { differs, at = null, pass = {}, alsoPage = false, still, refused, way = 'link' } = o
  if (!stands(still)) return
  const a = differs ? askDiscardAt(pass, alsoPage ? ['lwsheet', ...pageLostIds()] : ['lwsheet'], at ?? undefined) : null
  if (!a) {
    if (differs && !keepPicked(way)) return
    go(pass)
    return
  }
  void a.go.then(ok => {
    if (!ok) return
    if (!stands(still)) { refused?.(); return }
    if (a.named.includes('lwsheet')) {
      whileLeavingBy(way, () => closeAsADoor(() => closeNamedForm('lwsheet')))
      if (warPickedOpen()) return
    } else if (!keepPicked(way)) return
    go({ ...pass, discard: [...(pass.discard ?? []), ...a.named] })
  })
}

function sheetForm(c: FormCount) {
  const p = warSheetKeyOf(c)
  const el = p instanceof HTMLElement ? p : null
  return { name: sheetFormName(el, c.name), open: () => !!el?.isConnected, el: () => (c.sel ? el?.querySelector<HTMLElement>(c.sel) : null) ?? el }
}

// D4274. Only the picked panels close. Judge the admin right again before acting on Discard.
export function askPicked(o: DoorAsk & { at: HTMLElement }, go: () => void): void {
  if (!stands(o.still)) return
  const risk = warSheetCounts().filter(c => warSheetGoesAt(c) === 'restore' && sheetCountAsks(c))
  const leave = () => { if (keepPicked('open')) go() }
  if (!risk.length) { leave(); return }
  const forms = risk.map(sheetForm)
  void askDiscard({ forms, at: o.at }).then(ok => { if (ok && stands(o.still)) leave() })
}

/* THE OTHER LEAVE WAR WINDOWS, FROM ONE OF THEM (G1-fix3 item 4 — the third reads' Opus F1, Fable F2, Astra's claim; his
   D3349): the new-period window's Create puts the new period on screen, which drops "Selected days" and the Required panel,
   so before anything is made it asks about every OTHER Leave War window that would lose two boxes — its own count left out,
   Create being its Save. Each named as a door's card names it (sheetFormName). null — none asks: the caller goes on at once.
   Else his answer: Keep editing — false, nothing closed; Discard — those windows closed as a door closes them (their own
   close, the closing mode), `own` left open, then true. `still` (G1-fix4 item 1, above): judged first — false, a promise of
   false, nothing asked — and again after his Discard, before anything closes — false, nothing closed */
export function askOtherSheets(o: DoorAsk & { own: Element | null; at: HTMLElement }): Promise<boolean> | null {
  const { own, at, still } = o
  if (!stands(still)) return Promise.resolve(false)
  const risk = warSheetCounts().filter(c => warSheetKeyOf(c) !== own && sheetCountAsks(c))
  if (!risk.length) return keepPicked('create') ? null : Promise.resolve(false)
  const forms = risk.map(sheetForm)
  return askDiscard({ forms, at }).then(go => {
    if (!go || !stands(still)) return false
    return whileLeavingBy('create', () => closeAsADoor(() => closeWarAll(flushSync, own ?? undefined))) && !warPickedOpen()
  })
}

/* BLUR FIRST — FOR A PRESS, NEVER FOR ESCAPE (the survey's finding 1; the first check's F1 and F6; the builder's choice, put
   to him in the G1-6a report): on his iPhone a tap moves no focus and the browser sends no blur for a box taken off the page, so a box
   that saves only when left (Grades' names, the OIL tracker's "OIL lasts", a held bid's words) lost what was typed when its
   window closed by its ✕ or a tap outside — a desktop's click already leaves the box first. So at the head ✕ and a tap
   outside, the box holding the keys inside the window is left first, and what it saves is saved, before anything is counted
   or closed — exactly what a desktop's click does today, no more (the second check's F9: its own leave, never the doors'
   silent one). Escape never comes here: Escape abandons, as everywhere in the app. */
const TYPED_BOX = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
export function blurIn(panel: Element | null): void {
  if (typeof document === 'undefined' || !panel) return
  const a = document.activeElement as HTMLElement | null
  if (!a || a === document.body || !panel.contains(a) || typeof a.blur !== 'function' || !a.matches?.(TYPED_BOX)) return
  flushSync(() => a.blur())
}

/* WHAT A TAP OUTSIDE HANGS THE CARD FROM (the second check's F4 — his D3613 "the card at the control pressed, on a phone as
   on a desktop"; card 154 part 1, "right under … the day"): taken from the event the listener heard itself, never from the
   last press noted — (a) a grid day of the Leave War, the `td` itself, never the box inside it; (b) in the OIL tracker an
   award's own box or a name; (c) a control by ui/lastpress.ts's own list. Anything else — a scrim, bare page, a heading — is
   no control: null, and the caller hangs the card from the window's ✕ (or the stand-in, below). */
const PRESSABLE = 'button, [role="button"], a[href], [tabindex]:not([tabindex="-1"]), input, select, textarea'
const DAY = /^(cell|event|req|avail)-/
/** a day of the Leave War's grid a press landed in — the cells `gridclick.ts` closes the non-blocking panels on */
export function gridDay(t: EventTarget | null): HTMLElement | null {
  const el = t instanceof Element ? t : t instanceof Node ? t.parentElement : null
  const td = el?.closest<HTMLElement>('.mx td[data-testid]') ?? null
  return td && DAY.test(td.getAttribute('data-testid') ?? '') ? td : null
}
export function tappedControl(t: EventTarget | null): HTMLElement | null {
  const el = t instanceof Element ? t : t instanceof Node ? t.parentElement : null
  if (!el) return null
  return gridDay(el) ?? el.closest<HTMLElement>('.oil-e, [data-oilpick]') ?? el.closest<HTMLElement>(PRESSABLE)
}

/* THE HELD CLICK PRESSED AGAIN AFTER DISCARD (card 154 part 1 — "After Discard the tap does what it would have done"; G1-fix2
   item 4, the second reads' Opus F1, and the tidiness notes of all three: one helper for the OIL tracker's click-away and the
   grid's listener in Sheet.tsx, which each wrote it apart). What a mouse's click lands on is often a drawn icon inside a
   button (the OIL tracker's ⚙, its Range calendar) — an <svg>, which has no click() of its own: pressed so, it threw and
   the press was lost. Pressed again: the element itself where it is one of the page's own (as before), else the control
   around it, else a click sent to it as the browser sends one — never anything once it has left the page. `hold` is the
   caller's own "pass this one through" flag, set only while the press runs, so its listener lets it by. */
export function pressAgain(t: EventTarget | null, hold: (on: boolean) => void): void {
  const el = t instanceof Element ? t : t instanceof Node ? t.parentElement : null
  if (!el || !el.isConnected) return
  const again = el instanceof HTMLElement ? el : el.closest<HTMLElement>('button, [role="button"], a, label')
  hold(true)
  try {
    if (again) again.click()
    else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  } finally { hold(false) }
}

/* A STAND-IN FOR THE ✕ A FORM DOES NOT HAVE (the second check's F1; his D3436 152 A — "a window with no ✕ shows the question at
   its top right corner, where a ✕ would be"; his D3442 reading 13 — the credit bar "shows the question over its right end"):
   an empty span inside the form, out of the way of every press, as wide as the card (27-ask-card.css: min(320px, the
   screen less 16px)), its right edge 8px in from the form's right and its foot `below` px under the form's top; the card
   then hangs from it by its own rule (9px under it) — and, the span being the card's own width, the card's right edge is
   the span's whichever edge the card lines up with (it lines up left under a control in the left half of its window:
   the award editor on a desktop, measured) — 8px in and 48px down, as a window's ✕ card stands; at the screen's foot
   (the credit bar) the card goes above it by itself. Inside the form, so it follows a slide of the list (a span reaching
   past the form's left edge adds nothing a list can scroll to). A table drawn with a zoom scales the span with it, so
   its place is measured once and put right. Gone when the question is answered (the undo returned). */
export function standIn(form: HTMLElement, below: number): { el: HTMLElement; gone: () => void } {
  const el = document.createElement('span')
  el.setAttribute('aria-hidden', 'true')
  el.className = 'discard-standin'
  const W = Math.min(320, window.innerWidth - 16)   // the card's own width since his D4346 (300 before)
  const put = (k: number) => {
    el.style.cssText = `position:absolute;right:${8 / k}px;top:${below / k}px;width:${W / k}px;height:0;pointer-events:none`
  }
  /* positioned for the span only where the form is not already (the check: "check, do not assume") — put back after */
  const was = form.style.position
  const positioned = getComputedStyle(form).position !== 'static'
  if (!positioned) form.style.position = 'relative'
  put(1)
  form.appendChild(el)
  /* (a zoomed table: the span's right edge measured from the form's, against the 8px asked for) */
  const fr = form.getBoundingClientRect(), sr = el.getBoundingClientRect()
  const k = fr.width > 0 && sr.width > 0 ? sr.width / W : 1
  if (Math.abs(k - 1) > 0.01) put(k)
  return { el, gone: () => { el.remove(); if (!positioned) form.style.position = was } }
}
