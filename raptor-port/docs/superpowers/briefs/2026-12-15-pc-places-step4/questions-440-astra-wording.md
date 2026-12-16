# [PC-PLACES] step 4 — Astra's wording of the very-rare list and his two questions (D4038; chat 440, 16 Dec 26)

Astra's final message, copied whole from its report file (brief: `D:/raptor-work/440/plan-read/reword-brief.md`, read-only, gpt-6.3-astra, high). Put to him in chat 440 on 16 Dec 26.

**Model — Codex, GPT-6 (Astra reviewer), chat 440.**

## 2. Six very rare problems we propose to leave as they are

None of these can affect the app or its data. We don’t know how often they happen in everyday use.

1. **Two chats clear the same old booking at exactly the same time.** A third chat would have to look during that split second to mistake the PC for free and start alongside a heavy check. A test could run slowly or fail for no good reason and need repeating.

2. **A walk loses its booking just before its browsers finish closing.** Its booking must have reached it almost a minute late, and every attempt to renew it must then fail for 14 minutes in a row. A heavy check could start while the browsers are closing. The two could overlap for a few seconds or tens of seconds.

3. **A long install or build disappears from the count.** It must run for over 15 minutes, with every attempt to renew its booking failing for 15 minutes in a row. A heavy check could start alongside it. Both could run together for several minutes, until the install or build finishes. A test could slow down or fail and need repeating.

4. **A chat starts several browser tests together and is suddenly stopped while preparing the app.** This has to happen during the first minute, when the chat starts the tests directly. The app can carry on building while the PC appears free. Another job could overlap it for about a minute.

5. **The PC goes to sleep just as a chat books a small test or an install.** It has to sleep for over a minute, and the chat must then fail to confirm its booking in time. The job is refused but its place stays taken. A heavy check could wait up to 14 minutes longer.

6. **Windows prevents a walk from returning its places just as it ends.** The refusal has to last through the walk’s final attempts to return them. Other walks could wait up to 15 minutes for places that are already free.

**Items 2 and 3 are a little different from the very rare cases we described to you earlier.** Each needs minutes of continuous failure. One unlucky instant would not cause either.

**Do you accept leaving all six as they are?**

---

## 3. Two questions for you

### Question 1 — Should a walk ever start if your PC cannot count its browsers?

**When this happens**

A chat is about to walk the app or run a browser test. It cannot use the shared list that tells every chat what is running on your PC.

We have seen Windows refuse access for 2.65 seconds in testing. We don’t know how often a refusal lasts a minute or longer in everyday use.

**What we’re building whichever answer you give**

- If another chat is updating the list, the walk waits, reports the wait every minute and gives up after two hours.
- If Windows temporarily refuses access, the walk keeps trying for a full minute.

Your choice is what happens after that minute of continuous refusal, or immediately if the list is damaged or the chat has no permission to use it.

**An example**

Chat A (a walker) wants to start a 20-minute walk. The list is damaged. A warning appears and the walk starts without a booking.

The list starts working again. Ten minutes into the walk, Chat B (a builder) starts the full tests on your PC. It sees no walk booked, so both run together. A test could fail and need repeating.

> **A — Never start without a booking.**
>
> Tell the chat why it cannot start. It must try again once the list works.
>
> **Cost:** No walk can start on your PC while the list is broken. About **1 extra hour** of work, including changing four existing test cases.
>
> **Astra recommends A.** If other chats cannot see a walk, the booking system cannot keep heavy tests away from it.

> **B — Give a warning and let the walk start without a booking.**
>
> Keep the waiting rules above. If the problem persists or cannot be cured by waiting, let the walk go ahead.
>
> **Cost:** **No extra hours.** The walk can overlap a heavy check, as in the example.
>
> **The planner recommends B.** It keeps the simpler arrangement explained to you on 13 Dec. A problem with the booking list need not stop every walk on your PC.

**We recommend differently. Your call — A or B?**

---

### Question 2 — Should short jobs go ahead while a heavy check is waiting for a walk to finish?

**When this happens**

One chat is walking the app. Another needs to run heavy tests on your PC because it cannot use GitHub for that run. A chat then needs a quick build, a small test or an install.

With several chats working, this can happen on an ordinary day. We haven’t counted how often.

**An example**

- Chat A (a walker) has **20 minutes** left in its walk.
- Chat B (a tester) wants to run the full tests, which take about **12 minutes**. It waits for Chat A.
- Chat C (a builder) needs a **one-minute build**.

Under the arrangement already built, three things can happen.

- Chat C starts the usual way and is refused immediately. It is told to try again after Chat B finishes.
- Chat C starts another way and waits about **32 minutes** before its one-minute build can begin.
- If Chat A needs that build to finish its own walk, all three can get stuck waiting for each other until Chat B gives up after **two hours**.

> **A — Give the waiting heavy check priority.**
>
> Keep the arrangement above. Short jobs can run beside a walk until a heavy check joins the queue.
>
> **Cost:** **No extra hours.** The refusals and delays in the example remain.
>
> This makes an exception to your ruling of 13 Dec that short jobs should never queue behind a walk. We need your agreement to that exception.

> **B — Let short jobs through while the walk is still running.**
>
> Chat C can do its one-minute build. Once the last walk or browser test finishes, no more short jobs start. The heavy check waits for any already running to finish.
>
> **Cost:** About **1–2 extra hours** of work. Both the booking system and the check that allows a chat to start work need changing. Up to four short jobs can be running together, and an install can take much longer than expected, delaying the heavy check further.

**The planner and both reviewers recommend A for this release.** Heavy checks normally go to GitHub. B changes the most delicate part of the booking system, with only one round of reviews left. We would count how often A actually holds up your chats and reconsider B if it regularly costs useful time.

**Your call — A or B?**

---

## Notes for the planner

- **Question 1:** I added the list recovering before Chat B starts. A heavy check cannot start while it still cannot establish what is running. I also restored the immediate exception for damage or missing permission, which the shorter description of B omitted.
- **13 Dec:** The simpler arrangement was the agents’ choice explained to him. He authorised the measurement first. I would avoid saying he personally chose that particular arrangement.
- **Rare item 4:** I used “about a minute”. I found no enforced one-minute maximum on the remaining build.
- **Rare item 6:** The proposed test proving this case is still outstanding. The planner makes acceptance conditional on that proof.

No recommendation changed. No files changed or tests run.

**Rulings:** None this session.