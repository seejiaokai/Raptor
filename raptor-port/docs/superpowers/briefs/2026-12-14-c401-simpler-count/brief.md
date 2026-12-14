# Brief — design a SIMPLER "N new" count (his D4029), chat 401, 14 Dec 26

You are a fresh Fable helper. Chat 401 (Opus) hosts this job; you draft the design — the hard thinking. Read-only:
do not edit, commit or run anything that writes in the repo. Work in the checkout
`D:/raptor-work/chats/Raptor/quizzical-haibt-9bb2a9` (branch `claude/draft-count-handover-360`). Write your design to
`D:/raptor-work/401/design/fable-design.md` if you can; if a file write is refused, put the whole design in your final
message.

## Who reads your design
The owner — a fighter squadron's scheduler, not technical. Chat 401 turns your design into one page for him with
pictures of the real app; Astra and a fresh Opus red-team it first, each blind. So: the reasoning may be technical
(for the red team), but every worked example and every question must be in the app's own words (the day's heading,
"N new", "N pending", the History button, the changes window, "Mark all as seen", Undo) — no code names.

## The problem
On each day's heading, a day not yet published shows "N new": other people's changes you have not seen. Four fix
rounds of the current count (it nets every "place" from "what you last knew" to "now" across the whole history) each
found new wrong cases in three blind reads: round 3 8, round 4 11. He ruled (D4029, his "B"): no fifth fix round; design
a SIMPLER count first and show him, with worked examples, what each of his rulings about the count would then read and
which cases read differently; he picks before any code. The idea put to him, as an example only: count the other
people's changes on that day you have not seen (a changes-window line not yet seen), a change and its exact put-back
cancelling. You are free to propose something better; say why.

Also new since the last design: D4028 — opening the changes window marks as seen, for you only, the changes it lists as
new, however it is opened, no button press. So "seen" is now cheap and frequent. Use that.

## Read first
- The scheduler rulings page, `.claude/rules/decisions/scheduler.md` §History and undo (line ~477 on) — the lines
  citing D170, D118, D172, D3461, D3462, D3466, D3501, D338, D3954–D3957, D3959, D3964, D4028, D4029, D3465.
- Each of those rulings' full rows: `grep -h '^| D3466 |' .claude/decisions-full/*.md` (the shell; the Grep tool hides
  a long row). His words are in the rows; the readings marked "the agent's" are not his.
- The current design: `raptor-port/docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md` (its §4 is a
  case table; its §7 the open points).
- The cases that kept breaking: `raptor-port/docs/superpowers/briefs/2026-12-13-c386-fix3-reads/{astra,opus,fable}.md`
  and `raptor-port/docs/superpowers/briefs/2026-12-14-c397-fix4-reads/{astra,opus,fable}.md`. Round 4's eleven, in
  short: (1) a rejected meeting moved to another day counts there with nothing listed to clear; (2) the sign-off boxes
  stored only for the loaded week; (3) a known line whose stored box equals the replay; (4) my own change and its
  put-back make an unseen signature stop counting; (5) an overseas duty rejected then put back under Unavailable reads
  "1 new"; (6) a line listed from another week filed under its own weekday in the window; (7) History's bubble on the
  row does not show that line; (8) the week's clock loses a person added while a shared meeting also gains a day; (9)
  delete + Undo of a rejected input reads "1 new"; (10) a remark on a leave approved on the Leave War counts on the
  wrong day four ways; (11) his own remark on a two-day meeting someone moved on a day — is the common day new?
- The code only as far as you need to judge what is simple to build: `raptor-port/src/ui/changesmodel.ts`
  (`chgDayCounts`, `isNewToMe`), `raptor-port/src/state/changes.ts`, `raptor-port/src/ui/ChangesWindow.tsx`,
  `raptor-port/src/engine/editlog.ts`.

## What to produce
1. **The rule in one plain sentence** he could say back, then the exact counting rule (for the builder and the red
   team): what is counted, on which day, when it stops counting, and what "cancels".
2. **Why it is simpler** — what it no longer needs (stored boxes, places, replays, …) and which of rounds 3–4's cases
   simply cannot happen under it, case by case; and which still can (be honest).
3. **His rulings, one by one** (D170, D118, D172, D3461, D3462, D3466, D3501, D338's parts, D3954, D3955, D3956,
   D3957, D3959, D3964, D4028): for each, what the heading reads under the new rule; SAME or DIFFERENT from what the
   ruling says today; for each DIFFERENT one a worked example — who did what (Saber is the reader, Hex the other
   scheduler, Ranger a member), on which day, what the heading shows today's way and the new way — and the ruling's
   line as it would have to read (a draft only; Astra writes the final rule words).
4. **"Mark all as seen"** — does the button stay now that opening the window counts as seen (D4028)? Recommend, with
   the case that decides it.
5. **The questions for him**, numbered, each: when it happens in real life (who, doing what, how often), the choices
   one line each, your recommendation first and why. One decision a question; none depending on another's answer.
6. **The cases a picture must show** — list each case that reads differently, with the exact steps to set it up on the
   running app (signed in as `ad`/`a` = Saber, admin; a second admin for Hex), so chat 401 can take the pictures.
7. **Risks and what you did not check.**

Keep it as short as the content allows. No size target; no filler.
