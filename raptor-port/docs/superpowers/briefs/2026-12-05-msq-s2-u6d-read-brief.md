# The code read — his D3224 (a jump lets go of ticks hiding its whole group) and D3225 (a press off a question card is its Cancel) — chat 256, 4 Dec 26

You are a fresh, blind reader. You have seen no walk, no handoff and no other reader's report for this change. Read only;
change no file of the repo. Write your whole report to the file your prompt names, its first line your model's name.

**Your copy:** the folder your prompt names — an export of commit `8c8fdd37c` on `claude/msq-s2-u6d-252` (no walk
pictures, no walk notes). The change to read: `READ-U6D.patch` at the copy's top (`git diff 6a453b468 8c8fdd37c --
raptor-port/src`). Read the changed lines AND the code they work with: every caller of `AskCard` (`grep -rn "AskCard\b"
raptor-port/src`), the input window's own ✕ card in `InputWindow.tsx`, the Leave War's `Sheet.tsx` (its scrim, its
handle drag, its Escape), `FloatWindow.tsx` (the window's bar drag), and the jumps' code in `UsersJumps.tsx`,
`UsersPanel.tsx`, `usersfilter-model.ts`.

## What was built

1. **D3225 (3 Dec 26):** "A question card hanging from a control closes on a click or tap anywhere off it, as a menu does
   — as its Cancel, nothing deleted or saved, the choice that raised it still picked; every question card alike." The
   cards: the Leave War's posting delete ("Delete <name>?") on the one-day sheet, the drag sheet and the Posted out sheet
   (its Delete chip, and its date moved to today: "Delete <name> now?"); the input window's "Delete this input for all N
   people?", "Take yourself out of this input?", "Open the other input and lose them?", its ✕'s "Close it and lose
   them?"; the opened day's Delete-key card. Built in `AskCard.tsx` (`useOffCard`, `swallowRest`): a pointerdown off the
   card, caught on the window in the capture phase, answers the card's Cancel and the rest of that press (its up, the
   mouse events a touch makes, its click) is swallowed so nothing under it is pressed. The builder's reading, not yet put
   to him: a press off the card that lands on another control presses nothing; a quick second press after it is an
   ordinary press.
2. **D3224 (3 Dec 26):** Admin → a page other than Users (Squadrons, Display…) → one of the jumps under "Users" pressed:
   Filter ticks that hide EVERY person of the jumped-to group are let go (the group would otherwise open empty); ticks
   hiding nobody there stay. His D3169: the press opens Users at that group, the search cleared. The builder's reading,
   not yet put to him: ticks hiding only some of the group stay; a group with nobody in it keeps them; on Users itself a
   jump never touches them; one hiding tick lets go of every tick, as a bell tap's does (D3007).

The rulings, one line each: `.claude/rules/decisions/design.md` (D3225), `.claude/rules/decisions/people-accounts.md`
(D3224, D3169, D3007); their full rows by `grep -h '^| D3225 |' .claude/decisions-full/*.md`.

## The questions

- Does a press off any of the eight cards ever press, open, focus, drag, scroll-jump, select or save what lies under it —
  on a mouse, a finger, a pen, a second finger, a long press, a drag, a native scroll, a double press, a press held and
  let go outside the window? Does a press ON a card ever get eaten?
- Can the swallowing outlive its press and eat a LATER, separate press, key or click (a timer, a missing up, a press
  the browser took over, a card closed by something else meanwhile, two cards up at once, a card unmounted mid-press)?
- Does anything that worked before break: Escape on each card and on the sheet or window under it; the keyboard's
  Enter / Space on a card's buttons and on other controls; the Leave War sheet's scrim tap (close) and handle drag when
  no card is up; the input window's bar drag; the opened day's own clicks; a calendar opened from a date box (the date
  card is raised by a press on that calendar).
- D3224: a jump from each Admin page, with each single tick, with a tick and a search, with the squadron or view changed
  meanwhile, a phone's jump row; is "hides everyone" measured on the right list; can a jump drop ticks it should keep,
  or keep ticks that empty the group?

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the code, and the fix,
  step by step. **Write it as a failing test first** (vitest + jsdom, as in `src/ui/askcard-off-card.test.tsx`) and state
  it only once that test fails; name the file and paste the failing output. If you cannot run tests (read-only), write
  the test whole and mark it NOT RUN. jsdom has no layout and makes no real touch: say so where a claim rests on a real
  browser's behaviour.
- **Not findings:** a problem that lives only in data already stored while the code is right going forward (D56 — all
  stored data is demo data); a scheduler who is not an admin (D785 — a scheduler is always an admin); missing
  screen-reader words (D3071 — skipped everywhere by his ruling).
- Then: what you looked at and found sound (explicit negatives); what you could not check; a tidiness note on the changed
  lines only (three questions: a new responsibility in a busy file? a feature-only branch in a shared flow? a helper
  that already exists?) — filed, not fixed.
