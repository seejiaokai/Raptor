# Brief — fix what two blind readers found in the new tests and the register's check (chat A279, 5 Dec 26)

You are an Opus builder fixing findings. Tests and one check script only — **no app file changes are kept, anywhere**.
Do not open `HANDOFF.md`. Read this brief whole first.

## Background (short)

The owner ruled (D3306, D3307) that a built rule written out on a rulings page may leave the page once tests are
PROVED to hold every claim it makes: a case counts only if it passes on the app as it is AND fails at its own named
assertion when the app is changed so that its one claim is false. Tonight 46 unit cases and 5 browser cases were
added (each at the END of its file under the marker comment "Held-by-tests cases (chat A279…"), and a check
(`raptor-port/scripts/held-by-tests.mjs`) that fails the document check when a test title the register
`raptor-port/docs/held-by-tests.md` names is gone or skipped. Two readers, blind to each other, then read commit
3d1f61330. Their reports — read the findings assigned to you in BOTH, whole:

- `C:/Users/User/projects/Raptor/.claude/worktrees/rules-pages-tighten-274-c678d7/raptor-port/docs/superpowers/briefs/2026-12-05-built-rules-first-batch-code-read-opus.md` (findings F1–F13)
- `…/2026-12-05-built-rules-first-batch-code-read-astra.md` (findings 1–9; Astra could not run anything — its outcomes are predictions for you to test)

The page lines the cases serve: `.claude/rules/decisions/scheduler.md` (in git history at commit 3d1f61330 the
16 lines under "### Insights", "## Built, stated here"; read them with
`git -C <repo> show 3d1f61330:.claude/rules/decisions/scheduler.md | sed -n '527,543p'`); a ruling's full row:
`grep -h '^| D529 |' <repo>/.claude/decisions-full/*.md` (the shell's grep).

## The method, for EVERY finding assigned to you

1. **Reproduce it first, exactly as the reader states it** — the input fed to the script, or the break of the app
   under which the case is said to stay green (one break a run; the app file put back exactly afterwards). Record
   what happened. A finding that does not reproduce is NOT fixed: write "NOT REPRODUCED", with the exact command,
   input and output, and go on. A finding you reproduce but believe is intended behaviour: write why, and do not
   fix it — the host decides.
2. **Fix it.** Follow the reader's step-by-step fix unless you see a better one (say which and why).
   - A check-script finding is fixed red-first: add the self-test case to `held-by-tests.test.mjs`, see it FAIL,
     then change the script, see it pass, and the whole self-test file pass.
   - A test finding: tighten the assertion, re-title the case to say exactly what it holds, add the missing case, or
     split it. **Never loosen or delete an assertion; never touch a case outside the marker block except where the
     finding names it.** Then prove the repaired case as before: it passes on the untouched app; under a break that
     makes its one claim false it FAILS AT ITS NAMED ASSERTION (not a crash, not another assertion); restored, it
     passes. Also re-run the reader's own break: the case must now fail under it (or say why that break does not
     falsify the claim).
   - If a claim turns out not to be holdable by the route the case uses, say so plainly — a narrower, honest title
     is better than a broad one that cannot fail.
3. **Log it** in your log file (Write tool, saved after each finding): the finding · reproduced? (command, result)
   · what you changed (file, the case's title before → after if it changed, the assertion) · the proof (break,
   failed at, restored) · anything left open.

**Every test title you change or add matters:** the register names tests by exact title. List every title changed
(old → new, verbatim) and every case added (title, file) in your final message.

House rules: single test files only (`npx vitest run <file> -t "<part>"`, read the count of tests run); no full
suite; no build and no browser test unless your assignment says so; no git commits, no push; scripts written as
files with the Write tool (never `node -e`, never a heredoc holding a backslash); match each file's own style;
comments say WHY. The code check must stay clean for what you touch: no `JSON.parse(JSON.stringify(…))` copies in
new lines (use `structuredClone`), no implicit `any` parameters in the `.tsx` test files (write `(x:any)=>`).

## Your final message (short)

A table: finding · reproduced (yes / no / in part) · fixed (how, in a few words) · proved. Then: titles changed
(old → new) and cases added; anything you did not fix and why; files changed; the restore check for app files.
