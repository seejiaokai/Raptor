# Brief — revise the design and build plan for "A by detail", the draft day's "N new" count (his D4073, D4074)

You are a fresh Fable helper. By his D4070 (high-risk work) a fresh Fable writes the design and the build plan; GPT-6.3
Astra builds from them; Opus hosts. The first designer's session is gone; you revise its work. Read only in the repo;
change no repo file. Write three files in `D:/raptor-work/414/design/`: `design.md`, `build-plan.md`, `findings.md`. If
you are refused writing them, put all three whole in your final message. In your final message (either way) give a
10-line summary and every question you would put to the owner.

Repo: `D:/raptor-work/chats/Raptor/dazzling-thompson-eff239`, branch `claude/draft-count-handover-360` (pull request
965, not live). Use the shell's grep for a ruling's full row: `grep -h '^| D4074 |' .claude/decisions-full/*.md` (the
Grep tool hides long rows). Saved data is demo data cleared before the database step — a problem only in data already
stored is not a design concern (D56). A scheduler is always an admin (D785). Another helper may be editing the wording of
the rulings files while you read; their meaning is not changing.

## Read first, whole

The folder `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design/`:
- `design.md` and `build-plan.md` — the first design, and `brief.md`, the brief it was written to.
- `read-astra.md`, `read-opus.md`, `read-fable.md` — three blind reads of it, each verdict "build with the listed
  fixes"; `read-brief.md`, their brief.
- `q-settle.md`, `q-settle-astra.md`, `q-settle-fable.md` — the question on the settling rule, and two answers.

Then his rulings: the full rows of D4074 (new, 15 Dec 26), D4073, D4049, D3466, D3954, D3956, D3957, D3461, D3462, D118,
D4047, D172, D338, D109, D736; D3955 is replaced (in `DECISIONS-ARCHIVE.md`). The scheduler page
`.claude/rules/decisions/scheduler.md` lines ~478–495. The look-only rulings for this screen:
`grep -h 'Look only: \[DRAFT-COUNT-HANDOVER\]' .claude/decisions-full/*.md`. The backlog item: the
`### [DRAFT-COUNT-HANDOVER]` section of `OUTSTANDING.md` and its priority-list line.

## What changed since the first design — his D4074

Your own later change never settles someone else's change. Only "Mark all as seen" does. Example: Hex moves Tally from
SODB to MASS BRIEF; before marking seen, Saber puts Viper into MASS BRIEF herself — both MASS BRIEF and SODB still count,
the move once in the heading, until she presses "Mark all as seen". So drop §3.6 (settling) whole, and with it every
settle key, every "set by you" test and the need to tell an input's start from its end for settling. Your own put-back
adds nothing new of its own; their change still counts unless you had marked it seen.

## What to do

1. **Take every finding of the three reads.** For each finding (Astra 1–10 and its closing notes; Opus 1–11; Fable
   1–12 and its "Simpler" notes): change the design or plan to close it, or say why it no longer applies — a finding
   that exists only because of the settling rule drops with D4074 (the first reads say which: at least Opus 1 and 3,
   Fable 3 and 4; check each yourself). Where the reads disagree, pick one and say why. A reproduction beats a claim:
   where a finding says the app behaves a certain way, check it in the code before relying on it, and say what you
   checked.
2. **Fix the build order first** (Astra 9, Fable 1 and 2, Opus 5): every step must leave the branch building and its
   tests green; no step removes what a later step still needs; plan step 3.2 (the move pairing) must be buildable as
   written.
3. **Proofs.** §7 must still prove, in words, that no change is hidden and that "Mark all as seen" always clears the
   count — now without settling — and list, in §7.3, every case that reads one high or one low (never nothing), each
   with the ruling or reading it rests on.
4. **Nothing built ahead of his answer.** Where a choice waits on him (the "New to you" tab's number; four unseen
   signatures then a publish — 1 or 5), the design says what the build does until he answers (the switch OFF, as the
   first design's §3.7 and Opus 6 say) and how the answer is wired in.
5. **New history lines.** Changes that write no history line today (the red box, "Info only", a programme row's
   reorder, Auto sort, and any others you find) each get one. Name each line and what it records. Do NOT settle their
   words: write a placeholder in quotes; the host drafts the words and a fresh reviewer checks them before he sees them.
   Any line a person will see is new on screen, so mark it "needs his look first".
6. **Readings.** Keep §10 (each choice and the ruling it rests on) honest: anything not in his words is marked as your
   reading; list in §12 every reading the reads said he must be told (Fable 5 and 6, Opus 2 and 10 at least) as a plain
   question, one decision each, with a worked example (who does what, when, what the screen shows) and your
   recommendation.
7. **Cases and tests.** Update §11's cases and the plan's tests to match: every case D4074 changed (MASS BRIEF/SODB
   above among them), a test that a change is never hidden (Fable 7), the audit test of plan step 1 widened (Opus 8),
   the phone cost test covering the bookmark (Astra 10). Each test is written to fail before the build ("red first").
8. **Tests that still hold the old rule.** The build rewrites the tests and comments that hold D3955's behaviour —
   `changes-fresh.test.ts`, `draft-count-fresh.test.tsx`, two tests in `draft-count-fix4.test.tsx`, comments in
   `changesmodel.ts` (under `raptor-port/src`); the plan names each, and the step that rewrites it.

Keep the plain style of the first design: the app's own names, short sentences. Keep what the reads called sound
(lines only, addresses, folding, the bookmark) unless a finding requires otherwise.

## `findings.md`

A table: the read and its finding number, one line of what it said, and what you did — the section changed, or "drops
with D4074" with the reason, or "not taken" with the reason. No finding left out.
