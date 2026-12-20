# [SPENT-LINES-CLEANUP] step 2 - the record (chat 477, 19 Dec 26)

His D4232; step 1's record `2026-12-18-spent-lines-step1-record.md`. Branch `claude/spent-lines-471`, from `main` at
0912d77284. The opening line said chat 471; that number and 472-476 were taken, so this is chat 477.

## Scope

The eight area pages: Astra's search sections A2, C and D, [AL-LOOK-STALE-LINES] and the spent citations. 39 changes
on 8 pages, no page grown past its limit, none raised. Six rulings spent and archived: D1983, D2024, D2025, D2049,
D2052, D2339. D2051 (the shortened warnings he likes) stays live.

**Skipped (an open branch changes the line, D4232):** Scheduler "This page is the rules diet's step" (D1938) and "The
changes window's eleven readings"; Leave War "This page is the rules diet's step" (D1938), the Balances headings line
(D2156, "built on pull request 801") and "Wherever the war decides" ("live 28 Nov 26"); Inputs "One row on the schedule"
(D662). Branches: the multi-squadron batch, `claude/draft-count-handover-360`. Found by `overlap.mjs`: every line of each
page on `main` that any unmerged branch of the last 21 days changes (29 unmerged branches). The amendment lines, thought
blocked on 18 Dec 26, were free.

**Not stale after all (Astra's find):** the amendment key still says "Changed in", and members' version list still has no
older versions; both belong to the open [SEL-JUMP] job (D3139, D3134) and are stated so.

## Outside the two searches - put to him, not changed

D4232 covers only the lines the two searches found. Texts written by Astra (`...-step2-astra.md`, its E block):

- Scheduler 106 (what his bell says when his SANS posting changes) and 107 (the reminder, once read) say "not built"; both
  are built (`src/leavewar/sans-ahead.test.ts`, `sans-words-156.test.tsx`, `sans-reads-156.test.tsx`).
- 108 (what the reminder counts) is partly built: the separate line for anything else he is put on is not
  ([SANS-INFO-LINE]).
- 109 (the schedulers' line) is rightly "not built" ([SANS-SCHED-BELL]); Astra's text only spells it out.
- Fable's: Scheduler "A day is never published or signed off while an item on it has a start and no end" still carries
  "live 27 Nov 26 (pull request 858), Fable reading after 30 Nov".
- Astra's: the notifications register's B13 still says SC MAIN and some flying standby lines count for the SANS reminder; the
  app and its tests leave them out.

## Who did what

- **Host (Opus 5.5):** checked each line's job against GitHub, the backlog's archive, the source and the tests; applied
  the texts by script word for word; archived the six rulings; reproduced every finding. No Opus helper ran.
- **Astra (high):** wrote every line (`...-step2-astra-brief.md`, `...-step2-astra.md`) and the fixes.
- **Blind reads (D4232):** a fresh Fable (high) in the fresh Opus seat, `...-step2-read-fable.md`: 1 medium, 7 low; a fresh
  Astra (high), `...-step2-read-astra.md`: 2 medium, 3 low. Each read its own exported copy with the writer's files left out
  (`mkcopy.sh`), after step 1's reader met them in a search. The host reproduced all; all taken.
- **Readers' own finds (D4122):** Fable alone 6 (the OIL republish order, "that Saturday", the two dangling openings, the
  converted pages' last sentences, the grid's desktop sentence, the bell pointer); Astra alone 3 (the two permission checks,
  two leaves across noon, the step-and-flight conflict); both 2 ("short and concise", the engine line).

## Fix rounds

**Round 1 (K1-K12),** 14 lines: brief `...-step2-astra-fix-brief.md`, texts `...-step2-astra-fix.md`, applied word for word. A
fresh Astra (high) read only the fix (`...-step2-read-fix-brief.md`, `...-step2-read-fix-astra.md`): eleven points closed, 2
medium and 2 low found, the host reproducing all four - Tracker's "until he says, one at a time" had been dropped (the
host's brief had asked whether it was spent: it is not); the AL tag under Signed was called a button, which is still
[SEL-JUMP]'s; the conflict line missed two cases of `flightAt`; the Quals tests were stated as complete. Its own finds
(D4122): 4.

**Round 2 (L1-L4),** four lines: `...-step2-astra-fix2-brief.md`, `...-step2-astra-fix2.md`, applied word for word but for two
dashes the host put back as the app prints them in the sample warning's line. Read by a fresh Astra (high),
`...-step2-read-fix2-brief.md`, `...-step2-read-fix2-astra.md`: L1 and L2 fixed; one low taken - on the conflict line, the whole-period and
two-flight cases are the build's choices, now stated as what the app does and not as his ruling, in the reader's own words, put in by
the host and not read again; one not taken - L4's "a test fails if app and table differ" is D200's own sentence and the old
line's, not a new claim. Its own finds (D4122): 1 taken.

**Seen, not this job:** the general page's D1537 line says the engine's "strict checks switched off", his ruling's own words,
while the build checks the engine too and keeps its old exceptions; a comment in `raptor-port/src/engine/publish.ts` still
cites the archived D2024 (a code file, left alone in a notes job).
