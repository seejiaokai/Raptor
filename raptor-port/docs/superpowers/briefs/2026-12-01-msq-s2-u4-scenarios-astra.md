GPT-6 Astra — `gpt-6-astra`.

Read: the scenario brief; the complete build brief and Pass 0/A/B reports; the four answered questions and their drawings; the People & accounts guidance and relevant full rulings; the named earlier drawings; the changed page, search model, styling and tests; the three-squadron test world; the platform/database guidance, security section and handover; the working and design guides; the walk lessons; and U3’s scenario list for its form only. No other U4 scenario list was read. No files changed and no walk performed.

“Both” below means desktop **1536 wide at 125%** and phone **402 wide with touch**. Use ordinary app controls, with people signing out and in through one tab. Pictures must show the immediate result and the settled screen. **RECORD** means report what happens without judging the unbuilt KR behaviour. **SHOW HIM** identifies a built interpretation, not an owner-approved answer.

**A01 — Confirm the people and the starting page**

**Signed in:** Saber, then each named person; both.

**Set-up:** Start with the brief’s three-squadron world. Verify it through the squadron picker, Users and each person’s sign-in. Do not reproduce the test helper’s historical dates using a changed clock or storage. If the required starting world cannot be reached through the available app controls, name that setup limitation.

**Presses → EXPECTED:**

- Open 142’s Users → **People · 61**.
- Open 149’s Users → **People · 10**. Hunter also stands in this list because he holds Plan; he does not increase that heading’s count.
- Open 150’s Users → **People · 1**, containing Mako.
- Clear search and Filter → each page has **Waiting for access**, **Nobody is waiting for access.**, its People list and the other live squadrons folded below. There is no Archived heading initially.
- Confirm the sign-ins: Saber `ad`, Hunter `ad2`, Ranger `us`, Kestrel `ad9`, Osprey `us9`, Mako `mako`.
- Before each later fixture, record the starting counts. Every added, archived, restored or deleted person must account for the resulting count change.

**Checks:** Scenario brief’s cast and limits; build brief’s count rules; D1557, D2955.

**Lessons:** 1, 23, 25, 33.

---

**A02 — Who can reach each squadron’s Users page**

**Signed in:** All six people, taking turns; both.

**Set-up:** A01, with no additional rights.

**Presses → EXPECTED:**

| Person | 142 | 149 | 150 |
|---|---|---|---|
| Saber | Users available | Users available | Users available |
| Hunter | Users available | Users available through Plan | View only; no Users |
| Ranger | Member; no Users | View only; no Users | View only; no Users |
| Kestrel | No access | Users available | No access |
| Osprey | No access | Member; no Users | No access |
| Mako | No access | No access | Users available |

- On every available Users page, search for a home person and a foreign person → the same whole-row/short-row distinction applies, including to Saber.
- On each unavailable page, try the ordinary navigation offered → no Users list, foreign folds or editing controls become available.
- Kestrel gives Mako Plan of 149 and saves. Sign in as Mako → 149’s Users is now available; 142 remains unavailable.
- End that Plan as Kestrel, then sign in as Mako → 149 is no longer available through that Plan.

**Checks:** D2635, D2626, D2730 Q8–Q10; build brief R5; platform guidance.

**Lessons:** 1, 12, 23, 25, 33.

---

**A03 — Plain People heading, fixed order and whole counts**

**Signed in:** Kestrel on 149; Saber on all three; Mako with Plan of 149; both.

**Set-up:** No search or ticks. For the second round, Kestrel archives Merlin.

**Presses → EXPECTED:**

- Press **People · 10**, including where an arrow would stand → nothing folds. There is no fold arrow or keyboard button for People.
- Open and close the foreign headings → their counts remain whole: **142 · 61 people**, **150 · 1 person**.
- On 149 as Kestrel or Saber → foreign headings are 142, then 150.
- On 149 as Mako → 150 comes before 142.
- As Saber on 142 → foreign headings are 149, then 150; on 150 → 142, then 149.
- Archive Merlin → 149 reads **People · 9** and **Archived · 1**. Archived stands after People and before the foreign headings.
- Open Archived → its rows have **Sign-in** and **Roster** columns. Foreign short rows have neither column.
- No Outgoing, Incoming, “From other squadrons” block or jump controls are required in this step.

**Checks:** D2652 N4/N13, D2730 Q1, D322; brief R1–R2 and orchestrator decision 1.

**Lessons:** 9, 17, 23, 27, 33.

---

**A04 — Search hides complete groups and clearing restores them**

**Signed in:** Kestrel on 149; both.

**Set-up:** Baseline, no requests, archive, ticks or Add form. Open 150 manually; leave 142 closed.

**Presses → EXPECTED:**

- Type `Ranger` → only **142 · 61 people**, opened on Ranger. No Waiting, People, Showing line, column headings, Archived, 150 or **Nobody matches.**
- Replace with `Osprey` → **People · 10**, its columns and Osprey’s row only.
- Replace with `Mako` → **150 · 1 person**, opened on Mako only.
- Replace with `zzqq` → exactly one **Nobody matches.** below the top controls; no empty group headings, columns or group separators.
- Clear → Waiting and People return; 150 returns open and 142 closed, as left before searching.
- Repeat using mixed case, leading/trailing spaces and a callsign substring → the same matching rows.
- Enter spaces only → the no-search page, not **Nobody matches.**

**Checks:** D2647, D2992–D2995; brief R3–R5.

**Lessons:** 1, 3, 17, 22, 27, 28.

---

**A05 — Closing a matching fold does not mean nobody matches**

**Signed in:** Kestrel on 149; both.

**Set-up:** Baseline. Run once with 142 initially closed, once initially open.

**Presses → EXPECTED:**

- Search `Ranger` → 142 opens on Ranger.
- Press its heading closed → **142 · 61 people** remains, closed. Ranger disappears; **Nobody matches.** does not appear.
- Reopen → Ranger returns.
- Close it again, then change the search to `Range` → the matching fold opens again.
- Clear → the original no-search choice returns.
- Repeat with `Hunter` → Hunter appears in People and under 142. Closing 142 leaves People’s Hunter visible, without changing either heading count.
- Open Hunter in one location, then press his other copy → only the newly pressed copy has an editor.

**SHOW HIM:** Hunter’s two locations are the orchestrator’s temporary arrangement until U5.

**Checks:** D2647, D2652 N13; brief R3/F4, R6; orchestrator decision 2.

**Lessons:** 1, 17, 22, 27, 32.

---

**A06 — Filter alone, search with Filter, and the two Clear controls**

**Signed in:** Kestrel on 149; both.

**Set-up:** Baseline; open 142.

**Presses → EXPECTED:**

- Open **Filter**, tick **Pilots** → panel stays open; button reads **Filter · 1**. People reads **Showing 6 of 11 · Clear**, under **People · 10**.
- Close the panel by its button, outside press and Escape, reopening between each → ticks remain. Escape returns keyboard focus to Filter.
- Search `Ranger` → People and its Showing line disappear; 142 is open on Ranger; **Filter · 1** remains available.
- Clear the search → the tick stays and **Showing 6 of 11 · Clear** returns.
- Press the Showing line’s **Clear** → all ticks go; the search is unchanged.
- Tick **Personnel**, with no search → **People · 10**, **Showing 0 of 11 · Clear**, column headings and in-list **Nobody matches.** remain. Open 142 contains Cotter, Ratchet and Widget.
- Search `Ranger` with Personnel still ticked → page-level **Nobody matches.**, no People or 142 heading.
- Press Filter’s **Clear all** → Ranger appears under 142; search remains `Ranger`.
- Exercise multiple ticks within Seat, then Seat + CAT + Role → choices within a group combine as alternatives; different groups all apply. The button counts ticks, not rows.

**SHOW HIM:** The inherited “10” heading versus “of 11” reading; search also changes the Showing line’s denominator. Do not silently redefine those counts.

**Checks:** D2994; brief R4–R5; Pass 0 count findings and existing Filter behaviour.

**Lessons:** 1, 4, 17, 19, 27, 32, 33.

---

**A07 — Waiting requests stay whole through every search**

**Signed in:** Two new applicants, then Kestrel on 149; both.

**Set-up:** In the same tab, sign in with two unused sign-ins and submit **Request access** to 149, using distinct callsigns such as `Walkrequest` and `Walksecond`. Sign out after each. Neither applicant is already a roster person.

**Presses → EXPECTED:**

- Open Users → **Waiting for access**, both request summaries, and **Give access / Refuse** for each.
- Search `zzqq` → both requests remain unchanged; one separator follows Waiting; then exactly one **Nobody matches.** No People or foreign headings.
- Search `Osprey` → both requests, separator, **People · 10**, Osprey.
- Search `Ranger` → both requests, separator, open **142 · 61 people**, Ranger. There is no second adjacent separator.
- Search only an applicant’s callsign or sign-in → both requests still show; **Nobody matches.** remains if no roster or archived person matches.
- Add a Filter tick that excludes the applicants’ seats → neither request is filtered.

**Checks:** D2992, D2994; brief R1/R3–R5 and Waiting never counting as a search match.

**Lessons:** 1, 3, 22, 25, 33.

---

**A08 — Give access, both modes, Cancel and Refuse**

**Signed in:** Applicants, Kestrel, then the approved people; both.

**Set-up:** A07. Also create a request asking as Merlin, who is on 149’s roster without a sign-in. Run separately from the archived-Merlin cases.

**Presses → EXPECTED:**

- Open **Give access** for a new applicant → **New person**, their supplied fields, Role and Post in.
- Change fields and date; switch **On the roster → New person** → each mode’s choices survive switching.
- Type `zzqq` in the page search → the approval form remains visible and unchanged above **Nobody matches.**
- Cancel, reopen → the form starts afresh from the request.
- Open one request, then another → only the second approval form remains; the first request remains unanswered.
- Approve the new applicant with **Add person and give access** while searching their exact new callsign → their request disappears; People appears with their new row and its own count increased by one.
- For Merlin, choose **On the roster**, explicitly pick Merlin, then **Give access** → Merlin gains that sign-in; People’s count does not increase.
- Refuse the remaining request during `zzqq` → it disappears. If it was the last request, Waiting and its separator disappear, leaving **Nobody matches.**
- Sign in as each approved person → the correct person and squadron open. A refused applicant gains no access.

**Checks:** D322, D2821, D2992; brief’s plain-user round and R3–R5.

**Lessons:** 3, 12, 16, 17, 19, 25, 28, 33.

---

**A09 — Archived matches and remembered fold choices**

**Signed in:** Kestrel on 149; both.

**Set-up:** Open Merlin’s live row and press **Archive**. Verify **People · 9**, **Archived · 1**.

**Presses → EXPECTED:**

- Leave Archived closed; search `Merlin` → Archived alone, open on Merlin, with its columns. No **Nobody matches.**
- Press Archived closed → **Archived · 1** remains; no **Nobody matches.**
- Change search to `Merli` → Archived opens again.
- Clear → Archived returns closed.
- Open Archived without a search; search `Osprey` → Archived disappears; **People · 9** and Osprey remain.
- Search `zzqq` → **Nobody matches.** alone.
- Clear → Archived returns open.
- Tick WSOs → Archived disappears because Merlin is a pilot. Clear ticks → it returns with its remembered choice.
- Archive a second disposable 149 person of a different seat → searching just Merlin does not reduce the heading to the number of search matches. A seat tick changes the archived count according to those passing it.

**SHOW HIM:** Applying ticks to Archived’s count and its no-search presence is the orchestrator’s retained behaviour.

**Checks:** D2993; brief R3a; Pass 0 answer 2.

**Lessons:** 1, 17, 22, 25, 27, 32.

---

**A10 — The complete combination round**

**Signed in:** Kestrel on 149; repeat the access-sensitive combinations as Hunter and Saber; both.

**Set-up:** Use ordinary controls to establish every combination of:

- Filter clear / **Pilots** ticked;
- nobody waiting / A07’s two requests waiting;
- Merlin live / Merlin archived;
- Add shut / Add open with all fields deliberately filled;
- no open row / an unchanged open row / an open row with an unsaved change;
- foreign folds initially open / closed; Archived initially open / closed where present.

Use A11–A14’s whole, short and archived editors wherever that row state is reachable. Re-establish a fixture through app controls before the next combination; never assume an earlier Save or approval left it unchanged.

**Presses → EXPECTED:**

Run this table in **every reachable combination**, not merely one example per condition:

| Search | Groups below any Add form and Waiting |
|---|---|
| Empty | People, Archived if present and passing ticks, then both foreign headings |
| `Osprey` | People with Osprey |
| `Ranger` | 142 with Ranger |
| `Merlin` | People if live; Archived if archived |
| `Hunter` | People and 142, each containing Hunter |
| `Mako` | 150 with Mako |
| `er` | People and 142; Archived too when Merlin is archived |
| `zzqq` | Exactly one **Nobody matches.** |

For `er`, with Merlin archived:

- No ticks → People contains Harrier, Heron and Hunter; with Pilots → Harrier and Hunter.
- People’s heading is **People · 9**; with Pilots its line is **Showing 2 of 3 · Clear**.
- Archived remains **Archived · 1**, containing Merlin.
- 142 retains **61 people**; Pilots leaves Drifter, Hunter, Jester, Ranger, Reaper, Saber and Sidewinder.

At every row of the table:

- Waiting is present with all requests, or absent during search when empty.
- Add retains every typed field and chosen date.
- An unmatched group’s heading, columns and rows are all absent.
- Close each matching fold manually → its heading/count remain; this alone never produces **Nobody matches.**
- Change the query, then clear → matching folds reopen for the new query; clearing restores the prior no-search choices, subject to the deliberate editor-cancelling fold press in A14.
- Clear Filter separately → search remains.
- Repeat the transition that hides the edited row’s entire group, then clear → use the exact retained-draft expectations in A11–A13.

**Checks:** D2992–D2995; brief R1–R7; orchestrator decisions 2–3 and Pass 0 answers 2–3.

**Lessons:** 1, 3, 17, 22, 27, 32.

---

**A11 — A short row’s unsaved access survives its group disappearing**

**Signed in:** Kestrel on 149; both.

**Set-up:** Open 142, then Ranger. His saved access is View.

**Presses → EXPECTED:**

- Pick **None**, without Save → Ranger shows the unsaved choice.
- Search `Osprey` → 142 disappears completely; People shows Osprey. No changed-row note or navigation refusal appears.
- Search `zzqq` → **Nobody matches.**; no empty 142 heading is retained for the editor.
- Clear → 142 returns open; Ranger’s editor returns with **None** still picked.
- Cancel and reopen → saved **View** remains.
- Repeat, but after clearing press **Save** → **Saved**; reopen to confirm None. Sign in as Ranger and check that 149’s View has ended.
- Restore View through Kestrel’s ordinary controls.
- Repeat the hiding with Add and Give access also open → their drafts survive the search too.

**SHOW HIM:** Hiding the whole group while retaining its editor is orchestrator decision 3.

**Checks:** D2647, D2730 Q9/Q13, D2995; brief R7 and decision 3.

**Lessons:** 1, 3, 17, 25, 32.

---

**A12 — People can disappear without saving or losing its editor**

**Signed in:** Kestrel on 149; both.

**Set-up:** Open Osprey. Change his sign-in to a verified unused address without saving.

**Presses → EXPECTED:**

- Search `Ranger` → People, its columns and Osprey’s editor disappear; 142 opens on Ranger.
- Clear → People returns; Osprey is still open with the typed address.
- Cancel, reopen → `us9` remains saved.
- Repeat, then open another person’s row after revealing People → the first draft is discarded; only the newly pressed editor stands.
- Repeat with Hunter’s short editor opened from People, picking a different allowed 149 access level without saving → hiding People retains that draft.
- Clear, then press Hunter’s copy under 142 → it opens afresh there; the People editor closes. Nothing saves merely by changing copies.
- Close the editor by row press, Cancel and Escape in separate rounds.

**Checks:** D2821; brief R6–R7; orchestrator decisions 2–3.

**Lessons:** 3, 12, 17, 22, 28, 32.

---

**A13 — Archived typing survives search and its own fold**

**Signed in:** Kestrel on 149; both.

**Set-up:** Merlin archived. Open Archived and Merlin. Type `Walkmerlin` and choose a different valid Post in date.

**Presses → EXPECTED:**

- Search `Osprey`, then `zzqq` → Archived disappears; no changed-row note.
- Clear → Archived and Merlin’s editor return with `Walkmerlin` and the chosen date.
- Close Archived while the editor is visible, then reopen → the draft remains.
- Repeat that fold press while searching `Merlin` → the closed heading remains, no **Nobody matches.**; reopening retains both fields.
- Press **Save name** → **Renamed Walkmerlin**. Under search `Merlin`, confirm the substring still matches; then repeat with a new name that does not contain the search.
- When the saved new name no longer matches → Archived disappears without a changed-row warning. Clear → the saved name and selected Post in date remain available.
- Cancel and reopen → the saved name remains; unsaved date choices are discarded.

**Checks:** D322, D2993; brief R3a/R7; inherited archived-editor behaviour.

**Lessons:** 3, 16, 17, 25, 32.

---

**A14 — Deliberately folding over an editor cancels it**

**Signed in:** Kestrel on 149; both.

**Set-up:** Open Ranger under 142 and pick None without saving.

**Presses → EXPECTED:**

- Search `Saber` → 142 stays shown because Saber matches; Ranger’s row is hidden.
- Press 142 closed → its heading remains closed; Ranger’s unfinished choice is cancelled without a note.
- Clear → 142 remains closed.
- Reopen 142 and Ranger → saved View, not None.
- Repeat with Ranger visible when the heading is pressed → same cancellation.
- Repeat with no changed value → closing the heading still closes the editor.
- Compare with A13’s Archived fold → closing Archived retains its editor’s draft. Do not impose the foreign-fold cancellation on Archived.
- Search `Osprey` instead → 142 is absent, so there is no heading to press. Do not substitute a hidden control for this case.

**Checks:** D2654 E9h; brief R7; Pass 0’s corrected reachable fold case.

**Lessons:** 1, 17, 23, 27, 32.

---

**A15 — A foreign sign-in must not reveal a row or a heading**

**Signed in:** Saber on 142, then Kestrel and Hunter on 149, Saber on 149 and 150; both.

**Set-up:** As Saber, change Ranger’s sign-in to `zebra.quagga@mail` using his 142 row and Save. Verify that no callsign or request contains `zebra`.

**Presses → EXPECTED:**

- On 142, search `zebra` → Ranger appears. This is the positive control.
- On 149, search `Ranger` → Ranger appears under 142.
- Replace with `zebra`, then `zzqq` → the page below the search is identical: same groups, counts, separators and **Nobody matches.**
- Repeat with Pilots ticked, requests waiting, Merlin archived and Add filled—individually and together.
- Repeat with Ranger’s unsaved short editor hidden by the search → neither the held editor nor its heading reveals the sign-in match.
- Repeat as Hunter and Saber → being an admin of Ranger’s home, or a master admin, does not make foreign sign-ins searchable on 149.
- Repeat on 150.
- Return to 142 and restore `us`.

**Checks:** D2730 Q9/NQ3, D2625 as narrowed; brief R5/R7; D2955–D2956.

**Lessons:** 1, 22, 23, 25, 33.

---

**A16 — Plan holders in People obey the same privacy rule**

**Signed in:** Kestrel, Hunter and Saber on 149; Saber on 142; both.

**Set-up:** Baseline Hunter Plan of 149. Check the search strings against the complete current roster and requests.

**Presses → EXPECTED:**

- Search `Hunter` on 149 → Hunter’s short row appears in People and 142.
- Search `ad2` → neither location nor either heading appears because of Hunter’s sign-in. With no other match, **Nobody matches.**
- Repeat while Hunter’s editor is held open in each location, with and without Pilots ticked.
- As Hunter, search his own `ad2` on 149 → his own identity does not bypass the foreign callsign-only rule.
- On 142, search `ad2` → Hunter appears as a whole home row.
- On 149, search `us` → Osprey matches through `us9`; Ranger does not match through foreign `us`.
- Search `ad` → Kestrel matches through `ad9`; **Blade and Nomad legitimately match by callsign** under 142. Saber and Hunter must not appear merely through their sign-ins.
- Use `zzqq` for the true no-match comparison, not `ad` or `us`.

**Checks:** D2730 Q9; brief R5–R6 and its positive-control requirement.

**Lessons:** 1, 22, 23, 32, 33.

---

**A17 — Other squadrons’ archived people stay absent**

**Signed in:** Saber on 142, then Kestrel on 149, Mako on 150 and Saber on all three; both.

**Set-up:** Add a disposable 142 person with a unique callsign and sign-in; archive them through their whole row.

**Presses → EXPECTED:**

- On 142, search their callsign → Archived opens on that person. Search their unique sign-in → the home archived row also matches.
- On 149 and 150, search their callsign and sign-in → neither produces an Archived row, a foreign live row, a changed heading count or a restore/delete control.
- Compare with `zzqq` under each Filter, Waiting and Add condition → identical results.
- Repeat as Saber → master status does not pull foreign archived people into the current page’s Archived list.
- Restore the person on 142 → their live callsign can now match in foreign 142 folds; their foreign sign-in still cannot.

**Checks:** D2730 Q9; brief R5; Archived’s page-own scope; D322.

**Lessons:** 1, 23, 25, 33.

---

**A18 — Add stays filled while every group changes underneath**

**Signed in:** Kestrel on 149; Hunter on 149 for the permission variant; both.

**Set-up:** Open **+ Add a person**. Fill Callsign/Name `Walkadd`, Initials `WA`, Pilot, CAT C, an unused sign-in, Role Member and a deliberately chosen Post in date.

**Presses → EXPECTED:**

- Open Add → its opener disappears. Desktop search expands into that space; phone retains search and Filter above the form.
- Search `zzqq` → all fields stay exactly as entered; below the form’s separator, **Nobody matches.**
- Search `Osprey`, `Ranger`, then clear → fields and date remain unchanged through all three.
- Repeat with requests waiting and Merlin archived → form first, then Waiting if present, then matching groups.
- Empty the sign-in → Role disappears and the action reads **Add person**. Re-enter it → Role appears and the action reads **Add person and sign-in**.
- Change seat to Personnel → CAT is greyed and reads **None - personnel**. Return to a flying seat and choose a valid CAT.
- Cancel, reopen → blank form, today’s Post in date.
- Repeat using Escape.
- As Hunter → the form can create a member; **Admin** is unavailable, with the sentence explaining who may make a 149 admin.

**SHOW HIM:** The application of that grey explanation across all add/approval doors remains an explicitly recorded reading.

**Checks:** D2995, D2806; brief R3/R7 and Add drawing; Pass 0.

**Lessons:** 3, 14, 17, 23b, 27, 28, 32, 33.

---

**A19 — Add people end to end from both entry points**

**Signed in:** Kestrel on 149, Saber on 150, then newly added members; both.

**Set-up:** Use fresh disposable callsigns. Test one Pilot, one WSO and one Personnel person, including one without a sign-in.

**Presses → EXPECTED:**

- Enter from Users’ **+ Add a person**, then separately from Quals’ **+ Add person** → the same Add form is visible and ready before any scrolling or typing.
- Submit valid details → the new person belongs to the page’s squadron; People’s own count increases by one.
- With their callsign in search → People appears with the newly added row. With `zzqq` retained → **Nobody matches.** remains; the success receipt still tells the admin the add succeeded.
- After success → the Add form remains open but resets for another person.
- Open Quals → correct seat, CAT and initials. Open Leave War → the person counts from the selected Post in date.
- For an added sign-in, sign out and in as that member → correct person and home squadron.
- For the person without a sign-in → Users says **no sign-in**, with the corresponding grey sign-in dot.
- Cancel the reset form → opener returns; no second person is created.

**Checks:** D1557, D322, D2995; brief’s plain-user round.

**Lessons:** 3, 12, 14, 23, 25, 28.

---

**A20 — Whole-row tasks: sign-in, roles, access, Suspend and Enable**

**Signed in:** Kestrel on 149; Hunter on 149; Saber where master-only controls are exercised; disposable member for sign-in checks; both.

**Set-up:** Use A19’s disposable people. Keep the sole home admins intact.

**Presses → EXPECTED:**

- Open a no-sign-in row → **Give sign-in**. Supply an unused sign-in and Member; submit → **[callsign] can sign in now**. Verify by signing in.
- Change its sign-in and a permitted access choice together; Save → **Saved**, both changes present on reopening. Cancel and Escape variants save neither.
- Press **What each role allows**, close it, reopen → the table is readable; its expansion does not lose the editor’s values.
- Suspend → **[callsign] suspended**; Sign-in red, Roster green; the person remains searchable in People.
- Sign in as that person → access is refused. Enable as the admin → **[callsign] can sign in again**; verify sign-in and the return-to-Quals prompt.
- As Hunter, open Kestrel → sign-in is greyed with **Only 149's own admins or a master admin can change a 149 admin's sign-in.**
- As Hunter, open a 149 member → Admin cannot be newly selected. Do not assume an already-admin person’s Role box is wholly disabled.
- Press each actor’s own row → it cannot be opened.

**Checks:** D322, D2626, D2730 Q8, D2806, D2998; D1557.

**Lessons:** 3, 12, 17, 23, 25, 33.

---

**A21 — Archive, rename, Restore and Restore as**

**Signed in:** Kestrel on 149, then the disposable member; both.

**Set-up:** Use a disposable person with a sign-in. Record People’s count before starting.

**Presses → EXPECTED:**

- Archive from the live row → live count falls by one; Archived count rises by one; sign-in is suspended.
- Search their exact callsign → Archived alone opens on them.
- Open the archived row → Callsign/Name, Post in, Restore, Delete and Cancel; no Enable.
- Rename with **Save name** → **Renamed [new name]**; verify the changed search result and A13’s draft behaviour.
- Choose Post in and Restore → live count rises by one, Archived falls by one; sign-in works again; Leave War uses that date.
- Sign in as the restored member → **Welcome back, [callsign] — check your quals and CAT**; press **Check my quals**. Repeat another restore to exercise **Later**.
- Archive again, then add a new live person using that now-free callsign → opening the archived person explains that the callsign is taken.
- Give the archived person another valid name and press **Restore as [name]** → two distinct people, correct sign-in ownership, correct lists and dates.

**Checks:** D322; D2993; brief’s everyday round and own-write/search behaviour.

**Lessons:** 3, 12, 16, 17, 23, 25, 33.

---

**A22 — Delete’s first press, cancellation and final result**

**Signed in:** Kestrel on 149; both.

**Set-up:** Fresh disposable live and archived people only, created through Add.

**Presses → EXPECTED:**

- Press Delete once → **Tap again to delete [callsign]**, with the explanation beginning **Goes: his account, his Quals row, every day still to come.**
- Cancel, close/reopen the row, or open another row → Delete is unarmed.
- Arm Delete, hide the row by search, then clear → it must not remain secretly armed.
- Repeat on an archived row.
- Complete the two presses on the disposable person → **[callsign] deleted**; their row leaves Users, Quals and future roster choices.
- Keep their exact callsign in search → if no other person matches, the page shows one **Nobody matches.**
- Clear → whole counts reflect the deletion; an emptied Archived heading disappears.
- No restore or Undo is offered for the deletion.

**Checks:** D322 and the existing one-door delete rule; brief R3/R5; D1557.

**Lessons:** 3, 16, 17, 22, 25, 33.

---

**A23 — Short-row access saves and its limits**

**Signed in:** Kestrel on 149; Hunter on 149; Mako on 150; Saber on each page; both.

**Set-up:** Use Ranger for View and a disposable home admin for Plan. Never use a member as a Plan-holder fixture.

**Presses → EXPECTED:**

- Open Ranger under a foreign heading → only the current squadron’s access line, Save and Cancel, plus **Edit on…** only where the signed-in admin may administer Ranger’s home.
- Pick None, Cancel → View remains. Pick None, Save → **Saved**; verify as Ranger that that squadron is no longer available.
- Give View again → verify it returns after sign-in.
- As the squadron’s own admin, give the disposable foreign admin Plan → save; verify the recipient can open Users there.
- As a Plan holder, inspect that same access line → no ability to give, lower or end another person’s Plan.
- Search during each unsaved choice and clear → the correct draft returns.
- Inspect foreign rows for a live member, admin, master admin and no-sign-in person → no foreign mail, status dots, posting details or whole-row account actions leak into them.
- On the no-sign-in short row, read the explanatory sentence and close through Cancel.

**Checks:** D2625 as narrowed, D2626, D2635, D2652, D2730 Q9; brief R5/R7.

**Lessons:** 3, 12, 17, 23, 25, 33.

---

**A24 — Edit on the home squadron clears search and ticks**

**Signed in:** Hunter on 149, Saber on 149 and 150; Kestrel for the unavailable-link check; both.

**Set-up:** Search `Ranger`, tick Pilots, and open Ranger under 142 without changing anything.

**Presses → EXPECTED:**

- As Hunter or Saber, press **Edit on 142 →** → 142’s Users opens, search empty, Filter clear, Ranger’s whole editor open and visibly ringed.
- Confirm **People · 61**, the correct whole row and sign-in. No foreign short editor is carried across.
- Close the editor by Cancel, then repeat using Escape.
- Repeat from a foreign Plan holder’s copy in People and from their home fold.
- Repeat on a foreign person with no sign-in → the home link still leads to the appropriate whole row, where Give sign-in is available.
- As Kestrel on Ranger’s short row → no **Edit on 142 →** link.
- Repeat with unsaved work only as **RECORD** under A27.

**SHOW HIM:** The inherited ring accompanying this opening is a built interpretation; compare it with the ordinary home-row opening.

**Checks:** D2652 N5, D2654 E8; brief R9 and Pass 0’s landing clarification.

**Lessons:** 3, 5, 12, 22, 23, 28, 32.

---

**A25 — Bell landings reveal the right live or archived row**

**Signed in:** Kestrel and Saber, taking turns; both.

**Set-up:** Through the ordinary Leave War posting controls, create disposable 149 people with a due Overseas Sqn posting and a due non-archiving posting. Use dates the form legitimately permits; do not change the clock. Verify that the resulting bell lines exist before proceeding.

**Presses → EXPECTED:**

- With `zzqq` in Users, press the archived person’s posting line → search clears; Archived opens; the intended row is ringed and brought into sight.
- Search another name, then clear → Archived remains open, reflecting the landing’s no-search choice.
- Press the live person’s line → search clears; their People row is ringed. Archived returns closed as the inherited landing behaviour does.
- Press the same bell line again after another no-match search → it performs a fresh landing.
- Repeat with a Filter tick that keeps the target → the tick remains.
- Repeat with a tick excluding the target → **SHOW HIM** the retained-tick behaviour and whether the intended row is actually visible. Do not claim a successful visible landing merely because the search cleared.
- With the same target’s unchanged editor open, repeat the bell press; then repeat with another editor open. Confirm which editor remains or closes.

**Checks:** Brief R9; Pass 0 landing findings; D2993; ordinary bell landing rule.

**Lessons:** 3, 5, 12, 22, 23, 28, 32.

---

**A26 — Plan-given and Plan-ended lines choose the right location**

**Signed in:** Kestrel and Hunter, taking turns; Saber with 149’s admin lines enabled; Mako as recipient; both.

**Set-up:** Kestrel gives Mako Plan of 149 through his 150 short row. Hunter receives 149’s admin line. Later Kestrel ends that Plan. Make each change and inspect it before moving to the next state.

**Presses → EXPECTED:**

- As Hunter, search `zzqq`, then press **Given Plan of 149** for Mako → 149’s Users, search cleared, Mako ringed in People while Plan stands.
- Open Mako’s home fold → his second short copy exists under the U4 arrangement, but the bell ring identifies one landing.
- After Plan ends, press **Plan of 149 ended** → 149’s Users, search cleared, 150 opened on Mako, his short row ringed there.
- Mako no longer stands in People merely because of the ended Plan.
- Repeat both lines from another squadron and from the same page with no unfinished work.
- Repeat with an unrelated Filter tick → document the inherited retained-tick limitation as in A25.
- Confirm the bell’s home number and the row reached both identify Mako, not another similarly named person.

**Checks:** D2626, D2654 E6, D2730 Q4; brief R6/R9 and decision 2.

**Lessons:** 3, 5, 12, 22, 23, 25, 32, 33.

---

**A27 — Unfinished work at navigation: RECORD the current guard**

**Signed in:** Hunter and Saber; both.

**Set-up:** Separately establish: changed whole row; Ranger’s changed short row; changed archived row; filled Add; changed Give access. Repeat with the edited row visible and with its entire group hidden by search.

**Presses → EXPECTED:**

- Try a squadron pick, member-view switch, another page, a cross-squadron bell line, **Edit on…**, and Undo where offered.
- **RECORD:** whether the press is refused or proceeds; exact note; squadron/page before and after; search and ticks; which work remains; which typing is discarded.
- Do not expect KR’s future automatic closing or silently relabel current behaviour as a U4 failure.
- On the same squadron, open another row or another request’s Give access → the replacement opens without the proposed new blocking question; the replaced draft does not save.
- Clear the search without navigating → the draft-retention expectations in A11–A13 remain firm U4 checks.
- Repeat with an opened but unchanged row → record separately from a changed row.

**Checks:** D2821, D2825; brief R7–R8 and explicit KR limit.

**Lessons:** 1, 3, 12, 23, 32, 33.

---

**A28 — Keyboard, nested controls and refusals**

**Signed in:** Kestrel; Hunter for greyed permissions; both.

**Set-up:** Use Add, both Give access modes, whole-row editing, short-row editing and archived restoration. Inventory fields from the page: search; Callsign/Name; Initials; seat; CAT; sign-in; Role; roster-person picker; Post in; access choices.

**Presses → EXPECTED:**

- Reach and use every applicable field with the keyboard; tap every field on the phone.
- Open a Post in calendar over Add, Give access and Archived → closing the calendar by each offered method leaves the underlying form and its typing intact.
- Open Filter over an edited row; Escape → Filter closes first and returns focus to its button. A further Escape closes the visible row without saving.
- Press outside Filter onto the page → Filter closes; the intended page control acts once.
- Exercise row press, Cancel, Escape and successful Save as separate close routes.
- Submit an overlong callsign, duplicate live callsign, duplicate sign-in and incomplete required details → refusal is visible; nothing partial is added.
- After each refusal, tap away, return and re-enter the displayed value; then correct it and submit → the correction succeeds without stale warning or lost unrelated fields.
- Photograph focus after Cancel and Save. Treat the already-filed focus-return gap as a recorded existing issue, not an invented new guarantee.

**Checks:** D1557, D322, D2995; design guidance §§2–3; brief R7.

**Lessons:** 3, 4, 5, 12, 14, 16, 17, 19, 23b, 28, 33.

---

**A29 — Hidden page, return routes and ordinary squadron changes**

**Signed in:** Saber; Hunter where permitted; both, including WebKit.

**Set-up:** Set a search, several ticks and deliberate fold choices. Close unfinished work for the firm navigation checks.

**Presses → EXPECTED:**

- Pick another administered squadron → search and ticks remain; rows, headings, own counts and foreign matching are recalculated for that squadron.
- Example: `ad2` on 149 gives no Hunter match; pick 142 → Hunter appears through his home sign-in.
- Return to 149 → the foreign sign-in match disappears again.
- Leave Users for another Admin card; on phone return through the Admin card list; also leave for another main page and return → picture the first frame, not just the settled result.
- While Users is hidden, change a disposable person through an available ordinary page, such as a Quals callsign change; wait beyond idle, then return → the current name and search result appear without a stale row flashing first.
- Repeat after browser background/foreground.
- With unfinished work, perform the same routes only under A27’s RECORD treatment.

**Checks:** Brief R5/R7/R9; retained search/tick behaviour; D2955.

**Lessons:** 3, 10, 12, 22, 23, 25, 32.

---

**A30 — Drawings, spacing, movement and real-device limits**

**Signed in:** Kestrel and Saber; both.

**Set-up:** Recreate the matching states from A03–A10 and A18. Use the actual fixture’s people and dates, not the drawings’ example numbers.

**Presses → EXPECTED:**

Compare these pictures explicitly, while built and after every fix:

| Drawing | Compare |
|---|---|
| `s2-06` desktop/phone | Search result, People hidden, matching foreign-fold treatment |
| `s2-07` desktop/phone | **Nobody matches.** alone |
| `s2-10` desktop/phone | Top controls, Waiting placement and gap |
| `j6-d-A-149`, `j6-d-A-142`, `j6-p-149`, `j6-p-142` | Page order and applicable whole/short rows |
| `j6-d-A-fold`, remaining `j6-p-*` | Applicable fold, search, row and spacing details |
| `s1-add2-a` desktop/phone | Add form’s place beneath the top controls |
| `q1-rec-{d,p}-{nobody,osprey}` | Requests unfiltered; separator and result below |
| `q2-recA-{d,p}-{merlin,osprey,nobody}` | Matching archive, hidden archive, no-match page |
| `q3-rec-{d,p}-a` | Lit Filter, People’s lines absent, Ranger’s fold |
| `q4-rec-{d,p}-{nobody,osprey}` | Filled Add form retained above the result |

- Compare the foreign-fold separator with the earlier `s2-21` master-foot and `u6` folded pictures too; name the changed separator rather than silently choosing one drawing.
- Do not demand U5 blocks, U6 jumps or “shown once” behaviour merely because an older picture contains them.
- Measure the extra Waiting gap only where Waiting directly follows the top controls. Opening Add must not acquire that extra gap.
- Measure search/Filter alignment, paired field heights, heading/count alignment, status columns, and Pilot/WSO/Personnel rows.
- Tick and untick Filter; open/close Add; switch no-match to one/many groups → measure neighbouring controls before and after. Separate the approved Add expansion from unintended movement.
- On phone, open each form before scrolling to anything inside it. Picture each tap within about 100 ms of lift, pointer left in place, then settled.
- Scroll slowly, normally and with quick, short, long and curling flicks; fold near the foot; flick to the foot and back. Check opaque bars, covered controls, heading movement and keyboard obstruction.
- Use real desktop windows at 125% and neighbouring heights. If an inner scrolling panel exists, check wheel behaviour at both ends; do not invent such a panel where the document scrolls.
- Phone keyboard, bounce, folding browser toolbar and native picker behaviour require the real iPhone look. Emulated touch alone is not a pass.

**SHOW HIM:** Every drawing departure and every inherited reading, with both sides pictured. The existing fold-heading jump and Filter growth leads remain distinguishable from newly introduced faults.

**Checks:** D1494–D1495, D1557; brief decision 5, R1–R4; D2992–D2995.

**Lessons:** 2–9, 15, 17, 19–24, 23b, 26–28, 30–33.

---

**A31 — Today changes while the page is open**

**Signed in:** Kestrel; both.

**Set-up:** Only at a natural midnight. Prepare Add, New person approval and archived restoration in separate runs: once with Post in untouched, once with a deliberately selected date. No clock changes.

**Presses → EXPECTED:**

- Leave the page open across midnight and return from background → an untouched Post in date follows today; a deliberately chosen date stays chosen.
- Search and clear → the displayed date is not reset merely by the search.
- Reopen each form → its untouched default is the new today.
- Submit → the saved person/stint uses the date actually shown, or the app visibly refuses a stale form; it must not silently use yesterday.
- If an ordinary, already-scheduled posting becomes due, check the resulting live/archived groups, counts and search result after the app wakes.
- If the walk does not span midnight, mark this case **not exercised under the no-clock-change limit**. Do not replace it with a simulated pass.

**Checks:** Brief’s clock limit and retained Add/archive fields; existing Post in behaviour.

**Lessons:** 3, 10, 22, 25, 29.

Rulings: none newly made; this is a read-only scenario design.

**Lesson coverage**

- **1:** A01–A17, especially A10’s full combination round.
- **2:** A30’s ordinary and varied scrolling.
- **3:** Every scenario’s visible receipt, resulting page and pictures.
- **4:** A06, A28 and A30: Filter/calendar with the page behind.
- **5:** A24–A26, A28, A30: landed rows and forms clear of covering UI.
- **6:** A28/A30: real keyboard, native picker, bounce and toolbar limits named.
- **7:** No new frame-steered phone motion in U4; A30 records native motion without claiming a stand-in proves it.
- **8:** A30’s complete drawing comparison.
- **9:** A03/A30: each row kind, heading and status column.
- **10:** A29/A31: hidden-page changes, idle and first-frame return.
- **11:** No U4 mark depends on the visible year range or amount fitting; screen fit is covered in A30.
- **12:** A02, A08, A19–A29: every relevant entry and close route.
- **13:** U4 introduces no pinch-controlled list; native browser zoom is not treated as an app feature.
- **14:** A18–A20/A28: code-derived field inventory, each tapped.
- **15:** A30: scroll spill and opaque bars.
- **16:** A08, A13, A21–A22, A28: refusal, leave/re-enter, correction.
- **17:** A03–A14, A18–A23, A28/A30: every show/hide control both ways.
- **18:** U4 has no print or download result.
- **19:** A06/A28/A30: nested calendar and Filter closure.
- **20:** A30: varied hand gestures and immediate frames.
- **21:** A30: real-phone evidence remains separate from emulated touch.
- **22:** A04–A17, A24–A26, A29–A31: drawn absence, rings and first frames.
- **23:** A02/A14/A19–A29: ordinary ruled action beside special route.
- **23b:** A18/A28/A30: paired fields measured at both sizes.
- **24:** A30: foot-and-back flicks; no synthetic toolbar displacement under this brief’s controls-only limit.
- **25:** A07–A09/A17–A23/A25–A26/A29–A31: fixtures and results through the app.
- **26:** No U4 drag/pinch feature; A30 checks pressed headings and controls against finger position.
- **27:** A03–A10/A18/A30: neighbouring boxes and fold movement.
- **28:** A04/A08/A12/A18–A19/A24–A26/A28/A30: opening proved before scrolling.
- **29:** A31, natural midnight only; otherwise explicitly unexercised.
- **30:** A30 applies immediate and settled tap pictures throughout the phone walk.
- **31:** A30: real 125% windows and neighbouring heights; inner-scroll checks only where such a surface exists.
- **32:** A05–A06/A09–A14/A18/A24–A27/A30: interpretations shown, KR recorded.
- **33:** A01–A03/A06–A08/A15–A18/A20–A28/A30: words checked for the actual reader and their authority.