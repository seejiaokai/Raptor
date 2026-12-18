# [TRAFFIC-FROZEN] — the walkers' brief (chat 240, 3 Dec 26)

You are one of three Opus walkers (A, B, C) of the FULL bug check of [TRAFFIC-FROZEN]. You WALK the running app and
report what it does; you do not read code to find bugs, change any file under `raptor-port/src`, commit or push.

## The change, in the app's words

A wave's **Traffic** button opens the Traffic window (the wave's airspace bookings). Before the fix, on a published day
the window always read the live working copy: a member on View-only Sched reading the day "as issued" was shown traffic
typed for the next amendment and not yet published, and a wave added in front in the working copy made an issued wave's
button open another wave's list; Edit Schedule's look at an older version (or at a saved plan) opened the EDITING window
over the live day. **The fix (his D3141, 3 Dec 26):** a frozen face — View-only's issued day, Edit Schedule's look at a
version or a saved plan — opens the window on the version it shows, read only, for an admin too; the live faces
(Edit Schedule's working copy, View-only's working draft, a never-published day, the Scheduler Board's live day) are
unchanged.

## Your world and your build

- Read `raptor-port/docs/walk-scripts.md` §1–§5 and §7 before writing a script; use `raptor-port/scripts/handpass/lib.mjs`
  (`open`, `login`, `go`, `board`, `tap`, `type`, `shot`, `publish`, `readDay`). Name your scripts
  `raptor-port/scripts/handpass/tf-walk-<your letter>*.mjs`.
- **The build is frozen:** serve `raptor-port/.tmp/tf-walk-dist` and never run `npm run build`, a browser test, or
  anything that writes `raptor-port/dist`. Serve it from `raptor-port` with
  `npx vite preview --outDir .tmp/tf-walk-dist --port <yours> --strictPort` (A 4194, B 4195, C 4196), at
  `http://localhost:<port>/`, started in the background with the command moving into `raptor-port` by its full path;
  stop it by its port when done (`Get-NetTCPConnection -LocalPort <port>` → `Stop-Process`), never by a name pattern.
- Your own world: a fresh browser context of your own. Sign in `ad` / `a` (admin) or `us` / `us` (member, Ranger).
  **Never sign in again mid-fixture on a fresh world** — make one write first, or change role in place with the probe
  bridge (`window.raptorRole` via `page.evaluate`) (order §7.7). Two tabs = two pages of the same context.
- Sizes: **D** = 1536 × 864 viewport at `deviceScaleFactor: 1.25`, Chromium. **P** = 402 × 874, WebKit, touch on
  (`hasTouch: true, isMobile: true`). Run every scenario on both unless it says otherwise.
- **Make every state through the app's own controls** (typing traffic in the window on Edit Schedule, publishing with the
  app's Publish, the plans selector, the top bar's Undo). If a state cannot be reached that way, that is a finding — do
  not inject it. Prove each starting route on screen with a picture before running the scenarios that depend on it.
- On P: what a press opens is proved on screen before anything in it is pressed — never a script that scrolls it into
  view first; a picture within about 100 ms of each tap's lift, pointer left where it pressed, beside the settled one.
- Watch console errors, page errors and 4xx responses all the way; any is a finding.

## What to judge, and how

- Your scenarios are numbered in `raptor-port/docs/superpowers/briefs/2026-12-03-traffic-frozen-scenarios.md` —
  "Astra n" and "Fable Sn / Fn / Un". Walk every one in your list below, in its words.
- For each, record: what you pressed, what the window's title and lines said, whether it had typing boxes / row ✕ /
  Add row / Done, what the page behind it showed (which version the day's head names), and the pictures' file names.
- **Judge PASS or FAIL against these sources only:**
  - D3141 — from View-only's issued day, the window lists the lines AS ISSUED for that same wave, read only: no line
    typed since, never another wave's list, never "nothing opens".
  - D1647 — on View-only Sched the window is the plain read-only list for everyone, an admin included.
  - D3014 — the board's look at an older version shows the word "Traffic", not a button, marked only on a wave whose
    traffic that version changed; pressing it opens nothing.
  - D1645 — with the window open, the top bar's Undo and Redo are pressable and work; any other bar button closes it.
  - The live faces as on `main` today: Edit Schedule's working copy and the live board open the editing window (typing
    boxes, ✕, Add row, Done), each edit saved, the Traffic word marked as waiting, one Undo per edit.
  - Opening or closing a read-only window changes nothing: the working copy, the pending count, the changes list, the
    sign-offs, the Undo button — compare before and after.
- **Write RECORDED, not PASS or FAIL, for these open readings** (lesson 32 — each is shown to him with its picture):
  - Edit Schedule's look at an older version: the build shows a button opening a read-only list of that version
    (reading A); reading B would be the board's plain word. Record what is drawn and what a press does; also say
    whether any line typed or pasted lands anywhere.
  - A look at a saved plan (Edit Schedule, and View-only if it offers one): the host's reading is "that plan's lines,
    read only" — record what it shows and whether it can write.
  - A version that changes under an open window (another tab publishes or unpublishes, Undo removes a publication, a
    wave moved or deleted under it): record whether the window follows, closes, or stays — and FAIL only if it shows
    unpublished lines on an issued face, another wave's list, or a list that matches no page on screen.
- Anything that looks wrong but is outside your list: note it as a lead, with its picture.

## Your report

Write it to the file the host names in your prompt (not only in your final message): a table — scenario, size, result
(PASS / FAIL / RECORDED / NOT REACHED with why), what the screen said, pictures — then the errors seen, then every FAIL
with steps to reproduce from a fresh world. Pictures in `raptor-port/docs/img/handpass/2026-12-03-traffic-frozen/<your
letter>/`, named `<scenario>-<size>-<n>-<what>.png`. The host opens the pictures behind every FAIL and every PASS on the
issued face, and reproduces every FAIL before it counts.

## Your list

- **A — View-only Sched's faces; a version changing under an open window.** Astra 1, 2, 5, 6, 7, 8, 13, 14, 22, 23;
  Fable S1–S8, S17, S18, S23, S24–S27, S30, S35, S36, S38, S39, S40. (Astra 5–8's "admin, Edit Schedule look" halves
  belong to B; walk the View-only halves.)
- **B — Edit Schedule's looks (older version, saved plan), the Scheduler Board, live editing, Undo / Redo / unpublish.**
  Astra 3, 9, 10, 11, 12, 20, 21, 24, 32, and the Edit Schedule look halves of Astra 5–8; Fable S9–S16 (A halves),
  S19–S22, S28, S29, S37, F1. Astra 4 and the B halves are not built — the board's look (S21) is that shape.
- **C — the other windows a frozen face opens, every way out, the bar and keys, navigation and sign-out, long traffic,
  print, and the plain-user round.** Astra 15–19, 25–30; Fable S31–S34, S41, F2–F6, U1–U3. For F4 and F5: an input's
  window or the stores window opening from a frozen face, with Delete or a remove in it, is a FAIL of the first rank.
