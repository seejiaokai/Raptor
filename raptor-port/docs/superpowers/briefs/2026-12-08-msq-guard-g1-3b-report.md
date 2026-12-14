# G1-3b report — "Discard what you typed?" at the page tabs, the ☰ page links, the bell's bug-report tap; Logout's one card; Help's form (chat 323, 8 Dec 26)

Builder: a fresh Opus 5.5. Branch `claude/msq-s1-guard-6ae5e1`, on top of 86108b676, in `D:/raptor-work/chats/guard-323`. Not
pushed. Brief: `2026-12-08-msq-guard-g1-3-brief.md` — Revision 3a over Revision 3; the fresh Fable check
`…-g1-3b-brief-fable-check.md`, F1–F12 applied as worded, with Revision 3a's decisions on top.

## What it does now, in plain words

- **The top bar's page tabs** (click, Enter, Space), **the ☰ menu's page links** and **the lit bell when it points to a bug
  report**: with two or more boxes typed in a form the page change would lose ("Add a person", a Users row, the two
  calendar settings windows, Help's "Report a problem" …), the card "Discard what you typed?" hangs under what was
  pressed. Keep editing: nothing changes, the caret back in his box; the ☰ menu closes (his D3442, reading 2). Discard: the
  page changes and is drawn, the form gone. One box, or the tab of the page already shown: no card, as before.
- **The bell's bug-report tap**: the bell's list closed first; the toast "1 new bug report" only once Help is shown — so
  Keep editing says nothing and the report stays unseen.
- **Logout**: ONE card names every half-typed form, the Input window included (his D3436) — the window in front named
  first, as picture 03 ("Add a holiday · New input, Dec 15"). The window alone, one change, asks too. Its own question is
  never asked at Logout. Discard closes every form named (his D3413 144 A), then an unchanged Input window, then the
  Tracker's question; Discard then Stay — signed in on the Tracker, everything discarded gone.
- **Help's "Report a problem"** is a form (his D3442, reading 6): the Category off its first choice and words typed = two
  boxes. A page change and Logout ask, naming "Report a problem". After Send report it holds nothing.
- **Every press not drawn yet stays quiet, as today**: each carries the mark `asks: 'undrawn'` at its own call (bell lines
  that change the page, the bell's OIL tap and access request, "Check my quals", the Calendar's leave-period buttons, Quals'
  "+ Add person", the OIL list's card). A press with no mark asks — so a new caller of the page door asks by default.
- No new words on screen: the card, its names and "Report a problem" (Help's own heading) only.

## How it is built (for the reviewers)

- `state/store.ts setPage`, same-squadron branch: where `p !== CURPAGE`, `askDiscardAt(o, 'page')`; a card → `'asked'`;
  Discard → the press run again on this one road with `discard` added, `then` wrapped to get `waited` true, then `notify()`
  (F1). The default `'undrawn'` tag is gone. The other squadron's road drops `asks` from the opts before `doorOf` (F4); the
  run again keeps `o`. `stepPage`'s waited page carries `{ asks: 'G1-4' }` (F6).
- `ui/Drawer.tsx go`: F2's shape — `setPage(p)`; on `'asked'` with a card standing, the menu closes on `card.done`; else
  at once.
- `ui/topstate.ts bellTap`: F9 — the count read at the press, the bell's list closed, `setPage('help', {}, () => toast)`.
  The undrawn bell lines carry the mark in the literal they hand on, never in the shared `o`.
- Helpers (F7): `openAdminUsers(opts, first, pass?)`, `openWarAt(…, pass?)`, `openNewPeriod(from, to, pass?)` hand the
  door's opts on; each caller passes its mark.
- `ui/logout.ts`: `askDiscardAt({}, 'signout')`; on Discard `closeNamedForm(id)` for each named (F8), then the unchanged
  Input window, then `trackerMayLogOut`.
- `state/guard.ts DiscardWhich` gains `'signout'`; `ui/guard.ts`: `'all'` now means "every counted form a door's closing
  closes" (`doorCloses` — unchanged for every row but Help's), `'signout'` every counted form; `frontFirst` sorts the
  floating windows up among the forms, front first, in their own slots (F5 — G1-2a's order test stays green);
  `closeNamedForm` (a row's own close, or for Help's form the clearing its page hands over).
- **Help's form, how** (Revision 3a item 4): the `helpbug` row stays a `'no'` row for the doors (no door's closing closes
  it, the entry check does not count it) and gains `form: { at: 2, page: true }` and `sel: '#bugFile'`; `ui/HelpPage.tsx`
  reports its count (`useGuardCount`) and hands over its clearing (`useGuardCloses`). Why not a counted `'row'` with a
  close: Help is shown on every squadron, so a pick or the view switch loses none of it today; a close there would make
  the squadron doors drop it (and raise a card for a form they do not lose). `testing/entry-checker.ts`' choke point counts
  only what a door closes (`doorCloses`).

## The roll-call (R11, `ui/msq-guard-rollcall.test.ts`), refilled

| # | Press | Now |
|---|---|---|
| 1 | the top bar's page tabs (click, Enter, Space) | **asks** (drawn: card 154, 01) |
| 2 | the ☰ menu's page links | **asks** — the menu open under the card, closed once answered (02) |
| 3 | Logout, the top bar | **asks** — one card, the Input window included (D3436; 03) |
| 4 | Logout, the ☰ menu | **asks** — the same, the menu closed before the Tracker's question |
| 5 | a bell line of the same squadron that changes the page (SANS reminder, posting / Plan line, Leave War line, input line), the bell's OIL tap, the bell's access request | **undrawn mark**, at each call (topstate) |
| 6 | a same-squadron line ringing another man on Admin → Users already shown | **MISSING** — undrawn, not built; its two callers carry the mark |
| 7 | the bell's bug-report tap | **asks** (04); toast on the door's then |
| 8 | the welcome card's "Check my quals" | **undrawn mark** |
| 9 | the Calendar's "Add a leave period for …" / "Add a period for …" | **undrawn mark** (two calls) |
| 10 | Quals' "+ Add person" | **undrawn mark** |
| 11 | the Leave War's links into Inputs (Chrome ×2, the closed note) | **must not, because** pressed on the Leave War, where no counted page form can be open |
| 12 | Edit Schedule's "create the period" | **must not, because** no counted page form can be open on Edit Schedule |
| 13 | a sign-in reopening its page | **must not, because** a fresh session holds no form |
| 14 | the Tracker brought forward at Logout | **carries an answer** (Logout's `discard`) |
| 15 | "Edit on 142 →" (UsersPanel l.1000) | **must not, because** Admin is the page shown and the pick has just closed every form; carries nothing (file not edited) |
| 16 | the Undo's own page landing | **must not, because** G1-4's (`'G1-4'`) |
| 17 | the Inputs tabs, List/Calendar, the month | **must not, because** none loses two boxes (his told Q-J) |
| 18 | `probe-bridge.ts` | **must not, because** a test aid — it now asks too, fail-safe (F12) |
| 19 | "Sign out" on the access screens | **must not, because** no counted form there |
| 20 | the door's own re-runs | **carries an answer** (its `o`, Discard added) |
| 21 | the Undo's page after a waited save | **carries 'G1-4'** (F6) |
| 22 | the OIL list's card (F3) | **undrawn mark**, in its own literal |
| — | helpers `openAdminUsers`, `openWarAt`, `openNewPeriod`, `openInputOnPage` | **carry what the caller passes** — the helpers' census R11 (a2), 14 callers, each "mark" or "carries nothing, because…" |

## Failing first — evidence

Saved outputs in `D:/raptor-work/chats/guard-323-out/` (`red-pagedoor-v.txt`, `red-others.txt`, `red-second.txt`).

- **`src/ui/msq-guard-pagedoor.test.tsx`** (new, 41 tests) on the old code: **27 failed, 14 passed**. Every failure for the
  reason meant: no card at a tab, a ☰ link or the bell; the old door went at once (`then` called with false); the mark
  `'undrawn'` leaking to the other road (F4: "the marks: undrawn"); no `helpbug` form; the OIL list's literal had no mark;
  the window in front not first (F5). One test was rewritten after that run (a pointer press off the card is AskCard's own
  twin/press rule, already pinned in `askcard-off-card.test.tsx`; replaced by "a second page change asked while the card
  stands") and was then seen failing on the old page door alone (`red-second.txt`: 1 failed).
  The 14 that passed are **pins, listed apart (F12)**: one box; the tab of the page shown; a window kept across a page
  change (the Input window, the holiday form, a Tracker "Edit details"); a press marked 'undrawn' within one squadron;
  nothing typed at a ☰ link; a save going at a ☰ link; on Help already; an access request waiting as well; words alone /
  Category alone; after Send report; a pick with Help typed; a helper handing on its caller's mark.
- **Logout, roll-call, count files** (re-pointed and new) on the old code: **16 failed, 101 passed** (`red-others.txt`) —
  Logout: the two re-pointed D3436 tests, the four picture-03 tests, the door-asks test; roll-call: R5 (c) ×2, R11 (a),
  (b), the no-default-mark test, the "asks / undrawn lines" test, the helpers' census, row 21; count: the forms list.
- **`msq-guard-asis.test.tsx` P7's second pin**, re-pointed by D3436 (now expects the card, then Discard ends the session):
  not run on the old code; it expects a card the old code never drew.
- Re-pointed, never weakened, each naming its ruling: `msq-guard-logout` ×3 (D3436; the door asks — card 154's drawings),
  `msq-guard-rollcall` R5 (c) lines for Drawer, the bug tap, the SANS reminder, the three helpers, WelcomeBack, the
  `noAsk` text; R11's (b) ask pattern (D3436), the one-tag test → no default mark, the undrawn rows → 5, 6, 8, 9, 10, 22;
  `msq-guard-count` forms list (+ `helpbug:2:page`, D3442); `msq-guard-asis` P7 (D3436).
- **The browser file** `e2e/msq-guard-discard.spec.ts`: 5 new tests (a ☰ link on his iPhone, a tab on a desktop, the lit
  bell at both sizes, Logout with two forms on a desktop). Not seen failing on the old code (the old code draws no card).
  The first run under the lock: 8 passed, 2 failed — both test faults of mine (the top bar's Logout used at the phone's
  size to sign the member out; "FD" filled into a box that already showed "FD", so the holiday counted one box) — fixed in
  the test, second run 10 passed.

## Each Fable fix and what holds it

| Fix | Held by |
|---|---|
| F1 page redrawn after Discard; then once, waited | pagedoor "Discard: Inputs is DRAWN", "a planted caller with a then…", "Keep editing: then never runs" |
| F2 ☰ link: menu on `card.done`, at once otherwise | pagedoor row 2 (4 tests + the save-going pin); R5 (c) / R11 Drawer lines re-pointed |
| F3 OIL list's card marked in its own literal | pagedoor "F3 …"; R11 (a2) `OilDayList.tsx` row 22 |
| F4 mark never on the other road | pagedoor "F4 …" (closing pass 'G1-2b'); `DiscardMark` comment |
| F5 window in front first | logout "the card names both, … ('Add a holiday · …')", pagedoor F5 test both ways, the settings-windows test; browser Logout test; G1-2a's order test green |
| F6 Undo's waited page carries 'G1-4' | R11 "row 21 (F6)" — a source pin; **no behavioural test** (reaching it needs a page turning offered mid-wait — named, not built) |
| F7 helpers hand on opts; helpers' census | R11 (a2) and its scan's own check; pagedoor "a NEW caller of a helper with no mark asks" |
| F8 Discard at Logout closes every form named | logout picture-03 tests (Discard before the Tracker's question; Discard then Stay) |
| F9 bug tap: premise, count at press, then, list closed | pagedoor row 7 (6 tests) |
| F10 marks in comments | `ruled D3442` (readings 2, 8, 11, 12) and his D3413 144 A / D3436 in plain words; `npm run readings` on the touched files: none of G1-3b's |
| F11 "at a pick" struck | `logout.ts` header names ✕ and another input opened over it only |
| F12 tests | pins listed apart; the missing list built (redraw, then once, ☰ save-going, OIL card, other road, order, Discard-then-Stay, request waiting, list open, "Not saved", asks again, a second ask while it stands, signed out under it, window + "Add a person" at a tab); browser file with the lit bell on his iPhone |

## Checks

From `D:/raptor-work/chats/guard-323/raptor-port`.

| Check | Result |
|---|---|
| `npx vitest run src/ui/msq-guard- src/ui/logout.test.ts src/ui/help.test.tsx` (25 files) | 1274 passed, 9 todo, 1 failed — `msq-guard-asis` P7, whose premise D3436 changed; re-pointed, then 29/29 + 4 todo |
| final: the eight touched files (pagedoor, logout, asis, rollcall, count, discard, logout.test, help.test) | PASS 226 + 4 todo |
| 29 other files touching the changed presses (accounts-newperson, admin, holidayspanel, bellnotices, topbits.wire, welcomeback, quals, msq-s2-*, msq-s3-*, tracker logout files, perms-scan …) | PASS 745/745 |
| `npm run lint:changed` | no new finding |
| `npm run build` under the checks lock | PASS |
| `E2E_PORT=4333 npx playwright test e2e/msq-guard-discard.spec.ts --project=raptor` under the lock, port checked free | first run 8/10 (two test faults, above); second run PASS 10/10. Lock released after each |
| `npm run docsize` | docsize OK (its size line OVER by 1563, the deferred one) |
| the full unit suite, the whole browser run, the Tracker smoke | NOT RUN — not asked |

## Open items

1. **G1-2b's other-squadron page door** must name a form lost only by the page change — Help's "Report a problem" is not
   closed by a door's closing, so on that road (marked 'G1-2b' today) it goes quietly with the page, as the other page
   forms do today.
2. Row 6 (the ring on Admin already shown) stays MISSING; rows 5, 8, 9, 10, 22 quiet by their marks — card 154 section 3.
3. D2592's phone road (Logout unreachable on his iPhone with the Input window open) — still open, untouched.
4. "For him" 2 (the Inputs page's "Default window", Admin → Data's two clear forms) and 3 — not built.
5. F6 has a source pin only (above).
6. The G1-3 report said "where the Tracker cannot come forward … the form still open" was pinned; no such test exists, so
   nothing was re-pointed. F8 now closes the named forms before the Tracker's question either way.
7. The browser file's Logout case read the window as "New input, Dec 11" (the day clicked), as the names table builds it.

## Readings met (none settled by me)

- **After Send report, the Category left as picked counts as how the form now stands** — so the form holds nothing
  (Revision 3a's "count 0") without the screen changing (the alternative: Send resets the Category to its first choice).
  The count rests on it; for the coordinator.
- **Help's form is not asked about at a pick or the view switch** — because Help stays shown and nothing is lost there
  (D3349 asks only where a form would be lost). A consequence of his rule as built, named so it can be checked.
- Every other choice in this build cites his ruling (D3349, D3413, D3436, D3442) or the brief.

```
Status: READY FOR INDEPENDENT REVIEW
Changes: state/store.ts (the page door asks; F1, F4, F6), state/guard.ts ('signout'; the mark's comment), ui/guard.ts
  (helpbug form, doorCloses, frontFirst, closeNamedForm), ui/logout.ts (one card, Discard closes every form named),
  ui/Drawer.tsx (F2), ui/topstate.ts (row 7; the undrawn marks), ui/adminopen.ts, leavewar/sync.ts (helpers hand on opts),
  ui/OilDayList.tsx, ui/QualsPage.tsx, ui/HolidaysPanel.tsx, ui/WelcomeBack.tsx (marks), ui/HelpPage.tsx (its count),
  ui/discard-names.ts ("Report a problem"), testing/entry-checker.ts (the choke point counts what a door closes);
  tests: ui/msq-guard-pagedoor.test.tsx (new), msq-guard-logout, msq-guard-rollcall, msq-guard-count, msq-guard-asis
  (re-pointed / added), e2e/msq-guard-discard.spec.ts (+5); docs/file-map.md
Checks: the table above
Open items: the list above
Readings: the two above — for the coordinator
```
