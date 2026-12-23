# Vendored: pbakaus/impeccable

The `impeccable/` skill directory beside this file comes from
[pbakaus/impeccable](https://github.com/pbakaus/impeccable) **v4.1.1**
(commit `7b646ba`, 14 Aug 26), Apache 2.0 licensed — the licence and NOTICE
ride with it at `impeccable/LICENSE` and `impeccable/NOTICE.md` (© Paul Bakaus).
Three pieces landed, all upstream's own Claude Code payload copied verbatim:

- `.claude/skills/impeccable/` — the skill: `SKILL.md`, 23 command references
  under `reference/`, and the design-detector scripts under `scripts/`.
- `.claude/agents/impeccable-*.md` — four subagents (asset-producer,
  documenter, finish-reviewer, manual-edit-applier).
- `.claude/settings.json` — the design-detector **hook** (see below).

## Why vendored rather than installed

Same reason as superpowers (see `SUPERPOWERS-VENDORED.md`). Impeccable installs
either globally into `~/.claude` or as a plugin under `~/.claude/plugins` — both
per-machine. A Claude Code web/phone session gets a fresh container with only
this repo cloned into it, so a locally-installed copy is never present.
Repo-level skills ship with the clone, so vendoring is the only way the skill
reaches a phone or web session working on THIS project. The owner asked for
exactly that ("use it anywhere, including my phone").

## The hook IS wired in

Unlike superpowers' SessionStart hook (vendored but deliberately dark), this
skill's design-detector hook is **live**, at the owner's request. `.claude/
settings.json` registers it on two events:

- **PostToolUse** (`Edit|Write|MultiEdit`) — an immediate-tier check after a UI
  file changes (5s timeout).
- **Stop** — a full-rule deep pass at the end of a turn (30s timeout).

Both commands self-guard: they no-op silently if `hook.mjs` is missing or if
Node < 22 is on PATH (the container ships v22, so it runs). This was previously
the repo's only `.claude/settings.json` — a later session adding project
settings must MERGE into this file, not overwrite it, or the hook goes dark.

## Local changes to the vendored skill

- **23 Dec 26, the instruction audit** (his "Yes to all", D4391): `SKILL.md`'s opening paragraph and its first two core
  principles said plainly, without "go all out" and "dream big and bold". An upstream refresh overwrites them: reapply.

## Known caveats (not bugs)

- **A critique's snapshot is not saved in this repo** (settled 27 Oct 26, the skill-notes review). `/impeccable
  critique`'s "Persist the Snapshot" step writes `.impeccable/critique/` at the repo root, and the document check fails
  the turn on a new document outside `raptor-port/docs/` (13 Oct 26; skipped by hand again on 22 Oct 26). Here a critique
  skips that step and writes its scores into the look's own record — the evidence sheet or the mock-up page — so its
  trend line, and a later `/impeccable polish`'s inheritance from the snapshot, are not used. The two older snapshots in
  the skill's folders date from before the check.

- **The offline detector is an undercount.** `scripts/detect.mjs` wants
  `htmlparser2`/`css-select`/`css-tree`/`domutils`; a fresh container has none,
  so it falls back to regex matching and prints a DEGRADED banner
  (custom properties, selector matching and computed contrast are not
  evaluated). The full 59-rule path runs via `npx impeccable …`, which pulls
  those deps — that needs the network policy to allow npm, and the allow-listed
  `Bash(npx impeccable *)` in the skill's frontmatter. A look that ran it
  degraded says so in its report: an empty list from it is not a clean bill
  (3 Nov 26).
- **Node 22+ required for the hook.** Below that it prints a one-time
  "not running" system message and exits 0.
- **The design checker's settings are two copies here** (8 Nov 26, chat 19):
  the hook and `hook-admin.mjs` read and write the `.impeccable/config.json` of
  the folder they are run from, so this repo keeps one at its root and a
  byte-for-byte copy in `raptor-port/`, and the document check fails while they
  differ (`raptor-port/docs/file-map.md`). An exception added by
  `hook-admin.mjs` lands in the copy of the folder it was run from: copy that
  file over the other in the same change (3 Nov 26: one run from `raptor-port/`
  wrote a second, separate file).
- **A read-only critique injects the detector itself.** `/impeccable
  critique`'s Assessment B starts `scripts/live-server.mjs`, which writes
  session and annotation folders and a server-info file into the project. A
  helper that must change nothing loads the browser detector
  (`scripts/detector/detect-antipatterns-browser.js`, what the live server
  serves as `/detect.js`)
  straight into the page with a script tag; it then switches off the
  detector's own banner's pointer events, and does not report that banner's
  gradient text or larger type as the page's faults (3 Nov 26).

## Updating

**READ FIRST — his ruling D623 (7 Oct 26): working guides and the tools that run automatically here stay in a form
different models can read and review.** On 7 Oct 26 an update to **v4.5.0** was tried on a throwaway branch and undone
(nothing committed). What it does, checked first-hand:
- it **deletes about a hundred readable script files** (the design-detector, `hook.mjs`, `context.mjs` among them, and
  `LICENSE` / `NOTICE.md`) and installs **one 17 MB program**, `scripts/bin/windows-x64/impeccable.exe`, with two small
  launchers — Windows only, so a phone or web session (a Linux container, the reason this skill is vendored) would have to
  download its own;
- it **rewrites both hook commands in `.claude/settings.json`** to run that program after every UI edit and at every
  Stop — and did so although run with `--no-hooks`;
- nobody can read the program, so D70's two reads cannot cover what would run on every turn.
The publisher's notes say the guide still works from its written references when the program is blocked, naming the checks
it could not run — not tested here. **So: v4.1.1 stays — and the NEXT update is v4.1.3, after the Inputs / SANS calendar job
(his ruling D625, 7 Oct 26).** v4.1.3 (tag `skill-v4.1.3`, 2 Sep 26) is the last version built from readable scripts: it and
v4.1.2 still ship `hook.mjs` and the script files; v4.2.0 (4 Sep 26) and every version since ship the launcher for the
downloaded program (checked on the publisher's site, version by version, 7 Oct 26). Copy from that TAG, not from the head
of the publisher's repo; merge the hook lines by hand; Astra reads the change, beside a fresh, blind Opus reader, before he approves it (D70, D1761; Sol 6.1 only on his call)
(`OUTSTANDING.md` `[IMPECCABLE-UPDATE]`). **Never run the tool's own updater (`npx impeccable update`) in this
repo** — the skill's start-up notice suggests it; the steps below are the way.

No auto-update. Re-clone upstream and re-copy the three pieces:

```sh
git clone --depth 1 --branch skill-v4.1.3 https://github.com/pbakaus/impeccable.git /tmp/imp   # the tag D625 names — never the head
cp -a /tmp/imp/.claude/skills/impeccable/. .claude/skills/impeccable/
cp /tmp/imp/.claude/agents/impeccable-*.md .claude/agents/
cp /tmp/imp/LICENSE .claude/skills/impeccable/LICENSE
cp /tmp/imp/NOTICE.md .claude/skills/impeccable/NOTICE.md
# settings.json carries the hook — re-copy ONLY if this repo has no other
# settings; otherwise merge upstream's hooks block by hand.
```

Check upstream's release notes first: the SKILL description is broad
("design, redesign, shape, critique, audit, polish…"), so a version bump can
change how often it fires.

## Overlap with what this repo already has

Not conflicts, but know they coexist. Impeccable is frontend-design-focused,
which is squarely this app's territory (measured CSS/geometry contracts,
`scheduler.css`), so it is genuinely relevant here rather than dead weight.

| impeccable covers | already partly covered by |
|---|---|
| chart/visualisation colour + layout | the `dataviz` skill |
| artifact/page visual design | the `artifact-design` skill |
| "verify in bounded passes, then stop" | `CLAUDE.md` §Build & verify — **that one wins** for this repo's five real gates; do not let the skill's own QA loop replace them |
