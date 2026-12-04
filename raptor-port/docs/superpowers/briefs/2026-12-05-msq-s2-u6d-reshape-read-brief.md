# The reshape's code read — the question card's "a press off it is its Cancel" (his D3225) as built — chat 266, 4 Dec 26

You are a fresh, blind reader of FINISHED code. You have seen no walk, no handoff and no other reader's report of this
build (the builder's handoff block and the plan's two read reports are taken out of your copy). Read only; change no
file of the repo (a test you write goes in your copy and is reported, never committed). Write your whole report to the
file your prompt names, its first line your model's name and that you read an exported copy of commit `f5daa150a`.

**Your copy:** the folder your prompt names — an export of commit `f5daa150a` on `claude/msq-s2-u6d-252` (no pictures).
The change to read: `READ-RESHAPE.patch` at the copy's top (`git diff 3d994e76d f5daa150a -- raptor-port/src`):
`src/ui/AskCard.tsx` and the two new test files `src/ui/askcard-reshape.test.tsx`, `src/ui/askcard-reshape-opus.test.tsx`.
The plan it was built on, read it whole first: `raptor-port/docs/superpowers/plans/2026-12-05-msq-s2-u6d-pressoff-reshape.md`
(its §2 the rules, §4 what Chromium and WebKit were measured to send, §5 the boundaries decided, §9 what the plan's own
read changed). Tests run from `raptor-port/` (`npx vitest run src/ui/askcard` — 96 of 96 expected); `node_modules` is
linked in.

## What the card does (his D3225)

"A question card hanging from a control closes on a click or tap anywhere off it, as a menu does — as its Cancel, nothing
deleted or saved, the choice that raised it still picked; every question card alike." The builder's reading, not yet put
to him: a press off the card that lands on another control presses nothing; a quick second press after it is an ordinary
press. The keyboard is not a press off the card.

## The questions — about this change only

1. **Is the code the plan?** Each of §2's four rules, as changed by §9, line by line: anything the code does that the
   plan does not say, or the plan says and the code does not.
2. **Does each rule hold in every shape?** A mouse, a finger, a pen; left, right, middle and two buttons at once; a press
   let go outside the window or never; a press taken for a scroll; a second finger, lifted first or last; keys before,
   during and after, held and repeating; the keyboard's own click and its menu by either key; a card raised at the
   press's down, let-go or click, by a key, by a timer, through the store from a plain window listener; two cards up.
3. **Does it break a case that worked on `3d994e76d`?** The 68 tests there before are unedited and pass; look for a case
   they do not pin — the input window's own ✕ card (`InputWindow.tsx`, `useOffCard`'s other caller) among them.
4. **Can a piece of state outlive its moment or be fooled?** `menuKey`, `timer`, `restOff`, `lastPress`, `live` and its
   zero-delay timer, `raiser`, `twinChecked`.
5. Anything else in the patch that is wrong.

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the code, and the fix,
  step by step. **Write it as a failing test first** (vitest + jsdom, as in `src/ui/askcard-reshape.test.tsx`), run it in
  your copy, and state the finding only once that test fails; name the file and paste the failing output. If your sandbox
  cannot run tests, write the test whole and mark it NOT RUN — the host runs it before the finding counts. jsdom has no
  layout and makes no real touch, double-click or context menu: say so where a claim rests on a real browser's behaviour.
- **Not findings:** the plan's §5 boundaries, decided and read (say only if the CODE does other than a boundary says); a
  problem that lives only in data already stored while the code is right going forward (D56 — all stored data is demo
  data); a scheduler who is not an admin (D785); missing screen-reader words (D3071); the two readings above.
- Then: what you looked at and found sound (explicit negatives, one line each against questions 1–4); what you could not
  check; a tidiness note on the changed lines only (three questions: a new responsibility in a busy file? a
  feature-only branch in a shared flow? a helper that already exists?) — filed, not fixed.
