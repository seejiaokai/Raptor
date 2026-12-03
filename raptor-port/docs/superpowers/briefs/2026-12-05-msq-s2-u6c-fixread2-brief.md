# The narrow read of the fixes' second round — S2's card answers (chat 248, 5 Dec 26)

You are a fresh, blind reader. You have seen no walk, no handoff and no other reader's report. Read only; change no file
of the repo. Write your whole report to the file your prompt names (if your tools refuse a file, give it whole as your
final message).

**Your copy:** the folder your prompt names — an export of `92e569860` on `claude/msq-s2-u6c-242`. The change to read:
`READ-FIX248.patch` at the copy's top (`git diff c656af4e2 92e569860 -- raptor-port/src`): `src/ui/UsersPanel.tsx`,
`src/ui/UsersJumps.tsx`, `src/ui/msq-s2-u6c-cards.test.tsx`. Read the changed lines and the code they interact with (the
jumps' run, its rest clocks and listeners in `UsersJumps.tsx`; the page's effects and `openFold` in `UsersPanel.tsx`).
The first round's brief, for what the earlier fixes are: `raptor-port/docs/superpowers/briefs/2026-12-05-msq-s2-u6c-fixread-brief.md`
(its four fixes, F-1 a/b, F-1 c, F-2, F2). Rulings: `.claude/rules/decisions/people-accounts.md`; full rows by
`grep -h '^| D3163 |' .claude/decisions-full/*.md` (also D3169, D3098, D3103, D2654).

## What this round changes, and why
1. **A jump's run rests on a scrollend only once its heading has arrived** (`onEnd`: a press's run — `press` — whose
   heading still has somewhere to go, `hasWay`, is not rested by a scrollend; the 120 ms clock still rests a run whose
   scrolls stop; a bell landing's run keeps the scrollend). Why: a row's slide, told a frame late, could rest the run
   before its glide began, so the glide's next step was taken for his own scroll and the pressed jump went unlit.
2. **The note of a row's slide expires by frames** (two `nextFrame`s), not by 100 ms of wall time.
3. **A squadron pick's "top asked again" on the next two frames gives way** to his wheel, finger or key, and to a jump
   pressed (`openFold` cancels it), inside those frames.
4. **The open row's scroll waiting for its frame** after the search box is emptied by hand (his D3098) is cancelled by a
   jump pressed before that frame (`openFold`).
5. **`heldPart`** builds the whole list only where the open row stands in another squadron's fold.

## The questions
- Does change 1 ever leave a pressed run that never comes to rest — the white never shown, the hold never ended by his
  later scroll — e.g. a heading that cannot quite reach its line (rounding at 125% zoom, a page that grows or shrinks
  during the glide, WebKit with no scrollend, less motion), a run whose heading is gone (a search hid its group)?
- Does change 3's listener ever outlive its frames, cancel something it should not, or miss a case (a key typed in the
  search box right after a pick; a pick from the phone's ☰ menu)?
- Does change 4 cancel a row scroll it should keep (the search box emptied with no jump after it)?
- Does change 5 miss a case where the open row stands in a fold's part but `view.folds` lacks that squadron (a search
  that hides every one of its men, a Filter tick)?
- Anything these changes make worse for a person on screen.

## How to report
As the first round: a finding is a concrete failure (the presses, what he sees, what he should see, the cause, the fix
step by step), written as a failing test first and stated only once it fails (or marked NOT RUN if you cannot run
tests); not a finding: a problem living only in stored demo data (D56), a scheduler who is not an admin (D785); say where
a claim rests on a real browser's behaviour (jsdom has no layout). Then explicit negatives, what you could not check, and
a tidiness note on the changed lines (filed, not fixed). First line: your model's name.
