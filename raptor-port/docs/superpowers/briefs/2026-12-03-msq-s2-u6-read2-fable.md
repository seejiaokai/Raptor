Model: Fable 5.2 (claude-fable-5-2). Fresh, blind read; no other reader's report or walk report seen or looked for. No handoff block was pasted into me. No file of the copy changed except my four proof files in `D:/cx/u6r3-fable/raptor-port/src/ui/`.

Scope: the narrow read — fix rounds 2 and 3 (jumps, pinned rows, left column, Filter panel), the short and whole row's Save guard (D3101), the Users count as of today. The copy has no .git and no patch file, so I read the named files as they stand, steering by the rounds' own comments, and did not see the literal diff `c5bbc8d11..04d3d97a1`.

Three findings, all confirmed by failing tests run here. None lets a Save write over another admin's change; the D3101 guard held against everything I tried. Finding 1 is the one that matters: the new guard refuses when nobody changed the man.

---

## Finding 1 — MEDIUM-LOW. The first save of sign-ins on a fresh store closes every open row with the D3101 note, though nobody changed that man

**Failure.** On a store whose sign-ins were never saved (the demo as it first opens; every two-squadron test world), the first write of any sign-in — for any other man — reads as a change of every man's access.
- An open whole or archived row closes on the next draw with "<callsign>'s row changed while it was open, so nothing was saved. Open it again." What the admin typed is lost.
- An open short row's Save is refused with the same note.
- It happens once in a store's life, then never again.

**One admin alone reaches it, through the app's own controls:** Saber opens Hunter's row, types a new sign-in name, opens "+ Add a person" (row and form stand together), adds Bandit with a sign-in. Hunter's row closes with the note and his typed name is gone.

**Proofs.**
- `src/ui/zz-fable-proof-1.test.tsx` — 2 failed, 1 passed (the control).
  - "the model: Hunter's mark taken; ANOTHER man's sign-in renamed (the store's first save of sign-ins) — Hunter not changed" → `expected true to be false`.
  - "the page: Saber has Hunter's row open, a new sign-in name typed; Kestrel renames OSPREY's sign-in; Save — Hunter's name saved, no note" → `expected { name: 'ad2', notes: 1 } to deeply equal { name: 'hunter.new@mail', notes: 0 }`.
  - Control, sign-ins saved once before the mark: passes.
- `src/ui/zz-fable-proof-2.test.tsx` — the one-admin road above. 1 failed, 1 passed.
  - "sign-ins saved once before: false" → `expected { open: false, said: 1, name: 'ad2' } to deeply equal { open: true, said: 0, name: 'hunter.new@mail' }`.
  - "sign-ins saved once before: true": passes.

**Cause.**
- `state/accounts.ts` `writeAccounts` (line 764): while `ACCOUNTS_STORED` is false it stores every account, so each row is a change with no "before".
- `ui/useraccess-model.ts` `accessChangedSince` (lines 114–120), new in fix round 3: such a change passes `after.pid === pid`, and `acctFacts(nothing) !== acctFacts(row)`, so it counts as changed.
- The round's own pin ("another man's changed and put back stops nothing") runs only in the three-squadron world, whose set-up has already saved the sign-ins.

**Fix, step by step** (in `useraccess-model.ts` only):
1. Add to `AccessMark` the facts of the sign-in he held at the mark: `facts: string | null`, filled in `accessMark` with `acctFacts` of that account.
2. In `accessChangedSince`, keep a map of each account's last known facts, seeded with `mark.acct → mark.facts`.
3. For each sign-in change, take "was" as `acctFacts(before)` where a before exists, else the map's value for that id (else null). Count it as changed only if "was" differs from `acctFacts(after)`. Then store the after-facts in the map.
4. A first-save row for the sign-in he already held then compares equal. A sign-in newly made for him (no before, not in the map) still counts.
5. Move the pin "another man's change stops nothing" into a two-squadron (never-saved) world as well.

---

## Finding 2 — LOW. After a press that moves nothing, his own scroll within 1.5 seconds does not end the hold

**Failure.** He presses a jump whose heading already stands at its stop, so the run has no scroll of its own. Within 1.5 s he drags the scrollbar (no wheel, finger or key before the scroll). The pressed jump stays lit over another part of the page — "Incoming" lit while People is on screen — until a later scroll. R7 point 2 says the hold stands "until his next real scroll of the page". Before round 3 this window was 120 ms; round 3 widened it to 1.5 s.

**Proof.** `src/ui/zz-fable-proof-3.test.tsx` — 3 failed, 1 passed.
- "the scrollbar dragged 400 / 1000 / 1400ms after the press (no wheel, no key): the place decides — People, not the pressed Incoming" → `expected 'incoming' to be 'people'`.
- Control at 1600 ms: passes.

**Cause.** `ui/UsersJumps.tsx` `runClock`, `quiet` (lines 294–298): at 120 ms with no scroll it only turns the heading white and leaves the run "running" until `late` at 1.5 s. `onScroll` (lines 465–467) takes any scroll in a running run, with no wheel, finger or key just before, as the run's own.

**Fix.** In the ask effect (lines 398–411), before calling `scrollIntoView`, work out whether the heading has anywhere to go: its top against the stopping line (`pinFoot(row)` + 8), and whether the page has travel left in that direction. Where it has none, call `run.toRest(r)` at once — the white begins and any later scroll is his. Where a move is expected, leave round 3's clocks as they are, so a late first scroll is still the run's.

---

## Finding 3 — LOW, and partly his to settle. A man whose posting out is held on its date is still counted "as of today"

**Failure.** Kestrel, 149's only admin, posted out 16 Jul to the Overseas Sqn. On the 16th the posting waits (last admin). Admin → Squadrons and 142's fold heading for 149 still say 10. D3100 / D3128: "a man leaving counts until his date". Round 3 fixed this for a posting with no outcome only.

**Proof.** `src/ui/zz-fable-proof-4.test.ts` — 1 failed. The premise (the held note says it "waits", his row still listed) passed; then `expected { count: 10, fold: 10, words: '10 people' } to deeply equal { count: 9, fold: 9, words: '9 people' }`.

**Cause.** `leavewar/sync.ts` `postedOutStays` (lines 3128–3134) returns false for any posting with an outcome, on the comment's ground that "the outcome itself takes him off". A held Overseas or Delete posting takes nobody off until it runs.

**Fix, if he rules the date decides:** in `postedOutStays` (or a sibling that `todayCount` also reads), also return true when the date has come, the outcome is not SANS, and the posting has not run (`w.poDone !== poDate`). If he rules a held man still counts, word the comment so and pin it. The rule's words support the date; "his actual status on the day" (D2328) could support either — hence partly his.

---

## Checked and found sound

- **D3101, both rows, every writer I could find.**
  - Short row's Save (`UsersPanel.tsx` line 905): compares what he held and asks the count, after `askAgain`.
  - Short row's line press writes nothing.
  - Whole and archived rows ask the count on every draw and at every press (`judgeRow`, line 711).
  - The mark is taken in three places only (a fresh opening, a landing's opening, `ownWrite`); a row carried to another place on the page does not retake it.
  - Every whole-row write closes the row on success; a refused write writes nothing.
- **The count itself.** The record of changes is in memory, never trimmed, cleared only by the tests' reset. Sign-in rows given to another man and back, a new sign-in made for him, lines ended and made again, an Undo/Redo restore: all counted. Bell-read marks and moments on a sign-in's row are not counted. No cross-tab reload path exists that would bypass the record.
- `msq-s2-u6-d3101.test.tsx` as it stands: 18 passed here.
- **Jumps, round 3.** A newer press or landing drops the older run's clocks, white and fade. A wheel or key that moves nothing leaves the hold. A wheel inside the Filter panel or left column is not the page's. Users left drops the run. A landing is spent once Users leaves the screen, on a phone and a desktop.
- **Jumps, round 2.** The page pulled up by its own shortening does not end the hold, and cannot be mistaken for his scroll (his place must lie past the page's new end).
- **Pinned rows, round 2.** `useListRemade` switches the browser's anchoring off before the draw's changes, puts it back two frames on and on unmount, and fires only on a real change of the search or Filter. `kbscroll.ts`: `lower` is called only where a pad is set, so the new "inside a sticky part" test changes nothing on a page with no pad.
- **Admin page, round 2.** The redraw across 821px in both directions; the pad and watchers go when Users leaves the screen.
- **Stylesheet.** The order and weight of the three scroll-margin rules are right (parts, then the four headings, then the pinned part's zero).
- **Filter panel, round 3.** Its inline height overrides the stylesheet cap while open, so the older `--od-vis` figure cannot leave it too tall once fitted.
- **The count as of today.** One reader for Squadrons and the fold; it reads a foreign squadron's man from his home's stored war; the count and the "posted out" tag read the same conditions, so they cannot disagree.

Not findings, as told: the two D3101 readings (what "changed that man" covers; the admin's own Undo) and a jump held on one squadron's page staying lit after another is picked.

## Could not check here

- Anything a browser must show: whether the pinned rows leak, the anchoring fix on a real phone, the Filter panel's foot with the keys up on an iPhone, the column's 4px ring, smooth-scroll timing. jsdom draws no layout.
- The literal diff (no .git, no patch in the copy).
- A small unproven note: with a first scroll later than 120 ms after the ask (a slow machine), `quiet` turns the heading white while it is still travelling.

## Tidiness note (D489), changed lines only — for his ruling

1. **A new responsibility in a busy file:** the landing-spent state (`landShown`, `landSpent`) sits in `UsersPanel.tsx`'s main body beside the open-work record. It belongs with `useRingLanding`, which already owns the landing.
2. **A feature-only branch in a shared flow:** `kbscroll.ts` `lower` now walks every ancestor's computed style (`inPinned`) on each lift, for Admin → Users' pinned rows alone. The page could mark its pinned part instead (a data attribute) and the shared code read that.
3. **A helper that already exists:** `accessOf` (UsersPanel) and `acctFacts` (useraccess-model) are two serialisations of "his access", with different fields (one has lines, the other `adminOf`). Finding 1's fix is a natural moment to make them one. `nextFrame`/`noFrame` in UsersJumps repeat the frame-or-timer fallback `UsersFilter.tsx` writes inline.