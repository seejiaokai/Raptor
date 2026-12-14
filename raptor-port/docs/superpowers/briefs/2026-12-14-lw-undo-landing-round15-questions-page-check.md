# Check of the round 15 questions page

Verdict: the page is close, but it should not go to him as it stands. Four things would mislead him (faults 1–4); the rest are captions, marks and plain words. I changed no file in the page folder.

What I did: opened all 52 pictures and the film (cut into stills, 2 a second, and 15 a second around the slide and the Undo); read the page, the plan whole, `facts.json`, and the drawing scripts (`draw.mjs` in part, `kit.mjs`, `record.mjs`, `scene.mjs`, `lib.mjs`); read the app's code for the list's order, the date words, the refusal sentences and the empty-list words; ran the app once on port 4399 for Q9's move (server stopped after, by its port).

## Faults, ranked by how much they would mislead him

**1. Q9, step 2 (`q9-2.png`) — the journey shown cannot be done with a finger on a phone today.**
- I ran it at 402 wide: after Move and a tap on Thu 5 Mar, the Move's Confirm button sits wholly under the "Approvals · Back" bar. A real tap on it timed out and nothing moved. My picture: `D:/raptor-work/399/page-check/out/q9-c-picked.png`.
- The builder's script pressed Confirm through the page, not by a tap. The fault is already filed as [LW-SLIMBAR-HIDES-MOVE], but the page tells him nothing, and says this happens "now and then".
- Fix, add under Q9's steps: "Today, on a phone, this move cannot be finished: the Back bar covers the Move's Confirm button. That fault was found while drawing this and is filed. On a PC it works. The step 2 picture was made by pressing Confirm through the page."
- Fix the "when" line to: "When it happens: now and then, on a PC today (see the note below for a phone) — Saber has February picked, …".

**2. Q1, choice A — its cost is neither said nor shown; only B's is.**
- The note is fixed at the foot of the screen. On a list longer than the screen that is not scrolled to its end, it lies over whichever request is at the foot, buttons included, for as long as it stays. His real case, by the page's own "when" line, is a dozen in a sitting.
- `q1-A3.png` shows only the scrolled-to-the-end case, where nothing is covered.
- Fix: one new picture under A, "Drawn on the real app": the same 10-request list scrolled to its middle, the note up, the covered line marked. Caption: "Mid-list, the note lies over the request at the foot of the screen until it goes."
- Add under A's heading: "Cost: on a long list the note covers the request at the foot of the screen while it is up, except at the very end of the list."
- The PC part shows no long list either; say there that the same applies.

**3. Q6, choice A (`q6-opt1.png`, `q6-today.png`) — "greyed" is nearly invisible, and gives no reason on a phone.**
- Today's pressable Approve on a refused request is already drawn in grey words, because "Refused" is the lit button. The greyed one is only a little dimmer. Side by side: `D:/raptor-work/399/page-check/frames/q6cmp.png`.
- The drawing puts the reason only in the button's hover words, which a phone never shows. In the medical case the app's own "OML — Change it on the Inputs page" row explains it; here nothing does.
- Fix, add under A: "Cost: the greyed button looks only a little dimmer than today's, and on a phone nothing says why; on a PC the reason shows when the mouse rests on it."
- Fix `q6-opt1.png` caption to: "The refused LL's Approve greyed. Compare with Today: the difference is small, because this button is already grey-worded while Refused is lit."
- The yellow tags in `q6-today.png` and `q6-ref.png` cover the LL box and the "Placed Ranger · …" line. Redraw with the tag below the button row.
- The same two pictures show the grid behind at 27 Jan – 9 Feb, with no 10 Feb column in sight. Not wrong, but odd beside "Tue 10 Feb"; if redrawn, open the day the way a tap does.
- Add one sentence: "The same fix applies in the request's own window."

**4. `q2-part.png` caption — contradicts his own rule on posting out.**
- The caption says "Hex has been posted out on 19 Feb, so his leave on 20 Feb cannot be approved". In the app only a posting with the Delete outcome refuses leave; an ordinary posting out refuses none. The script did use Delete.
- Fix the caption opening to: "Hex is leaving for good (posted out with the Delete outcome) on 19 Feb, so his leave on 20 Feb cannot be approved."
- In the same picture Hex's dates ride up over the header rule and the three-line red reason is squeezed between box and buttons. That is the app's real drawing today, and a layout fault. Either add "(the cramped look of the reason is today's app)" or file it.

**5. Q3, step 3 — the example tap would leave Approvals.**
- "Then he taps something else (say, Blade's dates)": tapping dates opens the grid, so `q3-gone.png` (the list, note gone) is not what he would see.
- Fix step 3 to: "Then he taps something else on the page, or simply waits."
- B and C have no line of their own. Add under B: "Cost: with no tap, the note sits at the foot for as long as he reads the list." Under C: "Cost: 4 seconds can be short to read it and reach Undo; it goes even while he is reading."
- Missing fact; add to the steps: "If he decides another request while the note is up, the new note takes its place. Only the newest can be undone from the note; the top bar's Undo still steps back through the rest."

**6. `q10-A.png`, `q10-B.png`, `q2-all.png` — a dimmed "Feb" button stands in all three.**
- That is Q8's choice A. Under Q8 B it would be gone, so the pictures mix two questions.
- Fix, add to each caption: "(the dimmed Feb button is as under Q8's choice A)".

**7. Q10, choice A — its cost is not said.**
- The header already says "0 pending" directly above. By his standing rule, words that only repeat what the screen makes plain are put up for deletion.
- Fix, add under A: "Cost: the header above already says '0 pending'; this line says it a second time."

**8. `q9-B.png` — the yellow "Still February" tag covers the new "Mar" button the caption points to.**
- Redraw with the tag moved below the buttons.
- B has no cost line. Add: "Cost: the request he just moved is out of sight until he picks All or Mar."
- The plan's own B case (February's only request moved) is starker. Add: "Had it been February's only request, the list would say 'Nothing here for these dates.' while the header still counted it."

**9. The film, part 5 — the 10 Feb AM line wears the blue after-Undo outline while he approves it.**
- It comes from a second, unseen Undo between parts 4 and 5, which also jumps the count from 3 back to 4 with no step shown.
- Fix: re-record part 5 with the outline cleared, or add to the caption: "Before the last part the first approval is also undone, off film; the blue outline on the AM line is from that."

**10. The legend — it says marks are yellow, but red and green are used.**
- `q3-ignored.png` and the film use red circles for the ignored tap; the film script also draws a green one for a taken tap.
- Fix the legend sentence to: "Yellow outlines, yellow tags and the tap circles (yellow: a tap; red: a tap that is ignored) are marks for you, not part of the app."
- In the film I did not catch the taken tap's circle in part 3 at 15 stills a second. Check that it shows; if it does, add "green: a tap that is taken".

**11. Plain words.**
- "armed": used in "Already decided", Q7 B's heading, and the tags in `q7-2opt.png` ("Still armed") and `q7-1opt.png` ("Back to plain"). Fixes below; the two tags need a redraw to "Still asks for the second tap" and "Asks for both taps again".
- "chip": tag "June's chip" in `q8-1.png`; the page says "button". Redraw as "June's button".
- Lede: "Your idea, now being built" — it is not being built yet. Fix: "Your idea, about to be built".
- Footnote: "every request … was made through the app" overstates. The requests were placed by the app's own writer through a developer door, and the medical in `q6-ref.png` the same way. Fix: "every request was placed by the app's own writer, every decision made by a tap on the app, and every count checked on screen".

**12. Small.**
- Q7 has no "Today" box; today is B. Add a dashed "Today (this is B)" box with `q7-2opt.png`, as Q5 has.
- Q6 has no numbered steps. Add: "1. Saber refuses Ranger's LL on Tue 10 Feb. 2. Ranger asks for OL on the same day; it waits. 3. Saber opens that day on the grid."
- Q8 never says what today does. Add: "Today the button stays, because the decided line stays on the list."
- The scene shows Blade's Mon 16 – Wed 18 Feb as "1 day". It is the app's own count, but he may stop on it; a word in the scene caption would save a question.
- The film runs at true speed, and each caption is up about 2 seconds. Consider one second more of still before each tap.

## What checked out

- **Labels:** every "Real app" picture is the app as it is, marks aside; none shows something unbuilt.
- **Waiting lines only:** no drawn picture shows a decided line where the plan says only waiting lines show.
- **Counts:** header, tab number, "New" and "Approve all" agree in every picture I compared (3→2, tab 5→4, 6→5 in the 2027 period, 0 and 1 at the end).
- **Order in Q8 and Q9:** lines are in order of placing, then date. That is the app's real order.
- **The measured figures:** 56 px, 42 px, 78 px and 153 px match `facts.json` and the pictures.
- **§6's asks:** Q5 B's true cost, Q6's "two kinds of leave on the same hours", and Q4 as a film are all there.
- **Q6 and Q7 lettered A/B:** fine, and consistent with the rest.
- **Q9's today picture differing from the plan's wording:** fine, it is the true three-request case; fault 8 adds the plan's case in words.
- **The film:** shows the slide, the ignored tap, the later tap taken with the note saying PM, the twins in one place, Undo with the lines sliding down, and reduced motion with the ignored tap. It is mp4, H.264, 804×1748, 30 a second, 14 seconds, no sound, set to start playing before fully loaded, with `playsinline` and a poster — it should play on an iPhone.

## The adjusted words

**Q2 A (one decision)** — stands as drawn; it follows the app's own "Ranger's OL" pattern:
- `Approved Ranger’s LL · Thu 12 Feb`
- `Refused Ranger’s LL · Thu 12 Feb`
- `Approved Ranger’s LL · Tue 10 Feb AM` (no comma, though the PC list writes "Tue 10 Feb, AM" — shorter, and it matches the phone list)
- `Refused Blade’s OL · Mon 16 – Wed 18 Feb`

For the wording review after his choice: on a phone the list writes "12 Feb" with no weekday; a note using the list's own date words would be shorter. I did not change it, since nearly every picture carries the weekday form.

**Q2 B** — stands: `Ranger approved` / `Ranger refused`.

**After "Approve all"** — the app's word for these is "bid" ("Undid: a decision on a bid", "so the bid can’t be approved"):
- All through: `Approved 3 bids`
- Part success: `Approved 2 of 3 bids` — "of 3" tells him one did not go; the red reason is on its line.
- Adopting these means changing the Q2 text and redrawing the notes in `q2-all.png` and `q2-part.png`.

**Q10 A, the empty card** — the app says "pending", not "waiting": `Nothing pending in JAN - DEC 26.`

**Q6 B's reason** — in the app's own shape (code first, day without weekday, a colon): `OL is pending on 10 Feb: decide it first`

**"Already decided" block, lines to replace:**
- "A double tap on 'Approve all' approves nothing: the second tap must come at least 0.6 of a second after the first."
- "Once 'Approve all' has stopped asking for its second tap (because something it would approve changed), it starts again from the first tap."
- "Changing your mind: while the note is up, its Undo; after that, the top bar's Undo, or open that day on the grid, where one tap still changes it. A decided request is no longer on Approvals."
- "Redo: if you undo a decision, look at another period, then press Redo, Approvals goes back to that request's period. The request is decided again, so it is not on the list."

**Q7 B's heading:** "Still asks for the second tap after a look only".

**"When it happens" lines:** plain as they are, bar Q9's (fault 1).

Not checked:
- The page on a real iPhone, or as a published Artifact page; whether the film plays there, and whether its taken-tap circle shows.
- Today's behaviour behind Q5, Q7 and Q8 by running the app — taken from the builder's measurements and the pictures. I ran only Q9's move.
- That pressing the refused LL's Approve in Q6 really saves two kinds of leave on the same hours — taken from the plan and the builder's "can be pressed" measurement.
- The full rows of the rulings the brief names; I worked from the brief's summary and the loaded rules.
- The pictures against the wording of the Leave War rulings page; the PC note's placement beyond the three PC pictures; `draw.mjs` line by line for the pictures whose staging I did not question.
- Letter widths on his iPhone: the 360-wide pictures are from a PC's letters, as the page says.

Files of mine, all in `D:/raptor-work/399/page-check/`: `q9-move.mjs` (the Q9 check), `out/` (its four pictures), `frames/` (film stills and the Q6 side-by-side).
