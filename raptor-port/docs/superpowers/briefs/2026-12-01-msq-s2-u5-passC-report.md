# S2 step U5, Pass C — the builder's report: Outgoing and Incoming on the page, and his D3081 (one place)

Built by **Opus 5.5 (claude-opus-5-5)**, checked at the start of this pass. Worktree `D:/wt/a232-u5`, branch
`claude/msq-s2-u5-232`, over Pass B2 (`b5a857c36`). Nothing committed, staged or pushed; no build, no browser test, no
full unit suite, no lock taken. No file on the brief's "stop first" list touched (`leavewar/sync.ts`, `ui/guard.ts`,
`ui/topstate.ts`, `ui/AdminPage.tsx`, `15-admin-help.css`, `msq-world.ts`, any `msq-guard-*` test).

Read first, whole: the brief's confirmed decisions (C1–C8, C1/C2/C3/C5 winning), §3 R4/R7/R8, §4, §5 Pass C, §7, §8;
Pass 0's §2 list C1 and §6 (D7, D8, D9); Pass A's, B1's (with its fix) and B2's reports; the People & accounts line
"Outgoing and Incoming" and the full rows of D3081, D3082, D3083, D3085, D3086, D2730; the drawings' REPORT §"Redraw
under D3081" and the listings `q57-rec1-{d,p}`, `q60-rec1-{d,p}`, `q61-rec1-{d,p}`.

Names: Kestrel (149's admin), Osprey (149's member, sign-in us9), Saber (master admin, home 142), Hunter (142's admin);
149's Raven, Shrike, Heron, Falcon, Gannet (WSOs), Merlin, Harrier, Condor (pilots), none with a sign-in.

## Status

**Done.** His D3081 is switched on in this pass, in one piece with the two groups drawn: a man of the squadron's own with
a posting out still to come stands only under "Outgoing" until his date, a man with a post-in still to come only under
"Incoming" — never on People as well, never in neither. Every new test was seen failing first (or is named "pin:").
The brief's named list, the guard filter, the type check and the code check are green (§Checks).

## Changes, file by file

- **`src/ui/usersfilter-model.ts`** — the model's switch for the two groups (the order, the hiding and the counts stay
  in the model):
  - `pageOrder` takes all four of U5's places and enters Outgoing and Incoming where `none('outgoing')`,
    `none('incoming')` stood (the `none` helper went with them). So "Nobody matches." and both rules read them.
  - People is now `alone` (Pass A's piece): `groups[0].rows`, `people` ("People · n"), `shown`, `of` and `line`
    ("Showing n of m") all leave out the men in Outgoing and Incoming. `own` (the movers still in) is kept beside it.
    `listOf`'s count and the other pages' folds are untouched (Pass 0's D7: on 142's page a 149 man posting out is
    still one of "149 · 10 people").
  - Comments: every "until Pass C" line rewritten to what is built.
- **`src/ui/UsersPanel.tsx`**
  - Place keys for the open row: Outgoing's and Incoming's are the model's own fold keys, `'outgoing'` and
    `'incoming'` (OUTGOING, INCOMING) — the brief's "`out` / `in`". I used the fold keys for the reason B1 did: the place
    a row is held in is then the very fold the model holds open, and `landFold`, `pressFold` and `held` read it with no
    mapping. They are never a squadron's id, never `''` or `'#'`, and hold no `|`.
  - `GROUP_AT` = Outgoing, Incoming, the block, "View only", with `groupRows` and `GROUP_LIST`; read by `placeHolds`,
    `rowInView`, `openPlace`, `escRowAt`, `escBackAt`, `pressFold` and `row`'s `bare`.
  - **`openPlace`'s order: People → Outgoing → Incoming → the block → "View only" → the squadron folds.** Why there:
    Outgoing and Incoming hold only the page's own men, never a man of the block or of a fold, so they sit with People;
    a man the day moves (Outgoing → People, Incoming → People) is found where he now stands; the block's keys stay ahead
    of the folds, as his D3084 needs.
  - `FoldGroup` — one small piece: container, `GroupHead`, then (open) what leads, the D3085 "Nobody matches." in its
    own class (`od-gnomatch`), the rows, what follows. **"From other squadrons" now draws through it** (its markup is
    unchanged — every B1/B2 test of it green); `MovingGroups` draws Outgoing then Incoming through it, after the
    Archived fold and before the block. No new complexity comment.
  - Comments on the landing, the page's order and `openPlace`.
- **`src/ui/postout.css`** — comments only. Outgoing and Incoming wear the block's own classes (`.od-grp`), so s2-23's
  look and the first-line rule B1 wrote (`.od-top + [data-testid="acc-groups"]:empty + .od-grp`) already cover
  whichever group stands first.
- **`e2e/onedoor.spec.ts`** — his D9 re-point (below).
- **`e2e/users-fit.spec.ts`** — two new gap tests, desktop and phone (below).
- **`src/ui/msq-s2-u5-model.test.ts`** — B1's pin re-pointed; a "Pass C" describe of 9 tests.
- **`src/ui/msq-s2-u5-page.test.tsx`** — 31 new tests (2 in the first-line describe, 29 in seven "Pass C" describes).

No new source file; no new test file.

## Checks

From `D:/wt/a232-u5/raptor-port`:

| Command | Result |
|---|---|
| `npx vitest run src/ui/msq-s2-u5-model.test.ts` before the model change | 8 failed, 56 passed |
| `npx vitest run src/ui/msq-s2-u5-page.test.tsx` before the page change (model switched) | 25 failed, 57 passed |
| The Pass C page tests on HEAD's three source files (put back for one run, restored, `cmp` byte for byte) | 28 failed, 2 passed (the two pins); then the regrouping test, written last, the same way: 1 failed |
| `npm run docsize` | "every record accounted for" (its size line: over by 550, deferred — D29, as before) |
| `npx vitest run src/ui/msq-s2- src/state/msq-s2- src/ui/msq-guard- src/ui/msq-users- src/ui/userslist-model src/ui/onedoor-users src/ui/msq-bell- src/ui/postout-landing src/ui/accounts-ui src/ui/admin src/ui/msq-sqn-menu src/state/edit-rights-readers src/engine/roster-readers src/leavewar/onedoor.test.ts src/leavewar/msq-fix2-posting-tag src/leavewar/msq-war-a1-a7` | 97 files passed — 2,622 passed, 1 skipped, 7 to-do (exit 0) |
| `npx vitest run src/ui/msq-s2-u5` (after the last test was added) | 2 files, 151 passed (model 65, page 86) |
| `npx vitest run src/ui/msq-guard-open.test.tsx -t "userrow\|archrow\|giveaccess\|addperson"` | 12 passed (178 skipped by the filter) |
| `npx tsc -b` | clean, exit 0 |
| `npm run lint:changed -- --base HEAD --include-untracked` | "no new finding" (8 changed files read, this report among them) |

The first run of the named list, right after the page change (before the last three page tests and the midnight pin
were written), was 97 files, 2,618 passed, 1 skipped, 7 to-do: **nothing outside the two U5 files turned red.**

## Every test seen failing first

Search strings were checked first against every callsign and sign-in on 142, 149 and 150 by a throwaway probe test
(written, run, deleted — not in the tree; no request is seeded): "rav" Raven alone, "heron" Heron alone, "us9" Osprey's
sign-in alone, "osprey", "shrike", "merlin", "harrier", "condor", "falcon", "gannet", "kestrel" one man each, "zzqq"
nobody; for the browser tests "cinch" Cinch (142's pilot) alone and "hex" Hex's callsign and own sign-in alone.

**`msq-s2-u5-model.test.ts` — "Pass C — Outgoing and Incoming in the page's order; People without them":** 7 red on
Pass B2's model, each on the missing switch:
- five postings: `order` carries Outgoing (Harrier, Raven, Shrike, Merlin · 4) and Incoming (Heron · 1); People Condor,
  Falcon, Gannet, Kestrel, Osprey · 5;
- "Showing 3 of 5" under Pilots;
- "rav" — Raven under Outgoing alone; "heron" — Heron under Incoming alone;
- "us9" — Osprey posted out, under Outgoing alone (R5);
- "zzqq" — neither shown, "Nobody matches.";
- rule B reads them;
- `withPage` carries their folds.
Two pins, green on B2's model as pins should be: the other squadrons' folds keep their whole counts (D7 — "149 · 10
people" on 142's page), and **the midnight test owed** (`[MSQ-S2-U4-LEADS]` lead 8, the brief's §7 Pass C): Hunter
(142's admin) moved to 150 from tomorrow — today "ad2" finds him on 142's People by his sign-in; past midnight
(`pastMidnight()`) "ad2" finds nobody there, and "hun" finds him once, off People, by his callsign only.

**`msq-s2-u5-page.test.tsx`:** 25 red before the page code (the model already switched); the four written after the code
(Merlin's row past midnight, Heron's row past midnight, the man added with a post-in ahead, the regrouping onto
Outgoing) were seen red on HEAD's three source files, put back for one run and restored byte for byte: **with the rest,
29 red, 2 green — the two named "pin:"** ("zzqq" leaves neither group and says "Nobody matches."; an empty group is not
on the page). The tests:
- *One place (q57-rec1):* "People · 6" — Condor, Falcon, Gannet, Harrier, Kestrel, Osprey; "▾ Outgoing · 3" — Raven,
  Shrike, Merlin by date; "▾ Incoming · 1" — Heron. Each group a container of its own (`acc-outgoing`,
  `acc-incoming`), its heading a button in the page's heading look, `data-group`, never `data-fold`, no column heads.
  His full People row (C2): Raven "no sign-in", both dots, "posting out 4 Jan · Overseas Sqn", no grey number; Heron
  "posting in 14 Dec"; Osprey posted out — "us9", both dots, "Member", his tag; Nova added through "+ Add a person"
  with a post-in of 1 Aug — under Incoming, "posting in 1 Aug"; Kestrel posting himself out — his own row there wears
  "you", its button disabled, a press opens nothing.
- *V31:* top row, Waiting, rule A, People, Archived, Outgoing, Incoming, the block, "View only", rule B, 142, 150.
- *The folds:* each open at first, folded by a press with its count kept, back again; his D3086 (q61-rec1) — Outgoing
  folded, "rav" typed: open on Raven, the only thing under the top row; cleared, folded again; his D3085 (q60-rec1) —
  Raven and Shrike out, Pilots ticked: "Filter · 1", "People · 8", "Showing 5 of 8", People Condor, Harrier, Kestrel,
  Merlin, Osprey, "▾ Outgoing · 2" with "Nobody matches." in its own class, never a second `#accNoMatch`; E9h under
  Outgoing and under Incoming (Osprey's sign-in changed, the heading pressed: closed as Cancel does, nothing saved, no
  note, not counted).
- *A press:* Raven's Outgoing row opens his whole row there, with exactly the controls a no-sign-in man's row opens with
  on People (Gannet's); Heron's Incoming row opens too (his D3082); one opened row a page across People, Outgoing and
  Incoming; a regrouping by no act on this page (Gannet's row open on People, a posting out set for him through the
  Leave War's door, the page redrawn) — his row open under Outgoing, no note; Escape gives the keys back to his row in
  Outgoing.
- *Searching:* "rav", "heron" — found once, under the group, People not drawn; "us9" — Osprey under Outgoing.
- *The landing:* a landing on Raven, Outgoing folded by his tap first — opened for him, ringed there.
- *The day a posting lands (men posted from tomorrow, 16 Jul 26):* past midnight, page left open — no Outgoing, no
  Incoming, heading and all; Harrier (none), Shrike (SANS) and Heron on People, Heron's "posting in" gone; Raven
  archived ("▸ Archived · 1"); Merlin gone. With a row open: Osprey (none) — his row now open on People, what was typed
  kept, counted, no note; Heron — his row on People, no note; Raven (overseas, archived) — closed with the note (s2-36);
  Merlin (Delete) — closed with no note (the judge's "gone"); **a press on a screen still showing him under Outgoing,
  the day passed and nothing redrawn — Osprey's Save refused, nothing written, the note** (the one rule of a refused
  press: `listedNow` finds his place changed).
- *The first line (D3004, D3006):* "rav" — "▾ Outgoing · 1" first, 18px; "heron" — "▾ Incoming · 1" first, 18px (jsdom,
  the page's style sheets loaded, as B1's).

## Every re-point, by name and why

- **`msq-s2-u5-model.test.ts`**, B1's pin, renamed "Kestrel on 149, five postings set, with and without "hun": People's
  rows the squadron's own less the men in Outgoing and Incoming (re-pointed at U5 C — D3081) … Outgoing and Incoming in
  `order` (re-pointed at U5 C)". It pinned "movers still on People until Pass C" and Outgoing/Incoming out of `order`;
  now People Condor, Falcon, Gannet, Kestrel, Osprey · 5 and both groups in `order` with their rows and counts. Reason:
  his D3081, the orchestrator's C1.
- **`e2e/onedoor.spec.ts`** "[ONE-DOOR] desktop / phone: Archive → away on the war → Restore from a later post-in → …"
  (his D9): after Restore with post-in 19 Oct on the 27 Sep clock, Rocky (Hex) is now expected under
  `[data-testid="acc-incoming"]`, none of him on `#accList`, his Sign-in dot "Can sign in" there. Reason: D3081 — his
  post-in is still to come. **Not run here.**
- **Pass 0's list C1 held:** no other unit test read a man coming or going on People — the full named list stayed green
  with nothing else changed.
- Outlaw (142's member) is untouched and at home in the U3/U4 files (B2's note); no U3/U4 file changed.

## Pins flipped

None beyond the re-point above. The block's markup is unchanged by its move onto `FoldGroup` (every B1/B2 test of it
green, unchanged).

## What a person sees differently (each with its drawing)

- **A man with a posting out set leaves People and stands only under "▾ Outgoing · n"** until his date; a man with a
  post-in ahead only under "▾ Incoming · n" — `q57-rec1-{d,p}` (People · 6; Raven, Shrike, Merlin; Heron). The groups'
  look and their rows' place are `s2-23`'s (C6: its People list set aside by D3081).
- **People's count leaves him out** ("People · 6" with three going and one coming); the groups count him; ALL AVAIL,
  the Leave War and the schedule still count him until his date (unchanged — D3081's row).
- **His row there is his whole People row** — sign-in or "no sign-in", both dots, the role badge, the amber tag, "you" —
  and a press opens it there with every control (C2); an Incoming row opens too (D3082). His own row opens nowhere.
- **By date, soonest first, A to Z within a date** (D3083 — Pass A's).
- **"Showing n of m" counts People alone** — "Showing 5 of 8" under "People · 8" (`q60-rec1`).
- **A tick that empties Outgoing or Incoming, no search:** its heading, whole count and "Nobody matches." (`q60-rec1`).
- **A heading he folded opens on a match while searching, folds again on clearing** (`q61-rec1`).
- **A search finds him once, under his group** — the old "shows in People and in Outgoing while searching" is gone
  (D2730 Q7 set aside).
- **Past midnight on his day** he leaves the group at the page's next draw; the heading goes with its last man.
- For the walk (C7): Kestrel, the last admin, posting himself out — his row under Outgoing wears "you" and cannot be
  opened, as on People (D306 holds the posting on its date).

## Browser tests owed a run (the orchestrator's)

- `e2e/onedoor.spec.ts` — both views (his D9 re-point).
- `e2e/users-fit.spec.ts` — two new tests, desktop and phone 402, beside B1's three: **"Incoming" first under the top
  row, 18px** (Saber archives Hex and restores him with a post-in of 19 Oct on a 27 Sep 26 clock, as [ONE-DOOR] does;
  "hex"); **"Outgoing" first, 18px** (the same clock; Saber posts Cinch out from 19 Oct through the Leave War's own
  posting sheet — month OCT, his day, ⋯ → Post out, "Post out" pressed, as the posting sheet's own test does; then
  "cinch"). A risk named: the Outgoing test's set-up drives the Leave War at that clock; if its October or Cinch's
  19 Oct is not where that clock puts it, the set-up fails before the measure, not the gap. B1's three are still owed
  too.

## What Pass D (the records) must know

- `docs/ui-contracts.md` §Admin → Users — one door: the order with Outgoing then Incoming after Archived and before the
  block; **one place (D3081)** — who fills each group (the page's own men only, through the one posting reader, C5),
  People's rows, count and "Showing n of m" without them, the other pages' folds whole (D7); the full People row and its
  press (C2, D2730 Q6, D3082); by date (D3083); empty → not on the page; D3085's line (`od-gnomatch`); open by default,
  D3086; one opened row a page across People, Outgoing, Incoming, the block and the folds; the place keys and
  `openPlace`'s order (above); the day a posting lands (back to People / Archived / gone, the row following or closing
  by its judgement, a stale press refused with the note); the first-line gap for whichever group stands first.
- D2730 Q7 and the brief's "checked and not a question" lines on a man in two places are set aside by D3081 — where a
  record still says "in People and in Outgoing while searching", it is stale.
- `docs/feature-impact.md` §4: the posting groups and the tag read one posting reader; a group joins the model's one list.
- `docs/file-map.md`: no new file in Pass C.
- `OUTSTANDING.md`: `[MSQ-S2-U4-LEADS]` lead 8 (the midnight test owed) is now carried by the model pin named above;
  `[MSQ-S2-U3-LEADS]` lead 3 changed again (People's "of" now leaves out the movers too).

## Open items

1. The browser tests above are unrun.
2. Held (C5): a man arriving from another squadron (the Transfer step) is not built; Outgoing and Incoming hold the
   squadron's own men only, and the drawing `q56t-rec-*` is not checked.
3. The drawings' "From other squadrons · 4" (q57-rec1, q60-rec1) counts men the test world lacks; the world gives 3 —
   not a difference to fix.
4. `GROUP_LIST` repeats the two new list ids `MOVING` draws (and B1's two); small, named here for the tidiness note.

## Ten-line summary

1. Built by Opus 5.5 (claude-opus-5-5); nothing committed, no build, no browser test, no lock, no "stop first" file.
2. His D3081 is on: a man coming or going stands only under Outgoing or Incoming until his date, never on People too.
3. People's rows, count and "Showing n of m" leave him out (Showing 5 of 8, q60-rec1); other pages' folds stay whole.
4. Each group draws his full People row and opens it there; Incoming too (D3082); his own row opens nowhere.
5. One group piece now draws Outgoing, Incoming and "From other squadrons" (the block's markup unchanged).
6. Place keys 'outgoing'/'incoming'; openPlace asks People, Outgoing, Incoming, the block, View only, then the folds.
7. Past midnight the man leaves his group; his open row follows to People, or closes by its judgement; a stale press is refused.
8. Tests: 9 model (7 red first, 2 pins), 31 page (29 red first on Pass B2's code, 2 pins); the midnight test owed added.
9. Re-points: B1's model pin, and e2e/onedoor (his D9); nothing else turned red; two e2e gap tests added, unrun.
10. Checks: the named list 97 files, 2,622 passed; the guard filter 12; tsc clean; the code check no new finding.
