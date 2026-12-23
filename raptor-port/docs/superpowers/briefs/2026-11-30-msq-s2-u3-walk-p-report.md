**Model:** I ran on Opus 5.5 (claude-opus-5-5).

# Walker P (phone) — S2 step U3 walk, 30 Nov 26

## Set-up
- **Build:** the frozen build in `D:/wt/a223-u3/raptor-port/dist` (bundle index-DJWfIlDG.js), served by me on port 4747. The server is now stopped (by its port). Nothing was rebuilt, edited or committed.
- **Phone:** WebKit, 402×874, touch, iPhone scale 3, Singapore time. Every tap has two pictures: one about 40 ms after the lift, then a settled one (`-tap.png` beside the settled `.png`).
- **The world, built by presses only (Saber):**
  - Admin → Squadrons → "+ New squadron" 150. The form needs a first admin, so Kestrel was chosen.
  - On 150's page, "+ Add a person" Mako (Pilot, CAT B, sign-in `mako`, Role Admin). This makes him 150's own admin; any non-empty password signs him in.
  - Kestrel's Plan of 150 was ended.
  - Hunter was given Plan of 149 and View of 150. Ranger was given View of 149 and of 150.
  - So open point 1 of the scenario list ("Squadron 150 with Mako as its own admin") **has a route through the app's controls**. No developer tools were used.
- **Files:**
  - Scripts: `D:/wt/a223-u3/raptor-port/scripts/handpass/n223/p/` (p-lib, p-world, p-pu, p-a … p-h; p-view is only my reading aid).
  - Pictures: `D:/wt/a223-u3/raptor-port/docs/img/handpass/2026-11-30-msq-s2-u3/p/`.
  - Logs and saved worlds: `D:/wt/a223-u3/raptor-port/.tmp/n223-p/`.
- **Errors:** no console error, page error or 4xx on any page in any run.

## Findings
1. **FAIL — the squadron number never flashes.** U19, U21 and U30 each expect "its number flashing twice"; the people-accounts rules say the same.
   - I read the number's opacity and colour every frame for 1.7 s after a pick from ☰ (menu closed first) and after "Edit on 142 →". It stayed at opacity 1, with no animation on it.
   - The only animation running was the landing row's own flash.
   - The built styles have no keyframes for it, and no script animates it.
   - The host should check whether D2620's flash belongs to this batch or is owed to the core step.
   - Pictures: FL-1-after-pick, U21-1-edit-on(-tap), U19-1a-pick150-tap.
2. **FAIL as written (U01 step 5, "the pressed heading does not move") — the cause is the page's end.**
   - Opening 142 keeps its heading in place (647 → 647).
   - Closing 142 from inside its open list: the heading was at y 422 when tapped. The page shrank to 1,092 px, so the scroll was clamped and the heading jumped 225 px down under the finger.
   - The Archived fold would behave the same way. The host decides whether this is a fault.
   - Pictures: U01m-4-142-close-tap, U01m-4-142-close.

**Leads, for the owner's readings (not findings):**
- **U10 step 3 (decision 3):** clearing the search keeps Hunter's open, changed row (None picked). But on the phone it lands at y 2,466 with the screen at the top (screen 874 tall), and nothing says a changed row waits below. The same happens in U36 (y 3,707).
- **U31 (b)/(c):** tapping an "archived" or "deleted" line only greys the line; the list stays open with no words. Lesson 3: is it clear nothing happened?
- **U16 (decision 5):** "No sign-in. Ask 142's admin to give him one first." is also shown to Saber, a master admin, beside "Edit on 142 →". It reads oddly to him as well as to Hunter.
- Seen in passing, not judged: with Plan of 149, Hunter's view of Kestrel's whole row shows the Role box (Admin) not greyed.

## Results by scenario
**PU-P — PASS.**
- Kestrel: each fold, the Filter (closed by its button and by a tap outside), the search's ✕, Mako's short row (View then Cancel; View then Save, "Saved") and "+ Add a person" → Cancel all open and close.
- The page is 402 wide throughout.
- Step 7: 149 has no archived men, so it has no Archived fold. Archived was walked in U28.
- Hunter: Ranger's row → "Edit on 142 →" landed on 142 with the whole row ringed; Cancel closed it.
- Pictures: PU-01…PU-10.

**U01 — PASS, except step 5 (finding 2).**
- Order: top row, "Waiting for access", "People · 10", "▸ 142 · 61 people", "▸ 150 · 1 person". The same for Kestrel, Hunter and Saber. No "From other squadrons" block.
- 61 short rows, A to Z. No grey number, dots, sign-in, mail or posting tag.
- Hunter is both on People and in the fold.
- Role words: Hunter "admin · also plans 149"; Saber "master admin, full access".
- 150 opens with 142 still open; closing keeps heading and count.
- Phone heading height: 30 px (RECORD).
- Pictures: U01-kes/hun/sab-1…4, U01m-*.

**U02 — PASS.**
- Mako (Plan of 149) on 149's page: "▸ 150" before "▸ 142". Each fold holds its own men, no grey number. Same after closing and reopening.
- Saber: on 150's page 142 then 149; on 142's page 149 then 150.
- Pictures: U02-1…5.

**U07 — PASS.**
- "Ran": ▾ 142 opens on Ranger alone, count 61 kept, 150 stays closed.
- Ranger is on screen without scrolling (y 429).
- RECORD: "Nobody matches." shows under People (U4's job).
- Picture: U07-1-typed-Ran.

**U09 — PASS.** Pressing ▾ 142 closes it and it stays closed. Typing "g" reopens it on Ranger. Clearing leaves it closed. Pictures: U09-*.

**U10 (Hunter) — PASS.**
- Only the 149 line shows. After None, ✕ empties the search; 142 stays open and the row stays open with None, no note.
- RECORD "Osp": 142 closes and the row is hidden. Emptying the search brings it back open with None still picked.
- RECORD after Cancel: 142 is closed; View is still saved.
- Lead above. Pictures: U10-*, U10m-after-clear-at-rest.

**U11 — PASS.**
- None → Cancel keeps View. None → Save gives "Saved" and the summary drops "also views 149".
- RECORD: a reload signs out. After signing back in, the line still reads None.
- As Ranger, the picker offers 142 and 150, not 149.
- View given back; Ranger on 149 sees View-only Sched and Help only.
- Pictures: U11-*.

**U12 — PASS.**
- Mako's row shows the single line "149 None · View · Plan" with Save · Cancel. No sign-in, Role, Suspend, Archive, Delete or "Edit on".
- View → Save: summary "admin · also views 149"; the fold stays open, count 1.
- Plan picks, with the words "Full access to 149, every page: its schedule and publishing, its settings, its people and their sign-ins."
- Cancel keeps View. Saving the same value again closes the row silently, with no "Saved".
- Plan → Save: Mako is on People and under ▾ 150.
- Mako reaches 149's Admin → Users.
- Step 8: back to View, he leaves People and reads "also views 149" under 150.
- Step 9: Mako on 149 sees View-only Sched and Help only.
- Pictures: U12-*.

**U13 — PASS.**
- Hunter on Mako's row: Plan greyed with "Only 149's own admins or a master admin can give or end Plan of 149." A tap on Plan does nothing.
- View saved.
- Ranger's row: Plan greyed, "Plan is for admins only."
- Kestrel's whole row: the sign-in box is read-only and greyed, with "Only 149's own admins or a master admin can change a 149 admin's sign-in." Cancel changes nothing.
- Pictures: U13-*.

**U14 — PASS.**
- Opening the fold row drops the People row's unsaved View silently. The fold row reads Plan; only one row is open, and it is in sight. The reverse works too, and Cancel leaves both summaries alike.
- Saving View in the fold moves Hunter off People (as in U12 step 8), so only one row remains, reading "admin · also views 149". Plan was given back.
- Pictures: U14-*.

**U15 — PASS.** Ranger's None is dropped silently when Mako's row opens. Osprey's is a whole row (sign-in, Role, Suspend, Archive, Delete). Ranger still reads View. Pictures: U15-*.

**U16 — PASS.**
- Saber added Bandit with no sign-in.
- Kestrel sees a short row with "No sign-in. Ask 142's admin to give him one first." and Cancel only.
- Hunter sees the same sentence plus "Edit on 142 →". The link lands on 142's page with Bandit's whole row ringed and "Give sign-in". After Cancel he still has no sign-in.
- Pictures: U16-*.

**U17 — PASS.**
- Pressing ▸ 150 opens it; Ranger's row stays open and changed.
- Pressing ▾ 142 closes the fold and row as Cancel would: nothing saved, no note; View on reopening.
- With the row unchanged, the heading closes normally and a pick of 142 goes straight through.
- Pictures: U17-*.

**U19 — PASS, except the flash (finding 1).**
- Saber's "Filter · 2" and search "r" carry over to 150's page ("Showing 0 of 0"). The 142 and 149 folds open on their matches; the old open row is closed.
- Clearing shows Mako's whole row, with 142 and 149 folded.
- 19b RECORD: "Blocked: save or cancel the open row, then pick 150." stands at the screen's foot (y 822). The ☰ menu closes itself. The row and None are kept, in sight.
- Without the change, Hunter on 150 sees View-only Sched and Help only. Back on 149 both folds are closed.
- Pictures: U19-*, U19b-*.

**U20 — PASS:**

| Who | Ranger's row (149's page) | Mako's row under 150 | His own row |
|---|---|---|---|
| Hunter | "Edit on 142 →", same line as Save · Cancel, blue, still a short row | no link | greyed button, a tap does nothing (RECORD) |
| Saber | "Edit on 142 →" | "Edit on 150 →" | greyed button, a tap does nothing (RECORD) |
| Kestrel | no link | — | — |
| Mako (Plan of 149) | no link | — | — |

The page is never wider than the screen.

**U21 — PASS, except the flash.**
- Lands on 142's Admin → Users with Ranger's whole row open: one open row, no note, name at y 253, clear of the top bar.
- The ring is a 2 px blue line around the row, which is widened 8 px each side; the name sits 8 px inside the ring.
- Steps 2–3: as Hunter, Ranger's 150 line is greyed ("Only an admin of 150 can give access to 150."), so I walked them as Saber. Cancel kept the old right; Save → reload gave 150 None, with 149 unchanged.
- Step 4 RECORD: back on 149, the Filter and search were cleared.
- Pictures: U21-*.

**U22 (phone parts) — PASS.**
- Landing on 142: Hunter's whole row ringed, search empty, Filter not lit, "People · 61". Cancel does not leave the list narrowed.
- RECORD: Undo is greyed and says nothing.
- Pictures: U22-*.

**U23 — RECORD.**
- "Blocked: save or cancel the open row, then pick 142." at the screen's foot. 149 stays picked, the row holds None, nothing is ringed.
- Cancel → View.
- Pictures: U23-*.

**U24 — PASS.**
- The question: "You have unsaved chart edits on "2026". Save them before switching to 142?" with Stay / Discard them / Save them.
- Stay: still on 149, row as before, chart edit kept.
- Discard: lands ringed on 142; the edit is gone.
- Save: lands ringed on 142; the edit is kept.
- Pictures: U24-*.

**U27 — PASS.**
- 62 fold rows: callsign, seat, CAT, role words and 149 access only.
- "ad2" is nowhere in the page. On the phone this replaced Ctrl+F.
- Kestrel is offered no other squadron.
- Ranger (home, 149, 150), Osprey, and Hunter on 150: no Admin.
- Mako before his Plan is not offered 149.

**U28 — PASS.**
- Saber on 142: Archived shows Ace, not Osprey. With ▾ 149 open, searching "Osprey" or "us9" finds no row and no Restore.
- 149's Archived shows Osprey with callsign, Post in date, Restore, Delete, Cancel; nothing was restored.
- Kestrel: "142 · 61 people" became "142 · 60 people", without Ace; searching "Ace" finds nothing.
- Pictures: U28-*.

**U30 — PASS, except the flash.**
- Line words: "Given Plan of 149 · Kestrel" and "Plan of 149 ended · Kestrel".
- Each tap enters 149's Admin → Users with ▾ 150 open and Mako ringed, in sight (y 681). 142 stays closed, the list closes and the line reads as read.
- It works again with the fold already open and with the fold closed by hand.
- His row reads None, as saved.
- Pictures: U30-*.

**U31 — PASS.**
- (a) Kestrel's line "Plan of 149 ended: made a master admin · Saber" enters 149 with ▾ 150 open and Mako ringed ("master admin, full access"). The row shows "149 Full access" with Save · Cancel. RECORD: a Save button with nothing to change.
- (b) and (c): "…ended: archived" and "…ended: deleted" open nothing (lead above). 149 has no Archived entry for him and its search finds nothing.
- (d) "Plan of 149 ended: made a member · Saber" opens ▾ 142 with Hunter ringed ("Pilot · CAT IP"), 149 line None, Plan greyed.
- Saber's own bell has no line for his own changes.
- Pictures: U31-*.

**U36 — PASS.**
- Each fold, the Filter, a short row of the longest callsign ("Wolfmanmammoth", 14 letters, fits in 328 px), ✕ and the link were each pictured on tap and settled. Nothing opened below the screen except the row named in the U10 lead.
- No tint or shift appears only in a tapped picture.
- Longest count: "142 · 63 people".
- Scroll: the top bar stays opaque, there is no sideways scroll, and the last row (Zulu) is reachable.
- The hard flick is NOT WALKED: mobile WebKit refuses the wheel, and touch scroll drives no scroll there. I used stepped scrolling instead; a real flick stays a check on his iPhone.

## Not in my run
U03, U04, U05, U06, U08, U18, U29, U34 and U35 are desktop-only.

**Walk:** 437 pictures · 24 scenarios walked (PU-P and 23 scenarios; U36's flick not walked) · 2 open findings (the number never flashes; the heading jump at the page's end), plus 3 leads for his readings.