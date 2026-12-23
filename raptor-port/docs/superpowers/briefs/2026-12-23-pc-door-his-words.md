# The PC door: his words, 23 Dec 26 (the ruling D4430; backlog item [PC-DOOR])

**His question (23 Dec 26, about 11 am):** *"seems like all chats last night has lessons on what they can do better on optimizing the use of GitHub or the cloud and not wait. Could you take a look at them and see what can we fix? It seems like some of the chats are not following what we tell them to do. How can we enforce it? And how do we optimize the use of our resources instead of everything going to the PC and holding everything up?"*

**What was put to him, as it was worded** (six fixes; the question asked for 1, 2, 3 and 5):

1. **Make the guard refuse.** Test groups get the ready-made GitHub command instead of the PC. Small jobs run alongside others. Anything else must give a reason from a short list, such as "needs private files".
2. **Stop open-ended waiting.** After 5 minutes the wait ends and the chat is told where to go instead.
3. **Clear stuck tests automatically.** Chat 528 has written this fault up and suggests I fix it here.
4. Send single browser tests to GitHub (his yes already given in chat 536; who builds it to be agreed with that chat).
5. **Keep a record.** You'd get one morning summary of who used the PC, who waited and what should have gone elsewhere.
6. Have chat 528 try its 59 files on GitHub.

He was told the catch: "some checks will take a few minutes longer on GitHub than on a free PC, but they won't block the other chats", and that it goes live only on his "merge live".

**The question:** "Shall I build fixes 1, 2, 3 and 5 here as one job, with the guard refusing rather than only advising?"

**His answer:** *"Build the PC fixes"*

## What the night showed (measured from the PC's own lock history, 23 Dec 26, 02:14 to 11:00)

- One heavy check at a time held the whole PC for 342 of 526 minutes, 65%.
- 49% of that was the database limits test (74 holds, node test files and scripts of its own); 19% browser tests and pictures of one Leave War job; 12% groups of unit test files; 6% a group of unit files with a look; 6% the document check's self-test; 5% two builds held as heavy (one of them 17.5 minutes for a 2-minute build); 3% twelve single unit files held as heavy.
- Two jams: a stopped test's place blocked every heavy check for about 12 minutes; a browser that opened after its test had timed out, for about 25.
- The guard's refusal of a heavy check on a free PC named `gatelock.mjs exec` and not GitHub, and `exec` accepted any command.
- Waiting time was recorded nowhere.
- GitHub fills up as well: between 10 and 11 am its jobs waited 3 minutes at the median and 28 at the most; one full check is about 23 machines.

**Corrected since:** he was told chat 528 could try 59 files on GitHub. The sender takes only unit test files under `src/`, and chat 528's are `node --test` files under `scripts/`, so that needs a new route first (filed with fix 4's).
