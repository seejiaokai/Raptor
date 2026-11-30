Model: Fable 5.2 (claude-fable-5-2).

## What I changed (U3 fix round 5, worktree D:/wt/a223-u3, nothing committed or pushed)
The brief's fix exactly, in `escBackAt` of `raptor-port/src/ui/UsersPanel.tsx`:
1. After `man = P(pid)`: `const live = !!man && !man.archived && !man.deleted`.
2. In `order`: `...under(homeOn(pid, todayIso()))` became `...(live ? under(homeOn(pid, todayIso())) : [])`.
3. Step 1 (`place`) untouched.
4. The comment's step 2 now ends: "— only for a man live today — an archived or deleted man stands under no heading (fix round 5: a group lists live men only, so Enter on it would open a list that does not hold him)."
5. A lasting test in `msq-s2-u3-page.test.tsx`, a new block "fix round 5 — Escape's step 2: his home's heading only for a man live today" placed straight after round 4's block: two cases (archived; archived and deleted) — Kestrel opens Hunter on People, keys in the row, Saber acts through the real sign-in with nothing redrawn, Escape: row closed, no row of his on the page, the 142 heading still there and folded, the keys in the search box. It needed three added imports in that test file (`SIGN`, `type Who` from the test world; `sessionFor`, `signIn` from accounts; `SESSION, ME, setSession, setMe` from auth).

Nothing a person sees changes; no new words.

## Seen failing, then passing
- Before the fix (round 4 as built): `zz-fable-3-f4` 2 of 2 failed (keys on the "▸ 142 · 60 people" heading), `zz-opus-2-f4` 1 of 1 failed.
- The lasting test, run with the source fix taken out: `msq-s2-u3-page` 2 failed, 35 passed — the two new cases, failing for the right reason.
- After the fix: `zz-fable-3-f4` 2/2, `zz-opus-2-f4` 1/1 pass.

## Checks after the fix (one file at a time)
| File | Result |
|---|---|
| msq-s2-u3-page | 37/37 |
| msq-s2-u3-model | 20/20 |
| msq-s2-u3-edit | 14/14 |
| msq-s2-rejudge10 | 27/27 |
| escwindows | 24/24 |
| msq-guard-rollcall | 49/49 |
| msq-sqnlist-escape-over-input | 4/4 |
| oilkeysback | 6/6 |
| msq-squadrons-panel | 17/17 |
| engine/inputs-readers | 7/7 |
| state/perms-scan | 2/2 |
| `npx tsc -b` | exit 0, clean |

## Every file changed
- `D:/wt/a223-u3/raptor-port/src/ui/UsersPanel.tsx` (+4 −2)
- `D:/wt/a223-u3/raptor-port/src/ui/msq-s2-u3-page.test.tsx` (+38 −2)

The `zz-` proof copies in `src/ui/` and `zz-fable-say.txt` are deleted; `git status` shows only the two files above (plus the `.tmp/` folder that was already untracked).

## Things to know
- The worktree's tip is `16eaee798` (the notes commit carrying round 4's read and this brief), one above the brief's `41fa7ce1a`; the app code is the same.
- To see the lasting test fail I briefly set the source fix aside with a git stash of that one file and put it straight back; the shared stash list is as it was before (top entry still "chat198: stray walk pictures d1444").

## Leads unfixed
None found. One observation, not a fault: step 3 (his row wherever the page still draws it) stays unguarded, on purpose — the brief asks for "any row of his still drawn, first".