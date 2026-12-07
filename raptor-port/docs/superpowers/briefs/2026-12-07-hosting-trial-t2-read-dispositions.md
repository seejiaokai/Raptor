# Hosting trial T2 — the code reads and the security read: what was done with each claim (chat 309, 7 Dec 26)

Read: commit 3e7857abd, each reader in its own exported copy (the branch's handoff block taken out), blind to the others,
on one shared brief (`2026-12-07-hosting-trial-t2-read-brief.md`) or the security reader's own
(`…-security-brief.md`). Readers: a fresh Opus (`…-opus.md`), a fresh Fable (high risk, `…-fable.md`), the security
reader, a fresh Opus (D1411, `…-security.md`), and Astra (gpt-6-astra) — **stopped by its service** (usage limit, until
8 Dec 26 03:45) before writing a report; its two claims read from its log (`…-astra-partial.md`); brief not reworded; its
read goes on the reads-owed list. Every claim below was reproduced by the host on the branch (a failing test, a command,
or the code read at the line), the fix held by `src/powerapps/signin-reads.test.tsx` unless named otherwise.

| # | Claim (who) | Disposition | Fix |
|---|---|---|---|
| 1 | `npm run build` fails at its type check: `vite.config.ts` → `vite-plugin.ts` → `identity.ts` (`import.meta.env`, `__TALON_PA_TRIAL__`) in the build config's own project (Opus F2, HIGH; Fable F7 saw its warning) | confirmed-new: `tsc -p tsconfig.node.json` exit 1 (4 errors); GitHub's build legs would have gone red | `identity-key.ts` holds the canonical string; the build reaches only it; `npm run build` exit 0, the warning gone |
| 2 | The fallback page's Retry does nothing outside "no answer" (Opus F1, Fable F1, LOW) | confirmed-new, latent (no route found to a lost session) | Retry reloads the page from 'in' / 'idle' (`setPaReloadSeam`) |
| 3 | An account relinked to another person while he is in the app remakes the session as that person; at sign-in the same case is turned away (Fable F2, LOW) | confirmed-new: `sessionNow` line 819 | in the Power Apps build `sessionNow` turns it off (`accounts.ts`, behind the mode test) |
| 4 | The same object id on both lines of the private file: the member's account opens as Saber (Fable F3, LOW) | confirmed-new | `trialDigestsFrom` throws, naming no value |
| 5 | The probe bridge kept out of the Power Apps build by one line only, nothing checks it (security LOW-1, Fable F4) | confirmed (absent today, unguarded) | its own guard in `installProbeBridge`; the build check searches the Power Apps build for its globals |
| 6 | A `VITE_` name in the private file is published in the Power Apps bundle (security LOW-2) | confirmed-pre-existing (since T1), now reachable through T2's hook | `privateFileRefusal` stops the build, naming the setting only |
| 7 | The sign-in's file is awaited before the storage boot; a slow one runs the claw before the 10 s clock starts, a failed one ends on the boot failure page (Opus F3, Astra A1); the refusal count is installed after that download (Fable F5) | confirmed-new | the refusal count first; the file fetched without waiting, awaited only where the first paint is held; a failed download still ends on the boot failure page with Retry (a start-up file, as the app's others) |
| 8 | The build check's "no private file" proof checks only the two planted digests (Astra A2) | confirmed | that build must hold no 64-hex value at all |
| 9 | The move plan's point 26 never got the line the design §2 asked for (Fable F6) | confirmed | the line added |
| 10 | An empty (`null`) answer from Microsoft goes to "not on the list"; the library keeps only a non-empty answer, so a Retry could succeed (Opus F4; Fable's note on reading 4) | confirmed in the library (`ContextProvider.js`: `if (context) return context`); **pinned by his D3383** (the look page's reading "an answer from Microsoft with no account ids shows page 1", which he named no fault in) | not fixed — put to him as a question (§4 point 2) |
| 11 | The member account made an admin in that browser opens as an admin (Fable, reading 1's coverage) | confirmed; reachable only with both accounts in one profile | not fixed — told to him as what reading 1 does not cover |
| 12 | The suspended screen stays until the app is reopened after an admin enables the account (Fable) | confirmed; no Sign out in this build, so a reopen is the way | not fixed — told to him |

Explicit negatives every reader gave (summary): the normal build byte for byte unchanged (measured by three readers, 22
files); no raw id in either build; the sign-in card, `signIn`, the bridge and the test seams absent from the Power Apps
bundle; late, stale and repeated answers, clocks, Retry, a second start and StrictMode guarded; the reopen note (D1635)
right on each outcome; every Sign out hidden and the logout belted; nothing beyond the demo reachable by the unsigned
answer. After the fixes: `npm run check:powerapps-build -- --baseline <the pre-T2 list>` OK, normal build identical;
`npm run build` exit 0; the sign-in's tests 11 files / 91 passed; `lint:changed` no new finding.

## The fix read (a fresh, blind Opus on d67c40ba5, `2026-12-07-hosting-trial-t2-fixread-opus.md`)

Rows 1–9 closed, with four more, each reproduced by its proof test and fixed: F1 the fallback Retry reloaded over a
waiting save — now it waits (the app never reloads over one); F2 the private-file refusal missed `VITE_` names with a dot
or a dash — now read by Node's own parser, the one Vite uses; F3 the build check's probe-bridge guard had no positive
control — the names must now be in the normal build; F4 `signin.test.ts`'s comment and its real reload — a seam, one
reload counted. Normal build still identical to the pre-T2 list; `npm run build` exit 0; the sign-in's tests 91 passed.
