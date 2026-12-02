Model: Opus 5.5 (claude-opus-5-5)

# U4: the fresh, blind Opus read

I worked only in D:/cx/u4r-opus. I read READ-BRIEF.md in full, READ-U4.patch, the files it touches (read whole where it touches them), their callers, the four test files and the build brief (head sections, §1–§5).

- I opened no other folder, no other reader's report and no walk.
- HANDOFF.md is present at the copy's root, although the order says it had been taken out. I did not open it.
- No compaction happened during this run.
- I changed no file of the repo. The only files I added are my two proof tests, both inside this copy.

## Finding 1 (low): clearing the search folds the Archived fold over his open archived row

The rule is "a group holding his open row is never folded by the search". The squadron folds keep it; the Archived fold does not.

**Scenario** (Kestrel on 149's page, Merlin archived, the Archived fold shut):
1. He types "merlin", which opens the fold on Merlin.
2. He opens Merlin's row and types "Wizard" in its callsign box.
3. He clears the search.

- **Expected:** the fold stays open on his open row, as "▾ 142" does in the same sequence.
- **Actual:** the fold folds shut. His row and its typing are out of sight. The typing is held and still counted, and no note appears. He gets it back only by pressing "▸ Archived" again.
- **What would prove the code correct:** `aria-expanded` reads "true" and the `#accArCs` box still reads "Wizard" after clearing.

**Test:** `D:/cx/u4r-opus/raptor-port/src/ui/zz-opus-proof-1.test.tsx`. It was run alone; the control passes and the Archived case fails.
- Control, passing: "a squadron fold (142 on 149's page) opened by the search, Ranger's row opened in it — cleared, the fold stays open on his row".
- Failing: "the Archived fold: opened by the search "merlin", Merlin's row opened and a callsign typed — cleared, the fold must stay open on his row".

Output:
```
- Expected / + Received
  { "counted": true,
-   "expanded": "true",
-   "typed": "Wizard",
+   "expanded": "false",
+   "typed": null }
Tests  1 failed | 1 passed (2)
```

**Cause:** `src/ui/UsersPanel.tsx`.
- The page passes `held: heldPlace` to `withPage` (around l.2150).
- `heldPlace` comes from `openPlace`, which returns null for an archived man (l.~1924–1929).
- So `foldIsOpen(ARCHIVED, …, held)` (`usersfilter-model.ts` l.122) never sees the Archived fold as holding his open row.
- On clearing, the fold falls back to his choice from before the search (`tap[ARCHIVED]`, false).
- U4 moved the Archived fold into the folds' shared model but did not extend `held` to it.
- This was the behaviour before U4 too (`archOpen` was set to null on every keystroke). U4 now claims one rule for every fold, so it shows as a gap.

**Fix.** I recommend the narrow version, because it keeps the pinned R3a test "his press on ▾ Archived during a search … held":
1. In the search box's `onChange` (around l.2265), next to the reset of `q`, keep the Archived fold open when it is showing his open archived row:
   `const keepArch = drawn && !!editing && !!P(editing)?.archived && archOpenNow`
   `setFolds(fo => { const n = Object.keys(fo.q).length ? { ...fo, q: {} } : fo; return keepArch ? { ...n, tap: { ...n.tap, [ARCHIVED]: true } } : n })`
2. Leave `pressArch` as it is, so his own press still folds the fold and holds the row.
3. Run `zz-opus-proof-1` and the three R3a tests in `msq-s2-page.test.tsx`. All should be green. The pin "closed; a matching search opens it; cleared — closed again" has no open row, so it is unaffected.

The alternative is to pass `held = ARCHIVED` for an open archived row. That makes "▾ Archived" a dead button while the row is open, unless `pressArch` gains a close like the E9h close on squadron folds. That would change a pinned behaviour, so it is the orchestrator's call.

## Checked and sound (explicit negatives)

- **One matcher (R5, Q9).** Each group's rows in `order` are exactly the rows the page draws: People's `v.groups[0].rows`, `view.archived`, and each fold's `f.rows`. `shows` and `nobody` read only those rows. `UsersFold.matched` is computed the same way and is no longer read anywhere. Plan holders on People and every fold are matched by callsign only. The CAT chips, the whole counts and the requests waiting do not depend on the search. There is no second test that could read a sign-in of a man off the page's own roster.
- **Order and the two rules.** Rule A goes with Waiting. Rule B needs a fold that shows plus People, Archived or one of U5's groups showing above it. I found no state with a rule first, two rules in a row or a rule alone. Proof 2 drew these combinations, all green:
  - request + Add form + "zzqq": add, its rule, Waiting, rule A, Nobody matches.
  - request + "merlin": Waiting, rule A, Archived; no rule B.
  - Saber on 150's page: one fold each for "ranger" and "osprey", never People.
- **"Nobody matches."** Waiting never counts toward it. The page-level line and People's in-list line can never both be drawn: People with no rows shows only when no search is typed. The in-list line is kept with a tick and no search (D3094).
- **Waiting** is never filtered while it has requests. It is hidden only when a search is typed and nobody is waiting. Its count and the Waiting list both read `waitingHere()`.
- **The Archived fold** shows while searching only when an archived man matches, and opens on him (D3093).
  - Its no-search choice survives a search. Proof 2 case 3 passes: his open archived row in a fold he opened by hand is held through a search that hides it, with no note and still counted, and comes back with the typing on clearing.
  - A press during the search lasts until the search changes.
- **The open row.**
  - `drawn` (`rowInView`) agrees with what is drawn. A fold whose rows hold the open row always shows and, through `held`, is open.
  - `hisOwnAsBefore` now compares the folds as one value, and a search, a press or a landing always gives it a new one. So no own act is read as "left the list" and no note can be raised by a group hiding.
  - `stillListed` reads the same model rule, with `{ folds: at.arch }`.
  - The press-time checks (`listedNow`) read the drawn Archived open state.
- **Landings.**
  - "Edit on 142 →" and the bell's landing for another man clear the search.
  - The Plan-line fold landing opens the man's fold and lets go his presses made during the search.
  - The bell's landing for the open man keeps a search only when that search finds him, so his ringed row is drawn.
  - A landing setting the Archived fold shut for a non-archived man is pinned (rejudge4 §22). It is noted below, not raised.
- **CSS.** `.od-top + #accWaitHead` applies only when Waiting directly follows the top row. It never applies with the Add form open.
- **Unit ids** cannot collide with the "archived" key (`newId('u')`).

## Notes, not findings

- His press on "▾ Archived" over his open archived row holds the row. On a squadron fold the same press closes it (E9h). This is deliberate and pinned, but it is an asymmetry he may notice.
- A bell landing for a non-archived man resets his no-search choice of the Archived fold to shut. It is pinned (rejudge4 §22) and was behaviour before U4.
- A landing that sets the search to a man's callsign (not through the box) keeps his presses made during the previous search on other folds. This was there before U4 and is reachable only when a tick hides the man.
- KR is not on this branch. Once it lands, a pick will silently drop a row held in a hidden group (D2825), as ruled.

## Not checked

- The drawing check: the pixel gaps for `s2-06`, `s2-07` and `s2-10`, and for "Nobody matches." or People's heading directly under the top row. The drawings are not in this lean copy, and that check is the host's.
- The phone layout.
- The whole suite. I ran only my two proof files, one at a time.

Proof files:
- D:/cx/u4r-opus/raptor-port/src/ui/zz-opus-proof-1.test.tsx (1 failing, 1 passing control)
- D:/cx/u4r-opus/raptor-port/src/ui/zz-opus-proof-2.test.tsx (4 passing: the explicit negatives)
