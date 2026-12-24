CODE READ OF THE ROOM CHECK (D4502), `46a3eeed58..HEAD` (83cad39cef). Worktree untouched and still clean.

**Verdict:** the core works. Sizes, held room, raises and unreadable tables are judged correctly, and ordinary app-code turns are not stopped. I would fix three small things before the go-live word. The rest can be filed.

**The two runs you asked for**
- `docsize-sections.test.mjs`: 62 of 62 pass.
- `docsize.mjs`: OK, exit 0. The page is 37,799 of 38,000 bytes, 201 left. Four guide sections have under 300 bytes left (187 to 278). So the next general rule of any length will set off a tidy.

## FIX BEFORE GO-LIVE

**1. MEDIUM: a held job is told to do the wrong work.** `docsize-rulings.mjs:901`, with `ROOM_WAYS` at 874.
- Case run: the page grows about 7,000 bytes, as the multi-squadron job will make it, with its held row still in the table. The message is "6,802 bytes over the 38,000 … held for the multi-squadron work…: make room first".
- Nothing tells that job its first step is to take out its own row. An AI following the message would cut about 6,800 bytes of his rules for nothing.
- Fix: words only, in the "held for" bracket: "if this change brings in one of these jobs' lines, take that job's row out first".

**2. MEDIUM: held room can be taken by any job with nobody told at the turn's end.** `docsize-rulings.mjs`, the `was.held` loop at the end of `roomProblems`.
- Cases run: the multi-squadron row deleted, its figure lowered to 1, or the row indented by one space (it then stops being read). Each lifts the page's room from 38,000 to about 45,250 with no failure, only a note.
- The Stop hook does not pass notes on when the check passes. On GitHub the note sits in the log of a green run.
- Fix, which takes code out:
  - In `up`, compare `pageRoom(was)` with `pageRoom(room)` instead of `was.page` with `room.page`, and delete the `was.held` loop.
  - Giving up held room then needs a new "Last tidied" line, as a raise does. A renamed held row causes no noise.
  - Two tests expecting "given up" change with it, and the failure's wording must also suit a held job.

**3. LOW, but a regression with a one-line fix: the hook now says "Restore it from the base" when nothing was lost.** `backlog-guard.sh:51`.
- The new line recomputes `other` from `$failures`, which puts back the "stale" lines that line 45 had removed.
- I ran the old and new hooks with a stand-in check. For a stale line plus a ruling in the wrong section, the old hook says "Nothing was lost"; the new one says "Restore it from the base before stopping". A too-full page plus a stale line gives the same wrong advice.
- Fix: `other=$(printf '%s\n' "$other" | grep -v '^  - room: ')`.

## CAN BE FILED

**4. MEDIUM: three places where the guide grows and nothing is said.** `sectionSizes`, `docsize-rulings.mjs:892`. Run through the whole check in a throwaway repo, both modes:
- 20,000 bytes above the first section.
- 20,000 bytes under a second "# " title.
- A second "## Compaction" of 5,000 bytes, because each copy is measured alone.
- A section split in two also gets a fresh 6,000. The pointer check should then ask for a line on the page (from reading, not run).
- Fix: drop `isTitle` from the filter, count the text above the first section as one more entry, and add up sections with the same name.

**5. MEDIUM-LOW: a lost guard.** `ceilingMovedWithCode`, `docsize.mjs:1288`.
- The old check fails a raise of the page's limit made in one commit with app code (run on the old version: "move it in a docs-only commit"). The new one lets the same raise through, because the figure no longer sits in `docsize.mjs`.
- D4502's reading (6) wants the tidy in a commit with no app code.
- Fix: extend that guard to the room file, or say plainly that it was dropped.

**6. LOW: the message's wording against D4502** (`ROOM_WAYS`). The order is right: make room, fresh Opus, only then raise, without asking him. Four gaps:
- It says to write "under 'Last tidied'". I tried a note under the line and a second labelled line below it; both fail. It should say "rewrite the 'Last tidied' line".
- It does not name §The rules diet, "A page or section too full". That holds the limits an AI needs: only the room needed, only finished one-offs archived, unclear rules put to him, and no new leave to merge.
- "By what the line needs" drops "and no more".
- For a too-full section, "state it in its section of the guide" does not help.

**7. LOW: if `main` itself is ever over its figure, every chat is stopped once each turn.** An app-code-only change was run and failed. D4502 puts the work on the chat that took it over. The "level with `main`" rule makes this unlikely.

**8. LOW: the early warning about `main`'s growth is gone for this page.** The old room line said "once main comes in, N OVER". I had `main` grow by 150 bytes and the branch by 100, against 201 left. The branch is only told "97 left" and learns of the overflow on bring-in.

**9. LOW: smaller ones**
- Once "Last tidied" is changed on a branch, later raises there pass with only the note (50,500 to 52,000, then 60,000). One changed character is enough. A program cannot judge a tidy, so the closing report has to carry this.
- Renaming a long section fails as a "raise from 6,000". It is loud, and a new line clears it.
- Taking out a section row set below 6,000 raises it to 6,000 unseen. No such row exists today.
- `docsize-history.mjs` does not list the room file, so GitHub fetches it separately. That costs speed only.
- The database limits test's branch has grown the page by 4,835 bytes, against 4,750 held. The other two fit (7,208 of 7,250; 496 of 500).

## YOUR QUESTIONS

**Q1, ways round the figure that hold:**
- Fail as they should: a duplicate or unknown row, conflict markers, a second table above, a missing "Last tidied" line, a section renamed without its row.
- Read correctly: Windows line ends, a re-aligned table, colons in the divider row.
- Figure and line in two commits passes, because both are measured from the fork point.
- A base without the file is not compared. That only matters for this first merge.

**Q2, false failures:**
- None for a branch forked before the file existed, during or after bringing `main` in, or with GitHub's base set to the old fork point.
- The new script without the figures file fails with a clear message. A real old branch has its own old script, so it does not meet this.
- A chat that shortens but is still over keeps failing, which is right.

**Q3, `room` used before it is defined:** no. `--inventory`, `--stop`, `--moves`, no base, strict mode and no guide all ran without a crash. With the guide gone the room check is skipped, but the pointer check is written to fail a missing guide.

**Q5, do the tests fail when the code is broken?**
- I made 19 breaks in a copy of `docsize-rulings.mjs`: 14 were caught, 1 was a no-op of mine, 4 passed unseen.
- The 4: a "# " title no longer ending a section (finding 4), the same held job listed twice, and two in `roomTable` (held room ignored, near-full sections not named). `roomTable` has no test in this file.

## NOT CHECKED
- The self-test, unit suite, build and browser, as told. So I did not break the wiring in `docsize.mjs` (the comparison with `main` during a merge, strict mode, the room lines joining the failures). Its self-test cases I only read.
- The real hook with the real check end to end. I used a stand-in for the check.
- GitHub's workflow itself.
- Whether the reworded rules in the page and guide kept their meaning. That is the rules reader's job.
- The held branches' lines beyond their byte growth.

Probes: `D:/raptor-work/how-we-work-move/reader-room/` (`c/probe.mjs`, `e2e.mjs`, `diff.mjs`, `hook.mjs`, `mutate.mjs`, `oldguard.mjs`). `repo/` there is a throwaway repo of a few copied files, not a clone.
