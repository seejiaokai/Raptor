# U5 walk — walker E's report (desktop 1536 at 125%; its final reply, saved by the host, 2 Dec 26)

Model: Opus 5.5 (claude-opus-5-5). Walker E, desktop: Chromium 1536×864 at 1.25 device scaling, headless.

Build: the frozen D:/wt/u5-dist-8aa2f12be (bundle index-B7GzD9Y1.js), served on port 4783. Every world checked the bundle when it loaded. The server is now stopped.

Each run started from its own fresh copy of the base world, built through the app's presses. I wrote nothing to stored data by hand.
- T is 2 Dec 26 (Singapore), so T+1 is 3 Dec 26.
- U30, U31 and U33 used Playwright's clock on the test browser only, never the PC's clock (see "Day passing" below).
- Pictures: D:/wt/a232-u5/raptor-port/docs/img/handpass/2026-12-02-msq-s2-u5/e/
- Raw logs and results: D:/wt/a232-u5/raptor-port/.tmp/n232-e/ (one `*.out` per run, one `res-*.json` per script).

**Clash 1 (U50)** is not on E's run.

## Results, scenario by scenario

**PU-D — PASS on 12 steps, step 13 RECORD.**
- Step 1, the page top to bottom: top row; Waiting with "Nobody is waiting for access."; a rule; "People · 7" (Condor, Falcon, Gannet, Harrier, Kestrel, Osprey, Shrike) with its column heads; "▸ Archived · 1".
  - "▾ Outgoing · 1": Raven, tag "posting out 4 Jan · Overseas Sqn".
  - "▾ Incoming · 1": Heron, tag "posting in 14 Dec".
  - "▾ From other squadrons · 3": Hunter and Saber, then "▸ View only · 1 person".
  - A rule, then "▸ 142 · 61 people" and "▸ 150 · 1 person".
  - Only the two rules. Column heads only on People. No sideways scroll.
- Step 2: "People · 7" is a plain heading; pressing it changed nothing.
- Step 3: each of the three groups folds to "▸ … · n" with the count kept, and the headings below move up 54px. Unfolding puts every box back exactly.
- Step 4: Ranger, grey "142", "Pilot · CAT IP · also views 149".
- Step 5: Archived, 142 and 150 each open and close; no other fold changed.
- Steps 6–7: Raven's and Heron's rows open in their own groups with the same controls as Gannet's, and opening Gannet's closes Raven's.
- Step 8: Hunter shows "149 · None/View/Plan", Plan lit, the "Full access to 149…" line, Save and Cancel, no "Edit on 142 →".
- Step 9: Kestrel's own row stays shut, wears "you", and its hover reads "Your own account — another admin can change it".
- Step 10: Filter opens and closes by its button, a press outside and Escape (the keys go back to Filter).
  - Pilots ticked: "Filter · 1" lit, "Showing 4 of 7 · Clear" (Condor, Harrier, Kestrel, Osprey).
  - Outgoing and Incoming each show "Nobody matches."; the block keeps Hunter and Saber.
  - "Clear" puts back exactly the step-1 page.
- Step 11: `rav` leaves only the top row and Outgoing with Raven; deleting the letters restores the page.
- Step 12: the Add form opens in place and its button leaves the top row; Cancel restores the page.
- **Step 13 RECORD:** I folded Outgoing, went to the Leave War and came back: Outgoing came back open ("▾ Outgoing · 1"). The fold is not kept.
- Pictures: PU-1-page through PU-13-after-leavewar.

**U01 — PASS.**
- RECORD, 150's block before Kestrel's None: "▾ From other squadrons · 2" with Kestrel ("Pilot · CAT IP · admin · also plans 150") and Saber. After: "· 1", Saber only, with the note "Saved".
- The 142, 149 and 150 pages match the heading table exactly. On 150, View only holds Hunter ("…admin · also views 150") then Ranger, A to Z. The fold order on 150 is 142, then 149.
- All six sign-ins show the right person and home squadron: "Saber · Admin" on 142, and the same for the other five.
- Pictures: U01-1/2-150-block-*, U01-3-{142,149,150}-saber, U01-4-signin-*.

**U02 — PASS.**
- Every cell of the table matched.
- RECORD: Kestrel, Osprey and Mako have no squadron menu at all.
- RECORD: Hunter on 150 and Ranger on every squadron get no Users entry.
- After Kestrel left a search and an open row, signing in as Osprey showed none of it.
- Pictures: U02-*.

**U23 — PASS.**
- Step 1: Raven's row under Outgoing has the same controls as Gannet's.
- Step 2: Osprey's row under Outgoing shows us9, Role, Save, Suspend, Archive, Delete, Cancel and "What each role allows", the same as on People.
- Step 3: Suspend turned his sign-in dot red in place; he stayed under Outgoing and the counts did not change. Notes: "Osprey suspended" / "Osprey can sign in again".
- Step 4: Admin, "Saved", Admin badge, still under Outgoing; then back to Member.
- Step 5: "Raven can sign in now"; his row shows wkraven@mail and a green dot, still under Outgoing.
- Step 6: Heron has the same controls as Gannet; "Heron can sign in now".
  - RECORD: once given, there is no control to take a sign-in away (Save, Suspend, Archive, Delete, Cancel only).
- Step 7: each search between steps found one full row, in his group.
- Pictures: U23-*.

**U24**
- Step 1 — PASS: note "Raven archived; his posting out on 4 Jan (SANS) is replaced"; Outgoing gone; "▸ Archived · 1"; "People · 8".
- Step 2 — SHOW HIM: restored with Post in today (the box showed "Wed 2 Dec 26"). He comes back to People with no tag and his old posting is not back.
  - Note: "Raven restored — he'll be asked to check his quals and CAT".
  - The full-page picture U24-2 has the top bar stamped across the middle. That is the picture tool's doing on a scrolled page, not the app.
- Step 3 — PASS: Incoming shows Raven (13 Dec) above Heron (14 Dec).
- Step 4 — PASS: the first press armed "Tap again to delete Heron" with the "Goes: …" line; Cancel and re-open showed it unarmed; two presses gave "Heron deleted" and "Incoming · 1" (Raven).
- Step 5 — RECORD: the sheet read "On 20 Dec: off the manpower, nothing else." Back on Users, Gannet is under Outgoing and his People row, open before I left, is no longer open.
- Step 6 — the page's Undo could not be pressed as written.
  - On Users and on the Leave War, Undo is greyed for a posting, with the title "Adding, archiving or restoring a person, and a posting, aren't undone here — use Restore, Delete or the posting sheet's own Undo."
  - RECORD instead, by the posting sheet's own "Undo post out": Gannet went back to People ("People · 8"). No row was open on return, and Redo is greyed.
- Pictures: U24-*.

**U25**
- Step 1 — PASS: "People · 10"; "▾ Incoming · 1" with Walknova, "no sign-in", "posting in 14 Dec". The picture of what was on screen right after the press is U25-1-after-add-viewport.
- Steps 2–3 — PASS: Walkboss after Walknova, with wkboss@mail, a green dot and the Admin badge; his opened row is whole.
- Step 4 — RECORD: wkboss@mail signs in before 15 Dec. On his own Users page his row is under Incoming, wears "you" and does not open.
- Step 5 — RECORD: after I folded Incoming and added Walkbeta, it stayed folded at "▸ Incoming · 3".
- Step 6 — PASS: the three deleted.

**U43 — PASS on all six steps.**
- `zzqq` leaves one "Nobody matches."; with the Add form open there is still exactly one, under the form.
- Nova's request shows "asked as Nova · NV · Pilot · CAT D".
- `rav`: Waiting, a rule, then "▾ Outgoing · 4" with Raven.
- `zzqq` and `nova`: Waiting, then one "Nobody matches.".
- The Add form kept "Walktyped" while `hun` showed the block with Hunter.
- Refuse gave "Refused nova@mail".

**U44 — PASS on all four pages** (Hunter on 142, Kestrel on 149, Mako on 150, Saber on 149).
- Cancel kept nothing; People rose by one (62 / 11 / 2 / 11).
- Walkone: "no sign-in", grey sign-in dot, green roster dot.
- Receipts: "Walkone added to the roster — set flight and quals on the Quals page", "Walkone can sign in now", "Saved", "Walkone suspended", "Walkone can sign in again", "Walkone deleted".
- RECORD: suspended, his sign-in shows "Your access is suspended … Ask an admin to enable it when you're back."
- Enabled, he signs in to View-only Sched. The counts did not change with Suspend or Enable.

**U45 — PASS on 149, 150 and 142.**
- With `zzqq` and Personnel ticked, all three requests stay, each with Give access and Refuse, and one "Nobody matches.".
- Give access opens on "On the roster" with "He typed Walkroster — Walkroster is on the roster. Pick them if this is them."
- Linking gives "wkroster@mail can sign in now" and one row.
- New person with Post in 14 Dec gives "Walknew added — wknew@mail can sign in now"; he is under Incoming only.
- "Refused wkrefuse@mail".

**U46 — PASS on 142, 149 and 150.**
- "Walkone archived — his sign-in is suspended"; "Renamed Walkreturn", still archived.
- "Restore as Walkback" gives "Walkback restored — he can sign in, and he'll be asked to check his quals and CAT", under Incoming, People unchanged.
- RECORD: he can sign in before his date ("Welcome back, Walkback — check your quals…").
- Delete then Cancel kept him; the two-press delete removed him, and his sign-in then shows the Request access card.

**U47 — PASS, with two RECORDs.**
- Every box takes the keys without moving the page: on the Add form, the opened row, the archived row and Give access (8 people in the picker), and on 142 and 150.
- On all five calendars: the first Escape closes the month/year lists only, the second closes the calendar, the keys go back to the box, and a press outside closes it. The form and its typing are kept.
- RECORD: a taken callsign "Raven" is refused at the press with the note "Raven is already taken — callsigns must be unique"; no line stays at the box.
- RECORD (a lead to check): Escape with an opened row's "What each role allows" open closes the whole row, as Cancel does, and drops the typing.
- Pictures: U47-*.

**U39 — PASS on 13 states, FAIL on clash 2, two RECORDs.** All gaps are measured from the top row's foot to the first line's box.
- 18px in every state: Waiting; People (`osprey`, 142 `saber`, 150 `mako`); the block (`hun`, `rang`, Pilots + `hun`); Outgoing (`rav`); Incoming (`heron`); Archived (`merlin`); "Nobody matches." (`zzqq`).
- **Clash 2 — FAIL per the host's settlement 2:** `outlaw` on 149 puts "▾ 142 · 61 people" first at **12px**, not 18px. Picture U39-149-outlaw.
- RECORD: with the Add form and `hun`, the form sits 10px under the top row, its rule 18px below the form, and the block 24px below the rule.
- RECORD: with a request waiting and `hun`, Waiting is at 18px and the block 24px below the rule.
- With no search, Outgoing, Incoming and the block each stand 24px below what is above them; a heading, folded or not, is 28px tall.

**U40, desktop half — RECORD (pictures for the host's drawing check).** Each state was made through the app, with a full-page picture and a crop:
- Scripted: q57-rec1-d (out3), q59-rec-d, q59-rec2-d, q60-rec1-d (out2), q61-rec1-d.
- By eye: s2-23-d, s2-13 (View only open), s2-14 (a block row open), s2-06 (`rang`), j6-d-A-149, s2-08 and q00 (142's empty block open and folded), s2-37 (Saber's own row in 149's block).
- Files: U40-*-full.png and U40-*-crop.png. I did not compare them with the drawings myself.

**U41 — PASS.** 74 rows measured across People, Outgoing, Incoming, the block, View only and 142.
- One callsign left edge and one second-line edge (607).
- Dots centred under the column heads (1031 / 1093).
- Row height 51 in People, Outgoing and Incoming, signed in or not; 51.5 in the block and View only.
- One badge right edge; grey "142" on the callsign line.
- No tag or "you" over the dots; no row wider than the screen.

**U53 — RECORD** (words read as their readers).
- 142 as Hunter and as Saber: "▾ From other squadrons" with "Nobody from another squadron plans or views 142."; folded: "▸ From other squadrons".
- 150 as Mako: "· 3", "▾ View only · 2 people".
- 149, four-out: "▾ Outgoing · 4", "▾ Incoming · 1", the tags "posting out 20 Dec", "…4 Jan · Overseas Sqn", "…11 Jan · SANS", "…18 Jan · auto delete", "posting in 14 Dec".
- Personnel ticked: "Showing 0 of 5", People's "Nobody matches.", and one "Nobody matches." under each of Outgoing, Incoming and From other squadrons.
- The refused-press note appears in U31-3 and U31-6; the held line appears in U33-1.

**U48**
- Step 1 — PASS: on the first frame after the Admin tab, "People · 9" and "▾ Outgoing · 1".
  - Deviation: I posted Raven out from 20 Dec 26, not 4 Jan 27. The Leave War grid covers 2026 only, so a 2027 posting has no day whose sheet could take it back in step 2.
- Step 2 — RECORD.
  - The page's Undo is greyed for postings; the posting sheet's "Undo post out" took it back.
  - The browser's Back left the app for a blank page.
  - Going forward again showed Users with "People · 10" and no Outgoing.
- Step 3 — RECORD: another Admin section and back kept the folds. Another top page (Quals) and back did not: the block I had folded came back open.
- Step 4 — PASS, with a caveat: the page and folds were as left. But this headless browser never reports the page as hidden, so the real background road goes to his look.
- Step 5 — PASS: Users hidden, clock set to 00:00:01 of T+1, then back by the Admin tab. On the first frame Harrier was already on People ("posted out 3 Dec") and Outgoing was gone.
- Step 6 — PASS: as Osprey, nothing of the admin page shows.

**U49 — RECORD** (KR is not built).
- Step 1: with Hunter's block row open and View picked, picking 142 is refused: "Blocked: save or cancel the open row, then pick 142." The row stays open with View on return.
- Step 2: Saber's bell held no line of another squadron to tap.
- Step 3: the same refusal with the row followed into the block by `hun`; the search and the row were kept.
- Step 4: Raven's row with typing, then Quals and back: the row is closed and no note was shown.

**U30 — PASS** (each case a fresh copy).
- Step 1: People went from 5 to 8. Harrier and Shrike sit on People with their tags; Heron has no tag; Raven is under "Archived · 1" ("Archived 3 Dec 26 by his posting (Overseas Sqn)"); Merlin is gone.
  - RECORD Shrike's tag: "posted out 3 Dec · SANS".
  - Outgoing and Incoming are gone and the block moved up.
- Step 2: after a reload, and as Hunter, the same page.
  - My script marked this FAIL only because the Archived fold changed from ▾ to ▸. My own set-up had opened that fold before midnight, and a reload resets folds. Content was identical, so I count it a PASS.
- Step 3: left on the Leave War over midnight, then Users: the same as step 1.
- Step 4 — RECORD: no leftover heading; a new Outgoing (Condor) comes up open.

**U31**
- Step 1 — PASS: Osprey's row opens on People with Role=Admin kept, no note, Outgoing gone; Cancel and re-open shows Member.
- Step 2 — PASS: Shrike's typing is kept on People. RECORD tag: "posted out 3 Dec · SANS".
- Step 3 — SHOW HIM: the note "Raven's row changed while it was open, so nothing was saved. Open it again."; Raven under "▸ Archived · 1" with wkraven@mail.
- Step 4 — SHOW HIM: Walkone's row closes silently and he is gone everywhere. His sign-in shows the Request access card.
- Step 5 — PASS: Heron's row opens on People, no tag, typing kept, no note.
- Step 6 — RECORD: clock set with nothing woken; Save pressed while he still showed under Outgoing.
  - Save was refused: "Osprey's row changed while it was open, so nothing was saved. Open it again."
  - Outgoing then vanished and his badge stayed Member. No write happened.
- **Step 7 — FAIL** (reproduced twice, by the timer road and by the clock-set-plus-Admin-tab road; script e-u31-7.mjs).
  - Presses: Saber posts Hunter out of 142 (Overseas Sqn) from T+1 → Kestrel on 149 opens Hunter in the block, picks View, does not save → midnight.
  - What showed: the row closes **with no note**. Hunter has left the block ("From other squadrons · 2"), and "▸ 142 · 60 people" shows.
  - Bell: "Plan of 149 ended: posted out overseas".
  - The scenario expected the note "Hunter's row changed while it was open, so nothing was saved. Open it again."
  - Pictures: U31-7-before, U31-7-after, U31-7-repro-timer, U31-7-repro-press, U31-7-repro-*-bell.
- Step 8 — PASS: with the row closed, and with `osprey` typed (his row open on People, Admin kept, no note).

**U32**
- Step 1 — PASS: "On 18 Jan: off the manpower, nothing else.", with no warning.
- Step 2 — PASS: "People · 9"; Outgoing shows his full row (ad9, Admin, "you", "posting out 18 Jan"); it does not open; the hover text is correct.
- Step 3 — PASS: the Overseas sheet says "On 18 Jan: archived, account suspended. Kestrel is 149's last admin. The posting waits until 149 has another admin."; saving is allowed.
  - RECORD: the row shows no extra line.
  - The 2027 posting had no sheet to undo it from first (2026-only grid); posting again replaced it.
- Step 4 — RECORD: Delete's sheet says "On 18 Jan the app deletes him automatically, with his account. Days he flew keep his puck. Kestrel is 149's last admin. He is not deleted until 149 has another admin."
  - The card reads "Delete Kestrel? On 20 Dec the app deletes him automatically…".
  - Pressing Delete is refused: "You can't delete yourself — ask another admin".
- Step 5 — PASS: Hunter sees every control and "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another."
- Step 6 — PASS: as Saber, "Kestrel is 149's last admin. Make another admin of 149 first."

**U33**
- Step 1 — SHOW HIM: Kestrel stays signed in, on People with "you" and the amber line "Kestrel is 149's last admin. The posting waits until 149 has another admin." Outgoing is gone.
- Step 2 — RECORD: once Saber makes Osprey an admin ("Saved"), Kestrel is archived at once ("Archived 3 Dec 26 by his posting (Overseas Sqn)", "People · 9"). His sign-in then shows "Your access is suspended".
- Step 3 — NOT WALKED as written: the set-up is refused. Kestrel cannot post himself out with Delete ("You can't delete yourself — ask another admin"; the retry is e-u32-4.mjs).
- Step 4 — PASS: Kestrel on People with "posted out 3 Dec", still Admin and signed in.

Console errors, page errors and 4xx responses: none in any run.

## Clashes on E's run
- **Clash 2 (U39, `outlaw`):** the squadron heading stands first at 12px against 18px for every other first line. Picture U39-149-outlaw. It still needs checking against the build before U5.
- **Clash 1:** not on E's run.

## Leads to check (not findings)
- U47: Escape inside an opened row with "What each role allows" open closes the whole row and drops the typing.
- The Leave War grid covers 2026 only, so a posting dated in 2027 has no posted-out sheet in reach to undo or change it from. This is Leave War behaviour, outside U5.
- Folds are not kept when you leave for another top page and come back (PU-13, U48-3).

## Day passing and the deviations
- Headless Chromium never reports a page as hidden (checked in e-probe2.mjs; a visible browser didn't either). So "midnight" used the app's other wake: its own midnight timer, with the page's clock run forward to 00:00:01 of T+1.
- U31-6 set the clock with nothing woken. U48-5 set the clock and returned by the Admin tab.

## Walk line
Walk: 237 pictures · 22 scenarios walked (PU-D, U01, U02, U23, U24, U25, U30, U31, U32, U33, U39, U40-D, U41, U43, U44, U45, U46, U47, U48, U49, U53; U33-3 not walked as its set-up is refused) · 2 open findings (U31-7: the note missing when another squadron's open row is removed by a posting landing; U39 clash 2: 12px — the host's to judge).

## Scripts (D:/wt/a232-u5/raptor-port/scripts/handpass/n232/e/)
- e-lib.mjs — a copy of chat 230's u5-lib: port 4783, the bundle check, clock and headed options.
- e-more.mjs — page reads, groups, posting sheet, archive and restore, Add form, Filter, crops.
- e-world.mjs — the base world.
- e-stage.mjs — the staged worlds pu, fourout, u23, u24, base2, out3, out2, u41.
- e-pu.mjs, e-u01.mjs, e-u23.mjs (U23–U25), e-u43.mjs (U43–U46), e-u47.mjs, e-u39.mjs (U39, U40-D, U41, U53), e-u48.mjs (U48, U49, U24-6), e-day.mjs (U30–U33).
- Repro and close-reading scripts: e-u31-7.mjs, e-u33-3.mjs, e-u32-4.mjs.
- Read-only probes: e-probe.mjs, e-probe2.mjs.
