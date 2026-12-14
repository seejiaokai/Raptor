# The sign-out join's re-walk — his D3951 (12 Dec 26, chat 361)

**What was checked.** `main`'s hosting trial (pull request 922) brought into multi-squadron batch 1 on 11–12 Dec 26
(chat 361): main's sign-out and sign-in gate joined by a fresh Fable with the batch's "Discard what you typed?" card and
its held sign-in (D2205, D2322). Read before by Astra, a fresh Opus and the security reader (one fault, fixed in
`6b376cee1`). His D3951 ("re-run", one-off): in place of a FULL check now, the guard rail's existing sign-out walk
scripts re-run on the joined build at both sizes, plus a narrow fresh Opus read of the kept-name fix; batch 1's one
full check (D3324) covers the join again.

**The narrow read (fresh, blind Opus) of `6b376cee1`:** one finding — a wrong password on the "Saved. Press Sign in
again." card dropped the kept name before the password was checked, losing it for the reload on its way and for the
right password's press after it (D2322). Reproduced red first (`src/ui/signin-hold.test.tsx`, "a wrong password on the
'Saved…' card…": stored name null), fixed in `46f96ceae` (the clear moved after the wrong-password check), green. Its
note 2 — the "reload on its way" test leaned on the machine's speed — fixed by pinning the clock (D87). signin-hold,
logout, logout-matrix: 308 passed.

**The walk.** Build `46f96ceae`, frozen at `D:/raptor-work/361/rerun/frozen`, served on 4461; D = Chromium 1536 × 864,
P = WebKit 402 × 874 by touch; one Sonnet walker (D3362); brief `D:/raptor-work/361/rerun/brief.md`, report
`D:/raptor-work/361/rerun/report.md`, 94 pictures in `D:/raptor-work/361/rerun/walk/` (kept on D, D3391).

| Script (last week's guard rail full check, `2026-12-09-msq-guard-g1/README.md`) | D | P |
|---|---|---|
| b-s02 C-C07 — Logout: card, Keep, Discard, signed out, in again, one box | PASS | PASS |
| b-s04 C-G01 — Logout under `?savefail` with a form open | RECORD, as last week (one card) | RECORD, as last week |
| b-s04r | ran, prints only: one card, the typed name kept | — (D only) |
| b-s07 C-H05 part — Ranger's Logout, nothing open; C-B13 | PASS | PASS |
| c2 s-pop C-H01 — Logout card naming the Input window | PASS | Logout row not walked by the script's design (the window covers the menu), as last week |
| r2 s04 step 10 — Logout → Discard → the Tracker's Stay | PASS | — (D only) |
| r6 s02 C-H05 — Logout over a changed Input window | PASS | Logout row not walked by design, as last week |
| New: `?savefail`, Logout with nothing typed open | RECORD: straight to sign-in, no question — the known gap: D2594's "Log out and lose it?" is not built ([MSQ-PICK-GUARD]; met on 5 Dec 26 too) | same |
| New: the next person's Sign in on that tab | PASS: held, "Signing in…" greyed, "The last change has not saved yet — check the connection. Sign in waits until it saves." (D2205) | PASS, same |
| New: plain sign-out, the next person straight in | PASS | PASS |
| New: wrong password, then the right one, on the plain card | PASS | PASS |
| New: main's document warning at sign-out | COULD NOT REACH (no document saving in the walk) | same |

Not walked: the reload and the "Saved. Press Sign in again." card in a real browser — the save never lands in a
`?savefail` tab; the unit tests hold every path of it (`signin-hold.test.tsx`, ten cases). Main's document warning is
held by `logout-matrix.test.tsx`'s D-document and W-warning rows. The host opened `C-C07-D-02-card.png`,
`P-s2-1-signin-a-100ms.png` and `D-S10-03-tracker-question.png`: each as the walker reported.

**Findings of the walk:** none new. **Lessons:** none.

Walk: `raptor-port/docs/handpass/2026-12-12-signout-join-rerun.md` · 94 pictures · 1 surface (sign-out and the next
sign-in) · 7 scripts and 5 new steps at 2 sizes · MISSING: the "Saved…" card in a real browser (unit tests hold it),
main's document warning (unit tests hold it), D2594's Logout question (not built, [MSQ-PICK-GUARD]).
