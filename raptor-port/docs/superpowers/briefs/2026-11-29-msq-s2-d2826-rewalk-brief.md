# The re-walk of D2826's fix rounds 1–2 — the walkers' brief (chat 219, 29 Nov 26)

You are re-walker **{D|P}**, a fresh Opus, one of two walking the running app in parallel, each in its own browser
worlds — **D walks desktop Chromium 1536×864, P walks the phone (WebKit, touch, 390×844, iPhone letters)**; the same
scenarios, each on its own device. You did not build this change and you do not read its code for bugs. **You change
no app code, run no build, no test suite and no `git` write; the host holds the checks lock.**

## The app
- The built app, frozen, is served at **http://localhost:4862/** (bundle `index-RtqFkKNb.js`, branch
  `claude/msq-s2-users-685735` at `71c5344f8` — its app code is fix round 2, `a2cde6f04`). Never rebuild it, never serve
  another. Check the bundle name once at the start; if the server is down, stop and say so.
- What the first walk found and what was fixed since (this is a re-walk of what the fixes touched — §5 of the bug-check
  order: a fix is new code):
  - **Round 1:** a press (a row's Save, Waiting's Give access or Refuse, the add form's Add) that finds the world changed
    now lets his due move land first, so every owed sentence goes out in the press's ONE note — the pressed piece first,
    then an open row, then Give access, then the add form — each once, nothing said again at the next redraw. The first
    walk's one FAIL (F-S19, Give access) is this. A suspended, archived or deleted admin's Add sends nothing — **no
    on-screen road reaches it** (another person's suspension while his page is open needs a second browser on the same
    storage, which this app does not share): do NOT try it; it is pinned by a test, and you write "NOT EXERCISED — no
    screen road (test only)".
  - **Round 2 — his rulings of 29 Nov 26** (full rows: `grep -h -E '^\| D(2960|2961|2962) \|' ../.claude/decisions-full/*.md`):
    **D2960** a move TO the squadron the form is on, where he may still add: the form stays open as typed, nothing is
    said, Add adds the man there. **D2961** a move that makes him a MEMBER of the squadron the form is on: the form
    closes, the note "You are a member of 149 from today, so Bandit was not added." (no callsign typed: "…so no one was
    added."). **D2962** no move, Add pressed in the second after an ordinary midnight, Post in never set: nothing
    added, the form KEPT as typed, Post in now showing today, the note "It is a new day, so Post in now shows today.
    Check it, then press Add person again." (with or without a callsign); a second Add press adds the man, posted in on
    the new day.

## Read first (whole, never from memory)
1. `docs/superpowers/briefs/2026-11-29-msq-s2-d2826-walker-brief.md` — the first walk's brief: its "How", its "Not
   findings" and its report shape all hold for you, with this file's port, folders and report path in place of its own.
2. `docs/superpowers/briefs/2026-11-29-msq-s2-d2826-scenarios.md` — the host's four calls (the move is PLANTED; the
   pre-redraw press uses `page.clock.pauseAt`), and in `…-scenarios-fable.md` the text of F-S19 and F-S34.
3. `docs/walk-scripts.md` (whole); in `docs/bug-check-order.md` (by `grep -n`) §7.3 to §7.10 and §10's anti-pattern 21.
4. **The first walk's working scripts — copy from them, do not edit them:** `scripts/handpass/n218/a/a-lib.mjs` (`mk`
   with a planted `move`, `gapAt` — the clock paused at 00:00:00.300 — `midA`, `pick`, `openAdd`, `typeCs`,
   `fullForm`, `findUsers`, `whereFound`), `a-gap.mjs` (F-S19's three-at-once set-up), and walker B's
   `scripts/handpass/n218/b/b-lib.mjs` (Hunter's move, his landing on View-only Sched). Point them at port 4862.

## The scenarios — each on your device; a fresh browser world each, real storage, Singapore time
- **R1 — F-S19 again, all three presses** (the round-1 fix): Saber (master admin, home 142), his move to 150 from
  16 Jul planted. On 142's Users: Ranger's row open with Role changed; Newface's Give access open with CAT changed;
  "+ Add a person" with Bandit typed; a second request waiting (Twofer). Clock paused at 00:00:00.300. Press, each in
  its own fresh world: (a) **Newface's Give access**, (b) Ranger's row **Save**, (c) Waiting's **Refuse** (Twofer).
  EXPECTED each: ONE note line holding the pressed piece's own words first, then the open row's, then Give access's,
  then "You are 150’s from today, so Bandit was not added to 142." — each once; then let the clock run past the app's
  00:00:01 wake and watch the note element across it (a MutationObserver log): nothing replaces or repeats it.
  Bandit nowhere on 142 or 150 (Quals, Users search). Picture at the press (within ~100 ms), settled, and after the wake.
- **R2 — D2960, a move onto the form's own squadron** (was the first walk's F-S34, Saber's half): Saber picks 150 on
  Users, types Bandit (and a full form once: flight, seat, CAT), his move 142 → 150 from 16 Jul planted; the clock
  RUNS from 23:59:40 across midnight. EXPECTED: the form stays open as typed, no note at all (log the note element
  across the wake); then Add → Bandit is 150's (Users on 150, Quals on 150), "Bandit added…" said, nothing on 142.
  **R2b**, the same but the Add pressed in the gap (clock paused at 00:00:00.300): RECORD what is said (the builder's
  reading: D2962's new-day note, the form kept) and what the second press does.
- **R3 — D2961, a move that makes him a member there:** Hunter (142's admin, Plan of 149) on 149's Users, Bandit typed,
  his move 142 → 149 from 16 Jul planted; the clock runs across midnight. EXPECTED: the form closes, he lands where a
  member of 149 lands (View-only Sched, as walker B's first walk saw for a move away), the one note "You are a member
  of 149 from today, so Bandit was not added." said once, drawn and readable; Bandit nowhere. **R3b** the same with
  NOTHING typed in the callsign but something else changed on the form (a seat or CAT): EXPECTED "You are a member of
  149 from today, so no one was added." **R3c** nothing touched at all: closes silently (D2826's rule — a RECORD if
  anything is said).
- **R4 — D2962, the press in the gap with no move:** Saber on 142, no move planted, Bandit typed, Post in never set,
  clock run to 23:59:50 on 15 Jul, then paused at 16 Jul 00:00:00.300; press "Add person". EXPECTED: nothing added
  (Users, Quals), the form still open with Bandit and everything typed, the Post in box now showing 16 Jul, the note
  "It is a new day, so Post in now shows today. Check it, then press Add person again." once. Then press Add again:
  Bandit added, posted in 16 Jul (read it on his row / Quals), "Bandit added…" said. **R4b** the same with no callsign
  typed (something else set): the same note; then the second press gets the form's own ordinary refusal for a missing
  callsign (RECORD its words). **R4c** a Post in date he PICKED (17 Jul) before midnight, pressed in the gap: EXPECTED
  the add goes ahead on 17 Jul with no new-day note (a day he picked stays — the plan's decision on the date box).
- **R5 — the first walk's PASSes the fixes ran through, once each, as a quick regression:** (a) Saber's ordinary move
  away (142 → 150) with Bandit typed, the clock running across midnight: the form closes, "You are 150’s from today, so
  Bandit was not added to 142." once (the first walk's F-S1); (b) Hunter's move away (142 → 150, loses Admin): lands on
  View-only Sched, the note once (F-S2); (c) the plain-user round of "+ Add a person" on 142: open, type, Cancel, open
  again, add a man for real, Escape — every control that opens or closes pressed, the result looked for on Users and
  Quals.

## How — as the first walk's brief says, and
- Scripts in `scripts/handpass/n219/{d|p}/`, pictures in `docs/img/handpass/2026-11-29-msq-s2-d2826/r{d|p}/`, named by
  scenario (`R1a-press-d.png`). **On the phone every tap gets a picture within about 100 ms of the lift**, beside the
  settled one. A note is checked as DRAWN: its text, its opacity, its box inside the screen. "Once" is checked by the
  MutationObserver log across the whole wake. **Open every picture you save before the step counts.**
- EXPECTED comes from the lines above and the rulings they cite, never from what the build does.
- The lessons that bear on this walk (§7.11 — check each in your report): 3 (after every press, what tells the person,
  and what is out of sight), 12 (the form opened from Users and from Quals' "+ Add person" — R5c once from each), 16
  (after a refusal, tap away, tap afresh), 19 (each way the form closes), 22 (what is meant to be seen is checked by
  what is drawn, first frames included), 25 (the man added is read where he is put — Users and Quals).

## What to hand back
Write your report to `docs/superpowers/briefs/2026-11-29-msq-s2-d2826-r{d|p}-report.md` (inside `raptor-port/`) AND
give it as your final message, in the first walk's report shape: one line per scenario ID — PASS / FAIL / NOT
EXERCISED (why) / RECORD — with the picture names, and for a FAIL the exact steps, what was seen, what should be seen,
citing the ruling; the errors seen (console, page, 4xx) or "none"; what you could not reach and why; how long it took
and the picture count.
