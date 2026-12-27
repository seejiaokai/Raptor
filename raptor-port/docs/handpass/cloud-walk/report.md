# C603-FULL-W7 — walk report

## 1. The build and the run

- Commit: `4bb4f209137d5fe0e114ac14823e135ddd973611`. Bundle: `index-6G1nOxk6.js` (style `index-4axW2z7Y.css`).
- The app's own date: its notifications, the default posting date and the Archived line all read Tue 14 Jul (26). Browser clock Tue 14 Jul 2026, 09:00, UTC+08:00, left running. The week itself marks Mon 13 Jul "Today" (listed as not a finding).
- Browser: Google Chrome for Testing 159.0.8154.112, desktop 1536 × 864, run without a window. No phone engine: all five scenarios are desktop. Playwright from the project; Node v22.24.0.
- `thinking=high`
- Start 09:49 UTC, last press 10:05 UTC, 27 Dec 2026. Scenarios with separate worlds were pressed side by side in separate browsers.
- Errors in the browser's console: none in any world.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 39 | **FAIL** (one line: his own bell, after the posting overseas) | `39-5-hunter-bell-settled.png`; again `39b-overseas-hunter-bell-DECIDES-settled.png` | Two lines on Hunter's own bell name nobody: "Suspended" and "Plan of 149 ended: archived". Every other line ends "· Saber". Twice. Everything else as expected (below). |
| 40 | **PASS** (one part NOT DONE: no swift line exists on the bell to tap) | `40-2-DECIDES-refused-now.png`, `40-3-DECIDES-waiting-after.png`, `40-4-DECIDES-bandit-first.png` | Hunter saw viper alone, Kestrel saw bandit and swift alone. bandit's name was refused to Hunter with the exact words. Bandit opened on 149, with no 142 name on any of his seven pages. swift still waits. |
| 4 | **PASS** | `4b-undo1-DECIDES-now.png` to `4b-undo7-DECIDES-now.png` | All seven notes word for word, in order, twice; the named row unmoved beside each. After a reload all five men stood as the notes said, and Nova went back to Ace on Quals and stayed so after another reload. |
| 5 | **FAIL** (words of step 2's note 2 only) | `5-2-undo2-DECIDES-now.png`; again `5c-2-again-undo2-DECIDES-now.png` | It says "Hunter has View of 149 now." The order expects "Hunter has **only** View of 149 now." Twice. Every other note word for word, and the state right after a reload. |
| 9 | **PASS** | `9-2-undo2-DECIDES-now.png`, `9-2-undo3-DECIDES-now.png`, `9-2-undo4-DECIDES-now.png`, `9b-3-DECIDES-kestrel-bell-settled.png` | All notes word for word. The archive and the delete both stayed. Kestrel's bell has "Plan of 149 ended: archived · Saber". Hunter cannot sign in. |

**39, line by line.**
- Suspended: only "Your access is suspended", with Sign out as the only control — PASS (`39-2-DECIDES-suspended.png`).
- Enabled: Plan still there, 149 opened, Osprey's duty in the list — PASS (`39-2-hunter-149-again.png`).
- View: on 149 only View-only Sched and Help, at the top and in the narrowed ☰ menu, "HUNTER · VIEW ONLY" — PASS (`39-3-DECIDES-view-149.png`, `39-3-view-drawer-settled.png`).
- 149's admin lines gone from his bell — PASS. The scenario puts no such line there, so I made one in a fresh world: Ranger given Plan of 149. Hunter with Plan saw "149 · Ranger · Given Plan of 149 · Saber"; lowered to View it was gone, with 142 and with 149 picked (`39d-hunter-plan-142-settled.png`, `39d-hunter-view-142-DECIDES-settled.png`, `39d-hunter-view-149-DECIDES-settled.png`).
- None: he opens on 142 and the squadron number no longer opens — PASS (`39-3-DECIDES-none-first.png`).
- Made a member: Plan ended with it, no Admin page and no Edit Schedule — PASS (`39-4-DECIDES-member-first.png`).
- Overseas: he cannot sign in — PASS (`39-5-DECIDES-overseas-signin.png`). After Restore 149 reads None, his CAT IP and six ticks are kept — PASS (`39-5-DECIDES-row-open.png`, `39-5-quals.png`).
- Kestrel is told: "Plan of 149 ended: posted out overseas · Saber" — PASS (`39-5-DECIDES-kestrel-bell-settled.png`).
- His own bell names each change **and who made it** — **FAIL**, as in the table.
- Osprey's duty stayed filed throughout, last read by Kestrel at the end — PASS.
- After a reload: one Hunter row, no archived entry — PASS (`39-6-reload-row.png`).

**The other squadron, one line each.**
- 39: Kestrel's 149 inputs unchanged but for Osprey's duty.
- 40: Bandit is on 149's Quals, Tuesday crew list and Leave War, and on neither 142's Quals nor its schedule.
- 4: 149's Friday still empty, Osprey still suspended.
- 5: 149's Friday still empty; Undo there offers 149's own last change.
- 9: 149's Friday still empty; Undo there offers "suspending Osprey’s sign-in".

## 3. RECORDs

- **39, Plan lowered to View.** Hunter's bell gets two lines: "Plan of 149 ended · Saber" and, above it, "Given View of 149 · Saber" (`39-3-hunter-bell-on142-settled.png`). Kestrel's bell has only "Plan of 149 ended · Saber"; nothing tells him Hunter still has View (`39-5-DECIDES-kestrel-bell-settled.png`).
- **40, viper after the refusal.** He gets the empty Request access form again: "You're not on the squadron's list yet. Tell the admins who you are and they'll give you access." Nothing says he was refused, and what he typed is gone (`40-4-DECIDES-viper-after.png`). Saber's Refuse acts on one press, with no second question: "Refused viper" (`40-4-refuse-now.png`).
- **40, whether the tap marks swift's request rather than the newest.** NOT DONE. The bell holds no line for a person who asks. Its first press opens Admin → Users with "2 waiting for access to 149" and marks neither row; its second press reads "Nothing new" (`40-3-DECIDES-kestrel-bell-pressed-now.png`, `40-3-kestrel-bell-second-settled.png`).
- **9, about the archive and the delete.** The delete: "Blade has been deleted — that change can’t be undone.", and on the last press "Undid: a day note — the later delete stays; it isn’t undone here." The archive: only "Ranger is archived now."; the last note names the delete and not the archive (`9-2-undo4-DECIDES-now.png`, `9-2-undo5-now.png`).

## 4. Leads, and "My own paths"

**Leads**
1. After the posting overseas the two bells disagree on the reason: Kestrel reads "posted out overseas · Saber", Hunter reads "archived" and no name. Twice (`39b-overseas-kestrel-settled.png`, `39b-overseas-hunter-bell-DECIDES-settled.png`).
2. After a plain Archive and Restore, Hunter's own line "Plan of 149 ended: archived" also names nobody, though "Suspended · Saber" beside it does. Once (`39b-archive-hunter-bell-DECIDES-settled.png`).
3. Kestrel's bell says "Nothing new" on its second press while two men still wait. The number beside Admin still shows them. Once (`40-3-kestrel-bell-second-settled.png`).
4. The build number on the sign-in card opens a paragraph written for programmers ("React port. The single-file reference…"), and anyone can open it before signing in (`40-1-card-build-fold-settled.png`).

**My own paths**
- *Ending Plan outright from 149, then Undo on 142* (does the same gap in the words appear elsewhere?). Undo is grey: "Already undone. Hunter no longer has Plan of 149." Nothing wrong. Once.
- *Raising View to Plan from 149, then Undo on 142.* "Can’t undo that, because you’ve changed access on 149 since. Hunter has Plan of 149 now." On 149, Undo then took the raise back to View. Nothing wrong. Once (`5own-view-then-plan-now.png`, `5own-undo-on-149-now.png`).
- *The refused sign-in name in capitals and with spaces round it* ("SWIFT", " swift "). Both refused with the same words. Once each (`40-own-name-0-now.png`, `40-own-name-1-now.png`).
- *viper, refused by 142, asks 149.* His request reaches Kestrel alone; Hunter's list stays empty. Once (`40-own-viper-on-149.png`).

## 5. Where I had to look for a control

- Friday's date on Edit Schedule is off the right edge at first; the week has to be scrolled sideways.
- "Post out" is under the ⋯ in the corner of the day's window on the Leave War.
- The crew list opens on Monday. Bandit, posted in on the 14th, shows only after its › is pressed to Tuesday (`40-5-DECIDES-crew-list-tuesday.png`).
- An archived man is found by the same search, under "Archived · 1"; his post-in date and Restore are in his opened row.

## 6. What I did not look at, and why

- The phone, and any file or document: none of these five scenarios asks for them. The narrowed window was used once, for Hunter's ☰ menu.
- Fit, wrapping and exact looks: judged elsewhere.
- The grey arrows' words were read from the page: this browser does not draw the little resting box in a picture.
- The notes were pictured about 0.1 s and 0.5 s after each press; how long they stay was not timed.
- 40 and 9 were walked once, as nothing in them failed.

## 7. Count

350 pictures. Branch `claude/cloud-walk-614-w7`. Every press and every word read is in `steps.txt`.

END: 5 of 5
