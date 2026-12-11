# The hosting trial's sign-in pages: the words as adjusted by a fresh Fable (6 Dec 26)

The review his D2441 asks for, of the Opus draft in `words.md` beside this file, against the design
(`docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md` §1, §5, §8), the writing guide
(`docs/design-practices.md` §1, §1a, §1b), his design lessons (§9, lesson 97 above all: a line added in a window is
concise, only what the person must know to act) and the neighbouring screens (`AccessScreen.tsx`, `Login.tsx`,
`pageload.tsx`). The pictures in this folder were redrawn with these words (`run-log.txt`, every check passed).

**Not yet done, owed before the words are final:** the writing guide's cold read (§1b test 11, §1a test 9) of page 1's
second line and page 2's two lines, by a reader who has seen neither the draft nor this file; and one look on his
iPhone at where Microsoft's sign-out really is (change 3 below).

---

## Page 1: "not on the list"

**Heading:** This account isn’t on the list

**Line 1:** TALON opens only for the Microsoft accounts on its list. There’s nothing to press or wait for here.

**Line 2:** TALON has no sign-out of its own here. To use another account, sign out of Microsoft at the top of the
screen or in the Power Apps app’s menu, then sign in with that account.

**Button:** none.

### Changes

1. **Line 1, second sentence.**
   - Draft: "There’s nothing to press here, and waiting won’t change that."
   - Now: "There’s nothing to press or wait for here."
   - Cut: "and waiting won’t change that". Added: "or wait for". Swap, no fact lost: both of §5.1's facts ("nothing to
     press and nothing to wait for") stay, in §5.1's own words.
   - Why: "that" pointed at the wrong thing. Read aloud it says waiting won't change *there being nothing to press*;
     what was meant is that waiting won't open TALON. The new sentence cannot be read two ways and is four words
     shorter (lesson 97).

2. **Line 2, order.** The sentence about TALON's own sign-out moves from last to first.
   - Draft: "To use another account, sign out … then sign in with that account. TALON has no sign-out of its own here."
   - Now: "TALON has no sign-out of its own here. To use another account, sign out …"
   - No word cut or added by the move.
   - Why: the guide's order is the fact, then what to do, the instruction its own sentence (§1b test 2 (b), test 3).
     Left at the end, the sentence read as an answer to a question nobody had asked (test 12); leading, it is the
     reason the person is being sent to Microsoft's sign-out.

3. **Line 2, where Microsoft's sign-out is.**
   - Draft: "at the top of the screen"
   - Now: "at the top of the screen or in the Power Apps app’s menu"
   - Added: "or in the Power Apps app’s menu". How it is known: the design's own §3 ("Microsoft's own sign-out in the
     player's header … or, on the phone, in the Power Apps app's own menu"). Not checked on a device by me or by the
     drafter.
   - Why: "at the top of the screen" alone is true in a browser, where the player's header carries the sign-out, and
     not true inside the Power Apps phone app, which draws no such header over an open app. I could not check his
     iPhone, so the line now names both places and holds either way. **Marked "longer":** line 2 was 27 words, now 33;
     on his iPhone it takes four lines where the draft took three (the card still ends well inside the first screen).
     Once the trial shows which of the two he actually meets, the other half can go.
   - Kept "screen" (the draft's word) over §5.1's "page": it is what a person would say, and in a browser the header
     is outside TALON's own page.

### Left as drafted, and why

- **Heading**, "This account isn’t on the list": his ruling's own words (D3365) with a subject; one line at his
  iPhone's width. The alternatives the drafter weighed are rightly set aside.
- **"TALON opens only for the Microsoft accounts on its list."** Carries three required facts in one sentence (this is
  TALON, the account is a Microsoft one, the refusal is by list and no fault of the device). No name or address, no
  "try again", no request: checked.
- **"There’s nothing to press"** stays, though the screen shows no button: §5.1 names it as a fact the page must
  carry, and on a page with no control at all it stops a person hunting for one.
- **"here"** in "no sign-out of its own here": kept. Dropping it would widen the claim to the whole app; that is true
  of this build (the design's §3) but is the builder's fact to state, not mine to add.
- **No "trial"** on the page: see reading 2.

---

## Page 2: "Microsoft did not answer"

**Heading:** Microsoft hasn’t answered yet

**Line 1:** TALON asked Microsoft who’s signed in and has had no answer. That’s usually a slow connection.

**Line 2:** Retry asks again. If Microsoft still doesn’t answer, close TALON and open it again.

**Button:** Retry

**Busy:** Asking Microsoft…

### Changes

4. **Line 1, last sentence cut.**
   - Cut: "TALON hadn’t opened yet, so nothing is lost."
   - Why, in two parts.
     **Not always true.** The design sends a person to this page by two routes on which TALON *had* opened: after
     Retry on the failed-download card, which reloads the app and so signs in again (design §4), and "a session lost
     by any route nobody foresaw" (design §1, the `PaGate` paragraph). On the first, the person was in TALON a moment
     ago and the page would tell him it had not opened. On the second nobody can promise nothing is lost.
     **Not needed where it is true.** On an ordinary first open the person has done nothing yet, so the question
     "have I lost anything?" does not arise; the sentence answers an objection nobody raised (§1b test 12) and lesson
     97 keeps only what he must know to act.
   - **This drops a fact §5.2 lists** ("nothing was opened, so nothing is lost"), so it goes back to the builder and
     is named to him with the page, not settled here. If he wants the reassurance kept, the wording that stays true on
     every foreseen route is the bare "Nothing is lost." after "slow connection." (the failed-download Retry does not
     reload until waiting saves have landed); it should not come back with "TALON hadn’t opened yet".
   - Line 1 goes from three lines to two on his iPhone.

5. **Line 1, "who is" → "who’s".**
   - Swapped: "who is signed in" → "who’s signed in". No fact changed.
   - Why: contractions as people say them (§1b test 6), and it now reads word for word as Q1 option B's line does
     ("Asking Microsoft who’s signed in…"), so the wait and the page that may follow it are one family (test 9).

6. **Line 2, "the app" → "TALON".**
   - Draft: "close the app and open it again." Now: "close TALON and open it again."
   - Why: one name for one thing (§1, §1b test 10). The page calls it TALON everywhere else; "the app" at the end
     reads as a different thing, and on a phone the other candidate is the Power Apps app itself. "Close TALON" is
     right whichever way he is running it: the browser tab, or the app inside Power Apps. With change 4, TALON is
     still named only twice in the card.

### Left as drafted, and why

- **Heading**, "Microsoft hasn’t answered yet": "yet" carries §5.2's purpose (not yet known, never "not allowed").
- **"TALON asked Microsoft … and has had no answer."** Repeats the heading in part, but it is the page's one statement
  of what happened and says who asked what; without it "That’s usually a slow connection" has nothing to stand on.
- **"That’s usually a slow connection."** "Usually" is honest: an error from the player lands here too. Sits well
  beside the failed-download card's "Check your signal, then retry."
- **"Retry asks again."** Three words, a required fact, and it ties the button to the heading.
- **Retry**: the app's one word for this button.
- **"Asking Microsoft…"** on the busy button: the shape of "Saving…" and "Still loading…"; it picks up "Retry asks
  again" and Q1 option B's line. One family, as asked.

---

## Q1 option B: the line under the claw

**Line:** Asking Microsoft who’s signed in…

Left as drafted. It matches page 2's first line and the busy button, and fits one line at his iPhone's width. One
plainer wording exists, "Signing you in…", which is what most apps say and would read less oddly to a member who
knows he is already signed in to Microsoft; it loses the family likeness with page 2. Worth showing him beside the
drafted line if he picks option B. Not drawn.

## Q2 option A: the suspended screen without Sign out

No new words; nothing to adjust.

---

## Readings: places where these words would settle what a ruling of his means

Each is to be named to him as a reading wherever he approves the pages (`DECISIONS.md`, "A reading"). The first two
are new here; the last three are the design's own (§8) and still stand.

1. **"A page saying it is not on the list" (D3365), told to an account Microsoft sent no ids for.** The heading says
   "This account isn’t on the list" in every case that lands here, including the rare answer from Microsoft that
   carries no ids at all, which could be one of his own two accounts. Read this way, "not on the list" means "could
   not be matched". The other way: such an answer is not a refusal, and belongs on page 2's side ("Microsoft hasn’t
   answered yet") or on words of its own.
2. **"On its list", with no word "trial".** The page speaks as the finished product would (his 25 Aug 26 rule that the
   app's words never say "demo" or "prototype"), so a colleague sent the link reads that TALON has a list he might be
   put on. The other way: on a page only the trial has, say plainly that this is a trial open to two test accounts,
   so nobody goes looking for an admin to add him. The words also say "sign in with that account", which tells a
   stranger another account could get in; true only of his own two.
3. **"A page saying it is not on the list" as a page with no button and no way to ask** (the design's). The other way:
   a page that lets the person ask for access.
4. **"Nobody else gets in" (D3365) as covering one of his own two accounts whose TALON account is suspended or deleted
   in that browser** (the design's; Q2 asks how it is told).
5. **Hiding "every Sign out" as hiding the buttons only** (the design's): "Signed in as us" stays on the suspended
   screen, and page 1 says in words that TALON has no sign-out of its own.

## For the builder, not words

- The drafter's open points 2–7 in `words.md` stand as written; none is changed by this review.
- `words.md` is left as the drafter wrote it. This file is the wording to build from once he has approved it.
