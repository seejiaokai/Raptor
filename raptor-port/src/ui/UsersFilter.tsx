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
     D4811, 30 Dec 26: this panel alone, the search box and the top bar too): it is eaten as a press off a question card
     is, and for half a second after it so is a press at the same spot, so what he pressed needs a later press of its own.
   - The line over the list: "Showing 1 of 61 · Clear" — Clear takes every tick off. */
import { eatPress, onQuestionInFront } from './AskCard'
import { eatPressesThere, eatSecondPress } from './stoodthere'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { escCloses } from './sheetfocus'
import { screenBox } from './kbscroll'
import {
  SEAT_TICKS, ROLE_TICKS, roleWord, filterCount, toggleTick, NO_FILTER, type UsersFilter, type FilterGroup,
} from './usersfilter-model'

/* the panel's name in the Escape list: an opened row on the page asks it to answer first ((p), his D2396) */
export const FILTER_ESC = 'accFilterPanel'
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
  /* (the second half of the press that shut it presses nothing the panel covered, where that was its button, and nothing at all, beside it:
     ui/stoodthere.ts. The right button's has no second half here. A press on a question raised in front by the keys is that question's. Heard on the
     window, before anything on the page, the top bar's own among it) */
  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => {
      const t = e.target, el = panel.current
      if (e.isPrimary === false || !el || !(t instanceof Element) || wrap.current?.contains(t)) return
      if (!onQuestionInFront(t, el)) eatPress(e, e.button === 2 ? undefined : eatPressesThere)
      if (el.contains(document.activeElement)) btn.current?.focus({ preventScroll: true })
      setOpen(false)
    }
    const off = escCloses(() => panel.current, () => { setOpen(false); btn.current?.focus() }, btn.current, { id: FILTER_ESC })
    window.addEventListener('pointerdown', outside, true)
    return () => { window.removeEventListener('pointerdown', outside, true); off() }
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
