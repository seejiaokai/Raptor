# Two questions for him — [DB-LIMITS-TEST] (chat 565, 24 Dec 26)

**HE ANSWERED BOTH, 24 Dec 26, morning, to chat 565:** *"yes to both, with Fable's three additions"* - to "1A: the safety stop may be changed to check your three test accounts, until 6 Feb. 2A: I make the three practice tables by instructions from your test window", Fable's three additions put to him before it (below). The tables' own yes (section 6 of their design) is still asked apart, as he was told. The rules: D4522 (question 1), D4523 (question 2), D4524 (the kit), D4525 (the full test on another trial account).

**The two do not depend on each other.** Reviewed by a fresh Opus, every point of its review taken (D4337). Behind question 1: `raptor-port/docs/superpowers/plans/2026-12-24-db-limits-parked-commands-design.md` and its build order. Behind question 2: the tables check (`raptor-port/docs/superpowers/briefs/2026-12-24-db-limits-tables-check.md`), a design for repairing our side of the kit and its two blind reads (private, `D:/raptor-work/565/kit-design.md`, `reads/out/kit-fable.md`, `kit-opus.md`). *If he asks what the checkers think:* the Fable says A; the Opus calls the kit's way safe once four serious points of the repair plan are fixed; the repair plan's own writer recommended the kit.

**Beside both:** he can extend the test environment himself, once, from about 31 December. Without that, everything has to fit between 27 December and about 7 January.

**His words, 24 Dec, early morning, after both questions were put to him:** *"The permission should be extended for a month right"*. Not yet an answer to either question. The agent's reading, told to him: question 1's permission should last as long as the extended test environment, to the end of 6 Feb 27 (the original end, about 7 Jan, and 30 days), not 7 Jan. The end below is changed to that; his yes to question 1 settles it. **When he says yes, the same date goes into** both designs and both build orders (each says "7 Jan 27"; the tables' own yes is still asked apart). The accounts' design also says the third account's mailbox licence ends about 7 Jan: wrong, it is 8 Feb 27.

**His words, 24 Dec, morning, later in the same round (now D4525):** after asking whether way A could also build the real tables and be passed to his IT side, *"Actually my intent is to build what we tested, like fully in a test environment eventually. Which I'll sign up another trial account. Then pass something which idk what u call it a script or json file to my IT guy on the tables. Im not technical, u could advise"*.

What is new in it: the full test before the handover goes on **another trial account he will sign up for**, not today's test account (it touches D1749 and D4311, which say "his own test account"). The rest is what stands: the file is the `tables.json` in the IT side's format, which they build from exactly (their answers of 7, 8 and 10 Nov 26). Told to him: sign up only when the app is finished, because a trial runs out; not checked, whether Microsoft gives him a second trial.

**A fresh Fable's view, asked by him the same morning:** A for the practice tables (about 80% sure), the kit for the real ones, yes to question 1. It adds: ask the IT side now whether the kit's table making has been run for real; if not, a small run of the kit alone about 25 Jan, his yes first; a column-by-column form of A's instructions read in the same round; "extend the environment, about 31 Dec" a dated step of his. All three additions were put to him with both questions.

## Question 1

**May I change the test's safety stop so that it can check your three test accounts?** (The safety stop is the part of the test that blocks everything it has not been told to allow.)

*First,* you make the third account: about 20 minutes, plus a wait for its mailbox. The steps are ready.

*What happens then.* In one sitting of about 30 minutes (a guess) you sign in four times, in the same closed-off window as on 23 Dec:
1. as the test admin;
2. as the test admin again, after you have added the third account to the test environment;
3. as the member;
4. as the third account.

Each time, the test asks the database who is signed in. In the admin's window it also asks which environment this is, and for the list of users. It only reads.

Outside this window you also set up two-step sign-in for the third account and the member, and add the third account on Microsoft's admin page, with Microsoft's standard "Basic User" role.

*Before it is used,* all four checkers read the change. Astra is back on 27 Dec, so the sitting comes after that.

*What becomes looser:*
- **Four sign-ins instead of one.** If a run stops, repeating it is one more. The agent clears each sign-in from your PC afterwards.
- **The extra Microsoft server you approved** now also passes on the member's and the third account's sign-in.
- **The test keeps some details** in its private folder on your PC, never in the project: the accounts' ids and sign-in names, the third account's email, which database it is, and a count and coded fingerprint of the users.
- **The program alone decides that the accounts are right,** by comparing the database's answers with your private file. No second chat approves it, and the Session details box is not used.
- **A mistake can be put right.** If you typed a value wrongly, or the list changed and you say that is fine, the accounts can be recorded again, as long as the test has made nothing at Microsoft. Only the third account's email is brought up to date without asking you.
- **Blank names are let through** for everyone except your three accounts. The program cannot tell whether such a user is Microsoft's own or a person.

*One thing to watch.* Signing in can itself add that account to the environment, or switch it back on. The safety stop cannot prevent this. So in each window, sign in only as the account it names.

*It ends* when the last of these sign-ins is done, or at the end of 6 Feb 27, whichever comes first (first put to him as 7 Jan 27).

*Still not allowed:* any other server or question; any Power Apps page; making, changing or deleting anything at Microsoft through the test; your work account; the hosting trial's app; every later step, until you have seen its design and said yes.

- **A (recommended): yes.** Nothing can be tested with three people until the test knows for certain which account is which.
- **B: no, or change something first.** Nothing changes on your account. The test stops here until we agree another way, because every later step needs these accounts checked.

## Question 2. How should the three practice tables be made?

*When:* once, after your three test accounts are checked. The tables hold only made-up rows and are removed at the end.

*Why I ask again:* on 14 December you twice chose your IT side's kit over a way much like A, because it copies the real database step. We have now found that our own program around the kit cannot run it, and the repair plan has four serious faults to fix.

**A (recommended): I send Microsoft's published instructions from your signed-in test window.** You chose this for the practice roles, the Teams flow, the made-up rows and the removal.
- About 10 minutes of yours: one sign-in, as the test admin.
- About 17 hours to build.
- The safety stop checks each instruction before it goes: eight to make the tables, five to remove them.
- *You lose:* this test won't show whether the kit works. You would find out at the database step, before anything goes to your IT side.
- *Not certain:* we have never made a table this way. If Microsoft refuses, I stop and ask you.

**B: your IT side's kit, as you chose.**
- You learn now whether it works.
- About 20 minutes: two sign-ins in the test window, and at least one in Windows' own box, which may also show your work account.
- About 23 hours to build. Microsoft's building tools are downloaded into the test's folder.
- The safety stop cannot see the kit working. It only compares before and after.
- *Not certain:* its makers have never run this part live. If its sign-in is refused, nothing is made and we come back to A.

*Either way:* the times are guesses. Your answer only picks the way. I will show you what becomes looser in the safety stop and ask for your yes before building. If Microsoft refuses a removal, you may have to clear up by hand.

**Why A:** less of your time, and the safety stop sees every instruction.

## Found out by ourselves, 24 Dec 26, afternoon (chat 579)

**His words,** after the agent gave him four questions for his IT side and asked whether the practice Teams message on his test account may get buttons and a follow-up question: *"Let's find out all these ourselves?"* The agent's reading, told to him: he does not want his IT side asked what we can find out; and yes, the practice try gets the buttons and a second question, on his test account. **To be written as a ruling by the next chat** (Opus writes, a fresh Opus checks, D4349): it touches D4524 (his IT side is asked), D3402 (the practice Teams message) and D3364 (his work environment: looked at by his own clicks only).

1. **Has the kit's table making been run for real? No,** by the kit's own guide in the copy on his PC (its README, "What has and has not been tested", and its AI guide): making tables, roles and the self-tests were not yet run against a live database; the code is copied from a working app of theirs and made general. A later version may say otherwise. So D4524's small run of the kit, around 25 Jan, is offered to him.
2. **Can it make a column that numbers itself? No.** Its table maker knows yes/no, whole number, decimal, date, date and time, long text, choice, a link and plain text, and nothing in it names a self-numbering column.
3. **Which Microsoft cloud? The normal one:** the address of his work Copilot Studio page is the commercial one on Microsoft's page of addresses (https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-licensing-gcc). So the Teams flow bot exists there.
4. **Does Teams offer him the Workflows app? Yes,** by his own picture, 24 Dec: it opens on his work account, offers "Build from scratch", and lists one active workflow. Not shown by it: that a card with buttons that waits for an answer may be posted there, or that such a flow may write to Dataverse.
5. **Do his workplace's connector rules allow Copilot Studio? Yes, in its general rule set** (his pictures, 24 Dec): 43 connectors stand together in the Business group, none in Non-business, 1,842 are blocked, and a new one is blocked by default. Seen in the Business group: Microsoft Dataverse (both), Microsoft Teams, Shifts for Teams, "When a Teams webhook request is received", Power Query Dataflows, Microsoft Copilot Studio, and in Copilot Studio its Teams and M365 channel, Direct Line channels, SharePoint channel, and the knowledge sources SharePoint and OneDrive, public websites, documents. **So "only four are allowed" (D3387's background, and the backlog's [ASK-RAPTOR] and [TEAMS-CARD-BUTTONS]) is not so:** in early December only the four that bore on Raptor were written down, on purpose. D3387 itself stands: his test environment keeps the four, stricter than work; the practice Teams try needs none beyond them. **He had shown this page before** ("i thought we have done these before"): never ask him for it again without saying what is new.
6. **Not known:** whether that general rule set is the one over his own work environment (it covers all but 34 environments; it was changed on 15 Dec, after his first look); whether his workplace has Copilot Credits (the admin center, Licensing, Copilot Studio), wanted only when [ASK-RAPTOR] is designed.
