# Seeing older published versions, and going back to one — the fresh Fable's recommendation (3 Dec 26)

**Model:** Fable 5.2 (`claude-fable-5-2`), a fresh helper; it saw only the brief, the rulings it names and the [SEL-JUMP]
note. Nothing under `raptor-port/src` was changed, nothing committed or pushed, no build or test suite run. The design
skill was not run; the work followed his rulings and the brief directly.

Pictures: `raptor-port/docs/mock/2026-12-03-versions/img/`, drawn by `draw.mjs` beside them on the real app (port 4891) —
Monday really published Original → AL1 → AL2, one edit waiting, the Original really loaded and published as AL3. Only the
new words and marks were drawn in by hand. Desktop 1536 at 2x; his iPhone 402 (WebKit) at 2x. Each name below has a
`-desk` and a `-phone` picture.

## Short answers

1. **Yes — let everyone look at earlier published versions, read only, from the same selector on View-only Sched.**
   The day always opens on the latest one, and an earlier one says plainly that it has been replaced.
2. **Going back goes out as a new amendment (AL7). No "re-issue the Original" button, and not both.** The app already does
   the right thing; what failed was that it never told him so. Three small word changes fix that.

## Question 2 first — going back from AL6 to the Original

**Worked example.** Saber (scheduler) publishes AL6 on Monday. On Tuesday the CO says "go back to the Original plan".
Saber opens the Original, loads it, the four sign, and he presses Publish AL7. Everyone now sees AL7, whose content is
exactly the Original's, with the things that differ from AL6 marked as AL7's changes.

**Why a new amendment, weighed on each point:**

- **The published record.** It stays one straight line: Original, AL1 … AL6, AL7. Each document people were sent is
  still there, unchanged. "Which Original?" never arises: there is one, and AL7 says it is the same as it. A re-issued
  Original would mean two things called "Original", sent on different dates, with six amendments between them.
- **What people see.** A man who read AL6 opens the day and sees AL7 with its changes marked, so he knows something
  moved and what. A re-issued Original carries no amendment marks at all, so it would look as if nothing had changed —
  or as if his phone were showing an old page.
- **OIL.** OIL comes from the day's latest published version (D142). Under AL7 that is simple: whoever is on the day in
  AL7 earns; a man AL3 added and AL7 takes off loses that day's OIL, as with any amendment, and the publish shows it.
  Re-issuing would give the same people the same OIL but with no fresh sign-off behind the change.
- **The four sign-offs.** Going back is a decision made today, so four people sign today, as AL7. A re-issue would either
  reuse four names signed weeks ago for a different situation, or ask for four new names — and then it is AL7 with a
  misleading label.
- **Today's checks.** The working copy is checked against today's leave, medical, quals and Logic settings before it
  goes out. A frozen Original put straight back could plan a man who has gone on leave since, unchecked.
- **The change history.** Two plain lines: "Original loaded onto the working copy · Saber", then "AL7 published".
- **The database step.** One shared record whose version number only goes up is the simplest thing for several
  schedulers and for the IT side. A day whose "current version" can jump backwards is not. Nothing here needs a licence
  or the IT side.
- **What a scheduler expects.** He expected the load to finish the job. It should not — nothing reaches the squadron
  without four signatures — but the screen must say so before and after. That is the fix below.

**Rejected:**

- *Re-issue the Original as it was.* For every reason above; it is also the "Reissue" idea he dropped on 25 Sep (D101).
- *Both, as a choice at the confirm.* Two ways to do one thing, with different records afterwards, and the scheduler
  must understand the difference at the moment he is least sure. A step longer and clear beats a choice.
- For an amendment sent **by mistake** and wanted gone quietly, Unpublish already exists (latest one first). It is not
  the tool for a real change of plan the squadron must hear about. No change proposed to it.

**What I would change on screen (new words, mine to draft):**

a. **The confirm says what will happen** — `q2-1-armed-today` (as built) beside `q2-2-armed-new`. While armed, the
   sentence in the box becomes:
   *"Load the **Original** onto your working copy? Your 7 waiting edits are discarded. Viewers keep AL6 until you sign
   and publish it as AL7."*
   The button reads **"Discard 7 edits & load"** ("— confirm" goes; the question above it says it). "Keep editing"
   stays. With no edits waiting there is no confirm today, and none is added.

b. **After the load, the day says what it now holds, and keeps saying it** — `q2-3-after-today` (as built) beside
   `q2-4-after-new`. On the "Changed in" line the waiting mark reads **"AL7 waiting · same as the Original"** for as
   long as the working copy matches that version exactly; one further edit and it is plain "AL7 waiting" again. Today
   only a passing note says it, and it is gone in seconds. This is the line that would have answered "why am I seeing
   this".
   Note for the host: in my run the count read "1 pending" before the load and "1 pending" after it (a different one
   change: the difference from AL2). He saw "Discard 7 edits" then "7 pending". Same number, different things — a likely
   part of why it looked as if nothing had happened.

c. **Once AL7 is out, everyone can see it equals the Original** — `q2-5-view-al3`. After the newest version on the
   "Changed in" line, in quiet grey: **"same as the Original"**. Shown only when the newest version matches an earlier
   one exactly, on View-only Sched, Edit Schedule and the board. The change history's publish line can carry the same
   four words.

The passing note "Monday is back to the Original. Viewers still see AL6." stays as he ruled it (D863).

## Question 1 — should members be able to pick and see earlier published versions?

**Worked example.** Ranger (member, on his iPhone) is sure AL2 had him flying at 08:00, and AL6 does not. Today he can
only read a list of changes. With this, he opens Monday's selector, picks "AL2 — replaced", sees the day as AL2 went
out, with who signed it, then taps "Back to AL6".

**Why yes:**

- He already lets everyone read the full change history, "full transparency" (D169), and see who signed every version
  (D95). The documents themselves are the missing piece, and they are what people were actually sent.
- It matters more once a day can go "back to the Original": people will ask what AL3 looked like.
- The cost is small: the versions are already kept, and schedulers already have this look on Edit Schedule.

**The one real danger** is a man reading an old version as the current one. So:

- The day **always opens on the latest issued version**. A pick of an earlier one is not remembered: leaving the page
  or reloading returns to the latest.
- The list — `q1-1-list` (a sketch of the open list; a phone and a desktop draw their own): the two entries of today
  first, unchanged, then under a heading **"Earlier versions"**: **"AL2 — replaced"**, **"AL1 — replaced"**,
  **"Original — replaced"**, newest first.
- While an earlier one is shown — `q1-2-lookback` — the "Changed in" line carries an amber mark **"Replaced by AL6"**
  and a button **"Back to AL6"**, in the same place and look as the working draft's "Not yet signed" and "1 pending" in
  the [SEL-JUMP] design A. The schedule is read only, with that version's own marks and warnings, as a scheduler's look
  back already is (D2970, D187).
- Print, export, the next-week preview, Insights and OIL keep using the latest version only.

**Fit with the [SEL-JUMP] design A.** It fits without moving anything: the selector stays where it is in all three
states (issued, working draft, earlier version), on both devices; the head is identical. The brief's worry is real and
I would keep it as it falls: the head's tag says what the day **is** (AL6), the "Signed" line's chip says what is **on
screen** (AL2). With "AL2 — replaced" in the selector and "Replaced by AL6" beside it, the two chips read as a pair
rather than a contradiction — see `q1-2-lookback`, where the head says AL3 and the Signed line AL1. It is one more
reason to keep both chips (design A, not C). If he does not take design A, the mark and the button go wherever "Not yet
signed" and "1 pending" go.

**Rejected:**

- *Leave it as it is* (members use the change history). A list of changes is not the document; it cannot settle "what
  did AL2 tell me".
- *A separate "Versions" window* listing every version and its signers. A second place for what the selector already
  does; he turned down the list-of-versions panel on 25 Sep (D102, choice B).
- *A louder band across the day* for an earlier version. Design A has just taken that band off the working draft; the
  amber mark beside the selector says it in the same language. If on his look it reads too quiet, the band is the
  fallback.

## Which earlier rulings each changes (for the host to put to him)

Question 1:
- **His ruling of 15 Aug 26** (View-only's selector offers exactly two things once a day is published) — widened to
  include earlier versions.
- **D2970**, its clause "members cannot look back" — set aside; its rule on how a look back is marked then applies to
  members too.
- **D102** — the agent's reading that the Signed line names the looked-at version's signers extends to View-only Sched.
- **D187** — an earlier version shows the warnings it went out with, now to members as well.
- **D3077** is kept (the selector never moves). **D1010** is untouched.

Question 2:
- **No ruling changes.** It confirms D98, D101, D363 and D142, and the 17–18 Sep rule that an issued version is never
  erased.
- New words needing his yes: the armed sentence and button (a), "AL7 waiting · same as the Original" (b), "same as the
  Original" (c). (c) adds words to the "Changed in" line (D2982).

## New words, in one place

| Where | Words |
|---|---|
| Edit Schedule and the board, the look at an issued version, armed | "Load the **Original** onto your working copy? Your 7 waiting edits are discarded. Viewers keep AL6 until you sign and publish it as AL7." · button "Discard 7 edits & load" |
| "Changed in" line, working copy matches an earlier version | "AL7 waiting · same as the Original" |
| "Changed in" line, newest issued version matches an earlier one | "same as the Original" |
| View-only's selector | heading "Earlier versions"; "AL2 — replaced", "Original — replaced" |
| View-only, an earlier version shown | mark "Replaced by AL6"; button "Back to AL6" |

"Replaced", not "superseded": the everyday word. The dash in "— replaced" matches "— as issued" and "— not issued",
which are his.

## Not checked, and risks

- **What a load does with an input filed after that version** (leave filed after the Original, say) I read from the
  rulings (D98, D363), not from a run. I expect the leave stays and the man put back on the day is flagged; the builder
  should walk it.
- **The look-back pictures show the right head over AL3's body.** View-only has no way to draw an earlier version yet,
  so only the head was redrawn.
- **"Same as" must be exact.** If the loaded copy differs by anything that counts as a change, the words must not show.
- **Many versions on a phone:** eight entries in the phone's own list scroll, which is fine. A long "Changed in" line
  plus the mark wraps to two lines, as design A's worst case already does.
- **Who is told when AL7 goes out** is whatever any amendment does today; I did not check the bell for it and propose
  no change.
- A look back by members is a read of permissions-adjacent ground (what one person sees of the schedule's past); it
  shows nothing the change history does not already show them, but the build should get its security read.
