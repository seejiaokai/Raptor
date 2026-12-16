> **Renumbered after this was written (chat 440, 16 Dec 26):** the ruling called D4185 here is **D4188** — D4185 is chat 439's. The text below is kept as written.

# Write three rule sentences and the page wording for the owner's answers (chat 440, 16 Dec 26)

You are Astra, the writer of every line stating one of the owner's rulings (his D4037). Change no file. Give your whole
answer as your final message, starting with your model. Every rule written is concise and clear, in few words (D1987),
in ordinary letters (capitals only where a name or short form has them, D970), and changes nothing he said.

## What he answered (his exact words, 16 Dec 26, to chat 440): *"1B, 2A, accept list"*
He was answering the questions in
`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/questions-440-astra-wording.md` (your own wording —
read it whole: §2 the six very rare problems, §3 Questions 1 and 2). The work order behind them:
`…/planner-440-rewrite.md` §3 and §4 piece 4 (background only).

- **D4185 = Question 1, B.** Built whatever he answered: a walk or browser test waits while another chat is updating
  the shared record (saying so each minute, up to two hours) and keeps trying for a full minute when Windows refuses
  access. B: after that minute of continuous refusal, or at once if the record is damaged or cannot be used for lack
  of permission, it warns and goes ahead uncounted. Light jobs are unchanged.
- **D4186 = Question 2, A.** Once a heavy check is queued behind a walk, new short jobs (a build, one unit test file,
  an install) wait or are refused until the heavy check has run; it is an exception to his 13 Dec rule (D3994, D4000)
  that short light jobs are never queued behind a walk, which otherwise stands. How often it holds chats up is counted
  and B reconsidered if it costs useful time (the agents' reading, said in the question).
- **D4187 = accept the list.** For [PC-PLACES] step 4, the six very rare problems in §2 are accepted, not fixed (one,
  the walk's places held after Windows blocks their return, only once the host's test proves it as described).

## Write
1. **For each of D4185, D4186, D4187: the rule sentence** — the first bold sentence of the full row, which every chat
   loads: it states the rule on its own, at most 350 characters, no "|", its "don't", exception and scope first. For
   D4187 name the six by short plain labels or say "the six listed in the step-4 evidence sheet" — your choice, but it
   must stand on its own.
2. **The page wording.** These two lines state the booking rules today (read them in place):
   - `raptor-port/docs/how-we-work-when-needed.md` line 104 (the [PC-PLACES] line under §Order of work) — append one
     clause per ruling at its end, each ending with its number in brackets, e.g. `… [D4185]`; and where the line says
     "short light jobs … are counted but never queue behind a walk", add the exception so it cites D4186.
   - `.claude/rules/decisions/how-we-work.md` line 91 (the booked-places line under §Checking the running app) — it
     says short light jobs are "never queued behind a walk": give the replacement text for that phrase with D4186's
     exception, as short as possible (this page has a hard size limit).
   Give each as "replace: <exact old text>" / "with: <new text>", exact, so the host can apply it by string match.
3. **The two narrowing marks** for the full rows of D3994 and D4000, each in the form
   `**— NARROWED 16 Dec 26 BY D4186: <what changes, one clause>.**`

## Check
Every fact against his words and the questions he answered; flag anything you think he did not say.
