**Read of merge 46a3eeed58 against 0c1dedfd7d (branch), 1afb8c4719 (`main`) and their ancestor a56ea269c1.** All from commits, with line-by-line three-way counts by script.

**Verdict:** the join is sound. No rule is lost, no old wording is left, and nothing moved or archived came back. There is one wrong home cell pair to fix (3a), stale statements in one backlog item (4b), and four small points.

## 1. `main`'s rule lines: RIGHT, with two small points
- **All 11 lines `main` added or changed on the page and in the guide are there in `main`'s exact words, once each:**
  - Six are in the guide, §Walks and his PC, "Sharing his PC".
  - The [PC-DOOR] line is in the guide's §Order of work.
  - Four are on the page: the "Of §Order of work" line, the chat-title line, the "No standing coordinator" line, and the archive-the-old-chat line (D4431).
- No older wording remains in either file. `shipping.md`, `shipping-steps.md`, `gates-and-deploy.md` and `file-map.md` hold both sides' lines exactly.
- **1a (small, a dangling pointer), page line 156:** "tests and checks move from his PC to GitHub's machines as far as possible, walks, booked places and Claude's cloud **as above**". The booked places are no longer above on the page.
  - Fix: "walks and Claude's cloud as above, booked places in §Walks and his PC".
  - The mirror case is harmless. The guide's D4402 line says "by the rules here for walks", but the live-walk rule (D4424) stands on the page, which every chat loads.
- **1b (your call):** D4430's substance now stands twice in the same guide, in full under "Sharing his PC" and in short on the [PC-DOOR] line. `main` had the same pair split between page and guide, so the merge added nothing. If you want it stated once, cut the [PC-DOOR] line to its name plus pointers to "Sharing his PC" and `shipping-steps.md` §The checks.

## 2. Nothing came back or was undone: RIGHT
- **Page:** the only branch line changed apart from `main`'s edits is the "§Walks and his PC" list line, on purpose.
- **Guide:** every branch line is kept.
- **Full rows:**
  - The 16 archived rows are still absent.
  - Rows changed only by the branch equal the branch's; rows changed only by `main` (D4188, D3351, D4431) equal `main`'s.
  - Only the five rows named in check 3 have their own version, and only in the home cell.
- **`DECISIONS-ARCHIVE.md`:** identical to the branch's.
- **`DECISIONS.md`:** the How we work row is the branch's list plus D4430 and D4431, nothing missing or extra.
- **`docsize.mjs`:** the page's limit stays 38,500 with mark D4501 in both lists. `main`'s raises to 60,700 and 60,950 are rightly dropped, and `main`'s backlog limit of 4,095 is kept. The page is 37,638 bytes.

## 3. Home cells, the list line, `shipping.md`
- The changed cells of D4430, D4402, D3994, D4186 and D4032 are RIGHT; each place exists and cites the number.
- **3a. WRONG by omission, two more rows were moved by the same edit:**
  - **D4000**'s cell still says "`.claude/rules/decisions/how-we-work.md` (§Checking the running app, the booked-places line)". The page no longer cites D4000 at all. It is the only row that newly names the page wrongly because of this merge.
  - **D4021**'s cell still says "cited on `.claude/rules/decisions/how-we-work.md`'s booked-places and §Order of work lines". Only the second half is still true.
  - Fix both: name `raptor-port/docs/how-we-work-when-needed.md` §Walks and his PC, "Sharing his PC" for the booked-places line.
- **List line: RIGHT.** "a heavy check, or any wait for his PC" sends a chat there at the right moment.
  - It does not name a single browser test or an install, which `shipping.md` does ("Open the steps before a heavy check, a walk, a browser test or an install").
  - That is enough, because those chats are sent to the steps.
- **A chat that never opens the section: RIGHT, it sees what it must.** `shipping.md` carries:
  - GitHub first, with the refusal and the three true reasons;
  - the 5-minute limit;
  - no lock by hand, and one command for several checks;
  - light jobs waiting behind a queued heavy check;
  - scripts going to GitHub and long walks to the cloud.
- **What it does not see there:** the 15-minute place in line, a light job asked for as heavy running light, the stuck place given back, the morning summary, and "agents set the figures". The first two are in `shipping-steps.md`, which it is told to open. The rest need no act from an ordinary chat.

## 4. HANDOFF and OUTSTANDING
- **`claude/docs-guard-leftovers-482`: RIGHT, nothing open lost.** [DOCS-GUARD-LEFTOVERS] is in the backlog. The re-run advice, time limit and required check are in `gates-and-deploy.md`.
- **`claude/high-thinking-close`: the owed Astra read is kept in [ASTRA-LATE-READS].**
- **4a. One fact left the project.** The block said "the account signed in on 24 Dec has its own "RAPTOR" set-up, with another id than the task template first named".
  - It survives only on his D drive, in `D:/raptor-work/cloud-walks-2/WHICH-ACCOUNT.md`, with a second template beside it. I found no mention of that file in the project documents I searched.
  - The cloud how-to's step 2 says only to copy `task-template.json`. After an account change a chat could use the wrong template.
  - Fix: one pointer to that file in a live handoff block now. The how-to's own line is a guide change, with its reads. Do not copy the ids into the public project.
- **[ASTRA-LATE-READS]: TRUE.** The D4486 entry names the pull requests but no stand-in report or files, although the item's own form asks for them. The removed block did not have them either.
- **4b. [HOW-WE-WORK-MOVE-REST]: the count is right (22 less 4 is 18), but parts are stale:**
  - "Most wait for the multi-squadron batch; 96 to 99 and 160 for [PC-DOOR]". 96 to 99 are done, and 160 (D3900) no longer waits, since [PC-DOOR] is on `main` and none of the three branches you name changes it.
  - Line 77 (D6, the walk scenarios) is also changed by none of the three. The other 16 are all changed by `claude/msq-guard-496`.
  - So the heading "18 lines … that wait for other chats' branches" should say 16 wait and two (D3900, D6) can move now.
  - "D4030 and D4184 archived as spent once [PC-DOOR] is live". It is on `main` now, so this is due, once its live deployment is confirmed.
  - "the other three branches in 1 to 3 on the page" is now two, as one of them was [PC-DOOR]'s.
  - "Each meets the limit when it brings `main` in", and the priority line's "will meet its limit". The page now has 862 bytes of room and `claude/draft-count-handover-360` adds about 496, so by size alone it fits. The other two do not (about 7,200 and 4,800).
- **Not a merge fault:** `main`'s own block for `claude/jovial-bardeen-ddedea` and the [PC-DOOR] item still say "waits for his merge live" and "in build", though 1046 is merged. That is chat 568's to update.

## 5. Skill log: RIGHT
Every note of both sides is there once, its body unchanged: the branch's 1632 and `main`'s 1608, 1609, 1611, 1615, 1616 and 1617, plus all the older ones.

## Seen in passing, older than this merge
Sixty-two other full rows name the page as their home though the page does not cite them. All 62 were already so on the branch; `main` has one such row. 31 of the 63 also name the guide; the other 32 do not (for example D4401, D4270, D4122 to D4125, D4059, D3485). The item's own rule says a rule stated in the guide alone "also names it in its full row's last cell".

## Not checked
- The document check, tests and GitHub runs (not run, as asked).
- Whether `main`'s D4430 wording is true of the PC code.
- `main`'s new scripts, hooks and skills beyond confirming that each file outside the 14 joined ones equals one side.
- The branch's own move and its 16 archivings, beyond confirming the merge kept them.
- Whether his answers of 24 Dec are recorded faithfully.
- What the other chat is now editing. Its working files show changes I did not open.

I ran one `git fetch origin`, which only refreshed the remote branch names. My scripts are in `D:/raptor-work/how-we-work-move/reader-join/` (a.mjs to d.mjs).
