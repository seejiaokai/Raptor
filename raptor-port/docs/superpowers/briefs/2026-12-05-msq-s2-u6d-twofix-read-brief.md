# The narrow re-read of two one-line fixes to the question card's press-off (his D3225) — chat 270, 4 Dec 26

You are a fresh, blind reader of FINISHED code — his call of 4 Dec 26 ("270 yes"): one more read of the two one-line
fixes only. You have seen no walk, no handoff and no other reader's report of this build (the builder's handoff block,
the evidence sheet and the earlier read reports are taken out of your copy). Read only; change no file of the repo (a
test you write goes in your copy and is reported, never committed). Write your whole report to the file your prompt
names, its first line your model's name and that you read an exported copy of commit `726729628`.

**Your copy:** the folder your prompt names — an export of commit `726729628` on `claude/msq-s2-u6d-252` (no pictures).
The change to read: `READ-TWOFIX.patch` at the copy's top (`git diff f5daa150a 726729628 -- raptor-port/src`) — in
`raptor-port/src/ui/AskCard.tsx` two changes, and their tests (`src/ui/askcard-read-opus.test.tsx`, new; one case "A2"
added to `src/ui/askcard-reshape.test.tsx`). The plan the card was built on: `raptor-port/docs/superpowers/plans/2026-12-05-msq-s2-u6d-pressoff-reshape.md`
— read its §2 (the rules), §5 (the boundaries decided) and §9 (what the reads changed, the two fixes named last).
Tests run from `raptor-port/` (`npx vitest run src/ui/askcard` — 101 of 101 expected) where your copy can run them.

## What the card does (his D3225), and the two fixes

"A question card hanging from a control closes on a click or tap anywhere off it, as a menu does — as its Cancel,
nothing deleted or saved, the choice that raised it still picked; every question card alike." A press off the card is
swallowed (it presses nothing else); the keyboard's own menu (the Menu key, Shift+F10) is let through.

1. **The menu key repeating.** The key listener during a swallow set `menuKey = !e.repeat && (Menu key)`: a held Menu
   key's REPEAT cleared the note, so the menu still to come was eaten. Now `if (!e.repeat) menuKey = …` — a repeat
   changes nothing.
2. **Another pointer's let-go.** The page-wide tracker of the last primary press (used to tell the double-click that
   raised a card from a new press off it) stamped the press's let-go time on ANY pointer's `pointerup` or any click, so
   another pointer could renew it and a later tap be taken for the double-click's second half (eaten, the card left
   up). Now the press keeps its `pointerId`; only that pointer's own `pointerup` stamps `end`; a pointer's click only
   makes an already-let-go press "live" again, stamping nothing.

## The questions — about these two changes only

1. **Does each fix do what it says, in every shape?** For 1: a key held and repeating before its menu comes, after it
   comes, a different key's repeat, the menu key's repeat after another key, Shift+F10 held. For 2: a finger's tap whose
   click comes a turn after its up; a mouse; a pen; a non-primary finger's up; a primary pointer whose up never comes;
   a new primary press by another pointer; a click with no pointerup before it (a synthetic or keyboard-free click).
2. **Did either change break what worked on `f5daa150a`?** The tests there before pass unedited; look for a case they do
   not pin — "one double-click is one press" for a mouse and a finger; a card raised at the press's down, up or click;
   the input window's ✕ card (`InputWindow.tsx`, `useOffCard`'s other caller).
3. **Can the changed state outlive its moment or be fooled?** `menuKey`; `lastPress.id` and `end`; `live`.

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the code, and the fix,
  step by step. **Write it as a failing test first** (vitest + jsdom, as in `src/ui/askcard-reshape.test.tsx`), run it
  in your copy, and state the finding only once that test fails; name the file and paste the failing output. If your
  sandbox cannot run tests, write the test whole and mark it NOT RUN — the host runs it before the finding counts.
  jsdom has no layout and makes no real touch, double-click or context menu: say so where a claim rests on a real
  browser's behaviour.
- **Not findings:** the plan's §5 boundaries, decided and read (say only if the CODE does other than a boundary says);
  anything outside these two changes (name it in one line under "outside the brief", no more); a problem that lives
  only in data already stored while the code is right going forward (D56 — all stored data is demo data); a scheduler
  who is not an admin (D785); missing screen-reader words (D3071); the builder's reading that a press off the card
  landing on another control presses nothing.
- Then: what you looked at and found sound (explicit negatives, one line each against questions 1–3); what you could
  not check; a tidiness note on the changed lines only (a new responsibility in a busy file? a feature-only branch in a
  shared flow? a helper that already exists?) — filed, not fixed.
