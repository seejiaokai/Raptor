# [AL-LOOK] step 2's fix (4202afab5) — a fresh Fable's re-check (D2964), 1 Dec 26, chat 229

Read only. Verdict and summary of its reply (its full text in the chat 229 transcript):

**FABLE-STEP2-FIX-CHECK — PASS, no finding.** Single files run, all green: al-baseline, parity, html, al-older,
publish, al-emptied, al-key, al-colours-css — 8 files, 158 tests.

- **Set and restore:** `withFaceVer` builds a new map each call (a copy of the outer plus this day), never mutates the
  outer, and `finally` puts the outer back — so a different day nested inside keeps the outer day's version; the same
  day nested twice restores the outer value on exit; an exception inside restores the outer map; the value is built
  before the `try`.
- **No leak:** outside every swap the live rule runs; a day the map names never touches `passMemo`, so a look's answer
  cannot enter the live memory or the reverse (test 8 both orders green). A plan or invalid version stores null for
  its day and flags nothing (no fall-through to live).
- **Cost:** one small copy per swap; one `in` check per cell; no version lookup inside a swap; once per day per pass
  outside.
- **Byte-identical:** `bookEmpty()` still first; a newest mark's string unchanged.
- **Engine style:** six lines in `publish.ts`, this behaviour only.
- **Steps 3–5:** no engine change after the fix; emptied places get their mark only through `alAttr`;
  `changedInHTML` is handed the version on screen and never reads the face map; `withDaySnap` remains the only caller
  of `withFaceVer`, and nothing nests it today.

**Notes, not findings:** (1, reading) `withDaySnap` itself still cannot nest (its `finally` resets rather than
restores) — anyone adding nesting must fix that too; (2, reading) a nested look at a withdrawn version of the same day
would inherit the outer look's version — unreachable today; (3) two cheap guards worth adding: the same day nested
twice, and a throw inside an inner day caught inside the outer.
