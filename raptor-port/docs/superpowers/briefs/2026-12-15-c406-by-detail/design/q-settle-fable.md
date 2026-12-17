# A question for you, Fable — your own recommendation, for the owner (read only; answer in your final message, under 350 words, plain words, no code names)

Repo: the folder you are started in. The owner asks directly: "Fable, what do you recommend?" — he asked Astra too; you work blind to its answer

**The decision.** For the draft day's "N new" count, "A by detail" (his D4073): count the details someone else touched
since your bookmark. His 12 Dec ruling D3955 (narrowed 15 Dec by D4049) says: a place someone else changed that you then
change yourself, before seeing their change, is not new to you — only that exact detail; a place their change left still
counts. Example: Hex moves Tally from SODB to MASS BRIEF; before marking seen, Saber puts Viper into MASS BRIEF herself —
MASS BRIEF not new, SODB "1 new". Read the full rows: `grep -h '^| D3955 |' .claude/decisions-full/*.md` (and D4049, D4073).

**What the three blind reads of the design found** (`D:/raptor-work/406/design/read-astra.md`, `read-opus.md`,
`read-fable.md` — read them): five of the ways the heading could show nothing although the day changed come from this
settling rule — a Monday sign-off box settled by Saber signing Tuesday's; a meeting's start change settled by her changing
only its end; a wave renamed and made a night wave, settled by her typing the old name back; a meeting's date range
extended at one end, settled by her extending the other; notes made public, settled by her editing their words; also an
Undo that brings back a change after she set the detail.

**The choices.**
- A: drop the rule — her own later change settles nothing; MASS BRIEF shows "1 new" until she presses "Mark all as
  seen". One extra count on a place she just touched; nothing can go quiet.
- B: keep the rule, with careful fixes (exact detail, same day, every part of a line, not after an Undo of it).

Give: your recommendation (A or B) and why, as a user and as the builder; what a scheduler would notice day to day either
way; the risk left with each; and one sentence he can say back.
