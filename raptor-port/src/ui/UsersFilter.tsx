/* ADMIN → USERS — THE FILTER BUTTON, ITS PANEL AND THE LINE OVER THE LIST (his D2335, D2307: built as drawn on 22 Nov —
   docs/mock/2026-11-22-msq-b1-screens/redraw-pieces.mjs `filterBtn`, pictures nfa, nfb, nfc, nfd; f5c-p for eight
   squadrons; D2306 the Role tick "Plans 149"). What each tick keeps, the count and the line's words:
   ui/usersfilter-model.ts.
   - The button: the app's own .abtn with a line funnel in the search box's stroke, "Filter", as tall as the search box
     beside it, on or off; while anything is ticked it looks switched on, in the app's own recipe (.fchip.on, the Logic
     page's filter): pale blue, blue words and funnel, blue border, with its count ("Filter · 2") (his D2401, narrowing
     D2335's primary look, which read as a button to press; the drawing docs/mock/2026-11-24-msq-new-words/filter-look/).
   - The panel, under the button over the list: a group a row of tick chips in Edit Schedule's chip look (.fchip / .on,
     "✓ " on a ticked one) — Seat, CAT, Role; "Clear all" at its foot. (A master admin's Squadron group is retired —
     his D2654 E8: every page shows the other squadrons folded, for everyone — drawn without it, s2-21-*-master-top.)
   - A click-open popup closes on a press outside it (the standing rule, 4 Sep 26) and on Escape, the keys back on the
     button (the design guide §2); a tick keeps it open, so several can be set at once. THAT PRESS ONLY CLOSES IT (his
     D4812, 30 Dec 26: this panel alone, the search box and the top bar too): it is eaten as a press off a question card
     is, and for half a second after it so is a press at the same spot, so what he pressed needs a later press of its own.
   - The line over the list: "Showing 1 of 61 · Clear" — Clear takes every tick off. */
import { eatPress, onQuestionInFront } from './AskCard'
import { eatSecondPress } from './stoodthere'
import { noClick, pressNow, pressOf, pressesBefore, pressesOn, refuse, type Press } from './presses'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { escCloses } from './sheetfocus'
import { screenBox } from './kbscroll'
import {
  SEAT_TICKS, ROLE_TICKS, roleWord, filterCount, toggleTick, NO_FILTER, type UsersFilter, type FilterGroup,
} from './usersfilter-model'

/* the panel's name in the Escape list: an opened row on the page asks it to answer first ((p), his D2396) */
export const FILTER_ESC = 'accFilterPanel'

/* FOR HALF A SECOND AFTER A PRESS BESIDE THE OPEN PANEL HAS SHUT IT, ITS SPOT PRESSES NOTHING (his D4812). ONE FACT, KEPT ON THE PRESS ITSELF: `shut`
   marks, in the app's one record of presses (ui/presses.ts), each press that shut the panel so. Nothing else is kept: no listener that lives for the half
   second, no timer, no place of its own. Every press that goes down while Users is on his screen is asked of the record (`shutHere`): is it by the same
   kind of pointer and the same button as a marked press, within 24 px of where that one went down, and no later than half a second after that one's own
   let-go? The record stamps a let-go by its own pointer's lift alone, so no other finger, button or guard can lose it or put it off.
   WHY SO (a Fable's redesign, 30 Dec 26, after four mends): the half second was three listeners handed on by one another, each in a place shared with
   the page's other guards: the eating of the closing press told its let-go, that armed the app's one second-press guard, and that ate the next press.
   Whatever ended, took over or came before any one of them was a road by which a press got through or was lost: another finger's press before the
   let-go, a press elsewhere that armed a guard of its own, the panel opened again and listening after the guard.
   IT ENDS by time alone, asked of the press; or by a key pressed after that press went down (not a held key's repeat): a mark holds only while as many
   keys have been pressed as when it was made. It never starts where the browser took the press for a scroll (the record forgets that press whole), for
   the right button, or for a press on a question in front. A let-go the page never heard: only a press within half a second of its going DOWN is surely
   inside it, and is held back. */
const HALF_MS = 500, SPOT_PX = 24
/* each press that shut the panel, and how many keys had been pressed by then */
const shut = new WeakMap<Press, number>()
let keys = 0
if (typeof window !== 'undefined') window.addEventListener('keydown', e => { if (!e.repeat) keys++ }, true)
/* does `e` go down on the spot, and inside the half second, of a press that shut the panel? */
const shutHere = (e: PointerEvent): boolean => {
  const now = pressOf(e)
  return !!now && pressesBefore(now).some(p => shut.get(p) === keys && p.kind === now.kind && p.button === now.button
    && now.down - (p.up ?? p.down) <= HALF_MS && Math.hypot(now.x - p.x, now.y - p.y) < SPOT_PX)
}
function Funnel() {
  return (
    <svg className="od-funnel" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"><path d="M3 5h18l-7 8v6l-4 2v-8z" /></svg>
  )
}
function Chips(p: { g: FilterGroup; label: string; opts: { v: string; l: string }[]; f: UsersFilter; onChange: (f: UsersFilter) => void }) {
  const ticked = new Set<string>(p.f[p.g])
  return (
    <div className="od-fgrp" data-fgroup={p.g} role="group" aria-label={p.label}>
      <span className="mfield-lbl">{p.label}</span>
      <div className="od-fchips">
        {p.opts.map(o => {
          const on = ticked.has(o.v)
          return (
            <button key={o.v} type="button" className={'fchip' + (on ? ' on' : '')} aria-pressed={on} data-ftick={`${p.g}:${o.v}`}
              onClick={() => p.onChange(toggleTick(p.f, p.g, o.v))}>{on ? '✓ ' : ''}{o.l}</button>
          )
        })}
      </div>
    </div>
  )
}

/* `unit` — the page's squadron ("Plans 149"); `cats` — the CAT chips (the CATs held by everyone the filter governs);
   `away` — Users is off his screen (another part of Admin, reached by the keys): the panel shuts with it, its ticks kept */
export function UsersFilterBox(p: { f: UsersFilter; onChange: (f: UsersFilter) => void; unit: string; cats: string[]; away?: boolean }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null)
  if (open && p.away) setOpen(false)
  useEffect(() => {
    if (!open) return
    return escCloses(() => panel.current, () => { setOpen(false); btn.current?.focus() }, btn.current, { id: FILTER_ESC })
  }, [open])
  /* BOTH HALVES OF THE RULE, ASKED OF EVERY PRESS IN ONE PLACE, while Users is on his screen: so neither can come before the other or be left out.
     `beside`: the panel is open and the press is outside it: it shuts the panel. `first`: it is on a spot that presses nothing yet (above). Either way
     it is eaten whole; a press beside starts a half second of its own, but the right button's. (A press on a question raised in front by the keys is that
     question's: it shuts the panel and is heard. Heard on the window, before anything on the page, the top bar's own among it; a press on a spot that
     presses nothing goes no further on the window either, so a card or a window come up since never takes it for a press off it. A tap
     made elsewhere whose click comes late, while a press is being eaten, may be lost: his 3A, AskCard.tsx swallowRest.) The second half of a press on the BUTTON
     that shut it presses nothing the panel covered: ui/stoodthere.ts, below */
  useEffect(() => {
    if (p.away) return
    const press = (e: PointerEvent) => {
      const t = e.target, el = panel.current
      if (e.isPrimary === false || !(t instanceof Element)) return
      const beside = !!el && !wrap.current?.contains(t), first = shutHere(e)
      if (beside) {
        if (el.contains(document.activeElement)) btn.current?.focus({ preventScroll: true })
        setOpen(false)
      }
      if (first) e.stopImmediatePropagation()
      else if (!beside || onQuestionInFront(t, el)) return
      eatPress(e)
      const now = pressOf(e)
      /* (a pen keeps one number and clicks though its down was refused: its older press, still owed a click, a greyed control's say, would be given this
         one's, and with a finger gone down since nobody was left to eat it. So the older ones go with it, refused, and owed none) */
      if (now?.kind === 'pen') for (const q of pressesBefore(now)) if (q.kind === 'pen' && q.id === now.id) { noClick(q); refuse(q) }
      if (beside && now && e.button !== 2) shut.set(now, keys)
    }
    window.addEventListener('pointerdown', press, true)
    return () => window.removeEventListener('pointerdown', press, true)
  }, [p.away])
  /* WHAT WAS PRESSED ON THE OPEN PANEL, OR ON ITS BUTTON, GOES WITH THE PANEL (30 Dec 26). On a busy phone a tick's click is heard after the press that
     shut the panel, and the phone hands it to what the panel covered: "Suspend" suspended a man. So as the panel goes, by whatever takes it (a press
     beside it, one on a question in front, Escape, another part of Admin, another page), each press on record that went down on it is refused by its
     number (ui/presses.ts): its click reaches nothing, however late and whatever is pressed meanwhile. A press on the button is one of them, for its
     click would open the panel again; but not where the button's own press shut it: pressed twice it opens again, as ever, and what a second press may
     do then ui/stoodthere.ts says. In the cleanup of a layout effect: it runs as the panel leaves the page, before any click can be heard without it */
  useLayoutEffect(() => {
    const box = wrap.current, b = btn.current
    if (!open || !box || !b) return
    return () => {
      const byButton = !!pressNow()?.path.includes(b)
      for (const q of pressesOn(box)) if (!byButton || !q.path.includes(b)) refuse(q)
    }
  }, [open])
  /* THE PANEL NO TALLER THAN THE ROOM UNDER ITS OWN TOP (S2's step U6, Pass C2 — its brief's R8; [MSQ-S2-FILTER-CLIPPED];
     the coordinator's answer of 3 Dec 26: "a panel's last tick and 'Clear all' must be reachable without scrolling the page
     under it"): the search row it hangs from is pinned under the top bar (his D3102; the phone's rows, Pass C2), so the page
     cannot carry the panel's foot up into sight. Its height is held to the room from its own top to the foot of what he
     can see — the keys up included (the visual viewport) — 8 clear, and it scrolls inside itself; measured as it opens and
     again, a frame at most, as the page scrolls (the row sliding up until it sticks), the window turns or the keys come and
     go. The stylesheet's cap (postout.css) is the same room once the row is stuck.
     THE FOOT IN THE PANEL'S OWN MEASURE (U6 fix round 3 — Astra's read, finding 6): his iPhone, with the keys up and the
     screen panned, gives every box's place from the VISIBLE top, so the visible foot read as the pan plus the visible
     height (a layout-measure figure) left the panel 184 too tall, its foot under the keys. The app's own reading of the
     visible screen in the measure boxes are given in (kbscroll.ts screenBox) — the same figure wherever nothing pans. */
  useLayoutEffect(() => {
    const el = panel.current
    if (!open || !el) return
    let raf = 0
    const fit = () => {
      raf = 0
      const vv = window.visualViewport, foot = vv ? screenBox(vv).bottom : window.innerHeight
      el.style.maxHeight = `${Math.max(0, Math.floor(foot - el.getBoundingClientRect().top - 8))}px`
    }
    const soon = () => { if (!raf) raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(fit) : window.setTimeout(fit, 16) }
    fit()
    const vv = window.visualViewport
    window.addEventListener('scroll', soon, { passive: true }); window.addEventListener('resize', soon)
    vv?.addEventListener('resize', soon); vv?.addEventListener('scroll', soon)
    return () => {
      if (raf) { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); clearTimeout(raf) }
      window.removeEventListener('scroll', soon); window.removeEventListener('resize', soon)
      vv?.removeEventListener('resize', soon); vv?.removeEventListener('scroll', soon)
    }
  }, [open])
  const n = filterCount(p.f)
  return (
    <div className="od-fwrap" ref={wrap}>
      <button type="button" className={'abtn od-fbtn' + (n ? ' on' : '')} id="accFilter" ref={btn}
        aria-haspopup="true" aria-expanded={open} aria-controls="accFilterPanel" onClick={() => { if (open) eatSecondPress(el => !!btn.current?.contains(el)); setOpen(o => !o) }}>
        <Funnel />{n ? `Filter · ${n}` : 'Filter'}
      </button>
      {open && (
        <div className="od-fpanel" id="accFilterPanel" ref={panel} role="group" aria-label="Filter">
          <Chips g="seat" label="Seat" f={p.f} onChange={p.onChange} opts={SEAT_TICKS.map(v => ({ v, l: v }))} />
          <Chips g="cat" label="CAT" f={p.f} onChange={p.onChange} opts={p.cats.map(v => ({ v, l: v }))} />
          <Chips g="role" label="Role" f={p.f} onChange={p.onChange} opts={ROLE_TICKS.map(v => ({ v, l: roleWord(v, p.unit) }))} />
          <div className="od-ffoot">
            <button type="button" className="abtn" id="accFilterClear" onClick={() => p.onChange(NO_FILTER)}>Clear all</button>
          </div>
        </div>
      )}
    </div>
  )
}

/* "Showing 1 of 61 · Clear" — so a short list never looks like missing people (picture nfd) */
export function ShowingLine(p: { words: string; onClear: () => void }) {
  return (
    <p className="adm-note od-showing" id="accShowing">
      {p.words}{' · '}<button type="button" className="od-clear" id="accShowingClear" onClick={p.onClear}>Clear</button>
    </p>
  )
}
