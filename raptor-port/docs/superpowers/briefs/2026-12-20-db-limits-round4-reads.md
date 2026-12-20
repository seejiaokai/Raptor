# The four blind reads of fix round 4 — [DB-LIMITS-TEST]'s first look (chat 497, 20 Dec 26)

**What was read:** the diff f5d400f789..077aeb1a4d under `raptor-port/scripts/limits/`, each seat in its own exported copy,
high thinking (D4128, D4227). The last full round for the first look (D4310). Whole reports: `D:/raptor-work/497/read/`
(`astra1.md`, `astra.md`, `fable.md`, `security.md`); the host's runs of their proofs: `D:/raptor-work/497/host-*.txt`.

**Result:** no fault in the run-time safety stop, no success saved after a trip, nothing reaching another account, no old
fault back in the code, and no seat says the design is wrong. D4245's opening was kept to exactly what it allows. Two serious
faults, both in what a command prints. Every finding below was reproduced by the host with the seat's own proof.

| # | Finding | Where | Mark | Found by |
|---|---|---|---|---|
| 1 | A stop that trips while a refused command closes its windows prints `FAILED UNROUTED A`, then "run the same command with --signin": he is told to retry when he must stop | `limits-live.mjs` · `command` (its `finally`) and the printer | **serious** | Astra 1 and Astra 2, each alone; Fable saw the same order with a plain refusal and marked it smaller |
| 2 | On `bind`, a window he closed hides a failure opening another: only `STOPPED INTERRUPTED A` | `limits-live.mjs` · `visit` · `line`, `visiting` · `once` | **serious** | Astra 2 |
| 3 | A save the disk refuses after he closed the window reads only `INTERRUPTED A` (the same cause as 2) | `visit` · `line` | smaller | security |
| 4 | His own second closed window prints `FAILED INTERRUPTED B` | `visit` · `line`, the printer's further lines | smaller | Fable |
| 5 | P3's control cannot fail (it asks `structure` with the table) | `fable-fix3-456.test.mjs` | smaller, test only | security |
| 6 | X2's swap breaks a Windows line ending, so it can pass without the order rule | `security-fix3-456.test.mjs` | smaller, test only | Astra 1 |

**For part two, before any acting command is used:** `command`'s closing check skips a guard that had already tripped, so an
acting command can print DONE with no line about it (security).

**For the sitting's first step (Fable):** run `limits-approved.test.mjs` on the sitting's own files; nothing else ties the files
on disk to the approved table.

**Also run by the host:** the Opus challenger's test that chat 492 left unrun (`opus-492.test.mjs`), on the finished fix: 5 of 5.

**The seats' count (D4122):** Astra 1 — 2 reproduced, 1 found by it alone (6), about 4.78M tokens in (4.61M of them cached), 13k out.
Astra 2 — 2 reproduced, 1 alone (2), about 5.54M in (5.34M cached), 12k out. Fable — 2 reproduced, 1 alone (4), about 356k.
Security Opus — 2 reproduced, 2 alone (3, 5), about 329k. No walk (a test harness; code read).
