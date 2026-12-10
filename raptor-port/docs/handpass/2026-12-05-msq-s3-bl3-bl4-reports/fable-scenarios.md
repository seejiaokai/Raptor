# Walk scenarios — the bell section's BL3 and BL4 (a fresh, blind Fable designer, 5 Dec 26)

Read: the scenario brief; the plan's §19.6, §19.7, §19.8, §21.3; the step-0 read whole (F9–F12 used); the drawing card
card-T; the full rows D3329, D3337, D3338, D3327, D2655, D2731, D2628, D2623, D2646, D2638; the People & accounts
page's lines on the badge, the boxes, the Signed line, bug reports and the move (D2245, D2243); the job item
[MSQ-S3-BELL]; today's Help page and report store, for the controls' names only. Not opened: any other designer's or
reader's report, the handoff file. No handoff block reached me. No code was reviewed for faults.

**The world every scenario starts from** (the three-squadron demo, unless a scenario says otherwise): Saber (142's
master admin), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's member, View of 149 and 150), Kestrel
(149's admin), Osprey (149's member), Mako (150's admin). Two set-ups the walker makes through the app's own doors:
- **Hunter's Scheduler tick** — in the demo Hunter has none, so 149's boxes do not offer him (card-T). An admin ticks
  Scheduler for Hunter on the Quals page first, wherever a scenario has Hunter sign.
- **A second master admin** — the demo has one. Saber switches the master admin switch on for Mako (150's admin) on
  Admin → Users. Called "Mako (150's admin, made a master admin)" below.

"RECORD" means no ruling settles it: the walker writes down exactly what the screen says, with a picture, and the host
puts it to him.

---

## Ranked scenarios

### A. The published day's Signed line (the published record — highest risk)

**S1 — A later move never changes an old day.** Saber (142's master admin), desktop.
Steps: pick 149; Edit Schedule, Mon; set SKED CK, PLANNED BY and APPROVED BY to Saber, CUR CK to a 149 man; Publish.
Read the Signed line. Then Admin → Users: move Saber to 149 (the move counting from tomorrow). Advance to the move day
(or use a day already past the move, as the world's set-up does). Open the same published Monday on View-only Sched,
the board and the edit week. Reload. Logout, sign in as Osprey (149's member), open that Monday.
EXPECTED: "Saber · 142" before the move and after it, on all three screens, after the reload and for Osprey (D3337:
"the number is his squadron on the day he signed, kept with the published day, so a later move never changes an old
day").
Disproves: the old day reads "Saber" alone, or "Saber · 149", on any of the three screens after the move; or the
number differs between two of the screens.

**S2 — After the move, a NEW day he signs on his new squadron is plain.** Saber, desktop; follows S1.
Steps: once Saber's home is 149, sign and publish another 149 day with Saber in PLANNED BY.
EXPECTED: that day's Signed line reads "Saber", no number (D3337: "A man of the day's own squadron stays plain"); the
old Monday still "Saber · 142" beside it in the same week.
Disproves: the new day wears "· 142" (a number kept from an earlier look-up) or "· 149"; or the old Monday changed.

**S3 — An amendment of a signed day keeps the number.** Kestrel (149's admin), desktop.
Steps: on the Monday published in S1 (signed by Saber), make one change, publish it as an amendment (AL1) without
touching the boxes. Read the Signed line of AL1 on the three screens; then step back to the original version if the
app shows it.
EXPECTED: AL1's Signed line reads "Saber · 142" — "an amendment the same" (D3337, the brief's BL3 point 3; step-0 F9
"an amendment the same").
Disproves: AL1 reads "Saber" alone, or the original loses its number once AL1 exists.

**S4 — An amendment published AFTER the signer has moved, boxes untouched.** Kestrel (149's admin), desktop; after
S1's move.
Steps: Saber is now 149's. Amend the old Monday (signed while he was 142's) and publish AL1 without re-signing.
EXPECTED: RECORD exactly what AL1's Signed line says. The ruling's words give "his squadron on the day he signed" —
he signed while 142's, so "Saber · 142" is the reading; a re-look-up would give plain "Saber". The original version
must still read "Saber · 142" either way (D3337).
Disproves (for the part that is ruled): the ORIGINAL version's line changes. The AL1 wording goes to him if it is not
"Saber · 142".

**S5 — An amendment re-signed by the squadron's own man drops the number.** Kestrel (149's admin), desktop.
Steps: on the Monday signed by Saber, change PLANNED BY, SKED CK and APPROVED BY to Kestrel, publish the amendment.
EXPECTED: AL1's Signed line has no "· 142" anywhere; the original still reads "Saber · 142" (D3337).
Disproves: a "· 142" clings to Kestrel's name, or to a box whose name changed.

**S6 — Signed today for a day that falls after his move.** Saber, desktop.
Steps: Admin → Users: move Saber to 149 counting from a day next week. Today (still 142's), on 149 sign and publish a
day that falls AFTER the move day. Read the box's option, the closed box and the Signed line.
EXPECTED: RECORD. "On the day he signed" (D3337) read as the day of the signing gives "Saber · 142"; the step-0 read
words it as "home that day", which could mean the schedule's day and gives plain "Saber". Whatever it is, the closed
box and the Signed line of the same day must say the same thing (card-T: "the same words as the box he signed in").
Disproves: the closed box says one thing and the published Signed line another for the same day and the same man.

**S7 — The three screens, phone and desktop, say the same.** Osprey (149's member), phone at his iPhone's size; then
Kestrel (149's admin), desktop.
Steps: open the Monday signed by Saber on View-only Sched (phone); the board; the edit week (Kestrel, desktop).
EXPECTED: "Saber · 142" on each, plain letters, the app's own dot with a space each side, no grey box, no colour; on
the desktop the role word before it as today ("PLANNED") (D3337; card-T pictures t2, t4; D2638 colour is the bell's
alone).
Disproves: one screen shows the callsign alone; a coloured or boxed number; "Saber 142" or "Saber·142" without the
spaces; the number in the bell's 142 colour.

**S8 — Long names from another squadron in three boxes.** Kestrel (149's admin), phone and desktop.
Steps: give three 142 admins with long callsigns Plan of 149 and the Scheduler tick (rename three people to
"Sidewinder", "Talisman", "Wildcard" on Admin → Users if the demo has none); sign 149's day with them; publish.
EXPECTED: the line runs onto a second row; no name is split from its number — "Sidewinder · 142" never breaks between
"Sidewinder" and "· 142" (D3337: "a name never split", picture t6).
Disproves: a row ends "Sidewinder ·" with "142" on the next; the line is cut off or pushes the page sideways.

**S9 — A mixed day: one outsider, three of its own.** Kestrel (149's admin), desktop.
Steps: 149's day: CUR CK a 149 man, SKED CK Kestrel, PLANNED BY Saber, APPROVED BY Kestrel. Publish.
EXPECTED: only Saber's name wears "· 142"; the three others plain (D3337).
Disproves: every name wears a number, or 149's own men read "· 149".

**S10 — The other direction: a 149 man signs a 142 day.** Saber (142's master admin) gives Kestrel (149's admin) Plan
of 142 and the Scheduler tick; Kestrel, desktop.
Steps: Kestrel picks 142, signs SKED CK on a day his Plan covers; publish. Ranger (142's member) opens it on a phone.
EXPECTED: the box and the Signed line read "Kestrel · 149"; Saber and Hunter on that same 142 day stay plain (D3337,
D2655 D12).
Disproves: Kestrel plain on 142's day; or Saber wearing "· 142" on his own squadron's day.

**S11 — Undo and Redo of a publish, and of a box pick.** Saber, desktop.
Steps: on 149 set PLANNED BY to Saber; Undo; Redo; read the closed box. Publish; read the Signed line; Undo the
publish; Redo it; read the line again. Reload.
EXPECTED: the closed box reads "Saber · 142" after the Redo; the Signed line reads "Saber · 142" after the Redo and
after the reload (D3337 — the number is kept with the published day; D2655 D12).
Disproves: after a Redo or a reload the number is gone from the line or the box.

**S12 — Who looks does not change the line.** Saber (142's master admin), Hunter (142's admin), Osprey (149's member).
Steps: each opens the same published 149 Monday signed by Saber.
EXPECTED: all three read "Saber · 142" — the number depends on the signer and the day, never on the viewer (D3337).
Disproves: Saber or Hunter (142 men looking) see "Saber" plain while Osprey sees the number, or the reverse.

### B. Bug reports — saved, master admins only

**S13 — A member's report survives his Logout and reaches the master admin only.** Osprey (149's member), phone; then
Kestrel (149's admin), Hunter (142's admin, Plan of 149), Saber (142's master admin), desktop.
Steps: Osprey: Help, Category "Schedule board", type a sentence, "Send report"; Logout. Sign in as Kestrel: look at
the bell, open Help. Logout; the same as Hunter. Logout; sign in as Saber: look at the bell before opening anything,
then open Help.
EXPECTED: Kestrel and Hunter: no bell for it and no "Bug reports" list on Help (D3329: "A squadron's own admin no
longer sees bug reports or is rung for them"). Saber: bell lit; Help lists the report, its title line wearing a grey
"149" (D3329, D2731 Q6; plan §19.6 "kept past Logout").
Disproves: the report is gone after Logout; Kestrel or Hunter sees the list or a lit bell for it; Saber's row has no
number, or a coloured one.

**S14 — A squadron switched off under Show still rings.** Saber (142's master admin), desktop.
Steps: open the bell; under Show leave only 142 on (149 and 150 off — the starting state for a master admin). Logout.
Osprey (149's member) sends a report; Logout. Saber signs in.
EXPECTED: Saber's bell is lit for it although 149 is off under Show (D3329: "always, even for a squadron he has
switched off under Show"). RECORD what the opened bell shows for it (a line, its words, whether it wears a number
while only one squadron is on — D3327 says no line wears a number with one on) and where a press on it leads.
Disproves: the bell stays dark until 149 is switched on.

**S15 — Two master admins: each one's own look.** Saber (142's master admin) and Mako (150's admin, made a master
admin), desktop.
Steps: Osprey sends a report. Saber signs in, opens Help (bell goes out), Logout. Mako signs in: read the bell before
opening Help; open Help; Logout. Saber signs in again.
EXPECTED: Mako's bell is still lit after Saber's look, and the row is marked new for Mako; it goes out at Mako's own
look; Saber's stays out at his second sign-in (D2731 Q5: "each admin's own look at bug reports puts out only his own
bell").
Disproves: Mako's bell is already out; or Saber's bell is lit again by nothing new.

**S16 — "Seen" is kept past Logout and a reload.** Saber, desktop.
Steps: with one unseen report, open Help; reload the page on Help; go to another page; Logout; sign in again.
EXPECTED: the bell stays out through the reload and the new sign-in; the report is still listed (plan §19.6: "who has
seen it is kept per admin"; "kept past Logout").
Disproves: the bell relights after a reload or a sign-in with no new report; or the list is empty after the reload.

**S17 — Filing a report is never an Undo step.** Osprey (149's member), phone.
Steps: file an input (his own "+ Input"); then Help, send a report; press Undo once. Then with a fresh sign-in and no
other change: send a report and look at the Undo button.
EXPECTED: the Undo takes back the input, the report stays filed ("Your reports" still shows it); with nothing else
done, Undo is not offered for the report (plan §19.6 point 3; V26).
Disproves: Undo removes the report, shows a refusal, or is stuck; or the Undo button lights after only sending a
report.

**S18 — Seeing reports is never an Undo step.** Saber, desktop.
Steps: make one schedule change on 142; open Help with an unseen report (bell out); press Undo; press Redo.
EXPECTED: the Undo takes back the schedule change; the bell stays out; the Redo puts the change back, bell still out
(plan §19.6 point 3; V24).
Disproves: the bell relights on Undo; or the Undo does nothing visible (it undid the "seen").

**S19 — The report wears the squadron in view when sent.** Saber (142's master admin), desktop.
Steps: pick 150; Help; send a report. Pick 149; send another. Pick 142; send a third. Read Help's list.
EXPECTED: three rows, newest first, wearing "142", "149", "150" in that order from the top, each number grey, no
squadron headings; the count line counts all three (D2628 C5 "a report belongs to the squadron in view when sent";
D3329; V25).
Disproves: all three wear 142 (his home); the list is grouped under headings; a number is coloured.

**S20 — Hunter and Ranger send from a squadron they only look at.** Hunter (142's admin, Plan of 149, View of 150),
desktop; Ranger (142's member, View of 149), phone.
Steps: Hunter picks 150 — RECORD whether Help is among the pages offered there; if it is, send a report; pick 149,
send one. Ranger picks 149 — the same. Then Saber opens Help.
EXPECTED: each report wears the squadron that was in view (150, 149, 149), the filer's own callsign (plan §19.6 gate:
"his home or a squadron he holds View or Plan of that day"). If Help is not offered on a squadron he only views,
RECORD that — it is not ruled.
Disproves: "Report sent — thank you" shows but no row reaches Saber; or the row wears 142.

**S21 — A squadron's own admin: what he keeps of his own.** Kestrel (149's admin), desktop.
Steps: Help; read the whole page (headings, the grey sentence under "Report a problem"); send a report; read the page
again; Logout; sign in again; Help.
EXPECTED: no "Bug reports" list (D3329). RECORD exactly what he sees of the report he just sent — "Your reports" or
nothing — before and after the Logout (the brief's reading: whatever the filer sees of his own today, he keeps; today
an admin saw his own only inside the full list, which he has now lost). RECORD the sentence under "Report a problem"
word for word — today it says the schedulers see every report, which D3329 makes untrue (a word for him, D2441).
Disproves (the ruled part): the full list shows to Kestrel, or another person's report appears under "Your reports".

**S22 — A member sees only his own, and keeps them past Logout.** Osprey (149's member) and Ranger (142's member),
phone.
Steps: Osprey sends one; Ranger (signed in after) sends one from 149 in view; each opens Help; each logs out and signs
in again and opens Help.
EXPECTED: each sees only his own under "Your reports", with no squadron number (plan §19.6: "A member's own 'Your
reports' wears no number"); still there after signing in again (kept past Logout); no "Bug reports" list; no bell for
reports (D3329).
Disproves: Osprey sees Ranger's 149 report; a member's list is empty after Logout; a number shows on a member's row.

**S23 — A master admin in the member view.** Saber (142's master admin), desktop.
Steps: with an unseen report waiting, ☰ → "Switch to the member view"; read the bell; open Help; switch back; read
the bell.
EXPECTED: RECORD. Today the member view shows no list and no report bell. The ruled part: opening Help in the member
view, where the list is not shown, must not put his bell out — back in the admin view an unseen report still lights
it (D2731 Q5: his look puts it out; he has not looked).
Disproves: back in the admin view the bell is out though he never saw the list.

**S24 — A new master admin, and one who stops being one.** Saber (142's master admin), then Mako (150's admin).
Steps: two reports already seen by Saber. Saber switches the master admin switch on for Mako. Mako signs in: read the
bell, open Help. Then Saber switches Mako's switch off. Mako signs in: bell, Help. Switch it on again: bell.
EXPECTED: as a master admin Mako sees the whole list (D3329). RECORD whether the reports filed before he was made one
light his bell. Switched off: no list, no report bell (D3329). Switched on again: the reports he already looked at do
not relight his bell (D2731 Q5).
Disproves: Mako keeps the list or a lit report bell after the switch is off; or his earlier looks are forgotten.

**S25 — His own report.** Saber, desktop.
Steps: Saber sends a report himself; read his bell; open Help. Mako (made a master admin) signs in.
EXPECTED: Mako's bell is lit (D3329: every master admin's bell). RECORD whether Saber's own bell lights for his own
report, and whether Saber, a master admin, also gets "Your reports".
Disproves: Mako is not rung for a report a master admin filed.

**S26 — The filer is moved, renamed or archived after filing.** Saber, desktop.
Steps: Osprey sends a report from 149. Saber: Admin → Users, rename Osprey's callsign; read Help. Move Osprey to 142;
read Help. Archive him; read Help. Osprey (before the archive) reads "Your reports".
EXPECTED: the row keeps "149" after the move — its squadron is the one in view when sent (D2628 C5); the name shown
is his callsign as it is now (plan §19.6: "the callsign shown is read from" his person). After the archive, RECORD
what the name reads. Osprey still sees it as his.
Disproves: the row's number turns 142 after the move; the row disappears; the old callsign stays after the rename.

**S27 — The form's limits.** Osprey (149's member), phone.
Steps: press "Send report" with the box empty; with spaces only; paste 1,500 characters and send; send exactly 1,000.
EXPECTED: empty and spaces: nothing filed, the note "Describe the problem first — a sentence is plenty" (stays, plan
§19.6 "Stays: the form"). The paste is cut to the form's 1,000 and that is what is filed; nothing longer is ever
listed for Saber (plan §19.6 gate: "a text over the form's own limit is refused").
Disproves: "Report sent — thank you" with nothing listed (a silent refusal after the thank-you); or a blank row filed.

**S28 — Newest first across squadrons, and the count.** Saber, desktop and phone.
Steps: Osprey (149), then Ranger (142), then Mako from 150, then Osprey again, each a minute apart. Saber opens Help.
EXPECTED: one list, newest first by time, the squadrons interleaved (149, 150, 142, 149 from the top), no headings;
"4 reports, newest first." (D2628 C5, D3329).
Disproves: grouped by squadron; ordered by squadron number; the count names only one squadron's.

**S29 — The number's look on the list, phone.** Saber, phone at his iPhone's size.
Steps: Help with reports from all three squadrons, one with a long callsign and the longest category ("Warnings &
checks").
EXPECTED: each title line wears its squadron's number in grey — never the bell's orange, gold or blue, even after
Saber has changed colours for the bell (D2731 Q6 "bug-report numbers stay grey"; People & accounts: "colour only on
the bell's"); the number is not pushed off the row or onto a line by itself; nothing runs off the side.
Disproves: a coloured number; the number missing on a wrapped row; sideways scroll.

**S30 — Help already open when a new report comes.** Saber, desktop.
Steps: Saber on Help, all seen. He sends a report himself from 149 in view without leaving the page; then goes to
another page.
EXPECTED: the new row appears at the top with "149". RECORD whether his bell lights while he stays on Help, and after
he leaves it — a row that drew in front of him is arguably looked at; not ruled.
Disproves (the ruled part): the row does not appear until a reload.

**S31 — "Mark all read" and the Show buttons do not stand in for his look.** Saber, desktop.
Steps: an unseen report waiting. Open the bell; press "Mark all read"; switch 149 off and on under Show.
EXPECTED: the report still lights his bell until he opens Help (D2731 Q5: his look at Help puts it out; step-0 BL0
pins: what lights the bell stays). RECORD if "Mark all read" puts it out.
Disproves: a Show press hides a waiting report (against D3329).

**S32 — A person waiting for access, and no sign-in.** A new person who pressed "Request access" and is not yet let
in; desktop.
Steps: look for Help; if reachable, try to send a report. Saber then opens Help.
EXPECTED: nothing is filed by a waiting person (plan §19.6: "Pin: a waiting person files nothing").
Disproves: a row with no name or an unknown name reaches Saber's list.

**S33 — Reports and the app's data tools.** Saber, desktop.
Steps: with reports filed and seen: Admin → Data — RECORD what each control there does to them (the demo reset, an
export and import if offered, "Clear edit history…"). Open the change history: is a filing or a look listed there?
EXPECTED: RECORD each. "Clear edit history…" must not remove reports (they are not edits — plan §19.6: "filing a
report is not a schedule edit"); neither a filing nor a look is a line in the change history.
Disproves: clearing the edit history empties Help's list; or relights every master admin's bell.

### C. The name badge and the ☰ menu

**S34 — Member view first, then a squadron he only views, then home again.** Hunter (142's admin, Plan of 149, View
of 150), desktop then phone.
Steps: on 142, ☰ → "Switch to the member view" (badge "Hunter · Member"). Pick 150: read the badge and the whole ☰
menu. Pick 142 again: read the badge and the ☰ menu; get back to the admin view.
EXPECTED: on 150 "Hunter · View only", no switch line (D2655 D10). RECORD whether "Back to the admin view" is offered
on 150 (the step-0 read's F12: it is dropped too — a reading). Back on 142 he is where he left — the member view —
with "Back to the admin view" offered, and it works.
Disproves: on 142 he is in the member view with no way back; or Edit Schedule is missing on 142 while the badge says
"Admin".

**S35 — The badge on each squadron, in the bar and in the ☰ menu.** Hunter, desktop and phone; Ranger (142's member,
View of 149 and 150), phone; Saber (142's master admin); Kestrel (149's admin).
Steps: each picks every squadron he can; read the top bar's badge and the ☰ menu's "Signed in as" line on each.
EXPECTED: Hunter — 142 "Hunter · Admin", 149 "Hunter · Admin", 150 "Hunter · View only"; Ranger — 142 "Ranger ·
Member", 149 and 150 "Ranger · View only"; Saber — "Saber · Admin" on all three; Kestrel on 142 (no right given)
"Kestrel · View only"; the bar and the ☰ line always agree (D2628 C7, D2655 D10; V27).
Disproves: "Admin" on a squadron he only views; the bar and the ☰ line disagree; a badge left over from the squadron
just left.

**S36 — Plain words, not a button.** Hunter, desktop.
Steps: on 150 click the badge; double-click; walk the top bar with the Tab key; hover. Then pick 149 and 142 and click
the badge.
EXPECTED: on 150 no press does anything, the Tab key skips it, no pointer hand, the role in force unchanged; the ☰
menu has no "Switch to the member view". On 149 and 142 it switches as today (D2655 D10; V27).
Disproves: a click on 150 changes anything (a page vanishes at the next pick of 142); the badge still looks pressable
on 150.

**S37 — His right changes while he is looking.** Hunter, desktop; Saber in a second sign-in.
Steps: Hunter on 149 (Plan), badge "Admin". Saber ends Hunter's Plan of 149 (Admin → Users, Save). Hunter reloads (or
takes the refresh card). Then Saber gives it back.
EXPECTED: after the Plan ends, on 149 "Hunter · View only", no switch line; given back, "Hunter · Admin" and the
switch returns — the badge follows the right he holds that day (D2628 C7).
Disproves: "Admin" still shows on 149 after the Plan has ended.

**S38 — Reload and a new sign-in on a squadron he only views.** Hunter, phone.
Steps: on 150 reload; read the badge and ☰. Logout from 150; sign in again; read the badge.
EXPECTED: after the reload still "Hunter · View only" on 150; after signing in, whatever squadron opens, the badge
matches it ("Admin" if it opens on 142) (D2628 C7).
Disproves: the badge and the squadron number at the top left disagree.

### D. The sign-off boxes

**S39 — The option against the closed box.** Kestrel (149's admin), desktop, then phone.
Steps: 149, Edit Schedule, a day Hunter's Plan covers (Hunter given the Scheduler tick). Open SKED CK: read every
option. Choose Hunter; read the closed box. The same for PLANNED BY and APPROVED BY with Saber. Open CUR CK.
EXPECTED: SKED CK, PLANNED BY, APPROVED BY: 149's own plain, then "Hunter · 142", "Saber · 142"; the closed box reads
the same words as the option, "Hunter · 142"; CUR CK offers 149's own only, no numbers; the list is the phone's or
browser's own, no app-drawn drop-down, no colour (D2655 D12, D2646, D2638; V28; D2245).
Disproves: the option says "Hunter · 142" and the closed box "Hunter" (or the reverse); a grey box or a colour; a
drawn drop-down.

**S40 — Who is offered does not change.** Kestrel (149's admin), desktop.
Steps: compare each box's list with the pinned build: Mako (150's admin, no right in 149), Ranger (a member), Hunter
without the Scheduler tick, Hunter on a day before his Plan starts.
EXPECTED: none of those is offered; the lists hold exactly who they held before, only the wording of outside names
changed (brief BL3 point 2: "Who is offered does not change"; D2245).
Disproves: a new name appears, or one that was offered is gone.

**S41 — The same boxes on the man's own squadron.** Hunter (142's admin), desktop.
Steps: 142, Edit Schedule; open SKED CK and PLANNED BY.
EXPECTED: Hunter and Saber plain — no "· 142" on 142's own day (D3337, D2655 D12).
Disproves: every name in 142's lists wears "· 142".

**S42 — A box already set when the man moves.** Saber (142's master admin), desktop.
Steps: on 149's unpublished day set PLANNED BY to Saber (closed box "Saber · 142"); do not publish. Move Saber to 149.
On the move day open that day: read the closed box and the option; then publish and read the Signed line.
EXPECTED: RECORD the closed box. The Signed line and the closed box of that day must agree with each other at the
moment of publishing (card-T: the same words as the box he signed in).
Disproves: the box reads "Saber" and the line it publishes "Saber · 142", or the reverse.

---

## Explicit negatives — considered, nothing to walk

- **Data stored before this build** — a day published before BL3 reading "Saber" alone, or a report from before BL4:
  not a finding (the brief's exclusion, D56); every scenario above signs, publishes and files afresh.
- **A scheduler who is not an admin** — not set up anywhere (D785). Hunter gets the Scheduler tick as an admin.
- **Screen readers, how VoiceOver says the dot** — struck (D3071, D3162; step-0 F9).
- **A report filed as another person, with no person, with a category the form does not offer, edited, deleted, or
  another admin's "seen" written** — no control on screen does any of these; they are the gate's unit tests (V26) and
  the security reader's, not a walk. A walk can only show the form never offers them (S27).
- **A printed or exported schedule carrying the Signed line** — the step-0 read says only the one Signed line draws
  the frozen names; nothing to walk unless the roll-call finds another place. One for the host's roll-call, not a
  scenario: any bell line, change-history line or Insights figure that names a day's signer.
- **The bell's colours, the Show row's order, Admin → Display, the home number after a name on a bell line** — BL1 and
  BL2, not this walk; touched only where a report meets Show (S14, S31) and where grey must stay grey (S29).
- **A press refused by the guard rail** — nothing in this section refuses a pick (D2825, step-0 F6); no scenario
  expects a "Blocked:" note.
- **Two people with the same callsign in two squadrons in one box's list** — the app keeps a callsign taken across
  squadrons ("Ranger is already taken on 142", D2655 D8), so the list cannot show two alike.
- **A failed save of a report ("Not saved")** — the demo saves in the browser and cannot be made to fail from the
  screen; a unit test's, and the database step's.
- **A detachment's days** — nothing in D3337 or D3329 speaks of them and this build does not change them; if a
  detachment day has sign-off boxes, the host's roll-call should name it, I have no ruling to set an EXPECTED by.
- **Reports expiring on a week change** — they never did ("reports never expire on a week change", the store's own
  note) and nothing here changes it; S16's sign-in again covers persistence.
- **Kestrel reading 142's reports** — the old rule (D2628 C5) made that a case; D3329 removed it: no squadron admin
  reads any (S13, S21 cover it).

## Three things for the host, found while designing (not scenarios)

1. The grey sentence under "Report a problem" says the schedulers see every report. After D3329 only master admins
   do. A word he reads, changed by a ruling: put to him with a draft (D2441, D201) — S21 records it.
2. D3337's "the day he signed" has two readings where a move is already set for a later day (S6) and for an amendment
   published after the move without re-signing (S4). Both are RECORD, both likely his.
3. A squadron's own admin has, since D3329, no way to see a report he sent himself (S21) — today he saw it in the
   full list. The brief's reading ("he keeps what he sees today") does not settle it.
