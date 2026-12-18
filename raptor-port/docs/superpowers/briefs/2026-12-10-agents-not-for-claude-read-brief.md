# Read brief — [AGENTS-NOT-FOR-CLAUDE], the setting change (chat 337, 10 Dec 26)

You are one of two readers, each blind to the other. Do not look for or read any other reader's report, and do not
read `HANDOFF.md`'s chat 337 block if one exists. Read only; change no file; do not commit or push.

## What changed

One commit on branch `claude/agents-not-for-claude-337`: `80033c305`. See it with `git show 80033c305`. It changes only
`.claude/settings.json`: it adds `"claudeMdExcludes": ["**/AGENTS.md"]` and one sentence to that file's
`description`.

## The ruling it carries out

His D3477 (10 Dec 26). Read the full row: `grep -h '^| D3477 |' .claude/decisions-full/how-we-work.md`. Also read the
backlog item: `grep -n -A3 '^### \[AGENTS-NOT-FOR-CLAUDE\]' OUTSTANDING.md`. In short: the guide written for Codex,
`AGENTS.md`, is to stop loading into every Claude chat, while Codex still reads it as now.

Background you may check yourself: Claude Code's documentation, memory page
(https://code.claude.com/docs/en/memory.md, sections on AGENTS.md and on excluding CLAUDE.md files) says Claude reads
`AGENTS.md` only when no `CLAUDE.md` is in the working directory or above, that `claudeMdExcludes` takes glob patterns
matched against absolute file paths, may sit in any settings layer including the project's, and applies to `AGENTS.md`.

## What to answer

1. Does the change do what D3477 says, and nothing more? Could the pattern keep out any file a Claude chat should still
   load, in this project or for a Claude chat opened in a folder inside it?
2. Could it change what Codex reads, or anything else that runs (the hooks, the other settings in the same file)?
3. Is the file still valid, and is the new sentence in `description` accurate and consistent with the rest of it?
4. Does any document a Claude chat loads or reads now say something that is no longer true because of this change
   (for example, a line saying `AGENTS.md` loads into Claude chats, or relying on it)? Search; name file and line.
5. Does `AGENTS.md` hold anything a Claude chat needs that is stated nowhere else a Claude chat loads? Compare it with
   the unscoped files under `.claude/rules/` (those without `paths:`), `.claude/rules/decisions/how-we-work.md`, and
   `raptor-port/CLAUDE.md` (which loads once any file under `raptor-port/` is opened).

A finding counts only with a concrete failure (what would go wrong, for whom, when), its cause and its fix. Say plainly
if you find nothing. Keep the report short: findings first, then one line per question above.
