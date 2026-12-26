# U3 final report (chat 223, S2): passes A, B and C. Builder: Opus 5.5

**Model:** Opus 5.5 (claude-opus-5-5).

**Status:** All three passes are built in D:\wt\a223-u3, on local branch a223-u3. Nothing is committed, staged, pushed or built, and the checks lock was not taken. Final checks after Pass C, each test file run alone:
- **Tests:** 86 of the 87 listed files pass whole.
- **The one red file is the guard roll-call** (msq-guard-rollcall.test.ts, R5 (a)). Two of its tests fail on purpose, because it does not yet list "Edit on 142 →" as a new caller of the pick's door. Per your instruction **I did not edit it**; the exact change is in §1.
- **Type check:** clean.
- **Code check:** no new finding.
- **Document check:** OK.

U2L's round-2 files were not copied in.

## 1. The roll-call file: the exact change it needs (not made — your call)
- **File:** `src/ui/msq-guard-rollcall.test.ts`, the `DOOR_CALLERS` list (about l.846–866).
- **The change:** append this one row, after the `ui/Drawer.tsx` `pickSquadron` row:
  ```ts
  { file: 'ui/UsersPanel.tsx', fn: 'pickSquadron', line: 'const r = pickSquadron(home)', why: '"Edit on 142 →" (D2652 N5) — a pick, through its own door' },
  ```
- **Why it is needed:** "Edit on 142 →" calls the pick's own door, as the brief requires (R7, K4). R5 (a) pins every caller of that door, so it reports the call as unknown. The scanner's self-check also fails for the same reason: its planted-caller case compares against the whole found list.
- **Both red tests:**
  - "the non-test callers of enterSquadron … pickSquadron and enterForLine are §4.1's";
  - "(the scanner's own check) a planted caller is caught…".
- **With the row added,** both should pass. I have not run it with the row added, because that needs the edit. A planted second call would still be caught.
- **One thing I did to avoid touching this file further:** R5 (c) pins `openAdminUsers`'s first line exactly. So instead of changing that line, the "open his row" flag goes through a separate one-line setter (`requestAdminRowOpen`).

## 2. Pass C: what was built
- **The link.** "Edit on 142 →" sits on another squadron's man's opened short row, after Save · Cancel, in the roles fold's link look as drawn (u6-*-edit).
  - It is shown to whoever may act as an admin of the man's home squadron that day: its own admins, a Plan holder of it, or a master admin. This is read afresh on every draw.
  - It is shown on a row with no sign-in too, beside Cancel (decision 5).
  - It is never shown to Kestrel (149's own admin) on Ranger's (142's member) row.
- **The press, in this order:**
  1. The row is judged first. If it changed, nothing is picked, the row closes, and D2730 Q13's note shows.
  2. The destination is checked again (decision 13): he must still be an admin of the man's home squadron, and the man still its own. If not, nothing is picked and nothing is said; the page redraws, so the link goes.
  3. The pick's own door runs. Its refusals and notes are as built.
  4. Once the pick has landed, the destination is checked once more. Only then does the app's one landing road open Admin → Users on 142 with his whole row open and ringed (decision 6). The Filter's ticks and the search are cleared so neither can hide it (decision 12).
- **How the landed row opens.** The row is opened inside the page's one write of open work, under the same "is he an admin here" check as every opened row. It is not a second writer.
- **Files changed for it:**
  - `src/ui/UsersPanel.tsx`: the link and its press; the landing's "open" flag; the opening inside the one write; one opened row a page (the landed row counts as opened on People).
  - `src/state/view.ts`: the "open" flag on the request, and `requestAdminRowOpen`.
  - `src/ui/adminopen.ts`: an optional `open`.
  - `src/ui/AdminPage.tsx`: carries `open` into the ring.
  - `src/ui/scheduler/15-admin-help.css`: `.acc-jump`, the link's look (12px, bold, the accent colour, right-aligned, wraps under the buttons on a phone only where it does not fit).
  - The landing's search, ticks and group writes moved into one helper (`landWrites`), so the landing hook stays under the code check's complexity limit.
- **Touched outside §21.2's list:** `ui/AdminPage.tsx` (one field), `state/view.ts`, `ui/adminopen.ts`, `state/edit-rights-readers.test.ts`, `ui/scheduler/15-admin-help.css`.
- **Records:**
  - `docs/data-schema.md` (the "named" row);
  - `docs/ui-contracts.md` (the Squadron ticks marked retired; a new "The other squadrons, folded" paragraph covering "Edit on 142 →"; the stale Home squadron paragraph marked GONE);
  - `docs/feature-impact.md` (the folds and the open row's place as a seam with the judge);
  - `docs/notifications-register.md` (the Plan line's tap now opens his group; the master-admin row);
  - `docs/file-map.md` (a chat 223 entry with the three new test files).

## 3. Pass C tests: msq-s2-u3-edit.test.tsx, 14 tests, all green
**Before the build, 13 failed and 1 passed.** The one that passed is now named as a pin ("pin: Kestrel … not drawn"). The failures said the link was missing (`expected undefined to be 'Edit on 142 →'`, `"Edit on 142 →" is drawn: expected null`).

**The tests:**
- Drawn for Hunter (142's admin) and for Saber (master admin), after Save · Cancel.
- Not drawn for Kestrel (pin).
- Drawn on a no-sign-in row, beside Cancel.
- The press with nothing typed: lands on 142, whole row, ringed, no note.
- Decision 12, Saber with "Plans 149" ticked, on Hunter (142's admin): the tick would hide him on 142, and it is cleared.
- Decision 12, Hunter with a CAT tick and "rang" typed: both cleared.
- Ranger moved to 150 with nothing redrawn: nothing picked, the row closes, the Q13 note.
- A line picked and not saved: refused, with the Blocked note, still 149, the row as it was — "changes at KR (D2825)".
- A failed save waiting ("Not saved"): refused with the Retry note.
- Decision 13, right lowered before the press.
- Decision 13, right lowered during a save wait.
- Pin: the save lands and his right is unchanged, so the whole row opens after the wait.
- The Tracker's question answered Stay.

**Red seen for each check separately**, by switching each off for one run:
- the destination check at the press off → "lowered before the press" fails (142 picked at the press);
- the check after landing off → "lowered during a wait" fails;
- the clearing of ticks and search off → both decision 12 tests fail.

Every switch was removed afterwards; I checked none remain.

**Re-pointed in Pass C:**
- `msq-s2-row.test.tsx`: the opened short row's buttons now include "Edit on 142 →" for an admin of his home squadron (Hunter on Ranger and on Saber, Saber on Ranger, and the no-sign-in row). Commented as U3, D2652 N5.
- `edit-rights-readers.test.ts`: UsersPanel's `adminOfUnit` count goes from 1 to 2, with the reason rewritten.

**Test reading, named:**
- The brief's "View picked" case uses None picked instead, because Ranger already holds View of 149.
- The decision 13 tests make Hunter's change by signing in as Hunter and back. That sign-in swap puts the short row away silently, so those tests do not check that the short row stays open afterwards.

## 4. Passes A and B, in short (as reported and accepted)
- **Pass A — the lists:**
  - every other squadron's live men are listed, for each page (`foldsOf`);
  - the search matches another squadron's man by callsign only (Q9);
  - `hasUsersRow` answers a man in a group;
  - the Squadron ticks and `addHomeChoices` are gone;
  - the filter keeps Seat, CAT and Role only;
  - the CAT chips include the groups' men (decision 14).
- **Pass B — the page:**
  - the folded headings at the page's foot, in the one order;
  - which group is drawn open: his tap, the search's match, and always the group holding the open row (decision 3);
  - a heading folded over an open row closes it as Cancel does (E9h);
  - one opened row a page (decision 1);
  - no grey number inside a group;
  - no account id on a short row (decision 2);
  - the Archived belt and the landing that opens his group (R8, Q4);
  - the four stale comments fixed;
  - 17 UI test files re-pointed, plus u2fix-tap and u2l-tap.
- **Your answers to Pass B:** the line stays unread under the Blocked note, and the check I added is kept. The `[USERS-PANEL-SPLIT]` exemption is kept.

## 5. For the security reader
**(f), now easier to reach:** a regrouped row that is on screen keeps its pick, so its Save can give View to a man who now holds nothing.
- **Example:** Saber gives Mako Plan of 149, opens Mako's row and picks View. Saber's own Undo takes the Plan away. The row is now drawn under "▾ 150", still open with View picked. A Save then gives View.
- **Where it is pinned:** rejudge10, rejudge3 §14, rejudge4 §26, rejudge5 §33, and u3-page.

**The protection added in Pass B:** a press counts only where the open row still stands where the screen showed it. An unseen regroup refuses the press with the note; a row that was put away closes silently.

**What "Edit on 142 →" can reach, and where to look:**
- It reaches 142 only through the pick's door.
- The right is checked at the press and again after the pick lands.
- The landed row is judged whole only because his home is now the page's.
- The doors' missing squadron check on Restore and Delete is as the brief says (security item 3), for the coordinator.

## 6. My readings, for his look
1. A group counts as matched only if a match survives the ticks (your reading 5).
2. A press on a group's heading during a search holds until the search changes. Taps made before the search are kept.
3. Where a man stands in two places, the ring goes on one only: People if he is there, otherwise his group.
4. The bell's landing opens his group only when he is not on People.
5. The Archived belt uses the "is he another squadron's man" check.
6. Decision 2 was done in Pass B, the opened short editor included.
7. New in Pass C: a right lowered before the press, unseen, picks nothing and says nothing; the link simply disappears on the redraw. No words exist for this case, and none were written (decision 13, D1625).
8. New in Pass C: a right lowered while the pick waited still lets the pick land on 142, because the pick's own door cannot be changed in U3. Only the opening of the whole row is stopped.
9. New in Pass C: the landed row is opened on People (one opened row a page).

## 7. Things he will see differently
- The folded headings at the page's foot.
- No Squadron ticks for a master admin.
- Bell taps on a Plan line now open a group, ringed.
- "Edit on 142 →", including on a no-sign-in row under "No sign-in. Ask 142's admin…" (decision 5). That sentence may read oddly to 142's own admin; named for his look.
- The refused "Edit on" note stands under the squadron button.

## 8. Notes for you and the coordinator
1. **KR will change the "changes at KR (D2825)" pin** in msq-s2-u3-edit (the refusal over an unsaved pick).
2. **For chat 204:** the bell-tap code's (`ui/topstate.ts`) comments at l.131–133 and about l.222–227 are stale.
3. **For the coordinator:** the bell's squadron list (`state/bellsqn.ts` l.62) still sorts by number itself.
4. **A slip of mine, now fixed:** for a few minutes two test runners ran at the same time. Stopping the background task had not stopped its loop. I killed every stray runner and ran the whole list again as one clean run; the counts above are from that run.
5. **One stray change of mine:** in Pass C I used one `sed -i` on the new, untracked test file before the guard stopped me. It was already plain line endings, so nothing changed beyond the intended line.

## 9. Final counts (each file alone, one clean run)
- **state msq-s2-*:**

  | File | Tests |
  |---|---|
  | order | 14 |
  | plan | 4 |
  | u2-doors | 40 |
  | u2-gate | 18 |
  | u2-lines | 26 |
  | u2-replay | 43 |
  | u2fix-appactor | 5 |
  | u2fix-enable | 9 |
  | u2fix-home | 2 |
  | u2fix-memberview | 5 |
  | u2fix-moveday | 1 |
  | u2fix-redo | 3 |
  | u2fix-told | 7 |
  | u2fix10-gate | 35 |
  | u2fix11-gate | 27 |
  | u2fix12-gate | 35 |
  | u2fix2-enable | 9 |
  | u2fix2-moveday | 8 |
  | u2fix2-posting | 9 |
  | u2fix3-d2903 | 14 |
  | u2fix3-moveday-astra2 | 2 |
  | u2fix3-moveday-fable1 | 4 |
  | u2fix3-moveday-opus2 | 1 |
  | u2fix3-moveday-security1 | 3 |
  | u2fix3-moveday-security4 | 1 |
  | u2fix3-moveday | 12 |
  | u2fix3-placeholder | 4 |
  | u2fix3-posting | 11 |
  | u2fix3-role-off | 8 |
  | u2fix4-moveday | 85 |
  | u2fix4-rename | 18 |
  | u2fix4-squat | 18 |
  | u2fix6-gate | 19 |
  | u2fix7-gate | 28 |
  | u2fix8-gate | 45 |
  | u2fix9-gate | 39 |
  | u2l-lines | 46 |

- **ui msq-s2-*:**

  | File | Tests |
  |---|---|
  | asis | 24 |
  | d2826 | 58 |
  | lists | 11 |
  | rejudge | 23 |
  | rejudge10 | 21 |
  | rejudge11 | 11 |
  | rejudge2 | 52 |
  | rejudge3 | 39 |
  | rejudge4 | 110 |
  | rejudge5 | 83 |
  | rejudge6 | 21 |
  | rejudge7 | 14 |
  | rejudge8 | 32 |
  | rejudge9 | 15 |
  | row | 15 |
  | u2-row | 20 |
  | u2-tap | 4 |
  | u2fix-tap | 5 |
  | u2fix2-postsheet | 5 |
  | u2fix4-signin-box | 9 |
  | u2l-tap | 4 |
  | u3-edit | 14 |
  | u3-model | 19 |
  | u3-page | 17 |

- **The guard files:**

  | File | Tests |
  |---|---|
  | asis | 29 (+4 todo) |
  | doors-bell | 79 |
  | doors-switch | 104 |
  | doors-undo | 22 (+1 todo) |
  | doors | 125 (+1 todo) |
  | drawn-board | 30 |
  | drawn-landing | 30 |
  | drawn-midnight | 30 |
  | drawn-rights | 31 |
  | drawn-role | 30 |
  | g | 33 |
  | input-sqn | 42 (+1 todo) |
  | note | 65 |
  | open, with the brief's filter | 12 (178 skipped) |
  | **rollcall** | **47 passed, 2 failed (§1)** |

- **Also:**

  | File | Tests |
  |---|---|
  | msq-users-filter | 19 |
  | userslist-model | 7 |
  | msq-users-row | 7 |
  | onedoor-users | 22 |
  | accounts-ui | 21 |
  | admin | 5 |
  | postout-landing | 4 |
  | msq-sqn-menu | 13 |
  | msq-bell-tap | 12 |
  | state/edit-rights-readers | 4 |
  | engine/roster-readers | 3 |

- **Type check** (`tsc -p tsconfig.app.json`): exit 0.
- **Code check:** "no new finding (36 changed files)".
- **Document check:** OK.

## 10. Questions
1. May the host add the one `DOOR_CALLERS` row in §1 (the core's file; the host asks S1)?
2. Is reading 8 acceptable (a right lowered during the wait still lands the pick, but opens no row)? Stopping the pick itself would mean changing the pick's door, which is KR's file.

Rulings: none this session (no message from him reached this helper).
