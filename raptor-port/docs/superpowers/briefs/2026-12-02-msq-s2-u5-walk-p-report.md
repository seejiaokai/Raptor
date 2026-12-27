# U5 walk — walker P's report (phone 402 WebKit; its final reply, saved by the host, 2 Dec 26)

Model: Opus 5.5 (claude-opus-5-5). Walker P (phone: WebKit, 402 wide, touch, 3x). I served the frozen build D:/wt/u5-dist-8aa2f12be on port 4782 (the page served bundle index-B7GzD9Y1.js, and every context checked this) and stopped the server afterwards by its port.

**Pictures:** D:/wt/a232-u5/raptor-port/docs/img/handpass/2026-12-02-msq-s2-u5/p/
**Logs and stored worlds:** raptor-port/.tmp/n232-p/ (the *-run.txt files hold every FACT line)

## How the worlds were made (say so in the sheet)
- **The base world (U01)** was built on the phone itself, by Saber's presses (p-world.mjs).
- **The posting set-ups** went through the Leave War's posting sheet on today's cell (2 Dec 26, Singapore), pressed in a desktop Chromium context on the same origin. That stored world was then opened in each fresh phone context, as chat 230's kit did (p-stage.mjs). The sheet's lines, word for word:
  - Harrier (no outcome): "On 20 Dec: off the manpower, nothing else."
  - Raven (Overseas Sqn): "On 4 Jan: archived."
  - Shrike (SANS): "On 11 Jan: becomes SANS."
  - Merlin (Delete): "On 18 Jan the app deletes him automatically. Days he flew keep his puck."
  - Hunter, posted by Saber (Overseas Sqn): "On 4 Jan: archived, account suspended."
  - Heron restored: "Heron restored — he'll be asked to check his quals and CAT".
- **Fresh copies instead of putting the start back:** each scenario, and each branch inside one, started from a fresh copy of its stored world. That covers U07's second run, U08's branches and U37 step 4. So U08 step 1's "Enable both" was never pressed.
- **Never done:** no clock move, no ?fresh=1, no developer tools, no writing to storage by hand.
- **Errors:** no console error, page error or 4xx in any run.

## Verdicts

### U01 — RECORD + PASS
- **Block on 150 before Kestrel's None:** "▾ From other squadrons · 2" with Kestrel ("149", "Pilot · CAT IP · admin · also plans 150") and Saber ("you").
- **After:** "· 1", Saber only. Note "Saved".
- **142's page:** Waiting; rule; "People · 61"; "▾ From other squadrons" (no count) with "Nobody from another squadron plans or views 142."; rule; "▸ 149 · 10 people", "▸ 150 · 1 person".
- **149's and 150's pages:** exactly the Rules table.
- **150's fold order (RECORD):** "▸ 142 · 61 people", then "▸ 149 · 10 people".
- **The six sign-ins:** each drawer reads "Signed in as <name> · Admin/Member", with the right home squadron in the top bar.
- Pictures: U01-1, U01-2, U01-3-*, U01-4-*, U01-5-signin-*.

### U03 — PASS
- **Step 1 (RECORD):** Torch's tag reads "posted out 13 Jan". 142 has no Outgoing and no View only. Picture U03-1-142-torch-tag.
- **Step 2:** folded, the heading reads "▸ From other squadrons" with no count and the grey line hidden. Pictures U03-2-*.
- **Step 3:** with Pilots ticked the grey line stays, never "Nobody matches."; "Filter · 1", "Showing 34 of 61". Picture U03-3-142-pilots-block.
- **Step 4:** 149 and 150 read as the table. 150's View only shows Hunter ("Pilot · CAT IP · admin · also views 150") then Ranger, each with a grey "142". Picture U03-4-150-viewonly-crop.
- **Step 5:** every fold opens and closes; nobody of the block stands on People.
- **Step 6:** Mako's own row is greyed with the title "Your own account — another admin can change it"; a press opens nothing. Pictures U03-6-mako-own-row(-tap).

### U04 — PASS
- **Every cell:** named rows A to Z, each with a grey "142". No dots, badge, sign-in name or tag on any block row, and nobody of the page's own.
- Hunter on 149: his row wears "you" and does not open, and his copy under "▾ 142" is the same.
- Saber on 149: his row wears "you" and does not open.
- 142, as Saber or Hunter: the grey line only.
- Pictures: U04-149-kestrel, -149-hunter(-own-press, -own-in142-press), -149-saber, -150-mako, -150-saber, -142-saber, -142-hunter.

### U05 — PASS for steps 1 and 3, SHOW HIM for step 2 (steps 4–5 are D only)
- **Step 1:** Hunter's opened row shows "149 None View Plan", Plan lit, and the grey line "Full access to 149, every page: its schedule and publishing, its settings, its people and their sign-ins." Save and Cancel; no "Edit on 142 →". The grey "142" is kept. No sign-in box, Role, Suspend, Archive or Delete.
- **Step 2 (SHOW HIM):** Saber's row shows "149 Full access" with Save and Cancel offered and nothing to pick. Pressing Save closes the row with no note.
- **Step 3:** Ranger has View lit and Plan greyed: "Plan is for admins only."
- Pictures: U05-1-hunter-open-crop, U05-2-saber-open-crop, U05-2-saber-save-press(-tap), U05-3-ranger-open-crop.

### U06 — PASS
- **Step 1:** Hunter on Mako finds all three lines greyed: "Only 149's own admins or a master admin can give or end Plan of 149."
- **Step 2:** Hunter on Ranger can press None; Plan greyed, "Plan is for admins only."; he also sees "Edit on 142 →".
- **Step 3:** on Osprey the Role list is Member / Admin(greyed) / Master admin(greyed): "Only 149's own admins or a master admin can make an admin of 149." The Add form shows the same, though its Role box appears only once a sign-in is typed.
- **Step 4:** Hunter's Member on Kestrel is refused: "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another." Nothing saved.
- **Step 5:** Saber is refused: "Kestrel is 149's last admin. Make another admin of 149 first."
- **Step 6:** Mako's Plan ended; the block is back to "· 3".
- Pictures: U06-1 to U06-6.

### U07 — PASS, with RECORDs
Both runs (pressing in the block, and pressing each man's copy under his home heading) gave identical results.
- **Step 1:** "Saved"; "· 4"; "▸ View only · 2 people" stays folded; Mako is still under "▾ 150". RECORD: what tells Kestrel where Mako went is the count changes and the note.
- **Step 2:** Hunter, Mako, Saber named, "View only · 1 person", "· 4".
- **Step 3 (RECORD):** View only, open since step 2, stays open on Mako.
- **Step 4:** "▸ View only · 3 people", "· 4", only Saber named.
- **Step 5:** "View only · 2 people", "· 3"; Ranger's row under 142 now reads "Pilot · CAT IP".
- **Step 6:** View only is gone and the heading reads "· 1".
- **Step 7:** each saved choice is lit.
- **After every Save:** People stayed at 10 and no fold changed by itself. The settled phone picture keeps the pressed row in place.
- Pictures: U07-block-*, U07-home-*.

### U08 — PASS (steps 1–4), RECORD (step 5)
- **Step 1:** nothing of the suspensions shows on 149's or 150's block rows. Pictures U08-1-*.
- **Step 2:** 149 has no View only, "· 2", "▸ 142 · 60 people", and `rang` gives "Nobody matches."; 150 shows "View only · 1 person". Pictures U08-2-*.
- **Step 3:** Restore (Post in today) does not bring his Views back.
- **Step 4:** Hunter leaves 149's block, "· 2". Kestrel's bell line: "Hunter · Wed 2 Dec · Plan of 149 ended: made a member · Saber". Its tap lands on 149's Users with "▾ 142" opened and Hunter ringed there. 150 still has Hunter in View only. Pictures U08-4-*.
- **Step 5 (RECORD):** made Admin again, Hunter's 149 line is None; his Plan does not come back.

### U10 — PASS
- **Steps 1–3:** folding "View only" or the block over a changed row closes it as Cancel: no note, nothing saved. View only stays open under a refolded block.
- **Steps 4–5:** only the row inside the pressed fold closes.
- **Step 6:** after clearing the search, View only stays folded (his press) and nothing is saved.
- Pictures: U10-*.

### U11 — PASS for steps 1–3, RECORD for 4–6
- **Steps 1–3:** only one row is ever open. Reopening a copy shows the saved Plan; each press closes the row before it.
- **Step 4 (RECORD):** pressing Condor in "▸ Archived" closes Hunter's changed row; nothing saved.
- **Step 5 (RECORD — two things open at once):** with Hunter's row changed (View picked), the request's "Give access" form opens and Hunter's row stays open beside it, still showing View, with no note. Picture U11-5-block-after-give-access.
- **Step 6 (RECORD):** the same with "+ Add a person": the form opens, Hunter's changed row stays open, no note. Picture U11-6-*.

### U12 — PASS, step 6 RECORD
- **Step 1:** `rang` shows only the block "· 3" with "▾ View only · 1 person" on Ranger, 18px under the top row.
- **Steps 2–5:** as written. `ger` shows a rule and "▾ 142" on Ledger alone.
- **Step 6 (RECORD):** after he folded View only during `rang`, changing the search to `range` opens View only again.
- Pictures: U12-*.

### U13 — PASS
- `hun`, `sab`, `HUN` and ` hun ` each show the one man in the block.
- `nt` shows Hunter, a rule, and "▾ 142" on Saint and Trident.
- `er` matches the table: 11 rows under 142, none of Hunter, Saber or Ranger.
- Mako on 150 with `hun`: Hunter in View only alone.
- `mako` with his Plan: Mako in the block alone.
- Saber on 142 with `hun`: Hunter on People.
- Pictures: U13-*.

### U14 — PASS, with RECORDs
- **Step 1:** his row opens in the block with View lit, Save and Cancel, and still reads "also plans 149".
- **Step 2:** cleared, the row is open under "▾ 142" with View lit, and the block folded again. RECORD on the phone: the screen stays at the top and the open row lands about 1,075px below the screen's foot. Nothing in sight shows it. Pictures U14-2-cleared-as-lands, U14-2-cleared-settled.
- **Steps 3–5, 7–9:** as written.
- **Step 6 (RECORD):** pressing his row's own top line closes it, and it does not come back after clearing.

### U15 — PASS
- Ranger's row follows him into View only and back with None kept.
- `ger` shows his row once, and Ledger alone under 142.
- No right changed.
- Pictures: U15-*.

### U18 — PASS, step 4 RECORD
- **Step 1:** on 149 with WSOs ticked: "Showing 5 of 10 · Clear"; the block's "Nobody matches."; "▸ View only · 1 person". Opened, View only shows nothing and no second line (RECORD).
- **Step 2:** on 150: "Showing 0 of 1" with People's own "Nobody matches.", plus the block's own line.
- **Step 3:** on 142, the grey line stays.
- **Step 4 (RECORD):** the block's "Nobody matches." sits 6px under its heading: grey rgb(138,150,163), 11px, left 37px. People's sits 8px under the line above it, same grey and size.
- Pictures: U18-*.

### U19 — PASS, step 4 SHOW HIM
- **Step 1:** Pilots gives "Showing 5 of 10"; adding WSOs gives "Showing 10 of 10".
- **Step 2:** adding Admin leaves People with Kestrel and the block with Hunter only.
- **Step 3:** "Plans 149" gives "Showing 0 of 10", with Hunter the block's only named row.
- **Step 4 (SHOW HIM):** Pilots with `osprey` reads "People · 10", "Showing 1 of 1 · Clear". Picture U19-4-pilots-osprey.
- **Step 5:** CAT IR is offered on 149's page.
- **Step 6:** both Clears empty every tick.

### U20 — PASS for steps 1–4, SHOW HIM for step 5, RECORD for step 6
- **Step 1:** "People · 5", "▾ Outgoing · 4" (Harrier "posting out 20 Dec", Raven "posting out 4 Jan · Overseas Sqn", Shrike "posting out 11 Jan · SANS", Merlin "posting out 18 Jan · auto delete"), "▾ Incoming · 1" (Heron "posting in 14 Dec"). Block "· 3"; no Archived line.
- **Step 2:** dot centres sit at 286 / 342 against the column heads at 284.3 / 341.2, the same as Osprey on People. No grey number; no column heads over the groups.
- **Step 3:** each tag takes its own line (rows 63px tall against People's 46). No tag is cut, and nothing is wider than the screen.
- **Step 4:** on 142, "▸ 149 · 10 people"; Raven's short row there has no tag.
- **Step 5 (SHOW HIM):** Pictures U20-1-*, U20-4-142-fold-149.
- **Step 6 (RECORD — not as the scenario expected):** the phone's Manning for today shows AVAIL P 5 and AVAIL W 4, so 9, not 10. Heron is drawn "PO" until 14 Dec and not counted before his post-in date; the four going out are still counted. There is no "ALL AVAIL" row on the phone, only REQ P / REQ W / AVAIL P / AVAIL W. Pictures U20-6-manning(-open), U20-6-leavewar.

### U26 — PASS, step 5 SHOW HIM
- Steps 1–4 and 6 match the scenario line for line.
- **Step 5 (SHOW HIM):** Member alone leaves People with Osprey, and Outgoing and Incoming each with "Nobody matches.". The block shows no named row, only "▸ View only · 1 person" with no "Nobody matches.". Picture U26-5-member-block.
- Pictures: U26-*.

### U27 — PASS, step 3 RECORD
- Each search opens only its own group at 18px, and clearing folds it again.
- `zzqq` gives "Nobody matches." alone at 18px.
- `osprey` draws none of the groups, and each comes back as he left it.
- Undo stayed off throughout, so nothing was saved.
- **Step 3 (RECORD):** changing `rav` to `rave` reopens the Outgoing he had folded.
- Pictures: U27-*.

### U28 — PASS
- **Step 1:** `rav`, `us9` and `heron` each show the man once in his own group.
- **Step 2:** `er` shows People · 7 with Harrier and Merlin, no Outgoing, and Incoming with Heron.
- **Step 3:** Osprey's Role change (Admin) is held under `rav`, still kept after clearing, and kept again under `us9`.
- **Step 4:** on 142, the short rows show under "▾ 149 · 10 people" only, with no tag.
- **Seen in passing (for clash 2 / U39):** on 142 with `rav`, the "▾ 149" fold stands first, 12px under the Add button, not 18. Picture U28-4-142-rav.

### U29 — PASS
- **Step 1:** Osprey's Role change closes as Cancel when Outgoing is folded.
- **Step 2:** "wkheron@mail" typed in Heron's "Give sign-in" box is dropped when Incoming is folded, with no note.
- **Step 3:** "Walkrename" typed in Condor's Archived box comes back after Archived is folded and reopened.
- Pictures (from U29's second run, after a selector fix): U29-*.

### U34 — PASS
- **Step 1:** on 142, Hunter's full row under "▾ Outgoing · 1": ad2, Admin badge, tag; "People · 60".
- **Step 2:** his own row there wears "you" and does not open.
- **Step 3:** on 149, his block row and his row under 142 have no tag; "142 · 61 people".
- **Step 4:** `hun` shows the block alone, and his opened row shows the access line only.
- Pictures: U34-*.

### U35 — PASS, RECORDs
- **Bells (RECORD):** Kestrel gets "Given Plan of 149 · Saber". Hunter gets it too, worded "Given Plan of 149: full access to 149 · Saber".
- **Step 1:** the tap clears the search and the ticks and opens the block. Hunter is ringed in the named rows, in sight, not opened (RECORD), with the ring a 2px inset blue line inside the card. The block stays open after the ring fades.
- **Step 2:** "Plan of 149 ended" opens the block and View only, with Hunter ringed in View only.
- **Step 3:** the heading reads "· 2", "▾ 142" opens, and Hunter is ringed there.
- **Step 4:** in every landing the ringed row was in sight, below the top bar and above the screen's foot.
- **Step 5:** Hunter's line reads "Mako · 149 · Given Plan of 149 · Saber". With nothing open it lands on 149 with Mako ringed in the block (p-g.mjs). RECORD (KR not built): with a changed row open on 142, the tap is refused with "Blocked: save or cancel the open row, then press this line again." He stays on 142 with his change kept.
- Pictures: U35-*, U35-5b-*.

### U36 — RECORD (the tap NOT EXERCISED)
- No line on Kestrel's bell names Raven or Heron.
- Quals offers no link to his row, only "+ Add person".
- Pictures: U36-1-bell, U36-2-quals.

### U37 — PASS, RECORDs
- **Step 1 (RECORD):** with an unsaved pick, "Edit on 142 →" is refused: "Blocked: save or cancel the open row, then pick 142."
- **Step 1:** with nothing picked, it lands on 142 with the search and ticks gone. Hunter's whole row is open and ringed on People, in sight.
- **Step 2:** Saber and Hunter each land on Ranger's row on 142; Hunter can change it.
- **Step 3 (RECORD; nothing pressed):** Hunter on Saber's row on 142 is offered Save, Suspend, Archive, Delete and Cancel. Saber's sign-in box can be edited; his Role is greyed.
- **Step 4:** the link lands under "▾ Outgoing · 1", ringed, and opens Outgoing when it was folded first.
- **Step 5:** Ranger's View of 149 was given again without refusal; the link lands under "▾ Incoming · 1".
- **Step 6:** Kestrel's block rows have no link.
- **Step 7:** the link is drawn whole. Picture U37-1-link-whole.

### U51 — PASS
- On 149, `zzqq`, `qview7` and `ad2` each give "Nobody matches." alone.
- `ad` gives Kestrel, plus Blade and Nomad under 142. `us` gives Osprey alone. `outlaw` gives Outlaw under 142 only.
- `rang` gives the block "· 3" and View only "· 1 person".
- The same results with Pilots ticked, with both folds folded, with both open, after Ranger was suspended, and with Hunter posted out.
- Mako on 150: only `hun` shows Hunter.
- Saber on 142: `qview7` finds Ranger on People. His sign-in was put back to "us".
- Pictures: U51-*.

### U52 — PASS, one RECORD, one SHOW HIM, one cut
- **Rows:** in the base, suspended and posted-out states, every Hunter, Saber and Ranger row (block, View only, under 142, opened and closed, and under `hun` / `rang`) shows only the callsign, grey 142, seat, CAT, role words, "also plans / views 149" and the access line. No sign-in, dot, badge, tag or note.
- **RECORD:** removing Ranger's sign-in is not offered; there is only the sign-in box.
- **Role ticks, one at a time (SHOW HIM):** Member keeps 142's Hex, Outlaw and Ranger, the three 142 members who have a sign-in. Admin keeps Hunter, Master admin keeps Saber, and Plans 149 keeps Hunter. Pictures U52-tick-*.
- **CUT:** the Quals CAT-change state, the cut "The split" allows.

## Clashes on my run
None. U50 and U39 are not on P's run. The 12px gap seen in U28 step 4 is relevant to clash 2.

## Scripts
D:/wt/a232-u5/raptor-port/scripts/handpass/n232/p/:
- p-lib.mjs (the kit's lib, re-pointed)
- p-read.mjs, p-walk.mjs (readers and shared steps)
- p-world.mjs (U01), p-stage.mjs (set-ups)
- p-a.mjs (U01, U03–U06), p-b.mjs (U07, U08, U10, U11), p-c.mjs (U12–U15, U18, U19), p-d.mjs (U20, U26–U29), p-e.mjs (U34–U37, U51, U52)
- p-f.mjs (U20 manning), p-g.mjs (U35 step 5 with nothing open), p-h.mjs (U52 Role ticks)
- p-probe.mjs (read-only)

My first U52 Role-tick pass did not untick between ticks and gave cumulative lists. It was replaced by p-h.mjs, and its pictures were deleted.

Walk: 410 pictures · 26 scenarios walked (U36's tap not exercised) · 0 open findings (0 FAIL). Leads for the host: U11 steps 5–6 (two things open at once), U14 step 2 (the reopened row out of sight on the phone), U20 step 6 (9 counted today, not 10), U28 step 4 (12px gap), U37 step 3 (what Hunter is offered on Saber's row).

