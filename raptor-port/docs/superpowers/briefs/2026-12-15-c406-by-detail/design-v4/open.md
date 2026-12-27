# What is still yours to decide — "pending" and "new", after round 12

Your round-12 answers settled the five questions of the last page and all nine smaller points. Five decisions are
left: the two the host already named (S10, S11) and three this design found (S12, S13, S14). Then a short list of
smaller points you only need to answer if you disagree. The part for the host, with ruling numbers, is at the foot.

In every example you are Saber, taking over from Hex, the other scheduler.

---

## S10 — An amendment is withdrawn and left withdrawn

**When it happens:** rarely — a mistake is caught after an amendment went out. You have marked Monday's AL1 seen.
While you are away Hex withdraws AL1 and does nothing else. Monday is back on its original; what AL1 carried is on
the working copy again, waiting to go out.

**What you decide:** does the withdrawal itself show as "new"?

- **A · Nothing new (recommended — the design is built this way).** Monday's heading reads "N pending" again, with
  no gold dot: the same changes you had already seen are waiting to go out once more. "AL1 withdrawn" is in
  "All changes" with Hex's name and the time.
- **B · "1 new" for the withdrawal**, until you mark it seen — what you were told before this round.

**Why A:** you said "new" should only show what "pending" tracks, and that withdrawing adds nothing; in your own
example the amendment was put out again, so this "left withdrawn" case is the host's reading of your words rather
than something you said outright. With A the day is still not silent — the heading changes from the AL1 tag to
"N pending". The same goes for an original taken back: the day returns to a draft and shows no count for that.

**If you choose B:** the app must remember, for each person, which version of the day they last saw out, and count 1
when the day now stands on an earlier one. It is a small addition (one more thing kept in the shared record and one
more line in the list), but it is the one count that "pending" would never show, so it breaks your "similar to
pending" rule in one place.

**Picture to show it:** Monday's heading with AL1 out; then after the withdrawal, with "N pending"; the "All changes"
list with "AL1 withdrawn".

---

## S11 — You delete a meeting Hex had changed

**When it happens:** rarely — at a handover. Hex changes the remark on Tuesday's Planning meeting from "Room 1" to
"Room 2". Before you have looked at his change, you delete the meeting yourself.

**What you decide:** should Tuesday still show "1 new" for Hex's remark?

- **A · Nothing new (recommended — the design is built this way).** The meeting is gone because you removed it;
  there is nothing left on the day to check. Hex's remark, and your deletion, stay in "All changes", the meeting
  keeping the name it had.
- **B · "1 new" on Tuesday**, the day it was last on, until you press "Mark all as seen".

**Why A:** you chose that changing the same box yourself settles Hex's change to it; removing the whole meeting is
the same idea, one step bigger. You already ruled calendar notes out of "new" altogether, so this question is now
only about meetings and other inputs.

**The cost of B:** it would be the only case where "new" points at something that is no longer on the day. The line
could only say "Planning — removed", with your own name on the removal, and a tap on it has nowhere to go. It needs
its own exception in how the app works out what you last knew ("do not count your own deletion as known if someone
else's unseen change was on the item"), with its own tests. Not large, but it is an exception to a rule that
otherwise has none.

**Picture to show it:** Tuesday with the meeting and Hex's remark; Tuesday after your delete, with its heading.

---

## S12 — If the database test fails, when does "pending" change?

**When it matters:** only if the test of the new database fails or is too slow. You chose to build the new way of
counting "pending" now (a flight that slips reads 1, not 3) and switch it on together with the new "new", so the two
numbers never count differently. You were also told that if the test fails, "new" falls back to counting from the
history with the same groups — and that this fallback does not switch the new "pending" on.

**The gap:** on that fallback the two numbers would then count differently for good. Hex slips a flight's brief,
take-off and landing. On a draft day you would see "1 new"; on a published day the same slip would read "3 pending".

**What you decide:**

- **A · If the test fails, switch the new "pending" on together with the grouped "new" from history
  (recommended).** Both numbers still change on the same day and count the same way — which is what you chose the
  joint switch for.
- **B · As recorded:** "pending" stays as it is today until comparing is possible; on the fallback that means it
  stays. The two numbers count differently.
- The same question if you ever drop "new" altogether: A would switch the new "pending" on by itself then.

**Picture to show it:** one published day and one draft day, each with the same slipped flight, their headings side
by side under A and under B.

---

## S13 — A warning that appears on a published day with no change to the schedule

**When it happens:** sometimes. A published day keeps the warnings it went out with. If something outside the day
changes them — a Quals tick is removed and a currency warning appears on Tuesday's published schedule, or the brief
time setting on the Logic page changes what Tuesday printed — Tuesday reads "1 pending" today, with nothing on the
schedule itself changed. You ruled that a changed CAT or seat on a printed puck is "pending" and also "new". These
two neighbours were not named.

**What you decide:** are they "new" as well?

- **A · "Pending" only (recommended — the design is built this way).** The day reads "1 pending" as today. Nothing is
  added to "new". When the next amendment goes out it carries them, and they do not then turn into "1 new".
- **B · "New" as well**, like the CAT on a puck.

**Why A:** warnings are worked out by the app from everything else — people, settings, the days either side. To say
a warning is "new to you" the app would have to keep the full warnings list of every published day as it stood each
time anybody changed anything that could move it. That is the most expensive thing in this whole design and the
likeliest to slow saving, which you ruled out. A printed CAT is cheap by comparison: it changes only when someone
changes it on the Quals page. **The honest cost of A:** it is one place where "new" is narrower than "pending".

**Picture to show it:** a published Tuesday with a new currency warning and "1 pending"; the Quals page tick that
caused it.

---

## S14 — "Mark all as seen" on one day of a meeting that covers several

**When it happens:** sometimes. Hex extends Ranger's Tuesday meeting through Wednesday. As you ruled, Wednesday shows
"1 new" and Tuesday shows nothing for it. Tuesday has "1 new" for something else — a changed start on SODB. You open
Tuesday and press "Mark all as seen".

**What you decide:** does Wednesday's "1 new" for the meeting clear too?

- **A · Yes (recommended — the design is built this way).** A meeting is one thing; once you have marked a day it is
  on, it stops counting everywhere. This is your rule for a meeting moved back, and how a leave of several days
  already works.
- **B · No — a press clears only what that day's list showed you.** Wednesday keeps "1 new" until you mark Wednesday
  or the week.

**Why it is asked:** two of your rules pull apart here. One says a meeting counts as seen everywhere once marked on
any day it covers. The other says the button marks only the changes the list showed you — and Tuesday's list did
not show the extension. A is simpler and matches the first; B matches the second and needs the app to remember each
day of each meeting separately for each person.

**Picture to show it:** Tuesday's and Wednesday's headings before and after the press, with the meeting's row.

---

## Smaller points — tell me only if you disagree

1. **The day's title on the Inputs calendar** (the free line above a day's notes) counts in neither number, like the
   calendar notes themselves. It stays in the history.
2. **In-time and traffic lines.** You ruled that each changed line counts once. The same is used for a line added
   (1) and a line removed (1). The same lines put in a different order, nothing else changed, count 1 for the wave.
3. **Two people's CAT changed** on one published day count "1" for that day, not 2 — as "pending" does today. The
   line names both people.
4. **A CAT changed, then the day is taken back to a draft before you look:** nothing new — a draft day always shows
   today's CAT and has nothing printed to differ from.
5. **The "New to you" tab while something is pending.** In your example — AL1 put out again with a changed time,
   then two people added and not yet issued — the heading reads "2 pending" and the "New to you" tab reads 3 (the
   time and the two people), because all three are changes you have not marked. Once they go out it is "3 new".
6. **If the fuller OIL line is dropped for cost,** the line that is counted still needs a few words. It would read
   as the clearing notice does, plus "OIL changed" — no list of people. Its words come to you first either way.
7. **An OIL setting that clears the sign-off boxes but changes nobody's OIL:** the notice is in the history; nothing
   is "new".
8. **Old weeks.** Two weeks after a week ends, the clock on Edit Schedule shows no number for that week either —
   only the way into History.

## Before anything is built you will also see

- A drawing of the "New to you" list as a list of differences — one line per change, each opening to the edits behind
  it, and a plan switch with its changed rows under it.
- A drawing of the OIL line and of the clearing notice (phone and desktop).
- The database test's result for speed: time to save a change and to open a week, with and without. If either gets
  slower you are told first, and dropping "new" stays your call.

---

## For the host — contradictions and unchecked points, with their rulings

Not for his page (D2164). Each is designed one way in `design.md` and named here, never picked silently.

| # | What pulls apart | Where designed | To him as |
|---|---|---|---|
| 1 | **D4189 against its own purpose.** Q-J A was chosen so the heading never shows a "pending" counted one way beside a "new" counted another. D4189 also says the history fallback "does not switch on the new pending count" — which makes exactly that mismatch permanent on branch H. D4165 says "pending and new count…" with the new grouping, unconditionally. | `design.md` §0, §7, §9 head: follows D4189's words (switch off on H) | S12 |
| 2 | **D4195 against D4194 and the code.** "New counts only what pending would count" — pending counts ONE entry per issued day for three things together: the frozen warnings list, the printed people marks, the printed brief lead (**checked:** `engine/publish.ts`, the function comparing `storedWarnKey`/`liveWarnKey`, ~line 888). D4194 brings only the people marks into "new". The other two are unruled. | §4.3: people marks in both; the other two pending-only. **Corrected (chat 451, Astra's finding while building the round-13 page, the host checked the code):** S13's example above is wrong — a removed Quals tick's currency warning never reads pending, because the frozen list compared leaves out `validate.ts LIVE_ON_FACE` (QUAL, SC_QUAL, AAR_QUAL, crew rest, the OIL warnings); the "1 pending" a Quals untick gives comes from the printed people marks (D4194, settled). S13 is about the printed brief lead and the warnings outside that list; the page says so. `design.md` §4.3 to follow this when v4 is next revised. | S13 |
| 3 | **D4190 against the page's "Mark all as seen marks only the day or week list's new changes shown to you"** (the "No hand-over button" line, citing D4198 among others) — for an input whose unit shows on one of its days only (D4199 S6). | §3.2: D4190's words (seen everywhere) | S14 |
| 4 | **D4196's "even if it stays withdrawn"** is the host's reading (its row says so); D4076 gave "1 new". Also unchecked in code: that a withdrawn amendment's changes return to the working copy as pending. | §3.3, §4.2 | S10 |
| 5 | **D4193 leaves the meeting half of Q-F open** (its row says so). The page's "Deletion leaves the input's count on the last day covered" (D4149–D4150) is read here as deletion by someone else. | §3.3 last row | S11 |
| 6 | **v3's item-bookmark formula fails D4190** when the press is on the day the meeting has left, and can bring already-marked changes back (design §3.2). Not a clash of rulings — a fault in v3, fixed in v4 by saving the item's bookmark. It adds per-input entries to the person's row; D4161 says "just a bookmark per person" — still one row per person, but bigger. If that is judged outside D4161, it is his. | §3.2 | host's call; else a smaller point |
| 7 | **D4191 "may be dropped" against D4073's "list every counted change"** on branch H: a counted OIL change needs a listed line even if the fuller line is dropped. | §6, §9.11 | smaller point 6 |
| 8 | **D4197 against the stored shape:** in-time and traffic lines are one stored value per wave with no line ids (**checked:** `engine/restore.ts dayKeys` `it:`/`tr:`; `engine/schema.ts` 430–432). The pairing rule for added, removed and reordered lines is mine. | §2.2a | smaller point 2 |
| 9 | **D4195 and the calendar's day title** (`DayRmk`): not named by any ruling; out by "what pending would count" (**checked:** not in `canonical.ts DAY_CANONICAL_FIELDS`). | §2.2 | smaller point 1 |
| 10 | **D4194 "gains one pending change"** — one per day or one per person is not said; today it is one per day. | §4.3 | smaller point 3 |

Unchecked, carried from v3 and still so: N1 pushed to `origin`; the Logic page's save of an OIL value; whether every
Leave War door links a re-filed leave's old id; `inpDetailKey`'s fields; whether any screen re-derives an issued
amendment's lines. New in v4: the callers that change a printed mark; whether an in-time history line names its
line; whether the app's week always ends on a Sunday.
