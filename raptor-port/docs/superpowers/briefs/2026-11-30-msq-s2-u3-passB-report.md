# U3 Pass B report (chat 223, S2): the builder is Opus 5.5

**Model:** Opus 5.5 (claude-opus-5-5).

**Status:** Pass B is built. All 86 test files on the brief's §9 list pass, each run alone. The type check is clean, and the code check reports no new finding. Every limit was kept:
- I worked only in D:\wt\a223-u3.
- No commit, stage, push, build, branch switch or checks lock.
- One test file per run.
- Line endings kept.
- msq-guard-rollcall.test.ts was run (49 passed) and never edited.
- Nothing of Pass C was done.
- U2L's round-2 files were not copied in.

The chat was compacted once during Pass B, and I re-read each file before editing it again. I cannot measure context % from inside a helper.

## 1. Decision 10's re-read: where the brief no longer fits the current Admin → Users code (after D2826 and U2L)
- **Line numbers:** UsersPanel.tsx is now about 2,195 lines, so every line number for it in the brief is stale.
- **Open work:** the one record now has three slots: the row, Give access, and Add a person (D2826). `openWork` is the one place an entry is put in. Pass B opens a row only through it.
- **Press paths:** pressPaths, closeFound and the notes-as-sentences landed. A fold's close uses `closeRow()` with no argument, which is silent. That matches E9h: as Cancel, no note.
- **§5, "the row is not in view inside a folded group":** this no longer fits decision 3. The open row's group is always drawn open, so "in view" counts any group.
- **R5 and open point 3, "apply to the search-clear road":** replaced by decision 3. The group holding the open row stays drawn open whatever the search does.
- **Something the brief does not have: the open row's place.** Decision 1 puts a Plan holder in two places, People and his home's group, with one opened row a page. That needed:
  - `openAt` and `rowPlace` in the page;
  - `place` in the page's picture of itself (PageAt / ListAt), and `fold` in PageAt only (ListAt did not need it).
- **Pass C's `openFor`:** it can follow `openAdd`'s pattern in the one judge.

## 2. For the security reader: the open row's place, and (f)
**The problem:** decision 1 keeps a Plan holder on the page after his Plan goes, now under his home's group. Without more, that broke the tenth round's protection: a Save after a Plan loss the admin never saw.

**The protection added:**
- A press is honoured only if the open row still stands where the screen showed it.
- If he moved and nothing was redrawn, the press is refused with the note, as before.
- A row that has been put away still closes silently.
- Only a regroup the admin has seen keeps the row open.

**(f), named for the security reader (it is also [MSQ-S2-U1-READS-LEFT] (f)):**
- **What happens:** a regrouped row that is on screen keeps its pick. So its Save can give View to a man who now holds nothing of 149.
- **Example:** Saber gives Mako Plan of 149, opens his row, and picks View. His own Undo takes the Plan away. Mako's row is redrawn under "▾ 150", still open with View picked, and no note. A Save then gives View.
- **Where it is pinned:**
  - msq-s2-rejudge10's control case and its line pin;
  - rejudge3 §14;
  - rejudge4 §26;
  - rejudge5 §33;
  - the u3-page "regrouping by no act of his" test.
- The tenth round's security proof 2 and Astra 1 are unchanged and pass.

**The Archived belt:** the archived row and its editor draw nothing for a man of another squadron. I did this with the "is he another squadron's man" check, not by looking him up in the page's archived list.

## 3. Changes, file by file
**The app**
- **`src/ui/UsersPanel.tsx`:**
  - the folded groups at the page's foot, each in the Archived fold's look ("▸ 142 · 38 people");
  - which group is drawn open: his tap; during a search, his press during it or a match; and always the group holding the open row;
  - a group's heading pressed over the open row closes the row as its Cancel does (E9h);
  - one opened row a page, through the open row's place (decision 1);
  - stale-row checks and the judge both learn the place;
  - the bell's landing opens his group for him (R8, Q4);
  - Escape prefers the opened instance of the row;
  - the ring goes on one instance only;
  - rows inside a group show no grey number;
  - the account id is held only on whole rows (decision 2, including the opened short editor);
  - the empty group heading is dropped;
  - the Archived belt.
- **The four stale comments** the brief names are rewritten:
  - the comment on the archived row's kind, now with the belt (R6);
  - the Archived editor's B1/B2 mention;
  - the comment naming the old Home-squadron helper, removed;
  - the filter and by-squadron comments.

  The explanations of the page's picture of itself and of "is he on the list" are rewritten too.
- **A new code-check exemption.** The code check flagged the page component as over 300 lines. It was 285 at HEAD and is about 349 now. I added that rule to the page component's existing exemption comment, citing [USERS-PANEL-SPLIT] (D486), rather than restructure outside the job. That is the same two-rule form other pages already use.
- **`src/ui/usersfilter-model.ts`:** a group is now `{ unit, rows }`, with its comment.

**New test file**
- **`src/ui/msq-s2-u3-page.test.tsx`, 17 tests:** V11 (×3 plus Mako's order and the Ranger pin), V12 ×2, E9h, V13 ×3, V14, V15, decision 3 ×2, decision 1 and decision 2.

**Re-pointed tests**
- **All files with the list helper** (asis, rejudge, rejudge2–10, row, u2-row): the helper now reads People and the folds, with one comment per file.
- **rejudge and rejudge2:** a "shown as" helper (the grey number, or the group heading's number).
- **Hand re-points, each with a comment citing U3 and its ruling:**
  - msq-s2-row and msq-users-row: rows in a group, with no grey number;
  - rejudge7 §41: the search cleared;
  - rejudge8 §46 and rejudge3 §13: the premise search changed to one that matches nobody;
  - rejudge B1/B2: rewritten into the rule's tests;
  - rejudge2: Osprey under "▾ 149";
  - rejudge3 §14: Mako, Hunter and the strict case now "carried under 150/142, open, no note", (f) named; the tick pin became E9h's close;
  - rejudge4: Astra 1 is "under 142"; the Kestrel-under-150 case is rewritten (a whole row never changes group); §26 is "carried under 150";
  - rejudge5 §33: "carried under 150";
  - rejudge10: the control case and line pin re-pointed to (f); the as-built "found by search" case is now refused with the note.
- **`msq-users-filter.test.tsx`** (U3 — D2654 E8):
  - the master admin's Squadron-group describe is removed; its Seat-inside-a-group clause is V14 in the new file;
  - the pick describe (j) is re-pointed to the ticks and the search surviving a pick, and the list being the squadron picked;
  - a test that Saber has no Squadron group is added;
  - the unused helpers and imports are gone, and the header is rewritten.
- **`msq-s2-u2fix-tap.test.tsx`:** the three "opens nothing" cases now open the man's group, ringed (Q4), and are renamed by name:
  - Mako → "▾ 150";
  - Hunter made a member → "▾ 142";
  - Hunter moved to 150 → "▾ 150".
- **One departure from the brief: the "asked before 149 is entered" case could not stay exactly as it was.** Mako now has a row in 150's group, so this line no longer opens nothing; the app asks before entering 149. Hunter still stays on 142 with his row and his typing. But the line now stays unread under the Blocked note (D2627 A11, the same as a refused tap elsewhere), instead of being marked read. I changed that one field, added a check for the Blocked note, and updated the title and header.
- **`msq-s2-u2l-tap.test.tsx`:** "made a master admin — changes at U3" is now the rule's test (decision 11). Kestrel taps the line: 149's Admin → Users, "▾ 142" opened, Hunter ringed, the line read. The header is updated.

## 4. Each new test and what it showed failing first
- **msq-s2-u3-page:** before the page was built, 15 failed and 2 passed. The two that passed pin things that must not change: Ranger gets no Admin page, and a 142 man's sign-in typed on 149's page opens nothing. The failures showed:
  - no headings drawn (`expected [] to deeply equal ['▸ 142 · 61 people', …]`);
  - no heading to press (`Unable to fire a "click" event`);
  - no group (`Cannot read properties of null`).
- **The three re-pointed u2fix-tap cases:** I switched the landing's group-opening off for one run. They failed with the group closed (`"fold": "false"`) and no ring (`"ringed": false`), then passed once it was restored. I checked the switch-off is gone (none left in the file).
- **Pass A's model tests** were seen failing in Pass A, as already reported.

## 5. Files run, one at a time, with counts (all green)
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
  | rollcall (run only) | 49 |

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

- **Type check** (`npx tsc -p tsconfig.app.json --noEmit`, which includes all of src): exit 0.
- **Code check** (`npm run lint:changed -- --base HEAD --include-untracked`): "no new finding (27 changed files)", after the exemption in §3.

## 6. My readings, for his look
1. A group counts as matched only if a match survives the ticks (his reading 5, as you asked).
2. A press on a group's heading during a search holds until the search changes. Taps made before the search are kept, and the group goes back to them once the search is cleared.
3. Where a man stands in two places, the ring goes on one only: his People row if he is there, otherwise his group's.
4. The bell's landing opens his group only when he is not on People.
5. The Archived belt is drawn from the "is he another squadron's man" check.
6. Decision 2 (no account id on a short row) was done in Pass B, the opened short editor included.

## 7. Questions
1. Is the "asked before 149 is entered" change acceptable (§3)? The line now stays unread under the Blocked note, instead of being marked read.
2. Is the code-check exemption acceptable (§3)? The alternative is moving the Add a person form out of the page component, which is outside U3.
3. Unchanged from the brief: the bell's own squadron order and the stale comments in the bell-tap code (for chat 204) are for the host to pass on.

Rulings: none this session (no message from him reached this helper).
