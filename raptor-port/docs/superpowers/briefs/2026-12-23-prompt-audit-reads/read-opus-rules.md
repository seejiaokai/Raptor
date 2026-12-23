READ-537-RULES
First line: "BRIEF-START-537-RULES". Last line: "BRIEF-END-537-RULES".

**1. how-we-work.md, booked places: SOUND, with one knock-on.**
- They are live in this copy. `gatelock.mjs` `take` refuses a hand-taken checks lock (D4032), `npm run build` goes through `pc-places.mjs`, and `shipping.md` §The checks and `shipping-steps.md` agree.
- `raptor-port/docs/how-we-work-when-needed.md` §Order of work, the [PC-PLACES] line, now contradicts them. It says "until the booking system is live on his "merge live" the checks lock stands as D228 sets it" and "Until the booking system is live D228 stands". An agent sent there would try a hand hold.
  - Fix: delete both clauses, and open the line with "His PC is shared by booked places — [PC-PLACES] [D3994]:".
- The new D4390 and D4391 lines match their rows.

**2. Architecture notes: FAULTS.**

(a) `leave-war.md`: "moving the cycle stage forward is admin-only, members still bid".
- This is a replaced rule restated as today's. D1177 (21 Oct) removed the stages; `perms.ts` `lw.open` and `decisions/leave-war.md` line 34 agree.
- Case: an agent looks for, or rebuilds, a stage control, or lets members bid on any date.

(b) `leave-war.md`: `switchRoleView` "is the only other production writer".
- This is false in `state/store.ts`. `refreshAccess` and `enterSquadron` also call `lwSetRole`.
- Case: an agent changing how the role is set updates two places. An admin entering his new squadron's war after midnight is then a member there, the fault the `enterSquadron` comment records.

Replacement for (a) and (b): "derives its role from the Raptor login. Every later change goes through the same `lwSetRole` seam in `state/store.ts`: the admin's member-view switch (`switchRoleView`, D292), `refreshAccess` (his account's role changed while signed in) and `enterSquadron` (a war loaded afresh). So the war always reads the session's EFFECTIVE role. There are no cycle stages: only an admin opens or closes dates for bidding, and members bid only on open dates (D1177);"

The publish and clashing-bid passage is SOUND against the code and its test.

(c) `tracker.md`: "code kept only for one is filed as [TRK-STANDALONE-LEFTOVERS]".
- That job was built on 5 Nov and archived on 17 Nov.
- The rewrite also drops a live, pinned fact: with nobody to offer, + Add is the plain "Student callsign:" box, kept for Raptor's own reason (`core.js`, `tracker.test.tsx`).
- Case: an agent removes that box as a leftover.

(d) `tracker.md`: "Raptor-specific code stays in `people.js` / `peoplewire.ts` / `TrackerPage.tsx`."
- This was the export's rule, which D1538 ended. It is also untrue: `DateBox.jsx`, `Pop.jsx`, `Glyphs.jsx`, `Header.jsx`, `Modals.jsx` and `core.js` import Raptor's `ui/`, and the passage itself says so of two of them.
- Case: an agent refuses to use the app's own parts in the Tracker.

Replacement for (c) and (d): "no change has to keep a standalone Tracker working, and the code kept only for one is gone ([TRK-STANDALONE-LEFTOVERS], 5 Nov 26). With nobody on the roster to offer, + Add is the plain "Student callsign:" box, kept on purpose and pinned. Raptor's roster and sign-in reach the Tracker only through `people.js` / `role.js`, wired by `peoplewire.ts`; its screens may use Raptor's own `ui/` parts."

(e) `tracker.md`: "(owner, D121)". D1014 replaced D121 and restates it whole. Cite D1014 alone (D3244).

**3. Project guide: two fixes.**
- Models and Delegate lines: "Walks: Opus until he says Sonnet" and "Opus walks until he says Sonnet" drop "fresh". The host is Opus, so a chat could walk its own build, which D4365 forbids. Use "Walks: a fresh Opus until he says Sonnet (D4365)" and "A fresh Opus walks until he says Sonnet (D4365)".
- Desktop line: "Checks go to GitHub first" is too wide. One unit test file or a build is a light job on his PC. Use "Heavy checks go to GitHub first", as `guide-full.md` says.
- The gates line and the matching `guide-full.md` text are SOUND.

**4. bug-check-order.md: SOUND in substance.** The §4 "As it stands" paragraph is complete. Two shorter places leave the sign-off with Sonnet:
- Line 213: "a fresh Opus does Sonnet's walks (D4365)" → "a fresh Opus does Sonnet's walks and alone signs off (D4365)".
- Line 418: "a fresh Opus walks wherever this order names Sonnet as the walker" → "a fresh Opus walks, and alone signs off, wherever this order names Sonnet as the walker".

**5. overnight: SOUND.** Both lines match D4365, D4342, D4017 and D3451.

**6. AGENTS.md: SOUND.**

**7. Guides.**
- `subagent-driven-development` (fix loop, step 1) and `systematic-debugging` (Phase 4, step 4): "at high thinking or above (D4227)" permits max, which D4227 forbids. It also drops extra for a design rethink. Use "at high thinking, or extra for a design rethink, never max (D4227)".
- `subagent-driven-development`: two agent's readings stand unmarked beside his rulings. Add "(the agent's reading)" to "A task review during the build… a fresh Opus" and to "New breakage in a fix diff is a new finding". Otherwise SOUND.
- `systematic-debugging`:
  - Phase 3, "An experiment that only tests a hypothesis, and is taken back, is not a failed fix" narrows D4340 with no mark. A failed fix could be reverted and called an experiment. Use "An experiment never offered as the fix, and taken back, is not a failed fix (the agent's reading of D4340)".
  - Red Flags: "One more fix attempt" sits under "ALL of these mean… Return to Phase 1", against the next line. Use "Return to Phase 1, unless a fix has already failed: then Phase 4, step 4."
- `executing-plans`: "A fix has failed once" sits under "Stop and Ask for Help… Ask for clarification". An agent could ask him instead of calling Fable. Use "A fix has failed once: stop patching and follow systematic-debugging, Phase 4 step 4 (a fresh Fable, D4340); this one is not a question for him".
- `using-git-worktrees`:
  - "Install there only after checking that `raptor-port/node_modules` is a real folder" blocks a new copy, which has no such folder. Use "Install there unless `raptor-port/node_modules` is a link to another checkout's; if it is, remove only the link first (D4121)."
  - "Run only the test files for the code you are about to change" allows several at once unbooked. Add "one file at a time; several together go through the booking command".
- `brainstorming`, `writing-plans` and the `SHORT-FORM.md` "When to write" lines: SOUND.

**8. Personal instructions: (a) SOUND, (b) SOUND.** Optional for (b): add D1980, since an unattended run's notes wait for morning; "under that project's shipping rules" already covers it.

**Could not check**
- The personal instructions file itself, which is outside my folder. I judged only the words in the brief. The copy loaded when I started still had the old walks line and no notes exception, so confirm the edit was saved.
- Whether booked places are live on `main`: the export has no history, and `OUTSTANDING.md` still marks [PC-PLACES] OPEN. My answer rests on this copy's code and rules.
- I ran no tests or document check. I did not check the project guide's line-length limit against the added words.

PASS WITH FIXES