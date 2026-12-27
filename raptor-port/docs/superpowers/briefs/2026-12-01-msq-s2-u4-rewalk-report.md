Model: Opus 5.5 (claude-opus-5-5)

# U4 re-walk after fix rounds 1–3: report

**Result: no open findings.** Every item passes at both sizes. There are two kinds of RECORD: what is ringed while a Filter tick hides the man (his question), and what is left after the tick comes off. I opened the pictures each verdict rests on and checked them by eye.

## Build and serve
- Branch `claude/msq-s2-u4-225`, worktree D:/wt/a225-u4, at HEAD fb27555d5. Fix round 3's code af957c4ba is in it; nothing in the app's code changed after that commit.
- Built under the checks lock. It waited behind claude/al-look-build-229's walk, then built with exit 0 and released the lock. My first try was cut off by my own time limit while it was still waiting for the lock. A second try failed because its log folder was missing.
- Served `dist` on port 4746 with `vite preview --strictPort`. Every page opened checked that the bundle was **index-ByXFGUL2.js**.
- The server was stopped by its port at the end, and port 4746 is free.
- Desktop: Chromium started at 125% device scaling, 1536×864.
- Phone: WebKit, 402×874, touch. Every tap has a picture about 40 ms after the finger lifts (the `-tap` pictures), then the settled one.
- Worlds were made only by presses in the app: base world, two waiting requests, Merlin archived, Merlin and Osprey archived. No `?fresh=1`, no developer tools, no writes to stored data, no clock change.

## Item 1: the Archived fold held on his open archived row (Kestrel on 149)

| Step | Desktop | Phone | What showed |
|---|---|---|---|
| a) "merlin", open, "Wizard", clear | PASS | PASS | The fold is open on his row with "Wizard" in the box; no note. Before the search it was "▸ Archived · 1". Pictures 1a-0 to 1a-4. |
| b) "zzqq", then clear | PASS | PASS | "zzqq" shows "Nobody matches." alone. Cleared: open on his row, "Wizard" there, no note. 1b-1, 1b-2. |
| c) his press on "▾ Archived", then again | PASS | PASS | It folds to "▸ Archived · 1", no editor shown, no note. Pressed again: his row open, "Wizard" kept. 1c-1, 1c-2. |
| d) Squadrons card, then back to Users | PASS | PASS | Open on his row, "Wizard" there, no note. 1d-1 to 1d-3. |
| d+) Cancel after c–d | RECORD | RECORD | The fold stays open. That fits: his own two presses in step c left it open. 1d-4. |
| e) Save name out of the search | PASS | PASS | Picked 10 Dec. Save name gives the note "Renamed Wizard", and "merlin" then shows "Nobody matches.". Cleared: "▾ Archived · 1" open on Wizard's row, the date "Thu 10 Dec 26" kept, no other note. 1e-1 to 1e-3. |
| f) held on Merlin, Osprey's row pressed (Osprey archived too) | PASS | PASS | Osprey's row opens, the fold stays open ("▾ Archived · 2"), no note. Cancel: "▸ Archived · 2", shut as it was before the search. 1f-1 to 1f-3. |
| g) "merlin", open, Cancel, clear | PASS | PASS | Shut as he left it. When he had opened it with his own tap before the search, it is open afterwards. 1g-1 to 1g-5. |

## Item 2: a bell landing under a Filter tick that hides the man
**Which line I used:** the app gives no way to put a line about Osprey on Kestrel's bell.
- I checked it with a probe script. Saber gave Osprey View of 142 and got "Saved", but Kestrel's bell did not change. The first walk found the same.
- So I used the first walk's route: the world's own line "Hunter · Given Plan of 149 · Saber".
- Hunter is a Pilot of 142 who stands on 149's People as a Plan holder. The Personnel tick hides him.

**Main case: PASS on desktop and phone.**
- Presses: Kestrel opens Hunter's row on People, picks View over Plan (not saved), ticks Personnel (Hunter disappears), then taps the line about Hunter.
- After the landing:
  - the search is empty;
  - "Filter · 1" is still lit;
  - the page reads: Waiting, then "People · 10", then "Showing 0 of 11 · Clear", the column heads, "Nobody matches." inside the list, then "▸ 142 · 61 people" and "▸ 150 · 1 person";
  - it is never "Nobody matches." alone, and no note shows.
- Pictures 2-1 to 2-6.

**2b, the brief's own shape: PASS on both sizes.**
- Presses: Osprey's row open with "walk9@mail" typed in his sign-in box, Personnel ticked, then the line about Hunter tapped.
- Result: the search is empty and the same full page is drawn. Picture 2-8.

**RECORD, his question:**
- While the tick hides him, nothing is ringed and no editor is drawn (2-6).
- With the tick taken off afterwards, Hunter's row is back open, ringed and on screen, with his unsaved View pick still pressed (2-7).
- In 2b, with the tick off, Osprey's row is closed and his typing is gone. That is the existing rule that a landing for another man closes the open row (2-9).
- On the phone, the tap picture after the line shows the app's small "Saving…" pill (2-5-line-tapped-tap). The note watcher saw no note.

## Item 3: the long-name warning
**"+ Add a person": PASS on both sizes.**
- Typed "Walkverylongname" (16 letters). The warning reads exactly "A callsign or name is at most 14 letters — use a short form".
- Desktop: both boxes' tops at 221.8, both labels' tops at 206, a difference of 0.
- Phone: boxes at 220/220, labels at 206/206.
- With a short name, the difference is also 0. The page is never wider than the window.
- Pictures 3-1 to 3-3.

**Give access → New person (Nova's request): PASS on both sizes.**
- Typed "Novaverylongname". Same warning.
- Desktop: boxes at 345.2/345.2, labels at 329.4/329.4.
- Phone: boxes at 380/380, labels at 366/366.
- Pictures 3-4 to 3-7. On the phone the warning wraps to two lines and the boxes still stand level.

## Item 4: a short plain-user round (Kestrel on 149, Merlin archived)
**All PASS on both sizes.** For each step I compared every part of the page with how it stood at the start: the same parts in the same order, each within 1px. While each thing was open, no part above it moved, and no note showed.

| Step | Desktop | Phone |
|---|---|---|
| 4.1 Osprey's row opened, then Cancel | PASS | PASS |
| 4.2 "▸ 142" opened and folded | PASS | PASS |
| 4.3 Archived opened and folded | PASS | PASS |
| 4.4 Filter opened and closed | PASS | PASS |
| 4.5 "+ Add a person" opened, then Cancel | PASS | PASS |
| 4.6 "Ranger" typed and cleared | PASS | PASS |
| 4.7 Ranger's short row under "▾ 142" opened and closed, then the fold shut | PASS | PASS |

- The page was never wider than the window.
- Pictures 4-0 to 4-7.

**Errors:** there were no console errors, page errors, failed requests or dialogs in any run, desktop or phone.

**Walk:** 156 pictures (58 desktop, 98 phone) · 4 items walked at both sizes, 1a–1g, 2, 2b, 3 (two forms), 4.1–4.7 · 0 open findings.

## Pictures, scripts and logs
- Pictures: D:/wt/a225-u4/raptor-port/docs/img/handpass/2026-12-01-msq-s2-u4/rw/d/ and …/rw/p/. These are the final runs only.
- Two earlier desktop attempts failed for reasons in my own scripts, not the app. They are moved out of the evidence folder into D:/wt/a225-u4/raptor-port/.tmp/n226-rw/attempt1/ and …/attempt2/:
  - attempt 1: my "left Users" check looked for a button that Kestrel's read-only Squadrons card does not have; "Renamed Wizard" was still showing when the search was cleared and was counted as a new note; and the Osprey bell line could not be made.
  - attempt 2: all green, but the pictures did not frame the Archived row, so it was re-run.
- Scripts in D:/wt/a225-u4/raptor-port/scripts/handpass/n226/rw/:
  - `rw-lib.mjs`: the walk's tools, copied from n226 d-lib, p-lib and p-more;
  - `rw-world.mjs`: builds the four worlds by presses;
  - `rw-walk.mjs`: the walk itself, run with `MODE=d|p BUNDLE=index-ByXFGUL2.js RUN=final node scripts/handpass/n226/rw/rw-walk.mjs` from raptor-port/;
  - `rw-probe2.mjs`: the probe showing that Saber's View change puts no line on Kestrel's bell.
- Raw logs and results: D:/wt/a225-u4/raptor-port/.tmp/n226-rw/ (run-log-d.txt, run-log-p.txt, rows-d-final.json, rows-p-final.json, build.txt).

## Worth knowing
- Nothing was committed or pushed. No app file, test file or HANDOFF.md was edited.
- `git status` shows `raptor-port/docs/handpass/2026-12-01-msq-s2-u4.md` as modified. That is not my change; I did not open or edit it.
