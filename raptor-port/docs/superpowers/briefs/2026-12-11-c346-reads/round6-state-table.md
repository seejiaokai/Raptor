# Sign-out's wait — the whole table, written before fix round 6 (chat 353, 11 Dec 26)

Skill note 1303: each fix round so far opened a gap in the cell beside the one it fixed. This table is every state the
page can be in at sign-out × who presses Sign in × the order, with what the page must do in each cell. Round 6's
builder writes or keeps one test per cell and changes no cell's outcome except those marked **NEW**. Sources: D3459
(the full row: "the app waits to reload until the warning has had its normal time on screen … the warning is never
carried across the reload onto the sign-in screen, where the next person at that computer would read of a file not
theirs"), D3463 (one note, both files named), D2205 (unbuilt: "a sign-in on a tab whose last person's save is still
waiting is held until that save lands, the look drawn first"), and the host's readings put to him (marked *reading*).

## The pressers and orders

Pressers: **same** (the person who signed out, by account key), **other** (another account with its right password),
**unknown** (a name on no list, any password — counts as other, *reading*), **wrong** (a right name, a wrong password —
the card's own red line, nothing else changes, *reading*), **nobody**. Orders: **B** before any warning, **W** while
a warning is up, **A** after it (past its time), **T** twice, **O** with a second Sign out pressed during the first.

## The cells (as Astra's proof matrix `rc5-astra-signin-matrix.test.tsx` names them: `M <state> / <person> / <order>`)

| State at sign-out | nobody | same | other / unknown | wrong | twice and second Sign out |
|---|---|---|---|---|---|
| **N** nothing waiting, no warning | reload at once | nothing, then re-ask after the doubling wait | as same | red line; as same | one reload; overlapping Sign outs one operation |
| **D** a document write waiting (≤ 3 s) | write ends → its warning (if lost) on the card, its normal time → reload (D3459) | held; his warning its whole time → reload (D3459, *reading*: only for him) | warning never drawn nor said from his press; reload the instant the write ends (D3459's second clause, *reading*) | red line; as nobody | same then other: as other from that press; other then same: stays silenced |
| **W** a warning already up | its remaining time → reload (*reading*, D3459's open one) | held to its end → reload | warning off whole at the press, reader's copy emptied, reload at once | red line; as nobody | as above |
| **D+W** a warning up and another write waiting | the later of the write's end and the warning's time | held | off at the press; reload when the write ends | red line | — |
| **S** a text save being sent (slow store only) | reload when sent | held | held, warning off at the press; sent → reload at once; failed → D2205's path | red line; held | one operation |
| **S2 NEW** a save sent by another road after sign-out's own send ended, the warning's wait running | **NEW (V1):** the wait's end does not reload while the save is being sent — owed, then reload when it lands | held; **NEW (V1)** as nobody | **NEW (V2):** warning off at the press, the wait ended, the reload owed → at once when the save lands (no blank wait for the warning's time) | red line; as nobody | — |
| **F / Q** a text save failed or unsent | owed with no end (D2205, unbuilt — excluded) | let in on this page (excluded) | let in on this page (excluded) | red line | — |
| **R** a reload asked, the page still standing | page stands | nothing within the wait, then re-ask (doubling to 30 s); **NEW (V1):** never re-asked over a save waiting OR being sent — owed | as same | red line | — |

**The Tracker's question NEW (V3):** sign-out asking Save / Discard / Stay; a second Logout (keyboard) brings the
Tracker and its question back in sight, and is the same sign-out (one answer, one send, one reload).

**Unchanged, pinned:** nobody is let in on the old page in any cell but F / Q (excluded); the last person's file names
are never drawn or put in the reader's copy after another person's press; the next person's own notes show once he is
in; D2205's failed / unsent path stays exactly as it is.
