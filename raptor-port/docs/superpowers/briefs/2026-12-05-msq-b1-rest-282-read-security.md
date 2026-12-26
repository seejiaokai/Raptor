# Security read — chat A282's two jobs (sign-in line D2952, ?savefail fix, bell BL0/BL1 + squadron slot)

Exported copy D:/rr/a282-sec, its one commit `5fb08b82` ("copy"). Reader: Opus 5.5 (claude-opus-5-5), fresh and blind —
read READ-BRIEF.md and READ-DIFF.patch only; did not open SCENARIO-BRIEF.md, the handoff, or any other reader's work.
Scope: holes only (D1411). Stored-data-only harm excluded (D56).

## Result: no hole proved. Nothing found at any severity.

## 1. The commit gate — the account-line rule (perms.ts madeHere, acctlines.ts newSignInWas)

What changed: `madeHere` (perms.ts ~4651) still answers only for an account row with no stored row before and no right
naming its id before (both conditions unchanged); it now returns `newSignInWas(f, personB(pid))` — the same sign-in with
role `main` where f is an admin and the man stood (not deleted, not a placeholder) before. Its only callers are
`accountBeforeOf`, used by acctLineViolation's "owed" map (~4593) and planLineViolation's owedLines (~4820).

Checked:
- Escape by a hand-made `account.add` / `access.approve` with no line: refused (the build's own tests, and the gate's
  completeness check B3 asks `forward && actor admin`). A suspended admin sign-in: refused too.
- Escape by re-using a dead account's key: Kestrel deletes Osprey, then writes an admin sign-in for Merlin under Osprey's
  old key with no line — PROOF RUN, REFUSED (sound): `src/zz-proofs/sec-signin-escape.test.ts`, 1/1 pass.
- Escape by forging the man's before-image (null / deleted / special) inside the command: personBeforeViolation
  (perms.ts ~4179) compares the gate-read fields — `deleted` and `special` among them — with his stored row and refuses a
  mismatch. Only a man with NO stored row (a man known only by another device's change, or a saved copy not yet whole)
  escapes that compare — pre-existing, not touched by this change; not proved, and not provable in the test world where
  the saved copy is not wired. Noted, not a finding.
- Escape by swapping sign-ins (old one removed, new one added for the same man): accountBeforeOf reads the old one first —
  unchanged; signInTakenViolation refuses it outright.
- Re-link (a row under an id a standing right still names): unchanged condition, still owes nothing — reading (a), his to
  decide, not a hole.
- "Made an admin" line carrying something past the gate: an acct line must be `what.length === 1`, `k: 'acct'`, `iid ''`,
  no `u`/`fu`, name = lineName(to), at ≈ now, day today, id = row id, signed by the actor, and deepEqual to an owed part,
  each owed part used once. Beside a member's new sign-in it is refused; signed by another or no one, refused (build's
  tests). Nothing new can ride it.
- Does it loosen any other case? The new "before" differs from the old only in `role`; accessParts then owes only the
  home `admin` part (on/master/rights identical on both sides). planLinesOf maps only `plan`/`planEnd` parts to squadron
  lines, so no squadron Plan line becomes owed or permitted. No other caller of madeHere. Nothing loosened.
- Writer vs gate: the door (tellAccess) reads the man as storedPerson → else the door's roster snapshot; the gate reads
  the command's own before-image (held to the stored row) → else storedPerson → else the saved baseline. They can only
  disagree for a man with no stored row; a disagreement is a refused save (no line written that the gate does not owe),
  never a pass. Not a hole.
- Reading nobody listed: a NEW sign-in carrying the master mark for a man already on the roster owes no "Made a master
  admin" line (newSignInWas keeps `master`, so before and after agree). Pre-existing, master-only writer; D2952 covers
  "as an admin" only — his to decide whether D2251's "made a master admin" reaches it.

## 1b. The squadron row's `slot`

- Who may write a squadron row: still a master admin alone (perms.ts ~3341 `only a master admin makes or changes a unit`,
  unchanged). PROOF RUN (sound): `src/zz-proofs/sec-slot-who.test.ts`, 16/16 pass — Kestrel, Hunter (Plan of 149), Mako,
  Ranger, Osprey each refused for: 149's row rewritten with its own slot; 150's slot taken off; a new squadron by hand.
- Smuggling through the field: a master's hand-made squadron with slot '4', {x:1}, [4], 4.5, 0 or 10000 — each refused;
  7 saved (control). The loader also drops an unreadable slot (validUnit).
- Stealing / moving a slot: slotBreach compares the slot each standing squadron READS before and after, and refuses two
  kept on one slot — the build's tests cover master hand-made moves, swaps and Redo.
- Not a hole (colour only, master only): a master's hand-made command may write a squadron with NO slot, or take a kept
  slot off, so long as every squadron still reads the same slot (the build's own control test, msq-s3-slots line ~180).

## 2. The ?savefail switch (storage/boot.ts armSaveFail, main.tsx)

- Switch absent: `saveFailChosen` is false, so armSaveFail(postman) sets the flag and returns — no flush, no early send;
  the flag is read only by the refusing store, which exists only when the switch chose it. No behaviour changes.
- Someone else's tab: the switch is read from that tab's own address at boot; it wraps that tab's store only. A link
  with ?savefail sent to someone makes HIS tab refuse saves, with the "Not saved" band showing — as before this change
  (the switch existed). Not new.
- The early send: it sends only the postman's already-queued group — writes that passed the commit gate when made (the
  gate judges at commit, not at send). Without the switch that group is sent 300 ms later anyway. Nothing un-judged gets
  through. A person's change made in the few ms before the flush settles also lands — a test-tool imprecision, his own
  tab, not a hole.
- D2205 M2 (sign-in waits for the last person's unsaved change): the fix removes a refusal of the app's own first write;
  after arming every save is refused and the hold works as before (savefail-signin.test.tsx pins it). Not weakened.
- If flush never settles, the switch never arms (saves keep working on that tab) — test-tool reliability, not security.

## 3. The bell (BellList, lineSqn / lineHome / lineOtherSqn, bellSquadrons, bellShown)

- The list of lines is unchanged (noticesFor); BL1 only adds numbers and colours to lines already shown.
- Show buttons: the same set as before (home + adminLineAudience), only re-ordered home first; bellShown filters it. No
  squadron he has no right to appears.
- Home number after a name (lineHome): only on `sqplan` lines, which reach only that squadron's admin audience (its own
  admins, Plan holders, masters). Showing the subject man's home number there is ruled (D2638, D2652 N1 a; the
  people-accounts page line 207). Read on the line's own day, so a later move reveals nothing new. A member or one-squadron
  bell: numbersShow false → nothing.
- The hidden width numbers (.bl-sqw) come only from lines in his own list.
- Colours: sqncolour.ts reads only the squadron's slot — no person's saved data. Nothing found.

## 4. data-model.md §11 against perms.ts

- Notice row (D2952 sentence): matches the code — new sign-in for a man on the roster before read as a member's; brand-new
  man owes none; placeholder/deleted passed over; re-link owes none.
- Unit row: matches — slot a whole number from 1, no two kept on one slot, no standing squadron's read slot changes, a
  master admin's alone. Two precision notes (not holes): the gate also caps the slot at 9999 (MAX_SLOT), which §11 does
  not say; and data-model's Unit table says the slot is required ("yes on every squadron made from 5 Dec 26") while the
  gate lets a master's hand-made command make one without (only the doors always write one).

## Could not check
- Anything in a real browser (not allowed here); the full suite.
- The forged-before-image route for a man with no stored row (needs the saved copy wired; test world has none).

## Proof files
`sec-proofs/sec-signin-escape.test.ts` (1 pass — refused, sound), `sec-proofs/sec-slot-who.test.ts` (16 pass — sound).
Command: `cd D:/rr/a282-sec/raptor-port && npx vitest run src/zz-proofs/<file>`.

## Tidiness (changed lines only, filed)
- `id.startsWith(UNIT_PFX) && !id.startsWith(UNITPLACE_PFX)` — the second test can never be true ('unitplace:' does not
  start with 'unit:'); written three times in the change.
- madeHere's comment says a brand-new man "owes nothing — not ordered by D2952, put to the owner": true, but the same
  sentence is written in four places (acctlines, perms twice, data-model).
