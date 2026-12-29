# The sitting notes for the first look — [DB-LIMITS-TEST] (chat 497, 20 Dec 26)

For part one of his sitting (plan v3, §11 and §13.8). They fit the code after fix round 5 and replace every earlier draft
(round 4's revision §5, `partB-report.md`'s, and fix round 5's design §6 — its note 8 on the letter was wrong). Put to him before the sitting.

## What he sees and what he does

A command ends with one or more result lines. A result line begins `DONE`, `STOPPED` or `FAILED`. (The line asking him to
complete a step and press Enter is not one.)

| What he sees | What he does |
|---|---|
| One line, `DONE` | Go on to the next step |
| One line that ends "run the same command with --signin" | Run exactly that. It is shown only when nothing else was found |
| One line, `STOPPED INTERRUPTED`, and he closed that window himself | Run the same command again |
| The same, and he did not close it | Stop and tell the agent |
| Any other single line | Stop and tell the agent |
| Two or more result lines, or any line that begins `FAILED`, first or last | Stop and tell the agent all the lines, even if one of them looks familiar |

- **Close a window only while a command waits for Enter.** Closing one while a page loads can trip the safety stop. If he has just
  closed one, he says so.
- **Nothing is repeated after a `FAILED` line until the agent has checked what was saved:** a stop can come just before or just after a save.
- **A used approval stays used.** If another is needed, a fresh one is made.

## For the agent

- **First step of the sitting:** run `limits-approved.test.mjs` on the sitting's own files (112 of 112). Nothing else ties the files on disk to
  the approved table.
- **Never rely on the letter of a `STOPPED INTERNAL` line.** It names the window only when that window failed to open and another window had
  already closed or tripped; otherwise it is the command's own letter, even beside a second line.
- A trip found while a refused command closes prints its `FAILED` line above the stop; after a finished command, below `DONE`.
- `FAILED UNROUTED` right after he closed a window during a page load is a correct stop, not a fault.
- `INTERRUPTED` alone can hide a browser closing sentence met in another, open window; a repeat shows a real fault by itself.
- A `FAILED` line can stand beside work that was saved. Read the record before any repeat.

## The two small faults left, by his word (D4310, D4320)

All six faults of round 4's reads are fixed. What is left, none of it changing what he does:
1. In a rare case the second line names the wrong window (a window fails to open, then the safety stop trips while the others close). He stops
   and tells either way; nothing is saved.
2. If he closes one window just as another, still open, has trouble of its own, only his close is shown. Running the command again shows the
   other trouble if it is real.
**He was shown both on 20 Dec 26 and said "leave both" (D4320).** They are looked at again before anything is made or deleted (D4310).
