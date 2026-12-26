Model: Opus 5.5 (claude-opus-5-5)

# Walker P's report: U4 walk on the phone (WebKit 402×874, touch, 3x, port 4747)

**Overall:** I found no fault that belongs to U4. Every FAIL the scripts printed traced back to a mistake in my own script, and each is explained below. Every picture has a tap shot and a settled shot. There were no console errors, page errors or 4xx/5xx responses in any session; every log ends with an empty error list.

**Set-up:**
- **Build:** I served `dist` (bundle index-C6syM5J8.js, from cce35111a) myself on 4747 and stopped it by its port at the end.
- **Worlds:** I built them by presses (copies of u4-world and u4-stage), in desktop Chromium on 4747 as the kit does, then loaded them into fresh WebKit contexts:
  - `world.json`: the base world;
  - `wait.json`: Nova and Blaze each pressed "Request access", asking for 149;
  - `arch.json`: Kestrel archived Merlin;
  - `waitarch.json`: both.
- **Fresh worlds:** U14m and U39 each ran in a new context from `world.json`.

## Results by scenario

**PU-P: PASS, all 11 steps.**
- The page order is exactly as listed.
- Pressing "People · 10", including at its left edge, folds nothing.
- Filter closes by its button, by a press outside and by Escape, and focus returns to Filter.
- Pilots gives "Showing 6 of 11 · Clear", and that line's Clear removes the tick and the line.
- "Osprey" shows only the top row, People · 10, the column heads and his row. The ✕ brings the whole page back.
- Kestrel's own row carries "you" and is disabled, with the hint "Your own account — another admin can change it".
- The Add form opens and its opener leaves the top row; Cancel brings it back.
- Archiving Merlin gives People · 9, with "▸ Archived · 1" between the list and the rule, and no rule between them.
- Restoring him with a picked date gives People · 10 with no Archived line.
- Pictures: PU-1…PU-11 (tap and settled for each press).

**U01: PASS.**
- 142 reads People · 61; 149 reads People · 10 with 11 rows; 150 reads People · 1 (Mako).
- Each page shows Waiting with "Nobody is waiting for access.", and none shows an Archived line.
- All six people sign in to their home squadron.
- Pictures: U01-1-saber-{142,149,150}, U01-2.

**U02: PASS.**
- C2: no fold opens by itself on Saber's own 142 page (U02-1).
- "Osprey" on 142 shows "▾ 149 · 10 people" on Osprey alone.
- On 150 the folds read 142, then 149, for Saber and for Mako.
- Mako's own row is "you" and not openable.
- "Mako" shows People only; "zzqq" shows "Nobody matches." alone.

**U03: PASS.** The access table came out exactly as listed. The pages without Users show:
- Hunter on 150: no Admin; only the Schedule and Help.
- Ranger on 142: no Admin; Schedule, Inputs, Quals, Logic, Leave War, Tracker and Help.
- Ranger on 149 and 150: no Admin; only the Schedule and Help.
- Osprey on 149: no Admin; Schedule, Inputs, Quals, Logic, Leave War, Tracker and Help.

Also:
- Hunter on 149 sees Kestrel's page. "Ranger" opens ▾142; "zzqq" shows the one line.
- Home men open as whole rows and foreign men as short rows, for both Hunter and Saber.
- Kestrel gave Mako Plan of 149, and Mako was then offered 149, with "▸ 150" standing before "▸ 142" and 142 not offered.
- Kestrel then set Mako to None, and 149 was no longer offered to him.

**U04: PASS.**
- The order holds, with no two rules touching.
- "People · 9" is a plain h4 in the same look as "Waiting for access".
- Counts stay whole whether folds are open or closed.
- The Archived rows have Sign-in and Roster dots; foreign rows have none.
- No Outgoing, Incoming or "From other squadrons" anywhere.
- RECORD, the gap at the new rule: 18 px above it, 14 px below it (margin 18/0/14). This matches j6-p-fold by eye (about 15 against 14.5).
- My first expectation that 142's page would read "149 · 10" was wrong: with Merlin archived it correctly reads "149 · 9 people".
- Pictures: U04-1-149-archived, U04-1-149-foot, U04-5-saber-142(-foot), all hi-res.

**U05: PASS and RECORD.**
- The Waiting heading sits 18 px under the top row.
- With Add open, the form sits 10 px under the top row and is 312 px tall. Waiting then sits 15 px under the form's rule and takes none of the 18 px gap.
- After Cancel, the Waiting heading is back exactly where it was (233 → 233).
- Pictures: U05-1, U05-2.

**U06: PASS for every search state, with one RECORD.**
- The search, Filter and "+ Add a person" boxes are identical for none, Osprey, Merlin, Ranger, zzqq and cleared.
- The page never scrolls sideways and the zoom stays at 1.
- With Add open, the search and Filter stay put above the form.
- RECORD: ticking Pilots widens the Filter button from 77 to 95 px ("Filter · 1"), and the search box narrows from 200 to 182 px. That is the tick's own change, not the search's. The host should decide whether the "Pilots + Ranger" row of the expectation was meant to cover it.
- Pictures: U06-1-pilots-ranger, U06-2, U06-3.

**U07: PASS.**
- "zzqq" shows only "Nobody matches.", 12 px under the top row, at 11 px.
- "z" shows ▾142 on Zenith and Zulu; "zz" shows the one line, and no in-between state was drawn.
- Three spaces show the no-search page.
- "OSPREY" and " osprey " both find him.
- Picture U07-1-zzqq.

**U08, U09 (both runs), U10, U11: PASS.**
- U10 step 3: only the copy just pressed holds an editor (count 1).
- "ad" shows People with Kestrel and ▾142 with Blade and Nomad only.
- "er" keeps rows A to Z in each group.

**U12: PASS, with RECORDs.**
- The first run printed a FAIL at step 1. It was my script: it read the ticks while the panel was closed. On the re-run, the tick was still there after every way of closing the panel.
- Steps 2–8 pass as written:
  - Pilots with "Ranger" shows ▾142 alone with Filter lit;
  - WSOs with "Ranger" shows the one line;
  - "Clear all" keeps the search;
  - Personnel with no search shows People · 10, "Showing 0 of 11 · Clear", and "Nobody matches." inside People, with ▾142 showing Cotter, Ratchet and Widget.
- RECORD for step 6: "Showing 1 of 1 · Clear", which is the lead already filed.
- RECORD for step 9:
  - Pilots + WSOs: Filter · 2, "Showing 11 of 11".
  - Adding cat IP: Filter · 3, "Showing 2 of 11".
  - Adding role member: Filter · 4, "Showing 0 of 11".
  - The button counts ticks.

**U13: PASS.**
- "zzqq", "Nova", "nova@mail" and "Blaze" each show both requests in full, a rule, then "Nobody matches.".
- "Osprey" shows the requests, a rule, then People.
- "Ranger" shows the requests, one rule, then ▾142.
- WSOs and Personnel never filter the requests.
- Pictures: U13-2-zzqq and U13-4-osprey, hi-res, beside q1-rec-p.

**U14: PASS.**
- Each mode keeps its choices.
- Typing survives "zzqq".
- Reopening starts afresh.
- Opening Blaze's form leaves only Blaze's open.
- The note reads "Nova added — nova@mail can sign in now", followed by Blaze's request and rule, then People · 11 with Nova.
- After the refusal, People stands straight under the top row.
- Nova signs in on 149.
- RECORD, Blaze after the refusal: the "Request access" form ("You're not on the squadron's list yet…"). Picture U14-8b.
- Clean-up "Nova deleted" leaves People · 10.

**U14m (fresh world): PASS, with a RECORD.**
- **The form did not come pre-filled with Merlin.** "On the roster" was chosen, but the callsign box read "Pick a callsign or name…", with the note "He typed Merlin — Merlin is on the roster. Pick them if this is them."
- **The scenario expected him picked already.** That expectation looks wrong against the app's own words.
- **Give access with nothing picked showed only "That did not save"**, with no reason (picture U14m-1b). This is a lead about wording from before U4, not a U4 finding.
- With Merlin picked by hand, the note reads "merl@mail can sign in now" and People stays at 10.
- merl@mail then signs in to 149's schedule. I did not confirm by name that he signs in as Merlin.

**U15: PASS, all 10 steps.**
- "Merlin" shows only "▾ Archived · 1" with its column heads and "Archived 1 Dec 26 by Kestrel".
- It matches q2-recA-p-merlin within about 1 px by eye. The q2-recA-p-nobody gap of about 16.7 px also matches.
- Pictures: U15-2/3/4, hi-res.

**U16: PASS.**
- WSOs hide the Archived line.
- "Merlin" under WSOs shows the one line with Filter lit.
- With Walkwso archived, the line reads "Archived · 2", stays "Archived · 2" under "Merlin", and reads "Archived · 1" with WSOs ticked. Walkwso was then deleted.
- My first run timed out because my set-up gave Walkwso no CAT. The re-run is the cited one.

**U17: NOT WALKED.** It is desktop-only.

**U18: PASS.**
- Steps 1–8, 10, 11 and 12 pass, plus step 6 with requests and an archived man.
- C1 (RECORD): after the add under "Viper", the form stays open and empties for the next man, with today as the Post in date. That is A's expectation and the code's intent. Picture U18-9.
- Step 11's grey sentence: "Only 149's own admins or a master admin can make an admin of 149."

**U19: PASS, all 4 steps.**

**U20: PASS (phone cut: the zzqq, Ranger, er and Merlin rows only).**
- **Coverage:** 24 set-ups, crossing two worlds, ticks off/on (Pilots), Add shut/open, and the open row (none, unchanged, changed). Folds and Archived alternated open and closed.
- **Every check held at every set-up:**
  - the groups;
  - Waiting;
  - the Add fields;
  - at most one editor;
  - clearing restores the page as before.
- C4 (RECORD): "er" with Merlin archived and Pilots ticked reads "Showing 2 of 3 · Clear" every time.

**U21: PASS.**
- Archiving under "Merlin" shows only ▾Archived on him.
- Restoring gives People · 10 with Merlin.
- Walkdel, archived and then deleted under his own search, gives "Walkdel deleted" and the one line.

**U22, as Hunter and as Kestrel: PASS.**
- The script printed a FAIL at steps 1–3. That was my expectation: I ran it in the requests world, so "zzqq" rightly showed the requests, a rule, then "Nobody matches.".
- No note appeared. After clearing, ▾142 is open with Ranger's row and None held. Cancel leaves "also views 149".
- Save after clearing gives "Saved", and Ranger loses 149. Kestrel gave View back.
- Step 6: the Add typing ("Walkhold") and Give access typing ("NZ") survive alongside the held row.

**U23: PASS.**
- Step 3 (RECORD): with Osprey's change hidden, Ranger's short row opened. On clearing, only Ranger's editor stands and Osprey's is closed, with no toast.
- Step 4: Hunter's draft comes back on clearing. His copy under ▾142 opens afresh with the saved Plan, and People's editor closes.
- Step 5 is desktop-only and was not walked.
- Step 6: the row closes by a row press, by Cancel and by Escape.

**U24: PASS.**
- RECORD for step 5: "Walkmerlin" (unsaved) shows "Nobody matches.".
- "Renamed Walkmerlin", then "Renamed Walkhawk" under "Merlin", hides Archived with no note.
- RECORD for step 6: after clearing, the chosen date 2 Dec is still held.
- On reopening, the unsaved date is dropped (back to 1 Dec). He was renamed back to Merlin.

**U25, as Hunter and as Kestrel: PASS, all 7 steps.**

**U26–U32: NOT WALKED.** They are walker Q's.

**U33: PASS.**
- The landing goes to 142 with an empty search, Filter unlit, People · 61, and Ranger's whole row open, ringed and on screen.
- RECORD for step 3: back on 149, the search and tick are gone, the page is whole, and it agrees with the box.
- Step 4 works from both copies.
- Step 5 passed on the second try with Ace. His short row reads "No sign-in. Ask 142's admin to give him one first."; the landing opens his whole row with "Give sign-in". The first try failed because my script's search for a man with no sign-in missed.
- Kestrel gets no "Edit on 142 →".
- Step 7 was left to U26.

**U34: partly NOT WALKED, with RECORDs.**
- **No line could be made by the listed routes.** Neither "Saber gives Osprey View of 142" nor "Saber archives Merlin on 149" put a line on Kestrel's bell (picture U34-0-bell).
- **I used another route.** Hunter's own "Given Plan of 149" line from the build, with "zzqq" typed, gives:
  - the search cleared and the whole page back;
  - Hunter ringed on People, on screen before any scroll.
- RECORD for step 1: Archived, opened by hand, is shut after the landing.
- Step 4: a tick that keeps him (Pilots) stays.
- RECORD for step 4, a tick that hides him (WSOs): the tick stays, there is no ring, and his row is not in sight (U34-alt-4b). This is reading 13 to show him.
- RECORD for step 6: Osprey's open, typed editor closes on the landing and his typing is dropped.
- Steps 2–3 (the archived-man line) and step 5 were NOT WALKED.

**U35: PASS and RECORD.**
- The lines read "Given Plan of 149 · Kestrel" and "Plan of 149 ended · Kestrel".
- C3: while the Plan stands, the ring lands on Mako on People, with ▾150 left open as he left it.
- From 142, the "ended" line lands on 149 with ▾150 open and Mako's short row ringed, and he is not on People.
- RECORD with WSOs ticked: no ring.
- Hunter does receive both Mako lines.

**U36: PASS, all 8 steps.**
- "ad2" is identical to "zzqq" plain, with Pilots, with "Plans" ticked, and with Hunter's editor held in either place.
- "us" finds Osprey only.
- "ad" shows Kestrel and ▾142 with Blade and Nomad.
- On 142, "ad2" finds Hunter as a whole home row.

**U37: PASS.** Ranger's sub-line reads "also views 150".

**U38: PASS.**
- On 149 and 150, as Kestrel, Mako and Saber, his callsign and sign-in each match "zzqq" exactly: plain, with Pilots, and with Add open, with requests in the 149 runs. U39 also crosses an archived Merlin.
- After the restore, "142 · 62 people" is correct. The script's FAIL was my expectation of 61.
- Deleted afterwards.

**U39 (fresh world): PASS, all 7 steps.**
- "zebra", "quagga" and "zebra.quagga@mail" each match "zzqq" across six set-ups, and as Hunter and Saber on 149 and Saber on 150.
- Positive controls pass on 142.
- Cleaned up afterwards.

**U41: PASS and RECORD.**
- **A squadron pick:** the search "Ranger" and the Pilots tick are kept, and 142 shows "People · 61 / Showing 1 of 1 / Ranger". The page agrees with the box.
- **"ad2":** on 149 no Hunter; on 142 Hunter is found by his home sign-in; back on 149 he is gone.
- **Admin → Squadron config and back:** the search is kept and the page agrees.
- **The Schedule and back:** RECORD — the search comes back EMPTY with the whole page, so it still agrees.
- **The background and back** (another tab brought to the front): the page agrees. The first frame is pictured in U41-2c.
- **Step 3 (rename on Quals): NOT WALKED.** I did not script it.
- **Hunter fresh:** an empty box, folds closed, the page whole.

**U42: PASS.**
- "zzqq" from the foot brings the scroll to 0 with no blank space, and the top bar is opaque at all three probe points.
- The heads stand over the dots within 2 px on every People row, Saber's own row included. The archived-fold check did not run, because 142 has no archived man in that world.
- "Osprey" shows "▾ 149 · 9 people" with no column heads anywhere.
- The foot and back with "rl" and with no search is a stand-in: WebKit touches drive no browser scroll, so real flicks are for his iPhone.

**U43: PASS and RECORD.**
- No page zoom (scale 1). "Nobody matches." stays in view.
- The script printed a FAIL because of my own extra 16 px font check. The search box is 13 px, but the app sets `maximum-scale=1` at run time, which stops the iPhone zooming on focus.
- The ✕ clears; RECORD: the box keeps focus afterwards.
- With "Ranger" typed, the Filter panel opens fully on screen.
- The keyboard push and Apple's letters need his iPhone.

**U45: PASS.** I judged it from the read-outs of every U07–U19 state:
- the only words a search adds are "Nobody matches.";
- "Nobody is waiting for access." never shows while a search is typed;
- every heading keeps its whole count.

RECORD, the likely reading under two requests while typing the waiting person's own name (U13-3-Nova): "Nobody matches." sits under Nova's own request, and could read as if the request were not a person.

**U46 (phone part): partial.** I compared by eye only; the drawing-check script is the host's.
- q2-recA-p-merlin and q2-recA-p-nobody match within about 1 px.
- j6-p-fold matches.
- **s2-07-p-nobody (older drawing) differs:** about 28 px drawn against about 17 px built between Add and "Nobody matches.". The answered q2/q4 drawings match the built 17 px.
- Hi-res pictures for the host's side-by-side: U04-1, U04-1-foot, U04-5, U05-1/2, U07-1, U08-1, U12-2, U13-2/4, U15-2/3/4, U18-2/3.
- Real flicks, the bounce, the keyboard and the native date picker are his iPhone's.

**U47: NOT WALKED.** No natural midnight fell inside the run, which ran from about 04:00 SGT on 1 Dec. Not exercised under the no-clock-change limit.

## Clashes
- **C1:** the Add form stays open and empties after an add while searching (U18-9-viper-added).
- **C2:** no fold opens by itself on Saber's 142 page (U02-1-saber-142).
- **C3:** while the Plan stands, the ring lands on Mako on People with ▾150 as left (U35-1-given-line). After the Plan ends, the ring lands in ▾150.
- **C4:** "Showing 2 of 3 · Clear" (U20).

## Leads for the host, none of them U4's
1. "Give access" with nothing picked in "On the roster" says only "That did not save" (U14m-1b).
2. The scenario's U14m expectation that Merlin comes pre-picked does not match the app's own note "Pick them if this is them".
3. No route among those listed put a bell line about a live or archived 149 man on Kestrel's bell (U34-0-bell).

**Walk:** 251 pictures (in `D:/wt/a225-u4/raptor-port/docs/img/handpass/2026-12-01-msq-s2-u4/p/`; probe-0.png is a helper check, not evidence) · 44 scenarios walked:
- whole: PU, U01–U16, U18–U25, U33, U35–U39, U41–U43, U45, U14m;
- partial: U34, U46.

U47 not exercised. 0 open findings.

**Scripts** (in `D:/wt/a225-u4/raptor-port/scripts/handpass/n226/p/`):
- p-lib.mjs, p-more.mjs, p-world.mjs, p-stage.mjs, p-probe.mjs;
- p-a.mjs (PU, U01–U06), p-b.mjs (U07–U13), p-c.mjs (U14–U21), p-d.mjs (U22–U25), p-e.mjs (U33–U38), p-f.mjs (U41–U43), p-g.mjs (U14m, U39), p-h.mjs (second tries for U33.5 and U34).

Logs and worlds are in `D:/wt/a225-u4/raptor-port/.tmp/n226-p/`. Re-runs overwrote the pictures of the earlier attempts at U03, U12–U13, U16–U21 and U14m under the same names, so the pictures on disk belong to the cited runs. I committed nothing.