# Narrow read of A282 fix round 1 — fresh, blind Opus (Claude Opus 5.5)

Copy: D:/rr/a282-fscen (one commit "copy" + the fix round uncommitted, = FIX1.patch). The code before tonight is not in the
copy as a tree, but READ-DIFF.patch (tonight's whole change) shows the pre-tonight bell code (`lineSqnMark`: grey number
whenever the line's squadron is not his home today, Show ignored) — fix 1 was judged against that.

## Tests run (one file a call), all green on the fix round
msq-s3-slot-required 15, msq-s3-slot-clash 9, msq-s3-startcolours-unique 7, msq-signin-master-told 10,
msq-signin-right-told 6, msq-s3-bell-othersqn 10, msq-s3-slots 17, reshape-piece-c-doors 20, units 22, boot 27,
msq-guard-doors-undo 22 (+1 todo), msq-squadrons-panel 17, msq-s3-startcolours 3, msq-signin-admin-told 23,
msq-s3-bell 14, msq-bell-show 6, msq-s3-colours 17, msq-s2-asis 17.
Older tests that write squadron rows by hand: reshape-piece-c-doors (now writes slot 3 — the test is about a missing
admin, so the change is fair), units.test / msq-squadrons-panel (write `mem` directly, no gate — unaffected),
msq-guard-doors-undo line 182 (a delete — not reached by the new rule). All pass.

## Fix 1 — grey number with one squadron switched on or none: SOUND (one residual, already put to him)
- Changed only the cases intended: for 2+ switched on, `lineOtherSqn` still returns null and `lineSqn`/`lineHome` are
  untouched; for a man with no Show row `bellShown` = [home], so the result equals tonight's BL1 and the pre-tonight bell.
  For 0 switched on it equals the pre-tonight bell exactly.
- Not "exactly as before tonight" in one case: with his home switched OFF and one other squadron ON (Hunter: 149 alone),
  that squadron's lines are bare where before tonight they wore grey "149", and a 142 line about him is bare too — so the
  two read alike. That is D2624's literal "with one squadron shown, no numbers"; the fixer pinned it and reports it as a
  question. Not a finding; worth saying plainly to him that the BL1-era confusion survives in this one corner.
- Checked: unread count, "↓ N more", Mark all read, tap — untouched (marks only); `lineSqnMark` (tests only) follows.

## Fix 2 — new squadron row must carry a slot; a kept slot never taken off: SOUND
- Only writers of a `unit:` row: addUnit (writes slot) and boot.ts (slot 1). Both pass. Redo of "+ New squadron" puts
  back the recorded row (has slot). Undo removes the row (n == null, not reached).
- Rows saved before tonight: `stood.slot` undefined → never refused, rewrite allowed; they still read by slotsIn.
  A stored slotless u142 overriding the seed is read as stored (no seed slot) — not refused. Checked.
- Vouched restore exception covers the Undo of a hand-written slot on an older row.
- Who can still make a squadron: master admin via "+ New squadron" — yes (tests green).

## Fix 3 — stored clash blamed on no later command: SOUND for what it claims, ONE DOC CLAIM UNTRUE (low)
- slotBreach's new first half is right: a pair both kept on the slot before is excused; a third onto it, or either moved,
  is still refused.
- FINDING (low, documentation): `docs/data-model.md` §11 Unit row says a stored pair "is not blamed on it and blocks no
  later command". One later command IS blocked for good: the Undo of the EARLIER-id squadron of the pair (the later one,
  read as slotless, would move from 5 to 4 → "starting slot changed"). The fixer's own pin in msq-s3-slot-clash.test.ts
  ("pin (as it stands)") shows it; the doc contradicts the pin.
  Proof: fix1-proofs/clash-blocks-undo.test.ts, RAN, failed:
  `AssertionError: Saber's Undo of his own "+ New squadron" 151: {"ok":false,"reason":"That couldn’t be completed just now."}: expected false to be true`
  Cause: units-model.ts slotBreach second half (`a squadron's starting slot changed`) + slotsIn reading the later of a
  clashing pair as slotless. Fix steps: either (a) change the doc line to "blocks no later command but the Undo of the
  earlier of the pair, which would move the later one's reading — pinned, filed for the database step's unique column",
  and file the residual in OUTSTANDING; or (b) in slotBreach's second half, excuse a squadron whose kept slot is valid and
  was clashing before (keptWas equals another's) when after the command its kept slot becomes its read slot — i.e. it
  moves ONTO its own kept slot. (b) changes a colour on bells, so it is his to decide; recommend (a) now.
  Severity low: no command stores a clash today (needs two devices' "+ New squadron" racing on a shared store).

## Fix 4 — no two slots one colour: SOUND
- Order-independent (lower slots first, cached arrays); first eight unchanged (test by value); full range unique.
- Performance: memoised at module level. Measured (fix1-proofs/colour-cost.test.ts): first ask of slot 9,999 403 ms
  once per page load; slot 12 first 0.66 ms; every later ask 0.1 µs. Not per draw. Only a hand-made slot near the top
  ever pays the 0.4 s, once. Not a finding.
- Note: uniqueness is exact RGB; past a few dozen slots neighbours may differ by one RGB step (not visibly). Nothing
  of his asks more than "no two alike"; the realistic slot count is small.

## Fix 5 — new sign-in with master mark told "Made a master admin": SOUND
- newSignInWas strips master/masterFrom/masterAt/kept and reads role main for a known man → accessParts owes "master"
  (+ "Made an admin of 149" if admin). Gate and writer share it. A member-role sign-in with the mark is caught too.
- Brand-new man with the mark still owes nothing (reading (b), put to him); the master-mark gate already limits such a
  command to account.master / account.access. Not a finding.

## Fix 6 — writer compares like the gate: SOUND
- Removing `if (b === a) continue` makes the writer compare exactly what madeHere compares; bare new member and brand-new
  man still owe nothing (tests green, "+ Add a person" / Approve-with-new-person unchanged). Re-link still skipped by the
  same prior-grant test on both sides.

## Fix 7 — comments: fine, except the doc line under fix 3.

## Not checked
No browser, no full suite, no build. Pre-tonight code judged from READ-DIFF.patch, not a running copy.
