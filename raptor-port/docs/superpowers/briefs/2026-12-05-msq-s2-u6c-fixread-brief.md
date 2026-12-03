# The narrow read of the FULL check's fixes — S2's card answers (chat 248, 5 Dec 26)

You are a fresh, blind reader. You have seen no walk, no handoff and no other reader's report for these fixes. Read only;
change no file of the repo. Write your whole report to the file your prompt names.

**Your copy:** the folder your prompt names — an export of commit `c656af4e2` on `claude/msq-s2-u6c-242` (no walk
pictures). The change to read: `READ-FIX248.patch` at the copy's top (`git diff ba7fbc753 c656af4e2 -- raptor-port/src`):
`src/ui/UsersPanel.tsx`, `src/ui/UsersJumps.tsx`, `src/ui/msq-s2-u6c-cards.test.tsx`. Read the changed lines AND the
code around them they interact with (the jumps' run, hold and rest clocks in `UsersJumps.tsx`; the page's effects in
`UsersPanel.tsx`).

**Background, if you need it:** the earlier read's brief `raptor-port/docs/superpowers/briefs/2026-12-04-msq-s2-u6c-read-brief.md`
(what S2's card answers built). The rulings, one line each: `.claude/rules/decisions/people-accounts.md`; their full rows
by `grep -h '^| D3169 |' .claude/decisions-full/*.md` (also D3098, D3163, D3103, D2654, D3166).

## What each fix is meant to close

1. **F-1 (a, b)** — Admin → Users with a row open and a search typed; on another Admin page (Squadrons, Squadron config,
   Data) a jump under "Users" is pressed. His D3169 (3 Dec): the press opens Users at that group, the search cleared. His
   D3098 (2 Dec): a search cleared while a row is open brings the row into view. Before the fix, both scrolls ran — the
   row's a frame after the jump's, cutting the jump's glide short; the page ended at the open row with the pressed jump
   lit. The later ruling wins: the fix (`findByJump`) keeps the row's scroll out of a clearing a jump made, and only that.
2. **F-1 (c)** — on Users, a row half under the pinned search row is pressed open (it "slides" a few px so the name shows
   — `nameInSight`, his D3163) and a jump is pressed at once. The browser reports the slide's scroll and scrollend a frame
   late; they landed inside the jump's new run, were taken as the run moving and coming to rest, and the run's own glide
   was then taken for his scroll and ended the hold (lit jump wrong). The fix (`slid`, `slideEvent`) lets those late
   events pass.
3. **F-2** — a squadron picked (the ☰ menu or the squadron button) while a jump's smooth glide still runs: the pick's
   `scrollTo(0, 0)` was overtaken by the glide (Chromium: 169–212 px down afterwards). The fix asks the top again, instantly,
   on the next two frames where the page is not there.
4. **Fable's F2** — inside another squadron's opened fold, "Outgoing" (or "Incoming") folded over an open row that the
   search hides did not close the row, and his fold was undone when the search was cleared; the squadron's own heading
   did both (his D2654 E9h). The fix reads the held part from the whole list (`heldPart`).

## The questions

- Does each fix close its fault in every shape you can construct — a different jump, a phone (the jump row), a search of
  spaces only, a Filter tick, a bell landing, a press by the keys, a second jump, the row closed or opened in between?
- Does any fix break what stood before: D3098 when the box is emptied by hand on Users; a hold ended by his own wheel,
  finger or key; a hold ending at rest by his scroll; a landing (bell) that comes with a pick; a pick while another Admin
  page shows (it asks no scroll); the slide itself; the part's fold when the row is NOT hidden; the Archived fold's hold?
- The fixes add state that outlives one press: a ref set by a press and spent on a later draw; a module-level note of the
  last slide with a 100 ms window; two queued frames after a pick. Find a sequence where a stale value acts on a later,
  unrelated event — a mark left set, a frame acting after Users is left or another pick, a note read by another page.
- Anything the fixes made worse for a person: a scroll yanked back after he moved the page himself, a jump lit that the
  screen does not show.

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the code, and the fix,
  step by step. **Write it as a failing test first** (vitest + jsdom, as in `src/ui/msq-s2-u6c-cards.test.tsx`) and state
  it only once that test fails; name the file and paste the failing output. If you cannot run tests (read-only), write
  the test whole and mark it NOT RUN.
- **Not a finding (D56):** a problem that lives only in data already stored while the code is right going forward — all
  stored data is demo data, cleared before the database step. A scheduler is always an admin (D785): no finding for a
  scheduler who is not one. jsdom has no layout: say so where a claim rests on a real browser's behaviour.
- Then: what you looked at and found sound (explicit negatives); what you could not check; a tidiness note on the changed
  lines only (three questions: a new responsibility in a busy file? a feature-only branch in a shared flow? a helper
  that already exists?) — filed, not fixed.
- Write the report to the file your prompt names, first line your model's name.
