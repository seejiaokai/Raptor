# [PC-PLACES] step 4 — the one fix read round's findings, reproduced by the host (chat 444, 16 Dec 26)

**The round (D4184 (b), D4128):** four blind readers of the fix `abcdf0dbea..ad40ecddf1`, each on its own exported copy
of `ad40ecddf1` (HANDOFF blocks and nine earlier report files withheld): two separate GPT-6.3 Astra sessions (Astra 1 —
the record and lock after every ending; Astra 2 — every route and every refusal), a fresh Fable 5.2 (safety, lost work,
design), a fresh Opus 5.5 (security). Reports: `fixread-444-{astra1,astra2,fable,opus}.md`; their tests beside them,
`fixread-444-*-tests.mjs.txt`. Both Astra logs name `gpt-6.3-astra` (each report says it could not verify its variant).

**How reproduced:** each reader's own failing tests, run by the host outside any sandbox on his PC against the code at
`ad40ecddf1` (the working folder unchanged since), Windows, Node 24.21.0, disposable paths. Every test below failed for
the reason its reader gave; each reader's controls passed.

| # | Finding (merged across readers) | Found by | Severity given | Host's run |
|---|---|---|---|---|
| R1 | The closed-error excuse matches any message *containing* Playwright's closed text, so a failed assertion quoting it is excused: exit 0, one pass | Astra 1 (#1), Astra 2 (A2-2) | high | `Seat1 assertion describing a closed target still fails`, `A2 assertion quoting closed text…`: exit 0 and a pass |
| R2 | A rejection from an async `disconnected` listener at the last browser's close lands after the crash route is removed: exit 0, one pass | Astra 2 (A2-1) | high | `A2 rejection at the final disconnect still fails finishWalk`: exit 0 and a pass |
| R3 | An adopted port sits on no ticket: this chat can release it mid-walk, another session reserve it, and the walk's next browser uses it (pictures of the wrong build) | Astra 1 (#2), Astra 2 (A2-3); Fable "looked at" | high | `Seat1 adopted preview stays reserved…` (`released: true`, wrong address accepted), `A2 adopted port cannot be released…`, `A2 after release and reassignment…` |
| R4 | Two groups in one process: one ending cleanly excuses the other's forced ending: exit 0, one pass | Astra 1 (#3), Astra 2 (A2-5); Opus "looked at" | medium | `Seat1 an overdue group beside a clean ending…`, `A2 a lost booking cannot be excused…`, `A2 an unrelated clean group…` |
| R5 | After an adoption, a child asking explicitly for the automatic number opens (§4 step 5 says a numbered child request is refused) | Astra 2 (A2-4) | medium | `A2 child cannot explicitly select the automatic number after adoption` |
| R6 | The guard misses typed-key forms: `env -u/-i/--`, `export A=1 KEY`, `declare -x KEY`, PowerShell `Set-Item Env:`, `${env:…}`, `SetEnvironmentVariable`, and any line naming no tool (its first filter) | Opus (F1), Astra 2 (A2-6); Fable "looked at" | medium | `OPUS G1–G4` (G0 control passes); six `A2 typed holder…` / `A2 bare holder…` tests |
| R7 | PowerShell's ordinary `$RAPTOR_GATE_HOLDER = …` (a local variable, no environment) is refused | Astra 2 (A2-7); Opus "looked at" | low | `A2 PS local variable does not set the environment` |
| R8 | One sharing blip reading the ports folder at adoption fails the walk with "Check the port reservation for P" | Fable (FXR 1) | low | `FXR 1 …`: "Check the port reservation for 4601" |
| R9 | A lock removal that deletes `owner.txt` and then is refused leaves an ownerless folder: every walk, unit file and install refused, heavy runs wait, until `release` | Fable (FXR 2) | low trigger, wide harm | `FXR 2 …`: "Cannot verify unreadable heavy owner" |
| R10 | A closed error landing after the group ended while the place's return is retried is not excused: a false fail (never a false pass) | Fable (FXR 3) | low | `FXR 3 …`: exit 1, expected 0 |

**Wording notes, not code:** on Windows a missing permission reaches Node as EPERM, not EACCES, so D4188's "at once …
if permission is missing" waits the minute first (Opus, Fable — for the evidence sheet); the shipping rules' booked-places
sentence leaves out D4186's "or are refused" (Opus's rule-line read — a rule line, Astra's to write under D4037).

**What it says about the design:** R1, R2, R4 and R10 — and the mid-build fault fixed in `21f81d8dd1` — all come from
piece 2's one exception (excuse Playwright's closed error while a walk is ending). Under his rule (D4128: a fault that
comes back means stop patching, a fresh Fable rethinks the design), the planner's judgement of this round starts there.
