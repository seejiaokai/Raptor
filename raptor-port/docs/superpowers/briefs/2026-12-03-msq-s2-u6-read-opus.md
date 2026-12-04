Model: Opus 5.5 (claude-opus-5-5) — the fresh, blind Opus reader of U6's finished code.

Read in `D:/cx/u6r-opus` (an exported copy with no history and, as it turned out, no `READ-U6.patch` at its root — so the
files were read whole as they stand, by the brief's list of U6's files). No other reader's report, walk report or handoff
block was read. No compaction happened during this read. Nothing of the app's code was changed; the only files added are
the three proofs below (two test files).

Findings: **1 Medium, 2 Low** — each written as a failing test and seen failing for the stated reason.

---

## Finding 1 — MEDIUM — on a phone, tapping into the pinned search box mid-list moves the page ~91px (every time the keys' lift runs)

**What happens.** On a phone, Admin → Users, halfway down a long list (the search row and the row of jumps stuck under
the top bar), he taps into the search box. Once the keys are up, the app's own keys' lift runs and scrolls the page back
by about 91px — the list jumps down under his thumb — although the search box is already in plain sight, under the bar,
in the very rows the pad counts. The lift runs again on each later resize of the keys inside its focus window, so the
page can walk up two or three times. Any jump held lit (R7) is then ended by that scroll, which is not his.

**Proof** — `src/ui/zz-u6read-opus-2.test.ts` (the lift's own test harness, copied from `kbscroll.test.ts`; the search box
held where its stuck row holds it, top 67 whatever the page's scroll; the root's pad as `usePinnedTop` sets it on a phone:
57px in `scroll-padding-top`, 93px in `--pin-band`):

```ts
// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { keepAboveKeyboard } from './kbscroll'
const H = 800, KB = 340
const vvUp = { height: H - KB, offsetTop: 0, scale: 1 }
let pageST = 0
beforeEach(() => {
  document.body.innerHTML = ''
  pageST = 0
  Object.defineProperty(document.documentElement, 'scrollTop', { configurable: true, get: () => pageST, set: v => { pageST = Math.max(0, Math.min(4000, v)) } })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: H })
})
afterEach(() => { const r = document.documentElement.style; r.removeProperty('scroll-padding-top'); r.removeProperty('--pin-band') })
function pinnedAt(el: HTMLElement, top: number, h: number) {
  el.getBoundingClientRect = () => ({ top, bottom: top + h, left: 0, right: 100, width: 100, height: h, x: 0, y: top, toJSON() {} } as DOMRect)
}
describe('proof 3 — the pinned search box itself, tapped mid-list on a phone with the keys up', () => {
  it('the page is not moved: the box is already in sight, under the bar, in the very rows the pad counts', () => {
    const r = document.documentElement.style
    r.setProperty('scroll-padding-top', '57px'); r.setProperty('--pin-band', '93px')
    document.body.innerHTML = '<div id="page-admin"><div id="accTop"><div class="od-topwrap" style="position:sticky"><div class="od-findrow"><input id="accFind" type="search"></div></div></div></div>'
    const find = document.getElementById('accFind') as HTMLInputElement
    pinnedAt(find, 67, 36)
    pageST = 1500
    const moved = keepAboveKeyboard(find, vvUp)
    expect({ moved, pageST }).toEqual({ moved: 0, pageST: 1500 })
  })
  it('…and the lift runs again (a later resize of the keys inside the focus window): still no move', () => {
    /* same set-up */ …
    keepAboveKeyboard(find, vvUp); keepAboveKeyboard(find, vvUp); keepAboveKeyboard(find, vvUp)
    expect(pageST).toBe(1500)
  })
})
```
(the file holds both cases in full.) **Output:**
```
× the page is not moved …            expected { moved: 91, pageST: 1409 } to deeply equal { moved: +0, pageST: 1500 }
× …and the lift runs again …         expected 1227 to be 1500
Tests  2 failed (2)
```

**Cause.** `src/ui/kbscroll.ts` 359–361: with the root's pad set, the page lift's ceiling becomes `layTop + pad` (the foot
of the pinned rows) and `lower()` (190–196) scrolls the page back until the focused box's top stands under that line + 8.
That is right for a box in the LIST left under the pinned rows (what `kbscroll.test.ts`'s U6 cases pin), but the search box
IS one of the pinned rows: it is sticky, so scrolling the page never moves it, its top (bar + 10) is always above the
line, and every run of the lift scrolls the page another `pad + GAP − top` (91px here). Pass 0 §8 answer 5 scoped the cure
to "a box never rises under the rows"; nothing excludes the rows' own boxes. (It is the app's own lift — distinct from the
browser's caret-scroll the fix round 1 cured with the margins.)

**Fix, step by step.**
1. Mark the pinned part while it is pinned: in `UsersJumps.tsx usePinnedTop`, set `data-kbpinned` on the part it already
   finds (`#accTop` on a desktop, `#accTop > .od-topwrap` on a phone) in the effect that sets up its watchers; remove it
   in that effect's cleanup.
2. In `kbscroll.ts keepAboveKeyboard`, before `pageTop`: `const inPinned = !!el.closest('[data-kbpinned]')`; then
   `const pageTop = pad > 0 && !inPinned ? Math.max(visTop, sb.layTop + pad) : visTop` and call `lower()` only when
   `pad > 0 && !inPinned`. (A box in the pinned rows is in sight by construction; it takes the plain lift, which leaves a
   box above the keys alone.)
3. Turn this proof into a pin in `kbscroll.test.ts` (with the `data-kbpinned` mark on the wrapper), beside the existing
   "a box left under the pinned rows … brought down" case, which must stay green.
4. Walk it on the phone's stand-in keys (or his iPhone): mid-list, tap the search box, the list does not move; a jump
   pressed before it stays lit.

---

## Finding 2 — LOW — Admin → Users "on his screen" is not judged again when the window crosses 821px (a phone turned, a window resized)

**What happens.** The Admin page decides whether Users is on his screen (`onScreen`) only when the Admin page itself
redraws; nothing redraws it when the window crosses the phone/desktop line. So:
- (a) A desktop on Users (reached by the tab — not "drilled"), the window narrowed under 821px: the phone now shows
  Admin's first screen, the category list, yet Users still counts as shown — the root's pad stays set (now the phone's
  band, 21px), the phone's row of jumps is drawn in the hidden pane with its window listeners judging the place.
- (b) A phone on Admin's first screen turned to landscape (an iPhone's landscape is 844–932 wide, past 821) or a window
  widened: Users is the pane a desktop draws, yet it counts as not shown — none lit in the column, no root pad (so Tab, a
  bell's landing and the D3098 scroll stop under the stuck top row), until something else redraws the Admin page.
The brief names this route ("the window under 821px", "a phone turned; the window drawn across 821px").

**Proof** — `src/ui/zz-u6read-opus-1.test.tsx`, `describe('proof 1 — …')` (the page test's own harness, copied):

```tsx
it('a desktop on Users (reached by the tab, not drilled), the window drawn under 821px: … the root\'s pad and the phone\'s row of jumps must go', async () => {
  kestrel149(); layout(PEOPLE_PLACE)
  const a = admin()
  expect(pad()).toEqual(['var(--topbar-h, 0px)', '61px'])            // premise
  HOOKS.isPhone = () => true
  await a.resize()
  expect(usersOnPhoneScreen()).toBe(false)                            // premise: the category list is what he sees
  expect(pad()).toEqual(['', ''])
  expect(a.$$('#accTop .od-jumps [data-jump]').length).toBe(0)
})
it('a phone on Admin\'s first screen, the window drawn over 821px: … People lit and the pad set', async () => {
  kestrel149(); layout(PEOPLE_PLACE)
  HOOKS.isPhone = () => true
  const a = admin()
  expect(pad()).toEqual(['', ''])                                     // premise
  HOOKS.isPhone = () => false
  await a.resize()
  expect(a.$('#admUsers')!.classList.contains('on')).toBe(true)       // premise: Users is the desktop's pane
  expect(a.lit()).toEqual(['people'])
  expect(pad()).toEqual(['var(--topbar-h, 0px)', '61px'])
})
```
**Output:**
```
× (a) the root's pad left set while Users is not on his screen: expected [ 'var(--topbar-h, 0px)', '21px' ] to deeply equal [ '', '' ]
× (b) the list in the column: none lit though Users is on his screen: expected [] to deeply equal [ 'people' ]
```

**Cause.** `src/ui/AdminPage.tsx` 284: `onScreen = cat === c && (drilled || !HOOKS.isPhone())` reads the breakpoint in
the Admin page's draw, and the Admin page has no listener for it; only `UsersPanel`'s own `useWide` (UsersJumps.tsx)
redraws on resize, and it redraws `UsersPanel` alone, with the stale `shown` (UsersPanel.tsx 2461 `usePinnedTop(shown,
wide)`, 2610 the phone row on `!wide && shown`, 2582 the desktop list's `onUsers={shown}`). Older than U6 for the open-row
notes (they read the same `shown`), but U6 newly hangs the root's pad, the hairline watcher, the phone row's listeners and
the lit jump on it. Harm is limited: any store change or press that redraws the Admin page puts it right.

**Fix, step by step.**
1. In `AdminPage`, subscribe to the breakpoint: `const wide = useWide()` (exported from `UsersJumps.tsx`; or a
   `matchMedia('(max-width:820px)')` change listener), and write `onScreen = c => cat === c && (drilled || wide)`.
2. Keep `UsersPanel`'s own `useWide` (it already draws the list or the row by it) — both then change in the same resize.
3. Make proof 1's two cases pins in `msq-s2-u6-page.test.tsx` beside "the window drawn under 821px while the list stands".

---

## Finding 3 — LOW — a bell's landing is held again by a fresh mount of the jumps part, after Users was left

**What happens.** A phone. The bell lands him on Raven (under Outgoing): "Outgoing" held lit — right. He goes back to
Admin's first screen (the row of jumps goes with Users) and, within the ring's 6 seconds, presses Users again. The row of
jumps is drawn afresh and takes the same landing as new: "Outgoing" held lit again (and a new landing run begun), though
the page is not scrolled to Raven and People is what is in sight. It stays wrong until his next real scroll. R7 point 0:
Users left drops the hold; entering again, the place decides. The same on a desktop when the window is drawn under and
back over 821px inside the 6 seconds (the desktop's list is a fresh mount then).

**Proof** — `src/ui/zz-u6read-opus-1.test.tsx`, `describe('proof 2 — …')`:
```tsx
it('a phone: the bell lands on Raven (Outgoing); back to Admin\'s first screen; Users pressed again inside the ring\'s 6 seconds — the place decides (People)', async () => {
  kestrel149(); layout(PEOPLE_PLACE)
  ;(HTMLElement.prototype as any).scrollIntoView = function () {}
  HOOKS.isPhone = () => true
  const a = admin()
  await act(async () => { openAdminUsers({ person: PID.raven ?? 'rav9' }) })
  expect(a.phoneLit()).toEqual(['outgoing'])                          // premise
  await a.press(a.$('.adm-back'))
  expect(a.$$('#accTop .od-jumps').length).toBe(0)                    // premise: Users left
  await a.press(a.cat('Users'))
  expect(a.phoneLit()).toEqual(['people'])
})
```
**Output:** `× … expected [ 'outgoing' ] to deeply equal [ 'people' ]`

**Cause.** `src/ui/UsersJumps.tsx` 297–300 and 366: the landing is consumed per MOUNT of the jumps part — `landSeen`
starts at 0, so any mount that meets a landing whose ring is still on (UsersPanel.tsx 2578 hands it while `ring.on`, six
seconds) takes it as new: the hold set in the draw, `begin()` in the effect. The phone's row unmounts whenever Users
leaves his screen (UsersPanel.tsx 2610), the desktop's list whenever the window crosses 821px (2582).

**Fix, step by step.**
1. In `UsersPanel`, remember the landing as spent once Users has left his screen since it came: e.g.
   `const [landSpent, setLandSpent] = useState(0)`; during the draw, `if (!shown && p.ring && landSpent !== p.ring.seq)
   setLandSpent(p.ring.seq)`.
2. Hand the jumps part `landing` only while `p.ring.seq !== landSpent` (else `null`).
3. (Optional, the same belt for the 821px route: seed `landSeen` in `UsersJumps` from a page-held "taken" seq rather than 0.)
4. Make the proof a pin beside "a landing on a man in People during a run".

---

## Looked at and found sound (explicit negatives)

**D3101 — every writer on a row after the man's access changed since it opened (the saved-data part; read as such).**
- The short row's Save (`ForeignEditor.save`, UsersPanel.tsx ~467–480): `askAgain` first, then `accessOf(pid) !==
  on.access` → `onClose(true)`: nothing sent, the row closed, the one note by the page's `closeFound` batch. `accessOf`
  holds his sign-in, role as the Role box reads it (master mark first), on/off and every squadron's line but his home's —
  read at the press that opened the row (`judgedNow`), so a redraw between (a fold opened, a jump pressed — `jumpFolds`
  only changes the folds — a search typed and cleared, D3098's scroll) cannot carry the baseline forward. Asked of every
  Save, pick or none. I found no Save path that skips it.
- The short row's line press (`onPick`): writes nothing (only the page-held pick); judged first, refused through the same
  path when he left the list. "Edit on 142 →" (`editOnPress`): writes nothing; `askAgain` first; the whole row it opens on
  the other page is a fresh opening (`judgedNow`). So no line press or other writer on the short row gives or keeps a right.
- Every place the short row stands — a squadron's fold, the block's named rows, "View only" — draws the same
  `PersonRow` → `ForeignEditor`; there is no second copy of the short editor.
- The whole row (`shown` copy: acct, name, role, on, lines, callsign) is compared on every draw, every editor draw and at
  the head of every press — Save, Suspend/Enable, Give sign-in, Archive, Delete; the archived row's Restore, Restore as,
  Save name, Delete likewise. Undo and Redo of another's or his own change both land as a store difference → refused; the
  builder's reading that his own Undo counts is applied to both rows alike.
- The note is said once (the page's one batch, `sayChanged`), the row closed, nothing written — by construction of
  `onClose(true)`; the existing D3101 tests pin each of the six cases.
- Noticed, not proven (no test written, so not a finding): `accessOf` and the whole row's copy compare `lines` as JSON
  over `units()`, so a squadron added by a master admin while the row is open adds a key and refuses the Save as
  "changed" though the man did not change — a harmless false refusal, the same as the whole row since U1.

**The jumps (D2651, D2652 way A, N13 e–h, j; R9).** `jumpsOf` reads each jump's count from the very group the heading
draws (`order`'s `count`): People `view.people` = "People · n"; Outgoing / Incoming `g.count` = "Outgoing · n"; the
block `o.count` (named + View only), its heading "From other squadrons" with no count at 0 and the jump "Others 0" as
drawn (s2-08). Never "Waiting", "View only", Archived or a squadron's fold (`JUMP_KEYS`). An empty Outgoing / Incoming
has none (`onPage` false → not drawn). Counts whole under a search or a tick (placesOf's counts are read with no search
and no tick). A search greys (`shows`) without moving, adding or removing a jump. Per viewer (Kestrel, Hunter, Saber,
Mako) the jump and heading are the same number from the same object — no second count to drift.

**A press (R5, R6, D2821, D2825).** `jumpFolds` opens only a closed group, as his press of the heading would (`q` while
searching, `tap` otherwise); it never folds, never touches the open row, writes nothing to the store and makes no Undo
step; a grey or absent jump does nothing. A press on another Admin page opens Users (`openUsers`, the same as pressing the
entry) and runs only once Users is shown. Keys move to the heading after a press by the keys only; a pointer press blurs
whatever held the keys (no field in the Users editors writes on blur — checked: no `onBlur` / `focusout` in UsersPanel,
UsersFilter, DateBox).

**The hold and the white.** Each press or landing begins a new run (`seq`), `drop()` clearing the older one's timers,
white and fade; the white only for the newest run, only at rest (120 ms / 1.5 s), only while Users is on his screen; a
wheel, a finger drag or a scrolling key aimed at the page during the run ends the hold, inside the Filter panel or the
column (where it scrolls itself) it does not; after rest only a real `scroll` ends it. A search hiding its group ends it
for good (`holdStands`); Users left drops it and the run; the window listeners do nothing while `onUsers` is false.
`litJump` lights nothing while Users is off his screen and never a jump that is not live.

**The place (D3103).** `litByPlace`: the line starts at the pinned foot + 8 and slides to the screen's foot over the last
stretch of travel; a page with no travel lights the first live jump; read only from live headings, so a hidden group's
jump is never lit.

**The phone's looks (D2730 Q2, D3302).** `phoneLook`: equal shares → by words → no counts → two rows of two (counts all
or none by the half) → one to a row where a bare label overruns half a row; chosen from measured widths (`measureRow` on a
hidden probe), never a screen width; judged again after every draw, on the row's resize, the window's resize and font
load.

**The root's pad (Pass 0 §8 answer 5).** Set only while `shown`; removed by the effect cleanup when Users leaves by
another Admin page, Admin left (unmount), the member view (AdminPage drops UsersPanel), a sign-out (unmount); `pinnedPad`
reads 0 on every page that carries none, so the lift is unchanged there (no other root `scroll-padding` exists in the
app — checked every stylesheet). The one route it is left set is Finding 2's.

**D3097** — the Plan line's words exactly (useraccess-model.ts 103), shown only where Plan is picked and may be given.
**D3098** — the scroll runs only when the search goes from typed to empty with a row open, on the next frame, "nearest";
the selector matches the whole, short and archived rows alike (`.acc-row.od-row-on`). **D3099 / D3303** — with no search
and no tick an empty People keeps `Cols` and no line; a tick that empties it keeps "Nobody matches." (D3094).
**D3100 / D3128** — `todayCount` (post-in still to come not counted, a man leaving counted till his date) is the one rule
for Admin → Squadrons (`squadronRows` → `countToday`) and another squadron's folded heading (`usersView`), the fold still
listing every live man; the incoming tag (`postingPendingTag`, the app's own words) only in a squadron's fold (`inFold` =
the row's `bare`), never in the block or on People; it shows nothing of his sign-in or where he comes from. I found no
other place in `src` that counts a squadron's people (searched every "person"/"people" count).

**`.adm-cat` readers.** The class, `.on`, `aria-current` and the words stay on the entry's button; the list sits beside
it in the card, not inside it; the test kit's and the e2e specs' `.adm-cat` lookups still find the entry.

## What I could not check

- Anything that needs a real browser's layout: whether the column's clipping or its own scroll breaks Squadrons, Squadron
  config or Data; the stuck row's band and hairline at 125%; the Filter panel's room at rest before the row sticks and
  with the keys up (the inline measure looked consistent — layout-viewport coordinates both sides — but was not run);
  whether a smooth run can last past 1.5 s on his PC (then `atRest` fires mid-run and the run's own later scroll events
  end the hold and start the white before the heading arrives — a risk I could not measure).
- Scroll events the app or the browser makes that are not his (scroll anchoring after a change above, the browser's clamp
  when a search shortens the page, D3098's own scroll, Finding 1's lift): each ends a standing hold (`onScroll`). Where the
  run stopped its heading at the line the place lights the same jump, so nothing shows; where it could not (Incoming near
  the page's end, D3103 stepping) the lit jump would change by no act of his. Not proven in jsdom — a reading for the host:
  whether the hold's "his next real scroll" should exclude these.
- Finding 1 on his iPhone itself (proven in the lift's own model; the walk's stand-in keys or his phone would show it).
- The e2e spec `users-fit.spec.ts` and the drawings — not run (no browser runs in this read).

## Open readings — supported / contradicted / his to decide

- D3101's three readings (build report §1): the code does exactly what each says — "while the row was open" whole (a pick
  made after a change he saw, and a Save with nothing picked, both refused with the note); "his access" every line, role,
  sign-in and on/off; his own Undo a change. **Supported** by his words ("whatever else was pressed meanwhile"; "one admin
  never quietly undoes another's change"); the Save-with-nothing-picked note is **his to decide** (nothing is written
  either way).
- R10 ("after a mouse or finger press they stay"): the code takes "stay" as "not moved to the heading" and, since fix
  round 1, also takes the keys off whatever held them (the search box, an open row's box) — **his to decide**; it is a
  departure from the plain word "stay", made for a reason the comment gives.
- A squadron picked in the top bar while a jump is held: the hold stands if the new page has that group (no rule names
  it) — **his to decide**.

## Tidiness note (D489 — the changed lines only; filed, not fixed)

1. **A new responsibility in an already busy file:** `UsersPanel.tsx` (2,700+ lines) gains the portal, the landing's
   jump, `openFold`, the D3101 `access` copy and D3098's effect. The jumps part itself was kept out (`UsersJumps.tsx`) —
   good — but the landing/hold hand-off (Finding 3) straddles both files.
2. **A feature-only branch in a shared flow:** `kbscroll.ts keepAboveKeyboard` — the app-wide keys' lift — now carries a
   Users-only ceiling and `lower()` keyed on the root's pad (Finding 1 is its edge). A per-page "pinned part" mark the lift
   asks of would keep the shared flow generic.
3. **A helper that already exists:** `UsersJumps.tsx useWide` re-derives the 821px breakpoint that `HOOKS.isPhone` and
   several components (`leavewar/ui/phone.ts`, `DaysWindow`, `QualsPage`) each watch with their own listener; one shared
   breakpoint hook used by `AdminPage` too would also have prevented Finding 2.

## Proof files (in this copy only)

- `D:/cx/u6r-opus/raptor-port/src/ui/zz-u6read-opus-1.test.tsx` — proofs 1 (two cases) and 2 — 3 failed (3).
- `D:/cx/u6r-opus/raptor-port/src/ui/zz-u6read-opus-2.test.ts` — proof 3 (two cases) — 2 failed (2).
Each run alone from `raptor-port/` with `npx vitest run <file>`.
