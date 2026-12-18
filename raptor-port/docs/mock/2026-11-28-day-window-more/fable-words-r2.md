# Words review, round 2 of the day-window questions page (fresh Fable, read only)

Reviewed: `raptor-port/docs/mock/2026-11-28-day-window-more/body.html` against the phone pictures it names, the writing guide (§1, §1a, §1b) and rulings D2889, D2892, D2928, D1208, D1219, D2934, D2936, D2937, D1704 (full rows opened for D2889, D2928, D2934, D2936, D1208, D1219).

What I could not check: `q8h-card-phone.png` and `q8h-landing-phone.png` do not exist yet (no `q8h-*` file in `img/`), so Q8h's two figures are judged on words only. Q8's seven round-1 pictures: I opened s02a and s11; the other five captions are taken on the draw report's description. "Nobody else is told" in Q8i is confirmed only as far as the code comment in `src/state/notices.ts` (one line, to him); I did not trace an admin's bell.

---

## 1. The three app strings

| String | Verdict | Words | Reason |
|---|---|---|---|
| "Training won't show on the Leave War." (q10-B) | **Change** (longer: 7 words to 13) | **If you save this as Training, it won't show on the Leave War.** | Today's line reads as a general fact about Training. He opened this window from a card on the Leave War, so the one thing he must know is that *this entry* goes from where he is standing *when he saves*. Added words and how each is known: "If you save" (the page says the line warns "before Save"), "this" (the entry in the window). About 880px of the 1040px box at his iPhone's width, one line. If the builder wants it tighter: "Saved as Training, this won't show on the Leave War." (10 words). Amber is right: it is a warning of what a press costs. |
| "Show on the schedule ›" (q8h-card) | **Keep** | — | Starts with its verb, says where it leads, uses the app's own "›" for a jump. Under "Worked 08:00–16:30 · from the published schedule" it reads as "show this work on the schedule", which is what it does. Do not name the page ("View-only Sched") in it: he does not need to choose the page. |
| "Hours" (q7-hintB) | **Keep**, if B is chosen | — | The pencil is already the verb; the one word tells him what this pencil is for on this card. "Edit hours" would say "edit" twice (word and icon). It must sit as the pencil's label (same tap target), never as a separate heading. |

A fact for the builder on the Q10 line, not added by me: a course counts Cutter out on the Leave War (D1374); a Training on the Ground Programme does not. So the same Save also puts Cutter back in the Available count for Mon 14 Dec. If that is right, it is the cost that matters to the man running the war and the line (and the card's example) should carry it, for example: "If you save this as Training, it won't show on the Leave War and Cutter counts as available." Please confirm against the app before using it. Also: the line must not show when "Other" is picked with Unavailable, since that does show on the war.

---

## 2. Card by card

### Lede and "What to look at now": small changes

- "Nothing here is built yet." is not quite true beside Q8i, whose steps 1 to 3 are "done in the app". Replace with: `None of the new day window is built yet.`
- Q7b's line in the list, to match the new title below:

```html
<li><a href="#q7b"><span class="n">Q7b</span><span><span class="q">A leave with set hours: how should the card show where to change them?</span> <span class="r">Recommended: the hours as a fourth button in the Duration row.</span></span></a></li>
```

- Q8h's line: `<span class="q">OIL earned: add a link to that day on the schedule?</span>` (the app says "OIL earned", D2000).

### Q10: change (example and choices)

Why: "One habit" does not say what the habit is; A's reason should say what he does instead. B and C had no reason. The example should say "and saves", because nothing moves until Save.

```html
<h3>The input window opened from the Leave War: can its Type be changed?</h3>
<p><b>Example:</b> Hex (admin) taps the pencil on Cutter's (WSO) CSE card for Mon 14 Dec. The course's own window opens over the Leave War. If he changes the Type to Training and saves, the entry moves to the Ground Programme and its card leaves the Leave War.</p>
```
(pictures unchanged; caption B: `B: a line warns him before Save.`)
```html
<ul class="choice">
  <li><b>A (recommended): no, Type is greyed when the window is opened from the Leave War.</b> Nothing can vanish from the Leave War by a slip. To change the kind he goes to the Inputs page. This narrows your rule that Type stays a dropdown, on the Leave War only.</li>
  <li><b>B: yes, the full list.</b> A line warns him before Save when the kind he picked will not show on the Leave War.</li>
  <li><b>C: yes, but only the kinds the Leave War shows.</b> Nothing can vanish, but the list is shorter here than on the Inputs page.</li>
</ul>
```
Picture note (not words): in q10-A the greyed Type still shows its arrow and is only a shade dimmer than the live one in q10-B. On his phone he may not see the difference between A and B's boxes.

### Q8h: change (title, one sentence of A)

Why: "the schedule day it came from" is harder than it needs to be. A's reason is three clauses with "so" and "because"; split it. See also section 3 on "cannot".

```html
<h3>OIL earned: add a link to that day on the schedule?</h3>
<p><b>Example:</b> Cutter (WSO) has an FO* on Sat 12 Dec. Hex (admin) opens it on the Leave War and wants to see what Cutter worked that day.</p>
```
(figures unchanged)
```html
<ul class="choice">
  <li><b>A (recommended): yes.</b> A small job. The link opens View-only Sched on Sat 12 Dec with Cutter's pucks lit. It lights all his pucks that day, not the one item that earned the OIL.</li>
  <li><b>B: no link.</b> The card already shows the hours he worked.</li>
</ul>
```

### Q8i: change (three small points)

Why: "his own note" can be read as Ranger's. "That follows your rule" overstates: D1208/D1219 are about *new leave requests* not flooding him; this applies the same idea to a replaced bid. The order "First, a correction" before the example is right and stays.

```html
<h3>A replaced bid, step by step: build the notice card as drawn?</h3>
<p><b>First, a correction.</b> Round 1's picture showed a course replacing a bid. That cannot happen. Only leave or a medical filed on the Inputs page replaces a bid. A course stands beside the bid, and the bid stays pending. Below is the real case, done in the app.</p>
<p><b>Example:</b> Ranger (member) has a pending LL bid on Wed 16 Dec. Saber (admin) files OL for him on that day on the Inputs page.</p>
```
Caption 2: `<b>2</b> Saber files OL. A note tells Saber it replaces the bid.`
```html
<p><b>Who is told:</b> only Ranger, by his bell (step 3) and by the notice (step 4). No scheduler or admin gets a bell line or an Approvals line. Saber sees the note in step 2 only because he filed the OL. This is in line with your rule that the person running the Leave War is not flooded.</p>
```
Choices: keep.

### Q7b: change (title, example, all three choices)

Why: "how does he see they are changed in the hours window?" cannot be said back; "the hours window" is not a name the app has (the pencil opens the entry's own window, D2889/D2892). B has no picture and its line leaves out that B also puts the hours in the heading. A's picture differs from B and C in a way the card never says: in A the heading reads only "Approved". "(your idea)": see section 3.

```html
<h3>A leave with set hours: how should the card show where to change them?</h3>
<p><b>Example:</b> Ranger (member) has an approved LL on Tue 8 Dec, 10:00 to 15:00. He wants 09:00 to 15:00. The pencil opens the window where the hours are typed, but nothing on the card says so.</p>
```
(figures: A and C as now. Caption A: `A: the hours are a lit fourth button after Whole day, AM, PM.` Caption C: `C: a clock in place of the pencil.`)
```html
<ul class="choice">
  <li><b>A (recommended): the hours are a fourth button in the Duration row.</b> He sees them where he already looks to change the duration, and a tap opens the window to type new hours. The heading then reads only "Approved".</li>
  <li><b>B: the word "Hours" beside the pencil</b> (not drawn here). The heading keeps the hours, as in C's picture.</li>
  <li><b>C: a clock in place of the pencil.</b> Not recommended: by your rule a clock means only History, so it would read as this leave's history.</li>
</ul>
```

### Q8: change (intro only)

Why: "Q8h and Q8i are above" contradicts Q8h standing in the list below.

```html
<p>Your approved drawings did not show these. Reply "Q8 yes", or name the one to change. (Q8c is answered. Q8i, and the link for Q8h, are asked above.)</p>
```
Caption Q8e, plainer: `<b>Q8e</b> The bell: an admin changed the kind or the half of his leave, and whether that left it pending.`
Caption Q8h: `<b>Q8h</b> OIL the schedule earned: a card with no buttons (its link is Q8h above).`

### Q9: change two items, keep five

- **Q9d** — the reason is untrue for a weekday public holiday (section 3). Replace:
```html
<li><b>Q9d · The earned-OIL card drops "given by Weekend/PH".</b> Cutter's FO* on Sat 12 Dec: the grid already shows the day is a weekend or a holiday (Q8h).</li>
```
- **Q9b** — the quoted line says "Only one kind of leave at a time." Round 1's drawn line (w1) says "Only one kind of leave a day." Use one. If "at a time" is deliberate for a half day (the other half may hold another kind), say so in the item; otherwise:
```html
<li><b>Q9b · On a half day the line names the half.</b> Cutter holds LL (AM) and Hex taps OL with AM picked: "Only one kind of leave a day. Tap OL again to change this LL (AM) to OL."</li>
```
  (If a day may hold LL in the morning and OL in the afternoon, "a day" is itself untrue there and "at a time" should replace it in both lines. Builder's fact to settle.)
- Q9a, Q9c, Q9e, Q9f, Q9g: keep. Dates check (20 Nov 26 is a Friday; 29 Nov a Sunday).

---

## 3. Anything untrue, or not shown true

1. **Q9d, "The day's own date already says why."** True for Sat 12 Dec. Not true for a public holiday on a weekday: "Wed 9 Dec" says nothing. Fixed wording above.
2. **Q7b, "C (your idea)".** His recorded words (D2936) are only "Is there any way we can hint to the user that custom timing goes on the edit icon?" No clock is in the row. If he named a clock later in chat, record it; if not, "(your idea)" puts a proposal in his mouth and must go (my fragment drops it).
3. **Q8h, "It cannot ring the one item that earned it, because the OIL does not keep which item that was."** Doubtful as "cannot". The OIL page says OIL Earn already shows the green bar "only on the events that counted towards a man's day" (D1), so the app can work out which events counted. The honest claim is "the small job lights all his pucks; marking only the events that counted is a bigger job". My fragment says only what the link does. Builder to confirm.
4. **Q8i step 4 picture, dates.** The OL card reads "Placed by Saber · Fri 27 Nov, 12:46", but step 1 shows the bid it replaced was placed "Sun 29 Nov, 00:50". The OL cannot be older than the bid it replaced. A drawn-in placeholder; redraw the placed line with the real time.
5. **Q7b, picture A against B and C.** A's heading is "Approved"; hintB's and hintC's is "Approved · 10:00–15:00". The card must say so (done above), or A is redrawn with the hours in both places, which would say them twice.
6. **Q8h figures do not exist yet.** The card cannot go to him until both are drawn. The draw report says the demo world has no published weekend (the FO* box was drawn in), so "Where it lands: his pucks lit" needs a real published Sat 12 Dec with Cutter on it, or the landing picture is invented.
7. **Lede, "Nothing here is built yet."** Q8i's steps 1 to 3 are the live app. Reworded above.
8. **Q8i, "That follows your rule".** D1208 and D1219 rule on new leave requests. Applying them to a replaced bid is a reading (see 4d). Softened to "in line with".
9. Checked and true: every example's person and date against its picture (Q10 Cutter, CSE, Mon 14 Dec; Q8i Ranger, Wed 16 Dec, the note, the bell line and the notice word for word; Q7b Ranger, Tue 8 Dec, 10:00–15:00; s11 Cutter, FO*, Sat 12 Dec). D1704 does say a clock means only History. D2928 does say Type stays a dropdown. A course standing beside a pending bid matches `q8i-5-admin-approvals-phone.png` (Ranger's LL on 14 Dec still pending).

---

## 4. Readings these words would settle that he has not ruled

a. **Q10 A greys Type for every entry opened from the war, leave included.** Example: Hex opens Ranger's 10:00–15:00 LL on Tue 8 Dec by its pencil and wants it to be OL. That card has no leave buttons (as drawn), so under A the only way is the Inputs page. The other reading: A greys Type only for courses, overseas duties, Others and Attach, and a leave may still change to another leave kind. Same for a medical (ATT C to ATT B).

b. **Q10 B, what the Save does to manning.** Example: Hex saves Cutter's CSE as Training on Mon 14 Dec. Reading 1: the card goes and Cutter counts as available again (what the rulings imply). Reading 2: he expects Cutter still counted out. The warning line as drafted settles nothing about the count; see the builder's fact in section 1.

c. **Q8h, who sees the link.** The example is an admin. Example: Ranger (member) opens his own FO* on a Saturday (he may, read only, D261), or Cutter's (the read-only card of Q8f). Reading 1: everyone sees the link, since everyone may open View-only Sched. Reading 2: admins only. Also: an OIL an admin gave by hand ("OIL award") has no schedule day behind it, so no link there; and a credit from an input's "Yes" to the OIL question would land on a day where his pucks may not be on any flying line.

d. **Q8i, "no scheduler or admin is told".** Example: Saber files OL over Ranger's pending LL bid; Hex runs the Leave War and had that bid in his Approvals list. Reading 1 (the card's): Hex is told nothing; the bid just leaves his list. Reading 2: Approvals' "Also since you last looked" gets a line, as Q8d gives one when a member deletes his approved leave. The card presents reading 1 as following from D1208, which only covers new requests. Put it to him as its own yes/no, or as a Q9 item.

e. **Q7b A, two pencils on one card.** The hours button carries a pencil and the card keeps its corner pencil; both open the same window. D2892 speaks of "the one pencil". Example: Ranger's 10:00–15:00 LL shows a pencil top right and a pencil in "10:00–15:00". Reading 1: the corner pencil goes on a set-hours leave, since the hours button is now its door. Reading 2: both stay. The card should say which is drawn (today: both).

f. **Q7b, whose card gets the hint.** The example is the member's own card. Q9f gives the admin the same Duration row, so under A the admin gets the hours button too; under B or C the admin's card (Q8b, s02a) would need the same word or icon. Worth one clause in Q9f: "and the same hint as Q7b".
