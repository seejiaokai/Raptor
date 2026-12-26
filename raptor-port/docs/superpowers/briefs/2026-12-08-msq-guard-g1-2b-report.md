# G1-2b report — "Discard what you typed?" at the bell, the ☰ menu's squadron row and switch line, the name badge, "Edit on 142 →", the Input window at the switch; Keep editing brings the form's Admin section back (chat 323, the night of 8 Dec 26)

Builder: a fresh Opus 5.5. Branch `claude/msq-s1-guard-6ae5e1`, on top of 5ee9e9b2d, in `D:/raptor-work/chats/guard-323`. Not
pushed. Brief: `2026-12-08-msq-guard-g1-2-brief.md` — Revision 4a over 4 over 3 over 2 over the body; its fresh Fable check
`…-g1-2b-brief-fable-check.md`, F1–F12 applied as worded, with Revision 4a's decisions on top. Built in the four parts
Revision 4a names, each committed once its own tests were green and seen failing first: (a) 1efcda837, (b) 6d45955f6,
(c) 6d18a880f, (d) the commit that carries this report. Raw outputs: `D:/raptor-work/chats/guard-323-out/`.

## Status

READY FOR INDEPENDENT REVIEW — every part built and committed; its tests, the guard files, F11's thirty-odd files, the
build and the browser file green. Not done here (not this step's): the fresh Fable word read of the card's names
(Revision 4 item 9 — no name was added), the code reads, the walk.

## What it does now, in plain words

- **A bell line about another squadron** (drawn: 04a), **the lit bell** (04b), **the bell's OIL tap**, **his SANS reminder**
  and **a holiday's line**, wherever the tap would bring another squadron into view: with two or more boxes typed in a form
  (the Input window at one change), the card "Discard what you typed?" hangs under what was pressed — under a line, inside
  the bell's list, the list open under it. **Keep editing:** nothing moves, the caret back in his box, the bell's list
  closed, the line still unread (his D3442, reading 2). **Discard:** the tap goes on as today — the other squadron, the
  page, the window — and asks nothing a second time, even after the Tracker's question or a save it waited for.
- **A line or the lit bell of his own squadron, pressed while he views another squadron** (the page door): the same card
  under the line. Discard brings his own squadron and the page back as before.
- **Help's "Report a problem"** half typed (Category and words) is named on the card when a bell tap would take him to
  another squadron and then another page. A tap that changes no page (a holiday's line) leaves Help and its words alone.
- **The ☰ menu's squadron row** (01, the phone): the card under the row, inside the menu's squadron list, the list and the
  menu open under it. Keep editing closes both; Discard enters the squadron and leaves the menu open (his D2384).
- **The ☰ menu's switch line** (02, the phone) and **the name badge** (03, a desktop): the card under what was pressed;
  Keep editing stays in the view he was in; Discard switches. **The Input window** asks here at one change, both ways
  (his D3413 141 A); Discard closes it by its quiet close, its own "Close it and lose them?" never asked as well.
- **"Edit on 142 →"** (06): the card only when another form of two boxes is open on the page ("Add a person"); the short
  row it sits in never asks by itself.
- **Keep editing brings the form's own part of Admin back** (his D3442, reading 1): "Add a person" half typed on Users,
  Squadrons then shown — Keep editing shows Users again, the form in view, the caret in his box; the mirror for
  "+ New squadron"; on his iPhone, from the list of sections too.
- No new words on screen.

## Changes

| Part | Files |
|---|---|
| (a) the bell | `state/belltap.ts` (`enterForLine` asks after the save wait, before the Tracker; every `again` hands back the answer the press carries; `tapLoses`; `openBellRequest(open, toast, carried)`), `state/store.ts` (`ownFirst` asks before the page and runs again with the answer; the landing's closing and its page carry the press's pass; `otherRoad` drops only `'undrawn'`), `ui/topstate.ts` (`openNotice(n, carried)`, `bellTap(from, carried)`, each tap's `loses`), `ui/OilDayList.tsx` (`openInput(r, carried)`), `ui/DiscardCard.tsx` (`.bell-list` a host; Keep editing closes it), `ui/scheduler/27-ask-card.css` (`.bell-list > .askcard` 501) |
| (b) the pick and the switch | `state/pick.ts` (`pickPress` gone), `state/store.ts` (`discardFirst` in `switchFrom` and `afterSwitchAsk`; `closeThenSwitch` carries no mark), `ui/Drawer.tsx` (the ☰ row and switch line press the door before the menu is tidied), `ui/DiscardCard.tsx` (`#drawer .drawer-sqn` a host), `27-ask-card.css` (`.drawer-sqn > .askcard` 441) |
| (c) Keep editing's Admin section | `ui/DiscardCard.tsx` (`keepEditing` asks Admin for the form's section, `flushSync`, before it scrolls and gives the keys back; its header rewritten citing ruled D3442) — `ui/AdminPage.tsx` not edited |
| (d) marks and comments | `state/guard.ts` (`DiscardMark = 'undrawn' \| 'G1-4'`, its comment), `testing/entry-checker.ts` (comment), `ui/Drawer.tsx` (the switch line's press named `switchLine` for the code check) |
| tests | new: `ui/msq-guard-discard-bell.test.tsx` (34), `ui/msq-guard-discard-switch.test.tsx` (26), `ui/msq-guard-discard-admin.test.tsx` (5); re-pointed, each naming the ruling: `msq-guard-drops` (bell, ☰ and switch presses answer Discard where the card stands), `msq-guard-doors` (the ☰ list), `msq-guard-discard` (G1-2a's two "asks nothing yet" pins — now asks), `msq-guard-pagedoor` (F4 pin — no `'G1-2b'` mark), `msq-guard-rollcall` (the five census lines of calls that changed; `landThrough`'s page left the after-closing list); `e2e/msq-guard-discard.spec.ts` +9 |
| docs | `docs/file-map.md` (four entries), this report |

## Checks (from `D:/raptor-work/chats/guard-323/raptor-port`)

| Check | Result |
|---|---|
| `npx vitest run src/ui/msq-guard- src/state/perms-scan` (27 files) | PASS 1327 + 9 todo |
| F11's other files by path filter (`final-f11.txt` — 37 filters: the bell, memberview, ☰ menu, pick, S2/S3, Tracker, state doors, signin-kinds, perms, Leave War notices, plus msq-s2-u3/u5/u6c) | PASS 65 files, 1121 tests |
| `npm run lint:changed` | first run: 1 finding of mine (a `.then` inside the ☰ switch line's JSX handler) — fixed by naming the press `switchLine`; final run: no new finding |
| `node scripts/readings.mjs` on the nine touched source files | none open, none unrecorded |
| `npm run readings` (whole branch) | 23 open, all in older rulings rows; none of G1-2b's |
| under the checks lock: `npm run build` | PASS |
| under the lock: `E2E_PORT=4334 npx playwright test e2e/msq-guard-discard.spec.ts --project=raptor` (4334 checked free before) | PASS 19/19 (the 10 before and the 9 new). Lock released at once |
| `npm run docsize` | docsize OK (its size line OVER by 1563, the deferred D29 one) |
| the full unit suite, the whole browser run, the Tracker smoke | NOT RUN — not asked |
| the GitHub-only browser files that press the badge or the bell (`msq-s3-badge`, `msq-job2`, `oilwait`, `insights`, `geometry`, `leavewar`) | NOT RUN here — to be read on GitHub's run before review (F11) |

A timing flake met once under load: `msq-s2-u6c-cards` "round 2: 149 picked mid-glide…" failed in a 65-file run and passed
39/39 alone (G1-2a's report met the same one). `msq-guard-note` "every row whose page is a page…" timed out once under the
same load and passed in the next run.

## Failing first — each new test seen failing on the old code

- **(a)** `msq-guard-discard-bell.test.tsx` on the code before part (a): **26 failed, 8 passed** of 34
  (`red-a-bell.txt`). Every failure for the reason meant: no card at the line, the bell, the OIL tap, the SANS reminder, the
  holiday's line or the page door; and where Help's form was typed, the test set-ups' page check caught the old landing
  dropping it unasked (`helpbug` at risk, no Discard). The 8 that passed are **pins, listed apart (F10)**: "Not saved" → the
  Retry note; one box; another person signed in under the card; a holiday's line from Help (from 149 and from 150) leaves
  Help's form; the OIL list closed by a pick; a pick from Help keeps Help's form (item 7); a line of his own squadron on his
  own squadron asks nothing here (card 156).
- **(b)** `msq-guard-discard-switch.test.tsx` before part (b): **23 failed, 3 passed** of 26 (`red-b-switch.txt`). The 3
  pins: one box at the ☰ row; nothing typed at the switch line; the short row's one choice alone at "Edit on 142 →". Two
  "Not saved" tests failed there on a wrong premise of mine (the save refused before the press leaves the status "unsaved",
  so the press waits); rewritten as G1-2a's is (a save going at the press, then refused) they are pins too. The chip's pin
  failed on the old code only because no card stood to answer.
- **(c)** `msq-guard-discard-admin.test.tsx` before part (c): **3 failed, 2 passed** of 5 (`red-c-admin.txt`) — the section
  shown, not the caret, is the failing assertion (F8: jsdom focuses a hidden box). The 2 pins: the section already shown;
  Discard with the form out of sight.
- **The browser file's 9 new cases**: not run on the old code (it draws no card at these presses; each waits for it).

## Each Fable fix and what holds it

| Fix | Built | Held by |
|---|---|---|
| F1 the answer through every `again`; `openBellRequest`'s `{}` | `enterForLine` hands `again` the answer; Tracker and save waits hand back `opts.discard`; `openNotice`, `bellTap`, `openBellRequest`, `openInput` take `carried`; the request's page ask gets `o` | bell: "Discard … exactly one card", "Discard, then the Tracker's question and Discard them: no second card", "Discard, then a save …: no second card", lit bell "exactly one card", "the lit bell for his OWN squadron's request … one card" |
| F2 the page door: 3a in `ownFirst`, its run again, its landing's pass, `then(true)` | as worded; `landThrough`'s closing `passOf(kept.opts)`, its page `passOf`; `ownFirst`'s page `passOf(k.opts)` | page-door block: the card naming "Report a problem", Keep editing, Discard with the closing's passes asserted to carry `helpbug` and no mark, the line taken from his bell → no window, a holiday's line from Help, Discard then the Tracker's Stay |
| F3 strip only `'undrawn'` | `otherRoad` | "setPage … asks: 'G1-4' … closing told 'G1-4'", "… asks: 'undrawn' … the card"; pagedoor F4 pin re-pointed |
| F4 Help's form at a tap that changes page | `tapLoses(page)` per caller | the three taps from Help name "Report a problem"; a holiday's line leaves it |
| F5 Keep editing closes the bell's list; `.bell-list` host, 501 | as worded | bell "Keep editing: the bell's list closed …, the line unread"; browser bell line at two sizes |
| F6 the ☰ row | the door before the list is tidied; `discardStanding().done`; `.drawer-sqn` host, 441; `pickPress` gone | switch file ☰ block (6 tests + 2 pins), incl. the Tracker case (the menu closed before the question stands); browser ☰ row |
| F7 the ☰ switch line; 3a in the switch | as worded (`switchLine`); `discardFirst` in `switchFrom` / `afterSwitchAsk`; `closeThenSwitch` no mark | switch-line block; badge block; browser switch line and badge |
| F8 Keep editing shows the section | `requestAdminUsers(false)` / `requestAdminSquadrons()` under `flushSync`, read by `usersOutOfSight` / `squadronsOutOfSight` | admin file (Users, the mirror, the phone's list of sections); browser at two sizes, Initials focused and in view |
| F9 item 4's three | both ways; the badge over the window (browser); the window's own question never doubles | "the other way …", browser "the badge with the Input window changed", "the window's own … one card, ours" |
| F10 pins apart; missing cases | listed above; "Not saved" and a save going at each new door; a second door by the keys while the card stands in the bell's list and the ☰ menu; signed out under the bell's card; SANS reminder and holiday's line bringing another squadron; the short row alone | the three new files |
| F11 the thirty-odd files | run by path filter | Checks |
| F12 stale lines | `DiscardMark` without `'G1-2b'`; the comments of `state/guard.ts`, `belltap.ts`, `store.ts` (landing, setPage's other road, `ownFirst`, `closeThenSwitch`), `pick.ts`, `entry-checker.ts` and `DiscardCard.tsx`'s header rewritten; the same-squadron `'undrawn'` marks in `topstate.ts`, `OilDayList.tsx`, `WelcomeBack`, `HolidaysPanel`, `QualsPage` left (card 156) | the rollcall's R11 undrawn rows still 5, 6, 8, 9, 10, 22 |
| Revision 4 item 8 (G1-4's carried line) | on G1-2b's road — fixed: `landThrough` carries the press's pass; its `'G1-2b'` default is gone | page-door "Discard … the landing's closing carries his answer"; G1-4 need not change that line |
| Revision 4 item 7 (Help at a pick) | no press reaches it (Help is offered on every squadron) | pin "a pick from Help keeps Help's form"; at a bell tap it is asked (F4) |

## The roll-call — every door and press after G1-2b

| # | Press | Now |
|---|---|---|
| 1 | the top bar's squadron list | **asks** (G1-2a; G1-0's drawing) |
| 2 | the ☰ menu's squadron row | **asks** (card 154, 01) |
| 3 | "Edit on 142 →" | **asks** — only for another form open on the page; the short row holds one box at most (06) |
| 4 | a pick called with no press named (a new caller) | **asks** — no road of the pick carries a mark |
| 5 | the name badge | **asks** (03) |
| 6 | the ☰ menu's switch line | **asks** (02) |
| 7 | the Input window's "Back to the admin view" chip | **must not, because** no press reaches it: the switch closes the window first, so it is never held (pinned) |
| 8 | a bell line about another squadron | **asks** (04a) |
| 9 | the lit bell, a request of another squadron | **asks** (04b) |
| 10 | the bell's OIL tap bringing another squadron | **asks** (covered by 04b) |
| 11 | his SANS reminder bringing his own squadron | **asks** (covered by 04a) |
| 12 | a holiday's line bringing another squadron | **asks** (covered by 04a) |
| 13 | a line or the lit bell of his own squadron from a squadron he only views (the page door) | **asks** — the coordinator's decision (1), told to him |
| 14 | Help's "Report a problem" at a bell tap that enters and changes the page | **asks**, naming it — the coordinator's decision (2) |
| 15 | the OIL list's card bringing another squadron | **must not, because** no press reaches it: the list is the squadron in view's and every door closes it (pinned); reached, it asks by the bell's code |
| 16 | a page link or tab while a squadron he only views is in view | **must not, because** only View-only Sched and Help are offered there; reached, it asks (`ownFirst`) |
| 17 | a same-squadron caller's `'undrawn'` on the other squadron's road | **asks** — the mark dropped (`otherRoad`) |
| 18 | same-squadron bell lines that change page, "Check my quals", the Calendar's buttons, Quals' "+ Add person", the OIL list's card on its own squadron | **undrawn mark** (G1-3b's rows 5, 8, 9, 10, 22 — card 156) |
| 19 | the Undo's row 21, its page landing and its waited page | **carries 'G1-4'** (G1-4's) |
| 20 | each door's run again after Discard (`again`, `ownFirst`'s `run`, `pickFrom`, `switchFrom`, `afterSwitchAsk`) | **carries an answer** |
| 21 | the page door's landing (its closing and its page) | **carries an answer** — the kept press's pass |
| 22 | Logout | **asks** (G1-3) |

## Open items

1. **Not driven in a browser:** the lit bell for an access request (it needs a stranger's sign-up; the card hangs from the
   bell exactly as G1-3b's bug-report bell, proved at both sizes), and the board's own bell with "Add a holiday" half typed
   (F10's extra case). The bell-line case plants its line through the test bridge's `NOTICES`, not by another person's act.
2. **GitHub's run** must be read for the browser files that run only there (F11).
3. **The names** — no name added; the fresh Fable word read of the table (Revision 4 item 9) is the coordinator's.
4. **Card 156** — the same-squadron presses still carry `'undrawn'`; told on the page, waiting for his look.
5. **The walk** — the coordinator's (the bug check's order); the code reads — Astra, a fresh blind Opus, and Fable on his
   standing call.
6. **The flake** above (`msq-s2-u6c-cards`), not this change's.

## Readings (none settled by me)

- **The two told to him** — built as the coordinator decided, covered by his rules (Revision 4a, "For the owner"): a line or
  the lit bell of his own squadron pressed while he views another asks under the line; Help's report is named when a bell tap
  takes him to another squadron and another page.
- **The ☰ squadron row's Tracker case**: the menu still closes before the Tracker's question is seen, but it now closes in the
  same turn right after the door rather than before it (the door must be pressed first for the card to hang from the row) —
  a technical order, nothing he sees differs.
- **The bell's OIL tap, after Discard**: the page change on the squadron just entered carries only its own `'undrawn'` mark,
  not his answer — it asks nothing there either way (same squadron, card 156).
- No other reading; every other choice cites his ruling (D3349, D3613, D3413, D3436, D3442, D2384) or the check's Fix block.

```
Status: READY FOR INDEPENDENT REVIEW
Changes: state/belltap.ts, state/store.ts, state/pick.ts, state/guard.ts; ui/topstate.ts, ui/OilDayList.tsx, ui/Drawer.tsx,
  ui/DiscardCard.tsx, ui/scheduler/27-ask-card.css; testing/entry-checker.ts (comment); tests: three new files, five
  re-pointed, e2e/msq-guard-discard.spec.ts +9; docs/file-map.md
Checks: the table above
Open items: the list above
Readings: the three above — for the coordinator
```
