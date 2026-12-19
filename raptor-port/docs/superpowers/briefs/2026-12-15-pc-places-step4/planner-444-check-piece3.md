# [PC-PLACES] step 4 — the planner's check of piece 3 (a fresh Fable, chat 444, 16 Dec 26). Saved verbatim from its hand-back by script. Brief: D:/raptor-work/444/planner-check-p3.md.

Fable 5.2 (claude-fable-5-2), about 6 minutes.

# Verdict: GO — piece 4 may start

Piece 3 is built as §4 writes it. I found no fault in its lines and nothing to fix. The working folder is untouched (clean, still at `a76b853085`); my scratch files are all under `D:/raptor-work/444/p3/`.

## 1. The steps of piece 3

| Step | Built as written? | What I saw |
|---|---|---|
| 1. `pc-record.mjs`: the numbered-port branch of `claimPort` moved into an exported `ownedPort(base, port, t)`; no behaviour change | Yes | The ownership test is moved word for word; `claimPort` now does `if (t.port) return ownedPort(base, t.port, t)`. "Not found" still returns nothing, as before. |
| 2. `createPC` gains `ownsPort(port)`, this chat's session and branch, a thrown read = not owned | Yes | Calls `ownedPort(root, port, { session, branch })` inside try/catch, returning false on a throw. |
| 3. `bookWalk`, existing group, four cases, before `enter` | Yes | No port asked: the new block is skipped, joins. Same number as booked or adopted: joins. A different number from booked or adopted: `failed`, "Use one reserved preview port for the group." Automatic group, nothing adopted: joins only if `pc.ownsPort(P)`, then remembers it as `group.adoptedPort`; otherwise `failed` and "Check the port reservation for P". All of it sits before `enter`. |
| 4. A numbered group's `preview` returns its address without serving | Yes, in `servePreview` | One line: `if (group.port) return` a stand-in carrying the port, after the booking's validity check. The only other caller (the child's "preview" message) already skips numbered groups, so nothing else changes. No server is kept to close at the walk's end. |
| 5. The child route is not changed | Yes | `childBrowser` and `acceptChild` have no changed line. |

## 2. The "failing tests to add" (all in `raptor-port/scripts/pc-fixes.test.mjs`)

I exported the code as it stood before the commit to `D:/raptor-work/444/p3/old`, put the new test file beside it and ran `node --test --test-name-pattern="^Blind 7|^R5 7 caught refusal invalidates success"`. Result: 7 fail, 3 pass.

| §4's test | Title in the file | Tests what §4 says? | On the old code |
|---|---|---|---|
| `Blind 7`, as written | `Blind 7 a direct launch joins a reserved-preview group` | Yes — identical to the repro sheet, with one comment added above it | Fails ("Use one reserved preview port…") |
| Direct first, then starter on our port: one booking, two places | `Blind 7 direct first, then a starter on our reserved port shares the booking` | Yes (one booking held, 10 of 12 free, address 4601) | Fails |
| Port reserved by another session: reservation message | `Blind 7 direct first refuses another session’s port` | Yes | Fails |
| No reservation: refused | `Blind 7 direct first refuses an unreserved port` | Yes (it also requires the reservation message) | Fails |
| Numbered first, then starter with no address: numbered address, preview never called | `Blind 7 a starter without an address reuses the numbered preview in the same process` | Yes (the preview function is `assert.fail`) | Fails |
| Numbered group, then a child opening directly: joins | `Blind 7 a child opening directly joins a numbered group` | Yes | **Passes** — see below |
| Adopted P, then a different number: refused | `Blind 7 after adopting a port the group refuses even another port we own` | Yes | Fails |

**The host's decision on the child test is right.** A child process never goes through the changed lines: it takes the child route, which asks for no number and so was never refused. It could not fail before the change, and §4 step 5 says that route stays as it is. §4 listed it under the wrong heading; keeping it as a pin is the correct reading. Astra stopped and reported it, as the work order's stop rule requires.

## 3. Existing tests

- **The one named change** — `R5 7 caught refusal invalidates success — wrong port`: given `WALK_BROWSERS=2` and now requires `/port reservation/`, exactly as §4 says. The other two modes of that loop keep their old pattern. On the old code it fails with the old message, so it now pins the right refusal.
- **Must stay green, unchanged** — `S6 mixed preview group refuses the second address`, `R5 preview an automatic child reuses the owner’s separately served port`, `R5 7 a refused child port cannot leave successful history`: no line of them changed; all three pass.
- **Counts, run by me in the working folder:** `node --test scripts/pc-fixes.test.mjs` from `raptor-port/` — 288 of 288 pass. `node --test .claude/hooks/push-guard.test.mjs` — 72 of 72 pass. Both match the host's counts.
- The three vitest files: not run by me (the brief's limit); Astra's 41, 9 and 29 stand unverified by this check.

## 4. Anything not asked for

Nothing. Three files changed — `pc-places.mjs`, `pc-record.mjs`, `pc-fixes.test.mjs` — all on the order's list. No renames, no tidying, no document. The only extras are two short why-comments and one helper (`directFirst`) in the test file.

## 5. Tracing every order of openings

I read `bookWalk`, `servePreview`, the child route and the walk starter whole, and ran five scratch probes against a scratch copy of the new code (`D:/raptor-work/444/p3/probe-append.mjs.txt`, results in `probe-run.txt`).

| Order | Outcome | Per §4? |
|---|---|---|
| Numbered first, then direct (same process) | Joins, one booking | Yes |
| Numbered first, then starter with no address | Joins, uses the numbered address, nothing served | Yes |
| Numbered first, then a different number | Refused, walk marked failed | Yes |
| Numbered first, then a child (direct or numbered) | Joins on the numbered port; unchanged | Yes |
| Direct first, then starter on a port this chat reserved | Joins and adopts it; clean walk records one pass; the reservation stays afterwards | Yes |
| Direct first, then another session's or an unreserved port | Refused with the reservation message; no pass recorded; all 12 places back | Yes |
| Automatic starter first (own build served), then our numbered port, then no address, then the number again | All four join one booking; own build served once only; each browser gets the address it asked for | Yes |
| After an adoption: child asking the automatic preview | Gets the owner's own port | Yes (step 5) |
| After an adoption: child asking the adopted number | Refused, and the walk records no pass | Yes (step 5 says refused) |
| Separate process that is not a child | Its own booking; unchanged | Yes |

**Findings: none.**

Two things I noticed that are not findings, for the host's knowledge only:
- A starter that asks by number for the group's own automatic address is refused ("Check the port reservation for 4600"). It was refused before the change too (old message), and §4's fourth case says to refuse it.
- After an adoption, a helper process that asks for the adopted number is refused and the walk then cannot pass. That is step 5 as written; if a real walk ever opens a direct browser first and then starts helpers on its reserved number, it will need to be re-run starter-first. Worth one line in the PC check's notes, nothing to build.
