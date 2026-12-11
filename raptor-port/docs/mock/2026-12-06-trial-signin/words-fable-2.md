# The hosting trial's sign-in pages: the second Fable review (6 Dec 26)

The review his D2441 asks for, of two pieces that reached him on the look page (`index.html`) without it: Q3 option
B's line, and the built "Your access is suspended" words as Q2 option A shows them in the trial. By a fresh Fable who
wrote neither. Read for it: the design (`docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md` §1, §3,
§5, §8), `words-fable.md`, `cold-read.md`, `index.html`, the writing guide (`docs/design-practices.md` §1, §1a, §1b)
and lesson 97, `src/ui/AccessScreen.tsx`, the full rows of D3365, D204, D285, D293, D2441, the 25 Aug 26 rule
("UI copy reads production", `docs/guide-full.md`), and `npm run readings` (it lists no open reading for these
rulings; it warns that D3365's row speaks of readings with no "READING, OPEN" mark).

Nothing under `src/` was changed. Nothing here is built or drawn. **No cold read was run on any wording below**; each
new sentence carries a reason or an instruction, so each is owed one (§1b test 11) before it is final.

---

## 1. Q3 option B: "This is a trial open to two test accounts only."

**Is it true?** Yes, of this build: D3365 lets in his two test accounts and nobody else.

**Is it needed?** Partly. The cold reader asked two things. "Whose list?" is already answered: line 1 says "its
list", TALON's. "Who do I ask to be added?" is not answered, and the true answer is "nobody". Today's words lean the
other way: "the Microsoft accounts on its list" reads as a list a person could be put on, and "sign in with that
account" reads as if another account might work. So a stranger may go looking for an admin. The harm is small: the
only stranger who meets the page is one he sent the link to, and he will ask him.

**Is it in the app's voice?** Not as written, for three reasons.
- Added under line 1 it says the same thing twice: "opens only for the Microsoft accounts on its list" and "open to
  two test accounts only" (§1: every word earns its place).
- It leaves "the list" of the heading unexplained and sits apart from it.
- "trial" and "test" are builder's words (§1b test 5), which is the cost the look page already names.

**Where it would sit.** The look page gives no place. It should not be a third line. If it stays an option it
**replaces line 1's first sentence**, straight under the heading, so the page still has two lines and no button.

### The three options as I would put them

**A · As drawn (no change).**
> TALON opens only for the Microsoft accounts on its list. There’s nothing to press or wait for here.

**B · His "trial" line, final wording.** Replaces line 1's first sentence.
> This is a trial of TALON, and only two Microsoft test accounts are on its list. There’s nothing to press or wait
> for here.

- Today's line 1: 19 words. This: 24. **Marked "longer".**
- Cut: "TALON opens only for the Microsoft accounts on its list." Added: "This is a trial of TALON, and only two
  Microsoft test accounts are on its list." Kept facts: this is TALON; the account is a Microsoft one; the refusal is
  by list. Added facts: it is a trial; the list holds two test accounts. How known: D3365.
- "and" is test 2's link: a second fact about the same thing, said in one breath.
- Against the host's wording: it ties to the heading's "the list", says whose list it is, and does not repeat line 1.

**C · A line that answers the question without "trial" (new, mine).** Line 1 becomes one sentence.
> TALON opens only for the Microsoft accounts on its list. No other account can be added, so there’s nothing to press
> or wait for here.

- Today: 19 words. This: 25. **Marked "longer".**
- Added: "No other account can be added, so". Swapped: "There’s" → "there’s" (now mid-sentence). Nothing cut.
- How the added fact is known: D3365 ("nobody else gets in"; his Q1 choice B, "he names others", not taken) and the
  design's §2 (the list is fixed when the build is made; nothing in the app adds to it). **It rests on reading 2
  below.**
- "so" is a link, and it is read from the design, not guessed (§1b test 2): §5.1 gives no button *because* a request
  could reach nobody. It also gives "nothing to press or wait for", which the cold reader found cold, its reason.
- It reads as the finished product would: no "trial", no "test", no "demo".

**My recommendation: C.** It answers "who do I ask?" (nobody) at no cost to his 25 Aug rule, for six more words.
A is acceptable if he would rather add nothing: the page is rare and he is on hand to explain. B only if he reads
his 25 Aug rule as not covering a page that exists only in the trial (reading 1): it is the most honest of the
three about *why* the list is closed, and the page is thrown away with the trial.

**One thing no option fixes.** Line 2's "sign in with that account" still tells a stranger another account could get
in. It is true only of his own two. `words-fable.md` reading 2 already names it; C softens it (no other account can be
added, so "another account" can only mean one already on the list), B softens it more.

---

## 2. Q2 option A: the built suspended screen, without Sign out

The screen as the trial would show it to his member test account:

> **Your access is suspended**
> Signed in as **us**
> Ask an admin to enable it when you’re back.

(his admin test account: "Signed in as **ad**"). No button.

### Line by line

**"Your access is suspended" — stands.** Exact for a suspended account. For a deleted one it is close and not exact,
as the look page already tells him: "suspended" says it can come back, and a deleted account cannot be enabled. That
case needs two things done on purpose in one browser, and exact words for it would be a new page. Not worth one.

**"Signed in as us" — misleads in this build. The one line I would change.**
- In the normal app the person typed "us" a moment ago, so the line reads back what he did. In the trial nobody types
  it. He signed in with a Microsoft account, and the only sign-in this build has is Microsoft's. "Signed in as us"
  then reads as the English word, or as a claim about the Microsoft sign-in that is not so.
- It also sits oddly beside the rest of the trial: page 1 shows no account at all, and inside the app the same build
  says "Signed in as **Ranger** · Member" (the phone menu's line, kept by the design's §3). One name for one thing
  (§1): the trial calls this account Ranger everywhere else.
- **Smallest change, Power Apps build only:** leave the line out, the same way the Sign out button is left out. The
  screen stays true without it.
- **Kinder, a little more to build:** "Signed in as **Ranger**" (the callsign, as the phone menu says it), and no
  line where the account has no person left to name (a deleted one). It tells him which of his two accounts this
  browser has open, which is the one thing he needs to know to put it right. This is the one I would recommend if the
  builder says the callsign is to hand; the suspended session today carries only the sign-in name, so that is the
  builder's to check, not mine to assume.

**"Ask an admin to enable it when you’re back." — stands as words, but it is not enough alone.**
- It is true of a suspended account: an admin enables it. In the trial "an admin" can only be his admin test account
  opened *in this same browser*, because each browser holds its own copy. The sentence does not say so, and need not.
- "when you’re back" (D280: away overseas) is beside the point for a test account. It is the built screen's own
  phrase and misleads nobody. Left.
- For a deleted account "enable it" cannot be done. Same limit as the heading; left.
- **The gap:** with Sign out gone, the screen tells him to reach an admin and shows no way to become one. Page 1
  carries exactly that instruction for a stranger who needs it less. Here it is the whole cure.
- **Smallest change, Power Apps build only:** page 1's second line, word for word, where Sign out stood:

> TALON has no sign-out of its own here. To use another account, sign out of Microsoft at the top of the screen or in
> the Power Apps app’s menu, then sign in with that account.

  Word for word on purpose: two pages of one build say the same thing the same way (§1b test 9), and when his iPhone
  look settles where Microsoft's sign-out is, both lose the same half together. It passes lesson 97 (what he must
  know to act) and is an instruction for a step nothing on the screen suggests, which §1 never treats as a delete
  candidate. It is new text on this screen, so it is drawn and put to him first (D1625), as a change to Q2's option A.

### The screen with both changes (trial build only; everywhere else as built)

> **Your access is suspended**
> Ask an admin to enable it when you’re back.
> TALON has no sign-out of its own here. To use another account, sign out of Microsoft at the top of the screen or in
> the Power Apps app’s menu, then sign in with that account.

(with "Signed in as **Ranger**" under the heading if the callsign version is taken).

**If he wants nothing added:** the three built lines tell no lie to a suspended account except "Signed in as us",
and the least that should happen is that line leaving this build.

---

## 3. Readings: where these words would settle what a ruling of his means

To be named to him as readings wherever he answers Q2 and Q3 (`DECISIONS.md`, "A reading"). None is his rule.

1. **His 25 Aug 26 rule, "UI copy reads production", as covering a page only the trial has.** Options A and C read it
   so: no "trial" on screen, anywhere. The other way: the rule is about what the database-era user will read, this
   page is gone by then (D293 sends a stranger to "Request access" in every other build), and a refusal should say
   why (§1), so on this one page "trial" is the reason, not a prototype's apology. Option B rests on the other way.
2. **"Nobody else gets in" (D3365) as "no account can be added".** Option C says it in words. The other way: nobody
   else *for now*; he may still name others (his Q1 choice B), and then C's sentence would be untrue the day he does.
3. **"Signed in as" on the suspended screen, in a build whose only sign-in is Microsoft's.** The design reads hiding
   "every Sign out" as hiding the buttons only, so the line stays and names TALON's own demo sign-in name ("us").
   The other way: in this build "signed in as" can only mean the Microsoft account, which is never read (D3365,
   reading 1 of its row), so the line goes or names the person the account opens as (Ranger).
4. **"Ask an admin" (the built line, D204, D280) as still true where no admin can be asked.** Read as: the admin is
   his other test account in the same browser. The other way: in the trial nobody can be asked, each browser holding
   its own copy, so the screen should say what to do and not whom to ask. My added line takes a middle road: the
   built sentence stays and the how is put beside it.
5. **"Nobody else gets in" as told to one of his own two accounts with the word "suspended", deleted or not.** The
   design's own (Q2), unchanged by this review; listed because the heading settles it for a deleted account too.

## For the builder, not words

- Whether the callsign is to hand on the suspended screen in this build, and what it shows for a deleted account.
- `cold-read.md`'s small points on page 1 ("here", "the Power Apps app’s menu") are untouched by this review.
- `words-fable.md` stays the wording of the two new pages; this file changes only Q3's option B, adds option C, and
  proposes the two changes to Q2's option A.
