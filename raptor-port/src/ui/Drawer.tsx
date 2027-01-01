/* The mobile drawer — burger menu, page nav (admin-gated Edit tab),
   the account and logout, markup 1:1 with the reference. The View-as chips are GONE
   ([ACCOUNTS], D166 (3), 26 Sep 26): signing in makes you your own callsign, and the Account
   row names him; under it, for a real admin, the switch to the member view and back
   (#drawerRole — D292, 27 Sep 26, [POST-OUT-OUTCOMES]; the old role toggle's successor). Open/close is
   the DRAWER flag in pops.ts; every action closes the drawer, as the
   reference's handlers all end with classList.remove('open'). */
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { PEOPLE } from '../engine/people'
import { UNIT } from '../engine/unitview'
import { isAdmin, me, maySwitchViewHere, viewOnlyPick, menuSquadrons, pageOffered } from '../state/perms'
import { pickSquadron, pickWillAsk, pickRefused } from '../state/pick'
import { sqnNum } from './export'
import { TalonMark } from './icons'
import { SquadronRows } from './SquadronMenu'
import { canEditSched } from '../state/auth'
import { waitingCount } from '../state/accounts'
import { CURPAGE } from '../state/view'
import { notify, setPage, switchRoleView } from '../state/store'
import { logOut } from './logout'
import { discardIn, discardStanding } from './discard'
import { DRAWER, setDrawer } from './pops'
import { useVersion } from './useStore'
import { clickedOutside } from './outside'
import { escCloses, keysBack, keysNow } from './sheetfocus'
import { saveRefused } from '../storage/savewait'

export function Drawer() {
  useVersion()
  const admin = isAdmin()
  const mine = me()
  const mineCs = mine && PEOPLE[mine] ? PEOPLE[mine].cs : ''
  const waiting = admin ? waitingCount() : 0
  const items: [string, string, boolean][] = [
    /* Edit Schedule is the schedule in view's, as the top bar's tab (Shell.tsx — the second-half plan §2 item 3):
       a View holder of 149 with 149 picked is not offered it (the walk's F1, 23 Nov 26) */
    ['editsched', 'Edit Schedule', canEditSched()], ['viewsched', 'View-only Sched', true],
    ['inputs', 'Inputs', true], ['quals', 'Quals', true], ['logic', 'Logic', true],
    ['leavewar', 'Leave War', true],
    ['tracker', 'Tracker', true],
    /* Help for everyone (owner, 25 Aug 26), then Admin last, always
       (owner, 23 Aug 26) — same order as the topnav */
    ['help', 'Help', true],
    ['admin', 'Admin', !!admin],
  ]
  /* A CLICK BESIDE THE MENU, OR A PAGE CHOSEN IN IT, GIVES THE KEYS BACK TO WHAT OPENED IT, AS ESCAPE DOES (the walks of 25 Dec 26): the grey takes
     none, and the line chosen goes with the menu, so they were on nothing. The grey covers the whole screen, so the click presses no control under
     it; a control that has the keys by then keeps them (keysBack), and a new page that takes them for itself does so after, as it is drawn */
  const opener = useRef<HTMLElement | null>(null)
  const closeToOpener = () => { setDrawer(false); notify(); keysBack(() => opener.current, document.getElementById('drawer')) }
  /* THE SWITCH LINE (G1-2b — his D3349; card 154, picture 02; the Fable check F7): the door is pressed before the menu closes,
     so "Discard what you typed?" hangs from the line inside the open menu — closed once he answers, either way (after Discard
     the switch's own notes and the Tracker's question need it gone, D2627 A16); with no card it closes at once */
  const switchLine = () => { void switchRoleView({ from: 'drawer' }); const s = discardStanding(); if (s && s.at?.closest('#drawer')) { void s.done.then(() => { if (!discardStanding()) { setDrawer(false); notify() } }); notify(); return } setDrawer(false); notify() }
  /* THE PAGE BEHIND THE DRAWER DOES NOT SCROLL (owner's iPhone, 6 Sep 26 — "I
     should not be able to slide scroll when I'm on this page with a page
     behind me … sometimes instead of scrolling the side bar, it scrolls the
     page behind it as well"). The same two holes the board had (SchedBoard.tsx,
     11 Aug 26): the panel is the drawer's one scroller and a swipe that reached
     its end CHAINED to the document (closed in CSS — `.drawer-panel` carries
     `overscroll-behavior: contain`, and the scrim `touch-action: none`), and
     the document itself stayed live under the fixed drawer (closed here —
     `body.dw-lock`, `overflow: hidden`, its OWN class rather than the board's
     `sb-lock` because the drawer opens OVER the board (z440 over z400) and
     closing it must not unlock a board that is still open). Scroll position
     captured and put back by hand, the board's reasoning: `overflow:hidden`
     keeps it today, not by guarantee. */
  const drawerOpen = DRAWER   // the store's live value, read on this render (a module value changes between renders)
  useEffect(() => {
    if (!drawerOpen) return
    const el = document.scrollingElement || document.documentElement
    const y = el.scrollTop, x = el.scrollLeft, on = CURPAGE, unit = UNIT
    document.body.classList.add('dw-lock')
    return () => {
      document.body.classList.remove('dw-lock')
      /* only when he closed the menu on the page he opened it on: a page picked from it opens at its own place
         (Shell.tsx — [LW-LEAVE-SCROLL-CARRY]), and putting the old page's scroll back carried it onto the new one.
         The same for a squadron picked from it (the walk's P-F1, chat 246): the page stays, but it is another squadron's
         list, opened at its own place (UsersPanel's pick to the top, D3222) — 142's place was laid on 149's page. */
      if (CURPAGE === on && UNIT === unit) { el.scrollTop = y; el.scrollLeft = x }
    }
  }, [drawerOpen])
  /* THE MENU BY KEYBOARD (D1641–D1643): ☰ now shows on a desktop too, wherever the page names do not fit beside TALON,
     so the menu answers the keyboard as every window does — opened from ☰ by the keyboard, the keyboard goes to the
     page you are on; Escape closes it, newest first (capture, so nothing under it closes too), and the keyboard goes back
     to ☰. A tap on a phone moves no focus, as before.
     IN THE ONE ESCAPE LIST (the code reads of 17 Nov 26, A): with its own listener beside the list's, one Escape closed it
     AND the ALL AVAIL or changes window under it — both listened on the document, and a press stopped there still
     reaches every listener on it. Joined, the newest answers alone (sheetfocus.ts escCloses). */
  useEffect(() => {
    if (!drawerOpen) return
    const from = opener.current = keysNow()
    let byKeys = false
    try { byKeys = !!from && from.matches(':focus-visible') } catch { /* a browser without :focus-visible */ }
    if (byKeys) {
      const nav = document.getElementById('drawerNav')
      ;(nav?.querySelector<HTMLElement>('a.on') || nav?.querySelector<HTMLElement>('a'))?.focus({ preventScroll: true })
    }
    return escCloses(() => document.querySelector<HTMLElement>('#drawer .drawer-panel'), () => {
      setDrawer(false); notify()
      if (from && from.isConnected) from.focus({ preventScroll: true })
    }, null, { holds: true })
  }, [drawerOpen])
  return (
    /* role="presentation": the shade beside the panel is nothing a screen reader should name; Escape closes the drawer */
    <div className={'drawer' + (DRAWER ? ' open' : '')} id="drawer" role="presentation"
      onPointerDownCapture={pressBegins}
      /* the click of the press that closed the list is spared wherever it lands — on the shade (the menu stays open) or on
         a line of the menu, which the list's closing has just moved up under the finger (the re-walk of 23 Nov 26, N1: a
         tap on Inputs opened the Leave War): it opens nothing, as D2384's "a press elsewhere closes the list first" says */
      /* only a POINTER's click is spared: a keyboard's (Enter or Space on a button — a click with no press before it,
         detail 0) reads the note away and acts, so a press that closed the list and never clicked (a right press, a finger
         that slid) cannot swallow the next key (the read of that fix, 23 Nov 26, the fresh Opus reader and Astra) */
      onClickCapture={e => { if (pressClosedList() && e.detail > 0) { e.stopPropagation(); e.preventDefault() } }}
      onClick={e => { if (clickedOutside(e, 'drawer')) closeToOpener() }}>
      <div className="drawer-panel">
        <DrawerSquadron />
        <h4>Menu</h4>
        {/* role="button" + tabIndex + Enter/Space, same reason as the topbar nav
            in Shell.tsx (design critique, 15 Aug 26 — a hrefless <a> is not in the
            tab order and has no button role, so a keyboard user could not reach
            these). Tag stays <a> so `#drawerNav a[data-page]` selectors hold. */}
        <nav className="drawer-nav" id="drawerNav">
          {/* a squadron he only views picked: its View-only Sched and Help alone (his D2381 — perms.ts pageOffered) */}
          {items.filter(i => i[2] && pageOffered(i[0])).map(([p, label]) => {
            /* G1-3b (his D3349; drawn on card 154, picture 02): with two boxes typed in a form the page change loses, the
               door raises "Discard what you typed?" hanging from this link, inside the menu, which stays open under it —
               closed once the card is answered, either way (Keep editing closes the menu it was asked from: ruled D3442,
               card 154's reading 2); where no card stands the menu closes at once, as before (the Fable check's F2) */
            const go = () => { const r = setPage(p); const card = r === 'asked' ? discardStanding() : null; if (card) { void card.done.then(closeToOpener); notify(); return } closeToOpener() }
            // eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab of the phone's menu, drawn by its rule for links (`.drawer-nav a`) as the top bar's tabs are; tests and walks find them as #drawerNav a[data-page]
            return <a key={p} data-page={p} role="button" tabIndex={0} className={p === CURPAGE ? 'on' : ''}
              onClick={go} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } }}>{label}{p === 'admin' && waiting > 0 && <span className="navbadge" id="drawerWaitBadge">{waiting}</span>}</a>
          })}
        </nav>
        {/* D558: dates and Insights use the schedule toolbars; no duplicate WEEK block. */}
        <h4>Account</h4>
        {/* resetSession (state/store.ts) is the one session-change path — the
            Manage-users modal it used to close here moved onto the Admin PAGE
            (23 Aug 26), which unmounts with the session on its own. */}
        {/* The menu unmounts with the outgoing shell, but its module flag does
            not. Clear it here so a second login in the same tab does not
            reopen the drawer from the previous user's session. */}
        {/* WHERE HE CAN ONLY LOOK the line says so, as the badge does (the bell section's step BL3 — his D2628 C7, D2655
            D10; the approved drawing docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e8-p-menu-r-crop.png, which sets the
            whole line in its quiet grey, the name included): "Signed in as Hunter · View only" */}
        {viewOnlyPick()
          ? <p className="drawer-acct" id="drawerAcct">Signed in as {mineCs || '—'} · View only</p>
          : <p className="drawer-acct" id="drawerAcct">Signed in as <b>{mineCs || '—'}</b> · {admin ? 'Admin' : 'Member'}</p>}
        {/* D292 (27 Sep 26): on a phone the badge is hidden, so the admin's switch to the member view and back sits
            here, under his name (the approved picture 7c); it closes the menu first, as every drawer action does — and
            redraws it closed itself (the guard rail's plan §4.1 row 4, §4.4): the switch may now be refused, or wait on
            the Tracker's question, before its own notify(), and the menu must be gone either way, the note at the foot
            with the window in sight (D2627 A16) */}
        {/* …and on a squadron he only views there is no switch line, either way (D2655 D10; the step-0 read's F12 —
            perms.ts maySwitchViewHere): he picks his own squadron first */}
        {/* G1-2b (his D3349; card 154, picture 02; the Fable check F7): switchLine, above */}
        {maySwitchViewHere() && <div className="drawer-row"><button className="abtn" id="drawerRole"
          onClick={switchLine}>{admin ? 'Switch to the member view' : 'Back to the admin view'}</button></div>}
        {/* G1-3 (his D3413 138 A; round two's drawing 02, the phone): Logout's "Discard what you typed?" hangs from this
            button inside the menu, so the menu is no longer closed before Logout runs — logOut closes it once the card is
            answered, either way, and at once where nothing is asked (the G1-3 brief's F1, F2) */}
        {/* (no row at all in the Power Apps build — Microsoft's player signs in and out there: powerapps/signin.ts) */}
        {import.meta.env.MODE === 'powerapps' ? null : <div className="drawer-row"><button className="abtn" id="drawerLogout"
          onClick={() => { void logOut({ menu: () => { setDrawer(false); notify() } }) }}>Logout</button></div>}
      </div>
    </div>
  )
}

/* THE MENU'S HEAD: THE TALON MARK AS THE SQUADRON DROP-DOWN (his D2382, D2383, D2384 — version D as drawn,
   docs/mock/2026-11-23-view-only-tabs/d1–d5). The top bar's own mark, its number the schedule in view's:
   - two squadrons or more — a button reading "149 ▾", in the top bar's button look (.sqm-btn, its soft box while open);
     a tap opens the Schedules menu's own rows (SquadronRows) right under it, inside the menu, not hung over it; a pick
     switches the squadron through the menu's one act (state/pick.ts pickSquadron) — the list closes, the menu STAYS
     open, its pages changed at once; Escape or a press elsewhere closes the list first, the menu still open;
   - one squadron — the mark alone, no ▾ (D2132);
   - under the mark, for everyone, one grey line saying his access to the squadron in view, in the list's words
     ("149 · View only", "142 · Your squadron", "149 · Full access" — perms.ts menuSquadrons). */
/* a press outside the open list closes the list only: its click, reaching the menu's shade when the press is let go, must
   not close the menu too (the reads of 23 Nov 26, F2).
   KNOWN BY THE PRESS ITSELF, NEVER BY THE CLOCK (the fix rounds' read of 23 Nov 26, Astra 2): the first fix gave that click
   700 ms to arrive, so a press held a second closed the list and the menu both, and a second quick press was spared too.
   Every press that begins anywhere in the menu clears the note first (the shade's capture handler, which runs before
   the list's own listener on the document); the press that closes the list then sets it; and any click that reaches
   the menu reads it and clears it (the menu's click capture) — so only the click of that same press is spared, however
   long it was held, wherever in the menu it lands, and a press that never clicks (a finger that slid) spares nothing
   after it. */
let PRESS_CLOSED_LIST = false
const pressBegins = (): void => { PRESS_CLOSED_LIST = false }
const pressClosedList = (): boolean => { const was = PRESS_CLOSED_LIST; PRESS_CLOSED_LIST = false; return was }
function DrawerSquadron() {
  useVersion()
  const rows = menuSquadrons()
  const num = sqnNum('schedule')
  const many = rows.length > 1
  const cur = rows.find(r => r.id === UNIT)
  const [open, setOpen] = useState<null | { keyboard: boolean }>(null)
  const wrap = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), list = useRef<HTMLDivElement>(null)
  /* the menu closed, or a right taken away so one squadron is left: the list closes with it */
  if (open && (!many || !DRAWER)) setOpen(null)
  const shown = many && DRAWER && !!open
  useEffect(() => {
    if (!shown) return
    /* opened by the keys: the squadron in view takes the focus */
    if (open?.keyboard) (list.current?.querySelector<HTMLElement>('.sqm-row[aria-checked="true"]') ?? list.current?.querySelector<HTMLElement>('.sqm-row'))?.focus()
    const outside = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node) && !discardIn(wrap.current)) { PRESS_CLOSED_LIST = true; setOpen(null) } }
    const off = escCloses(() => list.current, () => { setOpen(null); btn.current?.focus() }, btn.current)
    document.addEventListener('pointerdown', outside)
    return () => { document.removeEventListener('pointerdown', outside); off() }
  }, [shown, open])
  /* a pick that will ask the Tracker's question about unsaved chart edits first closes the menu, as its Logout does before
     the sign-out's same question — the question is drawn under the menu's panel (the walk of 23 Nov 26, F2); a pick the
     guard refuses closes it too, so the "Blocked:" note stands at the foot with the window it names in sight (D2627 A16;
     the drawing p3-p); any other pick leaves the menu open (D2384), the keys coming back to the list's button — AFTER the
     door, never before it: the door's closing leaves a box still being typed in first, while this squadron is in view, so
     it saves here or drops a value it refuses silently (his D2838; the KR plan §5 step 6a) */
  /* "DISCARD WHAT YOU TYPED?" HANGS FROM THE ROW PRESSED, THE LIST AND THE MENU OPEN UNDER IT (G1-2b — his D3349; card 154,
     picture 01; the G1-2b brief's Fable check F6): so the door is pressed before the list is tidied. Where its card stands in
     this list nothing is closed and the keys stay on the card until he answers; then the list closes, and the ☰ menu too after
     Keep editing (ruled D3442, card 154's reading 2) or where the Tracker's question follows (never under the panel); after
     Discard the menu stays open (D2384), the keys back on the list's button. A newer card (a second row pressed by the keys)
     keeps the list for itself. A pick refused for "Not saved" closes the menu first, as before */
  const pick = (u: string) => {
    if (pickRefused(u)) { setOpen(null); setDrawer(false); notify(); void pickSquadron(u, { from: 'drawer' }); return }
    const willAsk = pickWillAsk(u)
    const r = pickSquadron(u, { from: 'drawer' })
    const s = discardStanding()
    if (s && s.at && wrap.current?.contains(s.at)) {
      void s.done.then(go => {
        if (discardStanding()) return
        setOpen(null)
        if (!go || pickWillAsk(u)) { setDrawer(false); notify() }
        else btn.current?.focus()
      })
      return
    }
    setOpen(null)
    const closesMenu = willAsk
    if (closesMenu) { setDrawer(false); notify() }
    if (!closesMenu) btn.current?.focus()
    /* …AND A PICK REFUSED LATE CLOSES IT TOO (KR's FULL check, 6 Dec 26 — the fresh Opus's F1): `closesMenu` is read before
       the door, but since his D2825 a pick can be refused after it — the save its own closing started (a box left as the
       door closed it, D2838) failing, or a save it waited for — and the menu stood open over the "Not saved" band and its
       Retry. Read again once the door has answered: not entered and "Not saved" showing, the menu closes (D2627 A16). */
    const late = () => { if (UNIT !== u && saveRefused() && DRAWER) { setDrawer(false); notify() } }
    if (!closesMenu) { if (r) void r.then(late); else late() }
  }
  const move = (e: ReactKeyboardEvent) => {
    const items = [...(list.current?.querySelectorAll<HTMLButtonElement>('.sqm-row') ?? [])]
    if (!items.length) return
    const i = items.indexOf(document.activeElement as HTMLButtonElement)
    const to = e.key === 'ArrowDown' ? (i + 1) % items.length : e.key === 'ArrowUp' ? (i - 1 + items.length) % items.length
      : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : -1
    if (to < 0) return
    e.preventDefault(); items[to]!.focus()
  }
  return (
    /* the top bar's list's keys too (ui/SquadronMenu.tsx — the reads of 23 Nov 26, F3): focus leaving the list closes it,
       Arrow Down or Up on the mark opens it on the squadron in view */
    <div className="drawer-sqn" ref={wrap}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(null) }}>
      {many
        ? <button type="button" className={'sqm-btn' + (shown ? ' on' : '')} id="drawerSqnBtn" ref={btn}
          aria-haspopup="menu" aria-expanded={shown} aria-controls="drawerSqnList" aria-label={`Squadron ${num} — pick a squadron's schedule`}
          onClick={e => setOpen(o => (o ? null : { keyboard: e.detail === 0 }))}
          onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen({ keyboard: true }) } }}>
          <TalonMark num={num} menu />
        </button>
        : <TalonMark num={num} />}
      {shown && <div className="sb-moremenu drawer-sqlist" id="drawerSqnList" role="menu" aria-label="Schedules" ref={list} onKeyDown={move}>
        <SquadronRows rows={rows} pick={pick} />
      </div>}
      {cur && <p className="drawer-acct drawer-sqline" id="drawerSqnLine">{cur.num} · {cur.label}</p>}
    </div>
  )
}
