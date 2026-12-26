## 1. Can scrolling count as "seen"? Yes, it can be built. I recommend against it.

**How it would work:** a change counts as seen only when the changed item itself (not the day heading) is fully on screen for about two seconds, with the app in front and the screen not moving.

**What goes wrong:**
- **A removed item has nothing to scroll past.** A deleted line or a withdrawn amendment could never be "seen" this way, so a button is needed anyway.
- **On screen is not noticed.** 05:45 becoming 05:40 looks like any other time on a busy day. The app would clear it without the person knowing it was new.
- **Scrolling to somewhere else.** Passing Tuesday slowly on the way to Friday, or putting the phone down with the schedule open, clears things nobody read.
- **Handover.** Saber taking over from Hex needs "new" to mean "I have not dealt with this". If it clears itself, Saber cannot trust the count.
- **Saving.** Each mark saves to the database. A button saves once per tap. Scrolling would have to be held to one save per settled view, and would still save many times more, for something the person never chose to do. A failed save would raise a warning about an action they never took.

**Against his own reason:** he chose the button because "people might not have time to see all the changes". Scroll-to-seen is the same risk as "opening counts as seen": the app decides you read it. His reason still holds, so keep the button and make it obvious.

## 2. Three directions

**X. The button says what it does and carries the gold dot (my pick).** His idea and the host's A, with two changes. The button reads **Mark seen** instead of a bare ✓, and the gold dot sits at the front of the button. Tapping it opens the small "New on Tuesday" list with one button at its foot.

**Y. One joined capsule.** "2 new" and ✓ become two halves of one gold pill. It is compact, but two tap targets a few millimetres apart on a phone invite the wrong tap.

**Z. Swipe the count away, as Mail does.** Nothing on screen suggests the gesture, so it would need a standing instruction.

**Why X:**
- **A tick already means other things here.** It marks ORIG as signed, and it is on "✓ Done". A lone ✓ beside a day's name can read as "approve this day". The eye is taken by the look banner.
- **The gold dot already means "new to you" everywhere.** Putting it on the button tells the person, without a hint, that this button deals with the gold dots. When the dots go, the button goes with them.
- **The small list stays (A, not B).** It shows what is about to be cleared, and tapping outside clears nothing.
- **It suits a long list.** The button stays fixed at the foot, so with 30 changes the person can mark without scrolling. That matches his own reason.

## 3. How the person knows to tap it

- **On the row:** a gold dot, then **Mark seen**, directly right of the count. It shows only while something is new.
- **In the small list:** the heading **New on Tuesday**, the changes, then a button naming the number: **Mark 2 as seen**.
- **Hint:** none. The words do the job.
- **After the tap:** the list closes, the button and every gold dot for that day go, and "2 new" becomes the History clock ("12 pending" stays). No message. The change in the row is the confirmation.

## 4. Drawing spec for the mock-up builder

**The button**
- **Shape:** the History clock pill's height, corner, fill, outline and text colour.
- **Width:** wider than the clock pill, to hold the words. That is the one size I argue for.
- **Dot:** the existing gold "new" dot, same size, left of the words.
- **Gap:** the same gap from the count as today's ✓ drawing.
- **No new colour, no glow.**

**The small list**
- As drawn in A, with rows unchanged.
- The foot button is fixed and reads "Mark N as seen".
- With more rows than fit, the rows scroll and the button does not. Height is at most about 60% of the screen.

**States, each at 402 and 1229**
1. Tuesday draft: "2 new ▾", then "● Mark seen".
2. The same, with the small list open (2 rows).
3. After marking: the History clock alone.
4. Monday published: "12 pending ▾", then "● Mark seen". Draw it twice:
   - (a) the dot moved off the count into the button;
   - (b) the dot kept on the count as well.
5. Monday after marking: "12 pending ▾", no dot, no button.
6. Long list: 14 new, rows scrolling, button fixed.
7. Fit proof at 402: the widest case, "112 pending" with the button, beside "Live working copy" and the i button, on one row. If it does not fit, draw the phone's shorter word, "● Seen", same pill, and show both.

**Motion**
- The small list opens as the app's other small menus do.
- On marking, the button and dots fade over about 150 ms; instantly for people who have asked for less motion.
- Nothing pulses.

## For the host

- **D4047 stands.** Nothing marks without a press, and tap-outside marks nothing.
- **State 4(a) changes his S10 answer** (the dot beside "pending"). Put (a) against (b) to him. I prefer (a): one dot, on the thing that clears it, and it saves about 12 px at 402.
- **The 402 fit is unproven.** I estimated "Mark seen" from the pictures (about 95 px free on a pending day). State 7 is the proof.
- **"Marked seen · Undo" message:** I left it out, because the list-first step is the safeguard. Check his rulings on Undo and on notes before anyone adds one.
- **Design rulings respected:** one mark one look (the gold dot only), no glow, pill height unchanged, controls one row, no hint text.
- **Not read:** the design guide (`design-practices.md`) and the page's full text. I read the pictures, the D4047 row and the screen-design rulings page only.
