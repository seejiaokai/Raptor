# [PC-PLACES] step 4 — the planner's check of the fixes from the read of piece B (a fresh Fable, chat 454, 17 Dec 26). Saved verbatim by script. Brief: D:/raptor-work/454/planner-check-fb-brief.md.

I am Fable 5.2 (claude-fable-5-2), fresh, in the planner's seat. I did not write this code and changed nothing in the working folder.

# Verdict: GO

All three fixes are built as designed, the new tests test what the design says and failed before the change, no existing test was touched, and I found no real fault in the changed lines. No fixes are required. Two small optional notes are at the end.

## 1. Each fix against its design

| Fix | Built as designed? | Notes |
|---|---|---|
| Finding 1 — a reserved port no longer expires at 12 hours while a walk's booking names it (`pc-record.mjs`) | Yes, exactly | The two helpers and the changed expiry line are the reader's "Smallest fix" word for word. An unreadable bookings file keeps the port; a missing one lets it expire. |
| Finding 3 — a booking older than 15 minutes no longer blocks release (`pc-record.mjs`) | Yes, exactly | The release check now uses the same helper, so a dead walk's leftover booking counts for nothing, with or without `--force`. A live walk renews every minute, so a running walk still blocks release. |
| Finding 2 — a walk of direct launches only now names its reserved port (`pc-browser.mjs`) | Yes | When `WALK_PORT` is a whole number from 4600 to 4649 the preload passes it to the booking; otherwise it books as before. The "why" comment sits above the code. |

**The shared drivers keep working with the preload change.** I traced these routes:
- The shared starter (`launchWalk`) opens the browser through the unwrapped launch, so the preload never books that launch a second time.
- A script that mixes both kinds of launch: with `WALK_PORT=4601` the shared starter names 4601 (the drivers build their address from `WALK_PORT`, and refuse an `HP_URL` that disagrees) and the preload names 4601, so they agree.
- `WALK_PORT=auto` or unset: the preload passes no port, as before.
- A child process of the walk inherits the same `WALK_PORT`; the owner's booking now carries that port, so the child's number matches and it is accepted.
- A walk running uncounted after record trouble still runs: the port is on the group from the start, so no extra ownership check is made.
- Inside a heavy check and on GitHub, nothing changes (no booking is made there).

**It refuses only what the design accepted.** The one new refusal is a direct script whose `WALK_PORT` (4600–4649) is not a live reservation of this chat: "Check the port reservation for P". That includes a reservation that ran out at 12 hours with no walk running — the same refusal the shared drivers already give, which the reader called designed. I found no other new refusal.

## 2. The new tests

Proved on an export of `ac43951e16` in my scratch folder, with the new test file dropped in and only the `FB` tests run: **4 fail, 4 pass**, each for the reader's reason.

| Test | Before the change | After (host's run) |
|---|---|---|
| FB1, adopted port | Fails: port not listed, handed to chat "two" | Passes |
| FB1, starter-first port | Fails the same way | Passes |
| FB2 | Fails: release refused, even forced | Passes |
| FB3 | Fails: release succeeded under the walk (`true`, expected `false`) | Passes |
| FBN1–FBN4 | Pass | Pass |

- FB1 ×2 and FB2 are the reader's text word for word, plus one line setting the chat's session to "one" — the reader's note asked for that line.
- FB3 drives the real preload in a child process, as the work order required, and keeps the assertion: release mid-walk is false. It cannot pass for the wrong reason: it requires the child to exit cleanly, and an uncounted or refused launch would give a different result.
- FB3's launch is spelled `chromium['launch']()` with a comment saying why. That is the host's follow-up order, and the guard is untouched (D4223).
- **`directNow` is faithful.** It is identical, line for line, to the reader's own `directFirst` in its stand-alone file. The repo's existing `directFirst` loads the module first, which gives way for a moment and would let a starter go ahead of the direct launch in the two simultaneous cases. `directNow` restores the reader's order. It is used only in FBN1 and FBN2; FBN3 and FBN4 launch one at a time and use the existing helper.
- FBN1–FBN4 are otherwise word for word.

The host's runs outside the sandbox, which I read: 317 of 317, the guard 78 of 78, and the three Vitest files green (29, 41 and 9).

## 3. Nothing else changed

- In the test file the only changed existing line is an import (adding `bookWalk`, and a new import of `givePort` and `releasePort`). Everything else is added at the end. No existing test was changed, skipped or removed.
- Under `raptor-port/scripts` the commit touches only the three permitted files. Its other three files are the work order and Astra's two reports.

## 4. Real faults in the changed lines

None found. Points I checked and why each is not a finding:
- **The real clock in the new helper against tests with a stepped clock** (the reader's warning): no existing test turned red.
- **Odd spellings of `WALK_PORT`** such as `0x1200` or `4.601e3` count as a port in range. The shared drivers already refuse such spellings, and the only effect is the same ownership check. No concrete failure.
- **The bookings file read a moment before an adoption is written, at the exact twelfth hour**: the reader already listed this as very rare (D4184 reading (a)); unchanged.
- **A port past 12 hours stays one extra scan after its walk ends**: harmless; the next scan removes it.

## Optional notes (not conditions of GO)

1. The new refusal itself — a direct script on a port this chat did not reserve — has no test of its own. The design did not ask for one, and the existing refusal tests cover the same check through the shared starter. A small test would stop that line being lost silently later.
2. The working folder has three uncommitted document edits (`shipping-steps.md`, `walk-scripts.md`, the ownership plan). They are not mine and were not there when I started; I take them to be the host's guide lines for this change. The `walk-scripts.md` wording matches the build: kept while a walk runs, cannot be released mid-walk, a direct script on an unreserved port refused.

## Scratch

Everything of mine is in `D:/raptor-work/454/planner-check-fb/`: the export under `old/` and the before-change run in `old-fb.txt`. I made a temporary link to the working folder's packages to run the tests and removed it afterwards, link only; the working folder's packages are intact and the scratch folder is safe to delete.
