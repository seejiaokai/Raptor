# The hosting trial's sign-in pages: the words, drawn (6 Dec 26)

Drafted by Opus for the design `docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md` (§1, §5, §8),
by the writing guide (`docs/design-practices.md` §1, §1a, §1b). **Not final:** a fresh Fable reviews and adjusts these
words before they go to him (D2441), and the new pages are drawn for his look before they are built (D1625).

Pictures (all in this folder, drawn by `trialsignin-mock.mjs` on the normal build; `run-log.txt` is its last run, every
check passed):

| Picture | What it shows | Real or drawn in |
|---|---|---|
| `p1-phone.png`, `p1-desktop.png` | Page 1, "not on the list" | The real sign-in page; its card, its "Training · Availability…" line and its build note hidden; a new card in their place, from the suspended screen's own markup and classes |
| `p2-phone.png`, `p2-desktop.png` | Page 2, "Microsoft hasn't answered yet", with Retry | As p1 |
| `p2-busy-phone.png` | Page 2 after Retry is pressed: the button reads "Asking Microsoft…" and cannot be pressed | As p1 |
| `q2-a-phone.png` | Q2: today's real "Your access is suspended" screen (its Sign out ringed, tagged "Goes in the trial") beside option A, the same screen with Sign out hidden | Real: reached through the app (the admin suspends Ranger on Admin → Users, Ranger signs in) |
| `q2-a-phone-alone.png` | Option A alone, full screen | Real, Sign out hidden |
| `q1-a-phone.png` | Q1 option A: the start-up claw alone, as today | Real claw markup and rules, drawn still (the look for a reader who asked for less motion) |
| `q1-b-phone.png` | Q1 option B: the claw, and one quiet line under it | The line uses the existing "Still loading…" rule, nothing new |

Sizes: his iPhone's own 402 × 874 (WebKit, touch, 3x) and his PC, 1536 × 864 at 125%.

---

## Page 1: "not on the list" (§5.1)

**Heading:** This account isn't on the list
- Carries: his Microsoft account is not one this trial is set up for; the words of his ruling, "a page saying it is not
  on the list" (D3365).

**Line 1:** TALON opens only for the Microsoft accounts on its list. There's nothing to press here, and waiting won't change that.
- "TALON opens only for the Microsoft accounts on its list": this is TALON (with the mark above it); the account is a
  Microsoft one; the page is a refusal by list, not a fault of his device or connection (the page's purpose).
- "There's nothing to press here": nothing to press.
- "and waiting won't change that": nothing to wait for. Says "don't wait" without ever saying "try again".

**Line 2:** To use another account, sign out of Microsoft at the top of the screen, then sign in with that account. TALON has no sign-out of its own here.
- "sign out of Microsoft at the top of the screen": the way out is the player's own header.
- "then sign in with that account": what comes after, so he is not left at Microsoft's screen wondering.
- "TALON has no sign-out of its own here": the app has no sign-out of its own on this page.

**Button:** none.

**What it must not do, checked:** no name or address shown (none is read); no "try again"; no request or "ask an
admin"; no button.

## Page 2: "Microsoft did not answer" (§5.2)

**Heading:** Microsoft hasn't answered yet
- Carries: the app could not find out who he is *yet*, never that he is not allowed. "Yet" is the word that does it.

**Line 1:** TALON asked Microsoft who is signed in and has had no answer. That's usually a slow connection. TALON hadn't opened yet, so nothing is lost.
- "TALON asked Microsoft who is signed in and has had no answer": what happened.
- "That's usually a slow connection.": the likely cause.
- "TALON hadn't opened yet, so nothing is lost.": nothing was opened, so nothing is lost.

**Line 2:** Retry asks again. If Microsoft still doesn't answer, close the app and open it again.
- "Retry asks again.": what the button does.
- "If Microsoft still doesn't answer, close the app and open it again.": the one step that restarts the conversation
  with the player (§0), for when Retry keeps failing.

**Button:** Retry
- The same word as the app's other Retry buttons (the "Not saved" band, the failed-download card): one name, one thing.

**Busy (pressed, waiting up to 10 s):** Asking Microsoft…
- The button cannot be pressed while it waits (drawn as a disabled button). Its words say it is working, in the shape
  of the app's "Saving…".

## Q1 option B: the line under the claw (§8)

**Line, after about 3 s:** Asking Microsoft who's signed in…
- Carries: the app is waiting on Microsoft, not stuck. Same family as the existing "Still loading…" (same rule: 13px,
  grey, 18px under the claw) and as page 2's busy button ("Asking Microsoft…"). Fits one line at his iPhone's width.

## Q2 option A: the suspended screen without Sign out (§5.3)

No new words. As built: "Your access is suspended", "Signed in as us", "Ask an admin to enable it when you're back." —
Sign out hidden.

---

## Alternatives weighed

- **Page 1 heading.** "Not on the list" alone (his exact words, but with no subject it reads as a label) · "This
  Microsoft account isn't on TALON's list" (complete but long for a heading on a phone, and says TALON and Microsoft
  twice with line 1) · "You don't have access" (reads as a permissions fault, and the database-era app answers that
  with "Request access", which this page must not offer). Chose "This account isn't on the list": his words, a subject,
  one line on the phone.
- **Page 1, "nothing to press".** The screen already shows no button, so on the guide's delete test 1 this could go;
  kept because §5.1 names it as a fact the page must carry, and it stops a person hunting for a control. Fable may cut
  it; if cut, line 1 becomes "…on its list, and waiting won't change that." (no fact lost but that one).
- **Page 1, "TALON has no sign-out of its own here".** Weighed folding it into one sentence with a colon ("TALON has no
  sign-out here: use Microsoft's at the top of the screen") — the guide puts an instruction in its own sentence after
  a fact, and the instruction is the thing he must do, so it leads. Kept as the last sentence because it answers
  "why not a Sign out button like the other screens".
- **Page 1, "trial".** The word is left off the screen: the app's words read as the finished product (25 Aug 26), and
  "on its list" says the same thing without it.
- **Page 2 heading.** "Microsoft didn't answer" (§5.2's title; past and final, so it reads as a fault) · "Couldn't
  sign you in" (reads as refused, which §5.2 forbids) · "Waiting for Microsoft" (it is no longer waiting while the page
  shows). Chose "Microsoft hasn't answered yet".
- **Page 2, "nothing is lost".** "Nothing was opened, so nothing is lost" (§5.2's own words) leaves "opened" without
  a thing; "TALON hadn't opened yet" names it.
- **Page 2, the last step.** "Close TALON and open it again" weighed against "close the app": in the player the person
  closes the app the player is showing, so "the app" is what he would say; TALON is named twice already.
- **Busy words.** "Retrying…" (repeats the button), "Checking…" (checking what?), "Asking Microsoft…" (chosen: says
  who is being asked, matches line 2's "asks again").
- **Q1 line.** "Checking with Microsoft…" weighed; "Asking Microsoft who's signed in…" chosen to match page 2's first
  line, so the wait and the page that may follow it speak alike.
- No long dash anywhere in the four pages' words; "you", never "we"; Retry starts with its verb.

## Unsure, or for the builder and Fable

1. **"At the top of the screen."** The design says the player's own header carries Microsoft's sign-out. Not checked
   on his iPhone: if he opens the trial in the Power Apps mobile app rather than Safari, the sign-out may sit in a menu,
   not at the top. Check on his device before the words are final; the line may need "in Microsoft's menu".
2. **The busy Retry looks the same as the pressable one** (`p2-busy-phone.png`): the app's sign-in button has no
   "disabled" look, and a new stylesheet rule would change the normal build. Only its words change. If he wants it
   dimmed too, that is a style set on the button inside the Power-Apps-only page, not a new rule; drawn as built here.
3. **A taller foot on the cards without a button.** Page 1 and Q2's option A end on a paragraph whose bottom margin
   (16px) sits on top of the card's own padding, so the card's foot is visibly deeper than its top (see `p1-phone.png`,
   `q2-a-phone.png`). Fixing it means a style on the last line of the Power-Apps-only page, not a new rule; left as the
   existing classes draw it, for his look.
4. **"Signed in as us"** on the suspended screen: in the trial the line shows the demo account's sign-in name ("us" for
   Ranger, "ad" for Saber), never his Microsoft address, by the design's §2. It reads oddly to him; the design keeps it
   (§8, the third reading). Put to him with Q2.
5. **The "Training · Availability / Leave & Ops Nexus" line.** The screen-design page says the access screens carry it;
   the built access screens do not (they show only the claw and "TALON"), and the real suspended screen drawn here has
   none. The new pages follow the built access screens. A mismatch between the rulings page and the app, filed for the
   builder to settle, not changed here.
6. **The failed-save / "Not kept" band** (§5's both pages carry it) is not drawn: it shows only when a save fails or the
   browser keeps nothing. In the player it may well be up from the first moment (the frame may keep nothing); a
   picture of that state is worth adding once the trial shows whether it is.
7. **Keyboard:** page 2's Retry is the page's only control; it should take the keyboard on arrival and get it back when
   the page returns after a Retry, as the failed-download card's Retry does (D1636). Page 1 has no control.
