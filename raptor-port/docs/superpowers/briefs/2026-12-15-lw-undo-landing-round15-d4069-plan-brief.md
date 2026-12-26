# Brief — update round 15's plan for his answers (a fresh Fable helper for chat 409)

You are a fresh Fable helper. The owner is not technical; the project's rules are in the files named below. You write
ONE file and change nothing else: `raptor-port/docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md`
(in the checkout `D:/raptor-work/chats/Raptor/dazzling-thompson-eff239`, branch `claude/msq-s1-guard-340`). No commit,
no other file, no app code. Your final message is your report (see the end) — it is saved from your transcript.

## The job
Round 15 of the Leave War's "Undo landing" fix ([LW-UNDO-LANDING-GAPS] in `OUTSTANDING.md`) has a plan that two blind
readers checked and you-the-role (a fresh Fable) revised: `raptor-port/docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4061-plan-revised.md`
(and the earlier `…-2026-12-14-…-d4036-plan-revised.md`, which stands for what the newer one does not change). Its §6
questions went to the owner on 15 Dec 26 and he answered all of them. His answers are rulings — read each full row:
`grep -h '^| D4069 |' .claude/decisions-full/*.md` and the same for D4090, D4091, D4092, D4093, D4094, D4096, D4097,
D4098 (and, for context, D4061, D4062, D4067, D4095, D4110).

Write the plan **as it now stands, whole** — one document the builder can build from without opening the older plans:
say at its head which earlier plan text it carries forward and which it replaces. What his answers change, at the least
(the previous chat's notes — check each against the rows, they are pointers, not the spec):
- §2 "The cut" becomes the whole refused day the new leave lands on (D4069), other days of that refused leave staying
  refused; a refused half and a new bid on the other half both stay (they never clash).
- Every door a request lands by replaces it (D4097 Q1 — a new bid, Move, a drag, a picked range, a bid widened, leave an
  admin places approved, leave filed on the Inputs page); a medical (ATT C) leaves the refused bid whole, Approve greyed
  where they overlap (D4097 Q2); the new request takes none of the refused bid's remarks or files (D4097 Q3 — the bid
  window carries them over today; say where that changes); one Undo restores it whole.
- A new bid that lands pending because the war cannot approve it (a Delete posting's date, a locked week…) still replaces
  it (D4090); one the war refuses at the door, never placed, clears nothing.
- The one-line note in the bid window before he bids (D4069) — its words and look come from a mock-up being drawn now
  for his approval (D4110, by another model): the plan states where the note's rules come from, that the build waits for
  his approved picture, and the cases the note must cover (including the ones with no note: a drag on the grid, a medical,
  a half that does not clash). It shares the amber line the below-zero warning uses today — say how both stand together.
- §5 case 4 and its two follow-ons: D4093 — Undo of deleting a refused bid is REFUSED where leave of his has since landed
  on that day, the newer leave staying, a line saying who filed it; his bell and the change history keep the refusal.
- What the grid, his leave list and "Changes" show after a replacement (D4098): only the new leave; one line in
  "Changes" for that day; never "deleted", "kind changed" or "bid taken away"; the line's exact words go to a fresh
  Fable at the build (the app's words rule), not drafted as final in the plan.
- Approvals: D4091 (a phone month button that loses its last request stays dimmed), D4092 and D4094 (Back after a new
  bid or a change on the grid: "All", the bid outlined and in view; a move to another period keeps the month), D4096
  ("Nothing pending in <period>." at once, with the links).
- §6 becomes what is answered (each answer one line, citing its ruling) and anything still to tell him or ask him — a
  new question only if his answers truly leave a case open; then say why, with your recommendation.

## How the plan must be shaped (his rules)
- Test first: every step names the failing tests written before its code, by file, and what each proves on screen.
- **For each task, say whether it gets a review during the build, and briefly why** — only a step that would be hard to
  undo or that the rest depends on gets one; the builder tests every task; a task marked "no" is done once its tests
  pass (D4054, D4082). The finished code gets the blind reads anyway (a different fresh Fable, a fresh Opus, a separate
  Astra session — D4067).
- The builder is GPT-6.3 Astra (D4067), hosted by an Opus chat: write so a careful builder who did not see this
  conversation builds it right. Name the files and places in the code (read them — `raptor-port/src/leavewar/` is the
  area); say what must NOT change.
- Step 1 (the approve door / landing rule) changes saved data and a permissions gate: it keeps its security read
  (D1411) — say so in the step.
- What is not a finding: a problem that lives only in data already stored, where the code is right going forward (D56)
  — the store is demo data.
- Plain, short sentences. Name things the way the app does on screen.

Read what you need — the files above, the Leave War rules page `.claude/rules/decisions/leave-war.md`, the code — and
decide how deep yourself (D4060). Do not read `HANDOFF.md`'s other chats' blocks or anything under `D:/raptor-work/`
except this brief.

## Your final message (your report)
1. The file you wrote.
2. What changed from the D4061 revised plan, section by section, in a short list.
3. Any case his answers leave open — with your recommendation — and any place where his rulings and the code disagree.
4. What you read and what you skipped.
