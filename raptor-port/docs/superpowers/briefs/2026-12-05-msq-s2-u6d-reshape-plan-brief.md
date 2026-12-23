# The reshape's plan read — the question card's "a press off it is its Cancel" (his D3225) — chat 266, 4 Dec 26

You are a fresh, blind reader of a PLAN, before it is built. You have seen no walk, no handoff and no other reader's
report of this plan (the builder's handoff block is taken out of your copy). Read only; change no file of the repo (a
test you write goes in your copy and is reported, never committed). Write your whole report to the file your prompt
names, its first line your model's name and that you read an exported copy of commit `<sha in your prompt>`.

**Your copy:** the folder your prompt names — an export of `claude/msq-s2-u6d-252` (no walk pictures) with the plan's
TRIAL applied to `raptor-port/src/ui/AskCard.tsx` and the new test file `raptor-port/src/ui/askcard-reshape.test.tsx`
added, so you can run it. `RESHAPE.patch` at the copy's top is that trial against the commit;
`raptor-port/src/ui/AskCard.before.tsx.txt` is the file as it stands on the commit. Tests run from `raptor-port/`
(`npx vitest run src/ui/askcard`); `node_modules` is linked in.

**The plan:** `raptor-port/docs/superpowers/plans/2026-12-05-msq-s2-u6d-pressoff-reshape.md` — read it whole first. The
three earlier rounds' reports it answers are beside this brief (`…-fix-read-{astra,opus}.md`,
`…-fix2-read-{astra,opus}.md`); the rulings: `.claude/rules/decisions/design.md` §Menus, the keyboard and questions, and
D3225's full row (`grep -h '^| D3225 |' .claude/decisions-full/*.md`).

## What you are asked

Three rounds of reads each found new faults in the fixes to one mechanism. The plan replaces the mechanism's rules
instead of adding to them. Judge the SHAPE, then its code:

1. **Does each of the plan's four rules hold in every shape?** A mouse, a finger, a pen; a right and a middle button; a
   press let go outside the window; a press the browser takes for a scroll; a second finger, lifted first or last; keys
   of every kind before, during and after the press, auto-repeat included; the keyboard's own click and menu. The
   raising press: raised at the down, the let-go, the click, by Enter, Space or Delete, by a timer, through the store
   (the calendar's date raises "Delete <name> now?" from a window listener at the let-go, not a React handler).
2. **Does it break a case that works today?** Every case the 68 tests there before pin (all pass in the trial) and any
   they do not pin. `useEffect` became `useLayoutEffect` for the arming — is anything the worse for it?
3. **Can a rule be fooled, or a piece of state outlive its moment?** `live` and its zero-delay timer (rule 4): can a
   card caused by a press be drawn a turn later in a real browser under React 19 (then it only loses the double-click
   allowance — is that so?), or a card NOT caused by a press be drawn while a press is live? `menuKey`: can a pointer's
   own context menu follow the menu key with no eaten event between? The 400 ms end after the let-go: can the press's
   own click or context menu come later than that?
4. **The plan's §5 boundaries** — each is a choice, named. Say where you would choose otherwise and what that choice
   costs; a boundary is a finding only if it breaks his D3225 or loses or saves data in a way a person would meet.
5. **Is there a simpler shape still** that closes the same faults? Name it only with its rules and what it gives up.

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the plan's code, and the
  change to the plan, step by step. **Write it as a failing test first** (vitest + jsdom, as in
  `src/ui/askcard-reshape.test.tsx`), run it in your copy, and state the finding only once that test fails; name the
  file and paste the failing output. If your sandbox cannot run tests, write the test whole and mark it NOT RUN — the
  host runs it before the finding counts. jsdom has no layout and makes no real touch, double-click or context menu: say
  so where a claim rests on a real browser's behaviour (the plan's §4 lists what was measured in Chromium and WebKit).
- **Not findings:** a problem that lives only in data already stored while the code is right going forward (D56 — all
  stored data is demo data); a scheduler who is not an admin (D785); missing screen-reader words (D3071); the two
  readings not yet put to him (R1: a press off the card on another control presses nothing, a quick second press is an
  ordinary one) — judge the plan against them as they stand.
- Then: what you looked at and found sound (explicit negatives, one line each against questions 1–3); what you could not
  check; a tidiness note on the proposed lines only (three questions: a new responsibility in a busy file? a
  feature-only branch in a shared flow? a helper that already exists — `ui/lastpress.ts` keeps the control pressed
  last?) — filed, not fixed.
- End with one line: **BUILD AS PLANNED**, **BUILD WITH THE CHANGES ABOVE**, or **DO NOT BUILD — <the reason>**.
