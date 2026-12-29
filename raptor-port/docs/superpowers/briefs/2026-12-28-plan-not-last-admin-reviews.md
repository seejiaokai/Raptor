# The two reviews of the "no admin" mock-up he asked for (chat 632, 28 Dec 26)

His words: "Fable and astra could u review the mock up to see if it makes sense". Two fresh readers, blind to each other, the same order, high thinking: Fable 5.2 and GPT-6.3 Astra. Each report is whole, as handed back. What the chat made of them: `2026-12-28-plan-not-last-admin-drawing.md`, "Version 2".

## Fable

DOES NOT MAKE SENSE as it stands: the page is built around the day Ranger (142's admin) stops holding Plan of 150, but the real matter, as the owner's third message says, is that 150 has no admin of its own until a master admin makes one, and the page never shows or asks about that.

**PART 1**

**a. The real problem.** A new squadron has no admin of its own from the day it is made, and nothing reminds the master admin to make one. It is mild and rare: nothing is lost and nobody is locked out.
- **With a Plan holder only:** Ranger (142's admin) does everything in 150, adding members included (`units-model.ts` 445-453, D2201). He cannot make an admin of 150, give or end Plan of it, or change a 150 admin's sign-in (`units-model.ts` 480; `accounts.ts` 567-581).
- **With neither:** nobody plans, publishes or adds people for 150 except a master admin. I did not check in the code that 150's members can still sign in.
- **A master admin alone:** Saber (master admin) is an admin of every squadron (`units-model.ts` 443), so he can make 150's admin, give Plan and add people (`units-model.ts` 479). The app never loses its last admin (`lastadmin.ts` 45).
- **So when Ranger goes,** 150 loses its day-to-day caretaker, not anyone who could make an admin. That is the owner's second message, and he is right.

**b. Sentences that are untrue or point the wrong way.**
- **"150 now has no admin"** (title, every note, the bell line). "Now" says it had one, and by his ruling Ranger never was one, which is what confused him. I would write: "Saved. Nobody plans 150 now. Only a master admin can make its admin." The app's own row already says "also plans 150".
- **"150 has an admin again · Hunter"** (the last bell picture). This is untrue under D4639: Hunter (142's admin) only switched a Plan holder back on. A master admin reading it would think the job is done.
- **"Hunter can also put it right by pressing Enable."** The same fault: a Plan holder returning is not 150 having an admin.
- **"Saber (master admin) can, and he doesn't know."** He has known since he made 150 that it has no admin of its own. What he doesn't know is that nobody plans it any more.
- **Missed by the page:** the "+ New squadron" form today says "Ranger gets Plan of 150, full access to it, so 150 starts with an admin." (`squadrons-model.ts` 101). That is the opposite of his ruling. I would write: "Ranger gets Plan of 150, full access to it. 150 has no admin of its own until you make one on its Admin → Users."
- **The readings at the foot:** two are about moving a man between squadrons, which nobody can do today, so they should not be put to him now.

**c. The pictures.**
- **Picture 1** (today's refusal): fine. One device is enough.
- **Picture 2:** true to the app but unclear, which is why he asked. It shows only Ranger's row reading "Member" and the note. Nothing shows that Hunter (142's admin) is signed in, that Ranger held Plan of 150 a moment before, or what 150 is. It needs the row before ("Admin · also plans 150") beside the row after.
- **Picture 3:** near-copy of 2. Words alone would do.
- **Picture 4** (the Undo): not needed. It can only happen after 150 was already left with nobody.
- **Pictures 5a and 5b** (the posting): the most lifelike case. Keep them, with new words.
- **The four bell pictures:** they belong to a question that should not be asked.
- **Missing:** every picture is 142's screen. None shows 150, or where Saber (master admin) makes its admin.

**d. Question 1 is the wrong question.** It asks about a bell line for the rare event. He should be asked:

"Saber (master admin) makes 150 and gives Ranger (142's admin) Plan of it. 150 has no admin of its own until Saber makes one. What reminds him?
- A (recommended): a standing line, '150 has no admin of its own yet.', on 150's row in Admin → Squadrons and at the top of 150's Admin → Users, until he makes one.
- B: the same, plus one bell line to master admins on the day nobody is left planning 150.
- C: only the note after a save."

**e. The right design.**
- **One standing line,** read from what is true now, not from an event. It shows from the day 150 is made until its first admin of its own.
  - On 150's Admin → Users, Saber (master admin) reads "150 has no admin of its own yet. Open a person and set Role to Admin."
  - Ranger (142's admin, Plan of 150) reads "… Only a master admin can make one."
  - On 150's row in Admin → Squadrons it adds "· nobody plans it" while that is so.
- **Why a standing line:** it is right after a Save, an Undo, a Redo and a posting that runs by itself, with no separate wording for each.
- **The "+ New squadron" line** is corrected as in b.
- **One short note to whoever makes the save,** the same sentence at every door (b's words). On the posting sheet: "Nobody plans 150 from Mon 4 Jan."
- **No bell.** Nothing is lost, the saver is told whom to tell, and the line covers the day a posting runs.
- **Cost:** a new line on two screens, drawn first. It changes the words he approved in D4639 and in D2306, so both need his yes.

**PART 2**

The chat's leaning is close to mine and far better than the page. It largely meets his third message. What is wrong or missing:
1. **The note repeats a standing fact.** "150 has no admin of its own" was just as true before the save, so Hunter (142's admin) cannot tell why it appears now, and Saber (master admin) reads the same words twice. The note should say what changed: nobody plans 150.
2. **The line only states.** It does not say how. Tapping 150's row on Admin → Squadrons opens its Place form (`SquadronsPanel.tsx` 284-290), so the line there must name 150's Admin → Users.
3. **Ranger is left out.** He is on 150's Admin → Users daily and knows when a member is ready, so he should read the line too, with who to ask.
4. **The "+ New squadron" line** still contradicts it one second earlier.
5. **Loose ends not addressed:** the posting sheet's words, the Undo and Redo notes, and dropping "has an admin again".
6. **The line does not show "nobody plans it".** With no bell, that is the only place a master admin can see it after a posting runs by itself.

Mine is the same design with those six gaps closed.

**Your recommendation**

Redraw the page around 150 itself: the standing line on 150's two screens, the corrected "+ New squadron" line, and one note in true words. Ask the question in d, with A recommended. Drop the bell pictures, picture 4 and the two readings about moving a man.

**Checked**
- `draw/page.txt` and the design brief.
- All twelve pictures 1 to 6d, and the whole-screen picture 2.
- The full rows of D4639, D2201, D2626, D2806, D2816, D2308, D4280, D2198, D3329, D2624 and D2250.
- The People & accounts page's D4639 lines.
- `lastadmin.ts` whole; `units-model.ts` 440-490; `accounts.ts` 530-600 and 642-665; `SquadronsPanel.tsx` whole; `squadrons-model.ts` 39-105; `UsersPanel.tsx` 112-126; `leavewar/sync.ts` 3222-3231.
- `cannot-happen-today.md` and the backlog's C10 item.

**Not checked**
- Nothing was run: no app and no tests.
- Whether the bell pictures place the squadron number as the built bell does, and whether "Admins" may stand as a bell line's title.
- That 150's members keep their sign-ins with no admin (taken from the rulings, not read in code).
- The other doors' words (Suspend, Archive, Delete) beyond the brief's table.

FIND 1 | NOT THE APP | the mock-up page `draw/page.txt` and its brief: "150 now has no admin" and "150 has an admin again · Hunter" treat a Plan holder as 150's admin | D4639: breaks it
FIND 2 | TODAY | Saber (master admin) ; Admin → Squadrons ; presses "+ New squadron", types 150, picks Ranger as first admin, reads "Ranger gets Plan of 150, full access to it, so 150 starts with an admin." | D4639: ruled, not built
FIND 3 | NOT THE APP | the mock-up page: every picture is 142's screen; none shows 150 or where a master admin makes its admin, and question 1 asks about the bell, not about that
FIND 4 | NOT THE APP | the mock-up page, "How I read your decision": two readings about moving a man between squadrons are put to him (NOT TODAY man-moved)
HIS TO DECIDE: the new words for the "+ New squadron" line (D2306's approved words now clash with D4639), and whether the note's approved words "150 now has no admin" change to "Nobody plans 150 now".

## Astra

**MAKES SENSE AFTER THESE CHANGES** - The save should go through, but the mock-up confuses losing someone who can run 150 with losing someone who can appoint its admins.

### Part 1

### a. What is the real problem?

150 already needs a master admin to appoint its first admin of its own. Ranger (142’s admin, with Plan of 150) can edit and publish 150’s schedule, manage its people, add members and change settings. He cannot make its admins, change their sign-ins or give someone else Plan. Losing him matters because **only master admins can then run 150**. Its members keep their existing access. Saber (master admin) can run 150 himself, add a new person straight in as an admin, promote an existing member or give another admin Plan. So this is a gap in day-to-day cover and independence. Nobody is locked out of fixing it.

*Evidence - `units-model.ts` 440–453, 472–481; `perms.ts` 137–147, 464–490; `accounts.ts` 1023–1045, 1441–1461; `useraccess-model.ts` 183–195. D2201, D2806, D3097.*

### b. Which words need changing?

- **“150 now has no admin.”** This suggests 150 just lost its own admin. It never had one. I would use **“Saved. Only master admins can now manage 150. A master admin can appoint its first admin.”**
- To a master admin, **“Saved. 150 has no admin of its own. Choose one on 150’s Admin → Users.”**
- **“150 will have no admin from Mon 4 Jan.”** Use **“From Mon 4 Jan, only master admins will be able to manage 150.”** Keep the appropriate next step.
- **“Hunter … can also put it right by pressing Enable.”** Say **“Enabling the account restores Plan. 150 still needs its own admin.”** (`accounts.ts` 875–891, 900–909; D2311, D2903.)
- **“150 has an admin again.”** Wrong after Enable if only Plan returns. It would need to say **“Someone can plan for 150 again.”** The earlier invitation to make an admin would still be relevant.

There is a bigger source of confusion. **+ New squadron** calls the person picked **“First admin”** and promises “full access to it, so 150 starts with an admin.” I would replace that label with **“Give Plan to”** and explain that a master admin appoints 150’s own admin separately. (`SquadronsPanel.tsx` 146–152; `squadrons-model.ts` 98–104.)

### c. The pictures

| Picture | Verdict |
|---|---|
| 1, today’s refusal | Keep. It clearly shows the problem being removed. |
| 2, making someone a member | Keep with a better introduction. Hunter (142’s admin) changes Ranger (142’s admin and 150’s only Plan holder) to Member. That automatically ends Plan. Neither could appoint 150’s admins. |
| 3, master admin’s save | Keep beside picture 1. Same action, different outcome. |
| 4, Undo | Correct in principle. Keep as a secondary example. |
| 5a–5b, posting | Keep. This is where the date matters. Correct the warning. |
| 6a–6d, bells | Drop from the recommended design. 6a overrides Show, 6b adds nothing, 6c demonstrates duplication, and 6d wrongly treats restored Plan as an appointment. |

The phone and desktop examples are readable. The missing picture is **the master admin actually appointing 150’s first admin**.

The new examples are staged. Another Plan holder was added to obtain successful saves in today’s app. The whole-screen 6a also has an older heading than its crop. Label the proposed results accordingly. (`draw.mjs` 2–4, 74–93; `draw-bell.mjs` 25–47.)

### d. Is question 1 right?

No. It starts with the alert instead of the job.

**1. When a master admin creates 150, should the app keep reminding master admins to appoint someone from 150 until they do, even while another squadron’s admin holds Plan?**

**Recommended A - Yes**, with a direct way to do it. B - Leave it to the save note alone.

### e. The right design

Show master admins the unfinished step from creation, on 150’s Squadrons row and at the top of its Users page. Offer **“Choose an admin”**, opening 150’s Users page with the existing options to add someone or change a member’s role.

Keep one passing note when the last usable Plan access disappears, including Undo and Redo, and the dated warning before posting. No extra bell. Keep existing Plan notifications and Show choices.

Use the same count of admins able to sign in everywhere. Restoring Plan never clears the appointment reminder. The first qualifying appointment starts protection.

This adds a small setup change and a shortcut, plus checks across the affected actions. It revises D2306’s wording, D2308’s label and D4639’s exact note. It preserves their underlying setup and protection rules. (`lastadmin.ts` 41–70; `units.ts` 254–276; `UsersPanel.tsx` 1390–1412, 3160–3178.)

### Part 2

The proposed alternative is much better. It answers your third message, but only partly.

- The standing line identifies unfinished setup without saying how to finish it.
- The revised save note omits what actually changed. It reads equally true before the save.
- A master admin who never opens either page can still miss the problem, particularly after an automatic posting. That is the genuine cost of no new bell.
- Making the Plan holder a master admin ends Plan too, yet he retains full access. Never suggest that person can no longer help. (`accounts.ts` 1049–1062; `units-model.ts` 443.)

My design has the same foundation, with clearer setup wording, an action and an explanation of lost cover.

### Your recommendation

Make appointing 150’s own admin the main story. Keep the save warning a secondary safeguard and leave the bell alone. Redraw the setup and appointment before building.

### Checked

The 28 December export, page, drawing brief, all 24 supplied images, relevant rulings, backlog, permissions, account changes, posting, Undo and bell rules.

**Rulings:** None recorded. This was an independent review.

**Not checked:** Running behaviour or device interactions. No app started, files changed or pushes made.
