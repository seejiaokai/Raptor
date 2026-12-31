# The GitHub shrink — the move to a new project, talon (his D3376, [GITHUB-SHRINK])

**Revision 5, 7 Dec 26 (a fresh Fable, folding in the scripts' read — step 0.4's one read of appendices A–D; revision 4 folded in round 3's reads, the last by the cap) — rehearsal 2 is the proof; a further read only on his word.** From here the job runs in an Opus chat:
Opus runs the commands, checks every result and keeps the records; fresh Fable helpers revise the plan and its scripts
and check each high-risk step before it runs — on the switch day each step that cannot be undone (his D3421, 7 Dec 26).
Written 6 Dec 26 by a fresh Fable, from the repo as it stood at `6195e0c38`; revised against `main` at `f148f9c2e`
(revision 2); revisions 3, 4 and 5's figures are measured on backup 1, whose `main` is `115ff8108` — a day older, the
same 101,186 pictures under the walk folders. A plan only: nothing here has been run except the first rehearsal
(6 Dec) and read-only measurements (7 Dec, below). It must not run before rehearsal 2 (step 0.2) and his go (step
1.6).

## For him — what will happen, in plain words

- **What:** a new GitHub project named **talon** is made. It holds everything the Raptor project holds — every
  version of the app, every note, every evidence sheet — except the bulk of the old walk screenshots: about
  93,000 of the 101,000 pictures go, about 11.4 GB of 12.3 GB.
- **What stays, about 8,500 pictures:** every approved drawing and mock-up picture that a ruling, the app's
  code, a test, the drawing check, a plan, a guide or a mock-up page points to; everything in the drawing check's
  own folders; **every picture shown by a questions page or a mock-up page that is kept in the project; the
  folders of pictures made for you — drawings, mock-ups, proposals, questions, side-by-side pairs, the pictures of
  a look — and any picture whose own name says "proposed";** the pictures and recordings you sent yourself; each
  picture an evidence sheet names one by one; the pictures the open backlog items still point to; **and the
  pictures put to you that only a search by hand finds** — a page that lived only on claude.ai left no list of
  what it showed, so the agent reads every note that says "put to him" and adds those pictures one folder at a
  time (19 such lines today). That search is done again on the day. A picture it still misses is not
  lost: the archive keeps every one. About 1,800 ordinary old walk pictures (0.23 GB) also stay, only because a
  plan points at their whole folder — kept to be on the safe side. The list is made by a script, was checked by
  three rounds of readers and then one more read of the scripts themselves, and is shown to you — its size and
  what is on it — before you say go.
- **How big:** about 2.4 GB instead of about 10 GB (the first estimate, 1 GB, left the approved drawings
  out; the second, 2 GB, left out the pages and folders above — the readers caught both). The second rehearsal
  measured it on 8 Dec 26: 2.33 GiB, 2.4 GB on disk.
- **The old Raptor project is not touched.** It stays on GitHub as the archive, pictures and all. An old pull
  request number (say "826") means the one in the archive; talon starts counting again from 1. An old walk's
  pictures can still be fetched from the archive when a job needs them.
- **One small thing you may notice:** in Raptor, each merge shows GitHub's green "Verified" mark. In talon the
  old merges show without it — the history is rebuilt on this PC, and the mark cannot be carried across. Nothing
  is lost, and new merges made in talon get the mark as before.
- **What changes for you:** the GitHub link becomes `https://seejiaokai.github.io/talon/` (a new bookmark on your
  iPhone — and a new Home Screen icon, if you made one for the old link; your saved data comes along, the browser
  keeps it under the same site). The live app on Vercel keeps its address.
- **When:** after the multi-squadron batch is merged live, on your new account, with no other chat running. About
  half a day, most of it waiting. The second rehearsal's times (8 Dec 26): the copy of the backup about 40
  minutes; the list of pictures kept about 4–5 minutes, made three times; the slimming itself under a minute; its
  check about 3½ minutes; pressing every control of every mock-up page, old against new, about 1½ hours; the tests
  about 15 minutes; the secrets scan about 2 minutes; the upload a few minutes — your own pasted line took about 40
  seconds.
- **What you do yourself** (each spelled out at its step, with what you will see): say yes to one small download
  before the rehearsal (the secrets scanner, from its makers' own page — without it nothing can be checked for
  keys before it is public, so the job waits for it); copy one backup file to your external drive; paste one line
  into the Terminal (the first push of `main` — the project's guard rightly stops the agent doing that); about six
  clicks in Vercel; maybe two clicks to let Vercel and Claude see the new project; "merge live" once; a look on
  your phone; and near the end close the Claude app, rename two folders and open a fresh chat with a line the
  agent gives you. After the rehearsal, a few clicks to delete the practice project.
- **Four choices are yours,** asked together with your go, each with a recommendation: make the old project
  read-only; switch the old link off; whether the second person who can write to Raptor today is added to talon;
  and whether the old project's open pull requests are closed with a note pointing to talon. The agent carries
  each out on your word and tells you what you will then see; each is undone by a click.
- **If anything goes wrong:** until the last step the old project is still the working one, so the way back is
  "stop and carry on in Raptor". **Nothing is deleted on the day** — not the old main folder, not any chat's
  working copy, not a backup. Two weeks after you have said it is good, the agent lists what can go and deletes
  only what you agree to.

## What was found in the repo (the facts the steps rest on)

Line numbers are as read on 6 Dec 26; each is read again on the day before it is edited.

| Thing | Where | What the switch does |
|---|---|---|
| The app's build address | `raptor-port/vite.config.ts` — `base: './'` (relative) | nothing: the same build serves at any address |
| The GitHub link's address, written out | `.github/workflows/pages.yml` lines 4, 6, 125 (`--base /Raptor/`), 139, 193 (`--base "/Raptor/pr/$PR/"`), 215 | six lines to `/talon/` (step 6.2) |
| The project's name in workflows | every other use is `${{ github.repository }}` / `$REPO` (`pages.yml`, `deploy.yml`) | nothing |
| The publish script | `raptor-port/scripts/pages-publish.mjs` — takes `--remote`, names the address only in its comment (lines 3, 7); makes `gh-pages` itself if missing | comment only |
| Vercel | `vercel.json` (root; `main` only, D3355) and `raptor-port/scripts/vercel-ignore.mjs` — neither names the project; an earlier-build id it cannot find means "build" | nothing in the repo; his clicks (step 6.4) |
| Notes and scripts naming `seejiaokai/Raptor` or `/Raptor/` (searched again 7 Dec 26 on `main`) | `raptor-port/docs/shipping-steps.md` (76, 109 — the guide every merge opens), `gates-and-deploy.md` (249, 251, 257, 688), `data-schema.md` (33), `file-map.md`, `guide-full.md` (523–526), `raptor-port/CLAUDE.md` (109), `raptor-port/src/storage/dataspace.ts` (comment, 4–5), `raptor-port/scripts/handpass/live-check.mjs` (14, 33) and `bre-pages-check.mjs` (5, 6), `HANDOFF.md`, `OUTSTANDING.md` (354, 488). Left as dated stories: `deploy.yml` 173, the four `docs/mock/2026-12-01-al-look-readings/index*.html` pages, the old jobs' local-server walk scripts (`pfm-serve.mjs`, `pfm-probe.mjs`, `lw-pages-check.mjs`), archives | step 6.2 |
| The secrets scan's allow-list | `.gitleaksignore` — 21 lines begin with a commit id; every id changes in talon. A whole-history finding turns a run red only on a **manual** run; on a pull request or a push it is a warning (`secrets-scan.yml`, its header) | re-keyed from the commit map and proven by a strict whole-history scan **before** anything is pushed (step 3.8), and by the manual run after the merge (step 6.5) |
| The walk pictures | `raptor-port/docs/img/handpass/` on `main`: 101,186 picture files, 12,337 MB (`.png` 101,086, `.jpg` 68, `.webp` 32; no other picture or video kind, no upper-case ending); 394 folders at its top; about 3,700 other files there (results, notes, pages, scripts) which all stay | the pictures not on the keep list leave the history (step 2.4) |
| The pictures that must stay — **the keep list** | found by script (appendix A) plus a hand-kept list (appendix D, 29 lines since 8 Dec 26); measured 7 Dec 26 on backup 1: **8,485 on `main`, 909 MB; 10,423 paths with all 110 unmerged branches**; the reasons, the counts and the checks are in §The keep list. 231 pages (`.html`) outside the app's own code: 171 under `docs/mock/`, 32 inside the walk folders — questions and mock-up pages put to him among them | saved, shown to him, used by the filter, proven after it (steps 1.5, 2.3, 2.4, 3.3–3.5) |
| Lean copies | `raptor-port/scripts/lean-copy.mjs` (rule: media files under `raptor-port/docs/img/handpass/`, never a path with a `/drawcheck/` or `/drawcheck-records/` folder in it); its hooks in `.claude/settings.json`; git's own two hooks live in the main folder's `.git/hooks`, put there by `install`. Its `get` reads the copy's own project, so after the switch it can fetch a kept picture and **cannot** fetch a dropped one; its note and the guide (`gates-and-deploy.md` §Lean working copies) say every old picture "stays in the main folder and on GitHub" | the note, its test and the guide corrected (step 6.2); `install` run again in the new main folder (step 7.5); fetching an old walk from the archive is step 6.2's tested recipe |
| The push guard | `.claude/hooks/push-guard.mjs` — refuses any push landing on `main`, on any remote; `--all` / `--mirror` / `--branches`; **and any branch pattern with a `*`**; it looks each named branch up on GitHub; no override | he pastes the push of `main` (step 4.3); every other branch goes by its own name, about 50 a push (step 4.4); never edited |
| The main folder's own git settings | `core.autocrlf=false`, `user.name=Claude`, `user.email=noreply@anthropic.com`, `extensions.worktreeConfig=true`, `push.default=upstream`. A fresh clone on this PC takes `core.autocrlf=true` and then fails 5 test files (first rehearsal) | every clone of talon is made with `-c core.autocrlf=false`; the new main folder gets all five, read back (step 7.2) |
| GitHub settings today (read 6 Dec 26, `gh api`; collaborators 7 Dec) | public; Pages "from a branch", `gh-pages`, root, HTTPS on; **one ruleset "main: secrets scan"** on the default branch: no deletion, no force-push, required checks `secrets scan` and `checks passed` (GitHub Actions), not strict, no bypass; no classic branch protection; secret scanning on, push protection on, 0 alerts; Actions on, all actions allowed, workflow permission read-only, may not approve reviews; **no secrets, no variables** (`CI_ON_GITHUB` unset — while public the gates run on GitHub's machines); no webhooks, no deploy keys, no tags, no releases, no issues; wiki off; all three merge kinds allowed; delete-branch-on-merge off; auto-merge off; Dependabot off; **two people can write: the owner, and a collaborator `OverFridge` (write)** | recreated by the agent through `gh api` (step 5), read back; the collaborator only on his word (steps 1.6, 5.1) |
| Size of the job (backup 1, as the readers counted it; re-counted on the day) | 11,588 commits on all references, 11,201 on the branches without `gh-pages`, 9,278 on `main` (9,290 on 7 Dec); 701 branches + `gh-pages`; 918 `refs/pull/*`; 6 open pull requests on 7 Dec (826, 840, 848, 880, 884, 917); about 20 working copies on the PC, most on a detached commit, one of them Codex's (locked) | — |

## The keep list — which pictures stay, how they are found, how it is proven (round 1's rows 1, 3; round 2's rows 1–4; round 3's rows 1–3, 5; the scripts' read, findings 1, 2, 6)

**The choice (round 1, row 1): a keep list applied at the filter, not a copy of the kept pictures to a new folder on
`main` first.** Why, in one line: moving thousands of pictures would mean re-pointing every line that names one — in
the app's code and tests, the drawing check's specs, the rulings and the mock-up pages — a change under `src` with
its own bug check before the switch, while the keep list changes no file at all and lets step 3 prove each picture
by its id.

**The rule.** A picture or video (`.png .jpg .jpeg .gif .webp .mp4 .webm`, any letter case) under
`raptor-port/docs/img/handpass/` is **dropped from every commit unless its path is on the keep list or its name
keeps it (rules a, c, d)**. Every other file anywhere is kept. His standing rule decides a doubt: an approved
drawing or mock-up, a picture put to him (a questions page, a proposal, his own picture) and a job's deciding
picture stay; only plain walk pictures leave. A path is kept when any of these holds:

- **(a) the drawing check's folders** — any folder in its path has `drawcheck` in its name (`drawcheck`,
  `drawcheck-records`, `2026-11-05-drawcheck-cr4`, `drawcheck-fix2`…).
- **(b) it is named by a tracked file,** on `main` or on the tip of any branch not merged into `main` (step 1.2).
  Five kinds of naming file:
  - *a record* — a place that states what a screen must look like: the rulings (`.claude/decisions-full/`,
    `.claude/rules/`, `DECISIONS.md`, `DECISIONS-ARCHIVE.md`); the code (`raptor-port/src`, `e2e`, `probes`,
    `scripts/drawcheck`); the mock-up pages (`.html .css .md .svg` under `raptor-port/docs/mock/`); the plans and
    specs (`docs/superpowers/plans`, `specs`); the guides (every `.md` directly in `raptor-port/docs/` but the two
    inventories, every `CLAUDE.md` and `AGENTS.md`, the skills). A record keeps **a picture it names, every picture
    in a folder it names, and every picture a pattern it names matches** (`…/drawing/*.webp`, a name built in code).
    *Known and left so:* a plan or a spec that says "its pictures are in `<walk folder>/`" keeps that whole walk —
    1,788 pictures, 226 MB, kept for no other reason (`2026-09-21-oil` 415, the change-recording walks 771…). They
    are walk pictures, not drawings; they stay because telling a plan's drawing folder from its walk folder by rule
    would risk a drawing, and 0.23 GB is the price. Said to him in "For him"; his to overrule at 1.6.
  - *a page whose pictures it shows* (round 2, row 1; round 3, row 3) — every `.html` under the walk folders (a
    questions page, a mock-up page, a look page: 32 on `main`; `2026-10-21-consistency-round3/index.html`, D1135,
    D1136) and every `.html` under `raptor-port/docs/mock/`. It keeps **every picture it shows** — each `src`,
    `href`, `poster`, `url(…)` and each quoted picture name in its script, resolved from the page's own folder.
    **Where the picture is not where the link points** (a page was put to him with its pictures copied in; in the
    project they sit elsewhere), it is found by its path's end, else its name: for a page inside a walk folder,
    anywhere in that page's own walk; for a page under `docs/mock/`, in the walk folder that has the page's own
    dated folder name (`docs/mock/2026-11-04-topbar-names/index.html` → `img/handpass/2026-11-04-topbar-names/…`,
    D1643), else where one picture alone in all the walk folders ends so. A link found nowhere goes to the "named
    but absent" report. **A page inside a walk folder whose script builds a picture's address from pieces** (a
    size button: `size + '-' + name + '.png'`) **keeps every picture directly beside it** — its states cannot be
    read from its text (round 3, row 1: the Desktop button of `2026-10-17-allavail-common`'s page, D955); every
    page that builds addresses, wherever it is, is listed for the hand read of step 1.5 and pressed at step 3.5.
  - *a story* — a place that tells what a walk did: the evidence sheets (`raptor-port/docs/handpass/`), the briefs,
    `OUTSTANDING.md`, `OUTSTANDING-ARCHIVE.md`, `HANDOFF.md`, the two inventories (`file-map.md`,
    `walk-ledger.md`), mock-up generator scripts, everything else. A story keeps **a picture it names** — by its
    full path, **or by its file name or its path inside a walk folder, anywhere in a walk folder the same file
    names or names anything in** (round 2, row 1: a sheet's "Pictures: `…/2026-11-08-oil-earn-board/`" and then
    "`w1/W1.2-phone-words-on-now.png`"; a path broken in two by a code mark; **the scripts' read, finding 1:** a
    sheet that names `…/2026-10-31-week-drag-edge-pan/walk/` and then, in its results table,
    `rewalk/w1-one-day.png` — the sister folder counts, the whole walk being the place looked in; and a name
    between quote marks may hold a space or `#`, as "Pictures opened by the host: `Edit Schedule-phone-lit1.png`"
    does) — D3374's "the few pictures that decided something on its evidence sheet". Its
    mention of a whole walk folder keeps nothing: measured, the sheets' folder mentions alone cover about 91,000
    pictures, 11.2 GB — the shrink itself. **So a folder of pictures put to him that only a story names is kept by
    hand, rule (e)** — a rule over "put to him" paragraphs would keep about 3,000 walk pictures, 205 MB, and a wider
    script-name rule 710 walk pictures while still missing some (the Opus reader's measures, round 3).
  - *a walker's own report* (`raptor-port/docs/handpass/parts/`) — a story too, but it lists every picture its
    walker took, so only a picture it names by its full path is kept; with names inside a named folder counted it
    would keep about 5,200 pictures, 644 MB (the Opus reader's measure, round 2) — the walk itself.
  - *a drawing, mock-up or question script among the walk scripts* (round 2, row 2) — a file under
    `raptor-port/scripts/handpass/` whose name has `draw`, `mock`, `question` or `propos` at the start of a word
    (`lw-postin-q23-6-draw.mjs`, `mock-win-middle.mjs`; not `…withdraw…`, not `…drawer…`): it keeps **the pictures
    directly in each walk folder it names** — what it drew — not that folder's sub-folders. A drawing script with
    none of those words in its name (`medical-button.mjs`, `talon-lockup-options.mjs`, `look-rally-changes.mjs`),
    or one that takes its folder from a setting, is not found this way — its pictures are rule (e)'s.
  - Not read at all: the other walk scripts (they make pictures, they cite none), `raptor-port/reference/`, the
    walk folders' other files, binary files.
- **(c) his own pictures** — a folder in its path is named `owner`, or a folder's or the picture's own name begins
  `his-` (`his-recording`, `his-look`, `his-find-rows-D.png` — that last a walker's picture of a fault he found:
  kept as evidence, the label loose).
- **(d) a folder of pictures drawn for him or put to him, or a picture named as a proposal** — a folder in its
  path is named `draw`, `drawing`, `drawings`, `mock`, `mockup`, `mockups`, `proposal`, `proposals`, `question`,
  `questions`, `q` and a number (`q10`, `q16-instr`), `pairs`, `sbs` (side by side) or `compare`, alone or as a
  word of the name (`2026-10-25-lw-drawings`, `handover-mock`, `drawing-fixes`, `sbs-after`), or is named exactly
  `look`; **or the picture's own name has the word `proposed` or `proposal`** (`q20-newest-proposed.png` — added
  by revision 4: 184 on `main`, 3 for that reason alone). *What `look` really keeps*
  (round 3, row 8): 938 pictures on `main`, of which 705 are the desktop half of one scripted walk
  (`2026-12-01-al-look/b/look`, 702 of them kept for no other reason, 1.6 MB) whose phone twin `b/look-phone`
  goes — the rule cannot tell that walk from the pictures of a look put to him (the other 233, in 23 walks), and
  keeping both costs less than risking the second. The `q`+number rule likewise catches one walk folder (6 pictures).
- **(e) the extra-keep list** (round 2, rows 3 and 11; round 3, row 1) — `K/extra-keep.txt` (appendix D): pictures
  the host adds by hand, one line each with its reason — a picture, a folder, or a name with `*`. Today
  29 lines, 618 pictures on `main` (28 lines and 614 on 7 Dec; the 29th, `2026-10-19-rally-changes/final/`'s four
  final pictures for his look, added 8 Dec 26 from rehearsal 2's hand read, D3447 — measured on backup 1's `main`:
  8,489 kept, the four among them as `e:extra`, exit 0): nine lines for
  the folders and patterns that **open** backlog items name for a finding not yet fixed or a picture not yet put
  to him; and nineteen for **pictures put to him that no rule finds** — fifteen the Opus reader of round 3 found
  and worded (the three close-question designs, the "+ Medical" button's variations, the talon name and lockup
  options, the rally box's candidate marks, D345's "History on a phone" drawings and the rest), four more the
  planner added from the same hand read (the medical cards' before-and-after drawing, the question pictures of the
  Leave War declutter round and round 1, the "today" twins of consistency round 3's proposals). It is read by
  every run of the script (`--extra`), its pictures carry the reason `e:extra` in every report, a line without a
  reason or matching no picture stops the run with nothing written, and the host re-reads it against the backlog
  and does the hand read again on the day (step 1.5).

**Rules (a), (c) and (d) hold on every branch and in every old commit:** the filter and the verifier carry the same
rules (appendices B and C), so a drawing-check folder on a branch nobody listed is still kept. Rules (b) and (e)
hold for `main` and for every branch not merged into it, whatever its age (round 3, row 5 — revision 3 read only
branches 30 days old or less: one branch dated 13 Nov alone keeps 995 pictures that would have left the list on a
day after 13 Dec).

**The path forms the script matches**, in each naming file's text (after undoing `%20`-style codes — a run of them
together, so `%E2%9C%95` is read as the one character `✕` (the scripts' read, finding 6) — and `&amp;` codes, and
turning `\` into `/`):
1. whatever follows `img/handpass/` — a full path, a path from the project's top, a `../img/handpass/…` link;
2. a walk folder's own name (`2026-11-07-pictures-round`, checked against the real folder list), alone or with a
   path after it — this catches a path built in pieces in code (`join(HP, '2026-12-01-al-look', …)`). In prose
   (anything but code, mock-up pages and the drawing scripts) a bare folder name with nothing after it is a mention
   of the walk and keeps nothing by itself;
3. in a page or a note (`.html .css .md .svg`), every `src=`, `href=`, `poster=`, `url(…)` and `](…)` link, and in
   a page every quoted picture name, resolved from that file's own folder — a link is read up to its `#` or `?`,
   and as its whole too when that ends in a picture kind (a picture named `a#0.png`; finding 6);
4. in a story or a record's prose, a picture's file name or its path inside a walk folder — bare, or between
   quote marks, where it may hold a space, `#` and the like — kept when the picture is **anywhere in a walk folder
   the same file names, or names anything in** (by form 1, 2, 3 or 5): the whole walk, not only the one
   sub-folder named (finding 1). Which walks a file names is read from its words and the walk folders' names
   alone, never from which pictures a folder still holds — so the answer is the same on the new history, where a
   named sub-folder may have lost every picture (revision 5; see the figures below);
5. **`…/x` (or `.../x`) after a full walk path on the same line** (round 3, row 2) — that path's own folder, or
   the nearest folder above it that holds `x`, then `x`: D345's "`…/2026-09-28-draft-pending/byitem/` and
   `…/histphone/`" is `2026-09-28-draft-pending/histphone/`, the approved "History on a phone" drawings.

A name ending in a picture kind that matches no file goes to a "named but absent" report (already dead today, not
the shrink's doing) — a mock-up page's dead picture links among them now; a story's folder mention that still
drops a picture goes to a "story folders not kept" report, counted by pictures dropped, biggest first. Each run
also writes the pages that keep a picture, what each extra-keep line added, the full list of dropped pictures, and
**the three lists of step 1.5's hand read**: the folders a story says were put to him that still lose pictures,
the dropped pictures named option, candidate or variant, and the pages that build a picture's address.

**Measured, read-only, the night of 7 Dec 26** (revision 5's script of appendix A with appendix D's list, run on
this PC against backup 1, `main` at `115ff8108`, and all 110 branches not merged into `main`; about 4 minutes
for all 111; outputs in `D:/raptor-work/308/talon-r5-fable/out/`, revision 4's in
`D:/raptor-work/303/talon-r4-fable/out/`):

| | Pictures | Size |
|---|---|---|
| Under the walk folders on `main` | 101,186 | 12,337 MB |
| **Kept on `main`** | **8,485** | **909 MB** |
| Dropped on `main` | 92,701 | about 11.4 GB |
| Kept paths, `main` and all 110 unmerged branches together | 10,423 | 993 MB at the biggest branch's tip (`claude/msq-s3-bell-next`, 9,380 kept) |
| Every version of a keep-list path, all history (approximate — git names a repeated picture once) | about 9,491 | about 1,020 MB |

Revision 2's list kept 5,027 on `main` (630 MB); revision 3's 8,194 (886 MB); revision 4 keeps 164 more
than revision 3 (14 MB). With the 35 branches revision 3 read, its list held 9,999 paths; the 75 older
branches and the new rules bring it to 10,171. **Revision 5 keeps 127 more than revision 4 on `main`
(9 MB) and 252 more paths with the branches (10,423), and loses none** — the
lists compared path by path, and each branch's own keep file line by line: the pictures a sheet names by name in
a sister folder of the one it names, or between quote marks with a space in the name (the scripts' read, finding
1). The reader's own two lines kept 90 and 196 more (run again here: the same two lists, byte for byte). They are
not used as written: run on `main` as the new history will hold it, they lost the one reason of 16 of the very
pictures they had added — a sheet's named folder (`…/walk/`) holds no picture once the filter has run, so it no
longer counted as named — and step 3.4 would have stopped rehearsal 2 and the day. Revision 5's form 4 keeps
every picture the reader's lines keep, and 37 more on `main` (56 with the branches) — a name a
file gives where it names a picture of that walk by its full path, or a folder of it that holds no picture — and
gives the same list on the new history (step 3.4, simulated).

By reason on `main` (a picture can have several): a folder drawn for him or put to him (rule d) 2,465; plans and specs 2,381; the evidence sheets 1,309; the code 1,070; the drawing, mock-up and question scripts 1,017; the drawing check's folders 860; the guides 626; the extra-keep list 614; pages inside walk folders 612; the rulings 588; other stories 272; a name saying "proposed" (rule d) 184; the walkers' reports, full path only 126; the mock-up pages 111; his own 50; the inventories 1. How a file named them: a whole folder 4,503; its name inside a walk folder the file names 1,494; directly in a folder a drawing script names 1,017; the picture itself 827; shown by a page in a walk folder, found elsewhere in its walk 177; a pattern 101; shown by a mock-up page, found in a walk folder 60; beside a page that builds its pictures' addresses 18.

Kept for one reason alone: plans and specs 1,788 (226.3 MB); a folder drawn for him or put to him (rule d) 1,294 (73.4 MB); the evidence sheets 1,142 (117.1 MB); the drawing check's folders 808 (141.5 MB); the extra-keep list 456 (27 MB); the guides 167 (52.8 MB); the rulings 150 (20.9 MB); other stories 149 (13.4 MB); pages inside walk folders 148 (18.4 MB); the walkers' reports, full path only 122 (17.8 MB); the drawing, mock-up and question scripts 84 (8.8 MB); his own 25 (6.8 MB); the mock-up pages 4 (0.2 MB); the code 3 (0.4 MB); a name saying "proposed" (rule d) 3 (0 MB).

Checked against the folders round 1's readers named — all still kept in full: `2026-10-17-till-switch` 14 of 14,
`2026-11-05-consistency-round4` 99 of 99, `2026-11-07-pictures-round` 161 of 161, `2026-10-19-standby-flies/mock` 6
of 6, `2026-12-04-traffic-marks/drawing` 5 of 5, `lw-postin-balance` 125 of 125, `trk-flex-legend` 19 of 19,
`2026-11-06-lw-cell-combos/draw` 453 of 453, D340's home `2026-09-28-draft-pending/byitem/byitem-mockup.png`,
`2026-11-08-board-keys/walk/003-narrow-q1-proposed.png`, and `lw-whole-leave/v2-all.png`.
**Round 2's examples, still kept:** the 72 pictures `2026-10-21-consistency-round3/index.html` shows;
`2026-11-08-oil-earn-board/w1/W1.2-phone-words-on-now.png` and the two open findings' `W1.3-pc-slider-off-now.png`
and `A27-phone-desktop-layout.png`; `2026-11-27-lw-postin-q23` 28 of 28; `2026-10-05-save-note-controls/proposal`
90 of 90; `2026-10-23-lw-m2-looks/his-look` 8 of 8; the calendar check's
`2026-10-08-inputs-sans-calendar-check/pairs` 36 of 36; `2026-10-24-lw-r2/questions` 37 of 37; the words pass's
`d/d34-r3/D4-fixed-3-after-0900-on-board-board-ground-desk.png`; the eleven pictures directly in the whole-leave
mock's folder.
**Round 3's examples, now kept** (each counted on the new list): `2026-10-17-allavail-common`'s `desk-1-today.png` and `desk-2-proposed.png` (the four pictures beside its page 4 of 4); `2026-10-19-rally-changes`, the eight question pictures directly in it 8 of 8; `2026-09-28-draft-pending/histphone` 5 of 5; `2026-11-03-talon/names` 6 of 6; `2026-11-03-talon/lockup` 6 of 6; `2026-11-03-input-ask-look/A` 8 of 8; `2026-10-17-medical-cards/button` 8 of 8; `2026-10-17-medical-cards-r2` 9 of 9; `2026-11-04-topbar-names/topbar` 33 of 33; `2026-10-27-trk-scrollbars`, directly in it 6 of 6; `2026-10-31-week-drag-edge-pan`, directly in it 5 of 5; `2026-10-15-two-leftovers` 3 of 3; `2026-11-08-lw-pin-last-frame/pics` 24 of 24; `2026-11-08-chat9-tracker/f8` 2 of 2; `2026-10-11-group-input-one-row/w2/s6-before.png` 1 of 1.
**The scripts' read's examples, now kept:** the ten pictures the table of `2026-10-31-week-drag-edge-pan`'s sheet names in `rewalk/` and `scrollbar/` 10 of 10; the four `Edit Schedule-phone-…` pictures of `2026-10-11-group-input-one-row`'s `warnring-before/` and `warnring-after/` 4 of 4.
These are the "named folders and examples" steps 1.5 and 3.4 check again.
"Named but absent" on `main`: 588 — 155 are two evidence indexes of 4 Oct 26 naming pictures that were
never committed, and 403 are picture links of pages (under `docs/mock/` and inside walk folders) to
pictures that are nowhere in the project: those pages were put to him on claude.ai with pictures that never
reached the project, or reached it under another name — no rule can keep what the project does not hold by a
name it can find, which is what the hand read of step 1.5 is for.

**So talon comes to about 2.4 GB:** the first rehearsal's 1.41 GiB (which held only 179 walk-folder
pictures on `main`) plus about 1.0 GB of kept pictures, which do not compress. Rehearsal 2 measures it;
`main` alone is expected to pass GitHub's 2 GB-a-push limit, so step 4.3's stretch-by-stretch route is the expected
route, not a fallback.

**Where it is saved.** The keep folder, `K` = `D:/raptor-work/keep/talon/` (never deleted without his word, D3373):
the three scripts and the extra-keep list (appendices A–D), directly in `K`; and each run's output in **a folder of
its own that no other run writes into** — `K/r2/day`, `K/r2/final`, `K/r2/after` for rehearsal 2, `K/<date>/day`,
`K/<date>/final`, `K/<date>/after` on the day (round 2, row 4; the script refuses a folder that already holds a
list, and writes nothing at all unless the whole run succeeds). A run writes `talon-keep-list.txt` (one path a
line — what the filter reads), `talon-keep-blobs.tsv` (id and path), and per branch `keep-<branch>.tsv` (id, path,
every reason), `ref-<branch>.txt`, `citing-<branch>.tsv` (how many pictures each naming file keeps),
`named-but-absent-<branch>.tsv`, `story-folders-not-kept-<branch>.tsv`, `pages-<branch>.tsv`,
`extra-<branch>.tsv`, `dropped-<branch>.txt`, and the hand read's `put-to-him-<branch>.tsv`,
`named-like-an-option-<branch>.txt` and `pages-building-names-<branch>.tsv`. At step 6.2 the list and the
extra-keep list go into talon too, under `raptor-port/docs/archive/`, beside the commit map.

**How step 3 proves it** (the verifier, appendix C; it reads the keep files made **before** the filter, so it does
not take the filter's word for what should survive; it prints which keep files it read and fails unless they were
made from `main` and exactly the live branches of step 1.2 — the scripts' read, finding 8):
- every line of every `keep-<branch>.tsv` — a picture's id and path, the extra-keep list's among them — is found at
  that path with that id on the new tip of that branch (V5);
- the pictures left under the walk folders on each such new tip are exactly those the list or a name rule keeps on
  the old tip, by count (V5), and every branch's whole new tip equals its old tip with the rule applied, file for
  file, by kind, id and path (V4);
- no dropped picture is reachable anywhere in the new history, read two ways (V3);
- the keep-list script, run again on the **new** `main` and each live branch, keeps the same pictures — every
  line of the old keep file by id and path, and no other — with no new "named but absent" line and no reason
  lost; a picture may gain a reason there (step 3.4; the scripts' read, finding 2);
- **every page — each `.html` outside the app's own code, listed from the old `main`'s own file list, not from the
  keep-list script (231 on backup 1)** — is opened in a browser from a checkout of the old `main` and of the
  new, **in every state its controls can put it in, its pictures forced to load**, and the pictures that load are
  the same in both (step 3.5; round 2, row 1; round 3, row 7);
- `npm run docsize` is green on the new `main` (step 3.7) — D340's home among the homes it checks.

The verifier as revised was tried read-only, the night of 7 Dec 26, against backup 1 and the first rehearsal's copy,
with revision 5's list (111 keep files, 295,706 lines) and the live-branch list as its fifth argument: it
runs through and fails that copy as it must — V1 (`gh-pages` left in), V2 (11 commits short), V4 (557 branches
differ), V5 (the 44 branches that hold walk pictures: 179 on that copy's `main` against 8,485 to keep; the 67
unmerged branches that hold none pass) — while V0 (every listed branch in the old history at its listed id, 701 of
701), V3 (that copy holds no picture the rules drop) and the new check of the keep files against the live-branch
list (111 wanted, 111 found) pass. Its two stray-file cases were tried again on a made-up project: a `keep-zzz.tsv`
with no `ref-` file beside it and a `keep-yyy.tsv` whose `ref-` file names no branch are each named, fail — the
second fails the live-branch check too — and the run goes on to its count of failures. A pass of V4 and V5 cannot
be shown on rehearsal 1's copy; it was shown on two small made-up projects (the reader's, and one grown from it
with a sheet, a page and a stale branch of the kinds the read found: ALL PASS on each, the filter run on a mirror
of each), and on the real history it is rehearsal 2's to show. The filter's rule (appendix B) was run by itself,
the filter not started, over every path of backup 1's `main`, of the biggest branch and of the oldest: it would
drop exactly the pictures the keep-list script dropped there (92,701; 105,526; none). On
`claude/rules-check-small-batch` it would drop 8 fewer than that branch's own list — pictures another branch's
records name: the filter and the verifier read the one list made from all the branches together. The keep-list
script's own guard was tried too: an extra-keep line matching nothing stopped it with no folder made, the same
command with the line removed then ran into that folder, and a third run into the folder, now holding a list, was
refused.

## The runbook

Scratch folder throughout: `D:/raptor-work/<chat>/` (D3373) — `<chat>` is the running chat's own folder name, filled
in before any line is given to him. The keep folder: `K` = `D:/raptor-work/keep/talon`; **the run folder: `R` =
`K/r2` in rehearsal 2, `K/<date>` on the day** — never shared between the two (round 2, row 4). `OLD` =
`https://github.com/seejiaokai/Raptor.git`, `NEW` = `https://github.com/seejiaokai/talon.git`, `B1` =
`D:/raptor-work/github-backup-2026-12-06.git`, `HP` = `raptor-port/docs/img/handpass`. **Every command the agent
runs here is run in Git Bash** (the Bash tool), `certutil` and `gh` included — in PowerShell `sort` and `>` are other
things, and a comparison would fail falsely (round 3, row 8); the lines he pastes are written for the Terminal he
is told to open, and **a git line he pastes names a bare copy with `git --git-dir=<copy> …`, never `git -C <copy> …`**
— the app's Terminal panel refused `-C` on a bare copy in rehearsal 2 (`safe.bareRepository` is `explicit` there;
D3447); before a line goes to him, a harmless read of the same form (`git --git-dir=<copy> rev-parse main`) is run in
PowerShell first. Every git command that prints file names carries `-c core.quotepath=false` or `-z` (some pictures
have `✕` in their names, which git otherwise prints quoted — the "34 files ending `png"`" of the first draft were
only that). **Every comparison of branch heads uses one shape — the id, a tab, the full name, sorted:** `git -C
<repo> for-each-ref --format="%(objectname)%09%(refname)" refs/heads | sort` for a copy on the PC, `git ls-remote
--heads <address> | sort` for GitHub (round 2, row 6: plain `for-each-ref` prints the object's kind too and never
matches). Every clone of the slim history is made with `-c core.autocrlf=false`. **A script's exit code is read
after every run** — never through a pipe, which hides it. Stop at any failed check; do not improvise past it.
The model: Fable, high (his rule for a risky one-off). Record his go as a ruling before step 2.

### 0 — Before the day (may be done now; nothing here touches the Raptor project or `main`)

- [ ] 0.1 **The three scripts and the extra-keep list saved** into `K` with the Write tool, character for character
  from appendices A–D (`talon-keep-list.mjs`, `talon-filter.py`, `talon-verify.mjs`, `extra-keep.txt` — its tabs
  kept). `python -c "import git_filter_repo"` succeeds where the run will happen (7 Dec 26: it does — Python
  3.14.7, git 2.55.0.windows.5, the module in the user's Python packages; it is called as a module, never as `git
  filter-repo`, which is not on Git Bash's path).
- [ ] 0.2 **Rehearsal 2 — the exact final commands, on a copy; with the scanner of 0.3 on the PC.** Backup 1 is
  used as it stands — not fetched first — and stands in for `OLD`; `R` = `K/r2`, a folder the day never reads.
  `git clone --mirror --no-local B1 D:/raptor-work/<chat>/rehearsal2.git`; `git ls-remote --heads B1 | sort >
  K/r2/old-heads.txt`; **`K/r2/stale-heads.txt` written empty** (backup 1 stands in for `OLD`, so none can be
  stale — steps 1.2 and 2.2 read the file; round 3, row 8); `K/r2/live-branches.txt` made by step 1.2's line, which
  from an empty stale file must give every unmerged branch (as many lines as the same line without its last
  `grep`); **its own
  baseline list by step 1.5's command** (`K/r2/day`) — round 2, row 4: step 2.3 compares against it; then steps
  2.2–2.5 and 3.1–3.8 exactly as written below, with `rehearsal2.git` in place of `talon.git` — the filter given
  `D:/raptor-work/<chat>/rehearsal2.git` as its second argument, the verifier `K/r2/live-branches.txt` as its
  fifth. Each line of
  §Rehearsal 2 is then filled in: **passed, failed or not run**, with its number or its evidence — an empty line is
  "not run", never "passed". Its extra lines, beyond step 3's:
  - the drawing-check tests and the Docs guard's self-tests pass in the clone; every file under
    `raptor-port/docs/mock/` has the same id as on the old `main`;
  - **the extra-keep list reaches the filter:** every `e:extra` line of `K/r2/final/keep-main.tsv` (614
    expected) is among V5's checked lines and passes; and one picture the list drops, added to a scratch copy of
    `extra-keep.txt`, shows on a list made into `K/r2/extra-proof` with the reason `e:extra`; **a line that matches
    nothing stops the script with nothing written, and the same command then runs again into the same folder**
    (round 3, row 8);
  - **an aged branch** (round 3, row 5): in a scratch copy of the mirror, a branch not merged into `main`, its last
    commit dated 1 October, holding one picture under the walk folders that only a record on that branch names;
    `live-branches.txt` made by step 1.2's command holds it, and the picture is on the list;
  - **a stale, unmerged branch** (the scripts' read, finding 3): in a scratch copy of the mirror, a made-up branch
    `stale-proof`, not merged into `main`, holding one picture; and a scratch `stale-heads.txt` naming it (its id,
    a tab, `refs/heads/stale-proof`), as step 1.4 would write for a branch deleted on GitHub. Pass: step 1.2's
    line, run on the scratch copy with that file, gives a list without `stale-proof` and with every other
    unmerged branch; after step 2.2's deletions in the scratch copy the keep-list script runs through with that
    list (exit 0); and with a list made without the line's last `grep` it stops at once with nothing written —
    the failure the line is there to prevent (tried on a made-up project, the night of 7 Dec 26:
    `D:/raptor-work/308/talon-r5-fable/e2e2-out.txt`);
  - **the filter's own guard** (finding 4): given a scratch clone that is not bare, a bare scratch clone outside
    `D:/raptor-work/`, and a bare scratch copy with `backup` in its name, the filter stops each time with
    "nothing was run", and each copy's references are the same before and after (`git for-each-ref`). Never
    tried on the main folder or on a backup itself;
  - a **trial push** to a throwaway **private** project `talon-rehearsal` (made on his go; deleted by him, on his
    go, after its results are written down — his clicks: the project's page → Settings → the bottom of the page →
    Delete this repository → type its name; what he sees after: GitHub's list of his projects without it) — the
    time; how many stretches `main` took under the 2 GB limit; **the default branch set to `main` and read back
    before the load branches are deleted, as step 4.3 orders it**; one 50-name batch line accepted by the push
    guard; and a push of an old commit to a `load-1` branch accepted;
  - **one old walk fetched from the archive** by step 6.2's recipe;
  - a Write and an Edit by the agent into a separate clone outside its own working copy (allowed or refused — step
    6.1 depends on it);
  - **the way back of step 6, on the PC only** (round 2, row 8; round 3, row 6) — three cases in a scratch clone
    of `rehearsal2.git`: one small change committed on its `main` (work "merged into talon"); another on a new
    branch `t2` cut from that `main` (work not merged); and one new commit on an **old carried-over branch** that
    left `main` long before the switch. Step 6's way back is run for all three against a scratch clone of backup
    1. Pass: each recovery branch's files equal the talon tip's with the dropped pictures put back, and the third
    differs from the old branch's own tip by that one commit's files only — nothing of `main`'s later work on it.
    Nothing pushed anywhere;
  - **the old copies after the swap** (round 2, row 10; round 3, row 4) — a throwaway main folder with one linked
    working copy **inside** it (`.claude/worktrees/<name>`) and one **beside** it; the two renames of 7.4 with a
    throwaway second project; a new copy **of the same inside name** made in the new one. Before the repair: the
    moved inside copy answers from the new store. Then step 7.5's command, with both old copies' paths as they now
    are. Pass: both old copies answer from the old store, the new copy still from the new (tried once on 7 Dec 26
    on this PC, git 2.55: it behaved so);
  - the negative tests of the verifier: one kept picture removed from a scratch copy of the new history's branch →
    V5 fails; one dropped picture left in → V3 fails; in a scratch copy of the keep folder, a leftover
    `keep-zzz.tsv` with no `ref-zzz.txt` beside it → V5 names the stray file and fails, and the same with a
    `ref-zzz.txt` naming a branch that does not exist — both run through to the end's count of failures (round 3,
    row 8); and the verifier given a live-branch list with one branch too many, one with a branch missing, and no
    list at all → its keep-file check fails each time (the scripts' read, finding 8).
- [ ] 0.3 **The pinned secrets scanner for Windows is on the PC — required before rehearsal 2 and before the day;
  there is no other route** (round 2, row 7): gitleaks 8.30.1, the version `secrets-scan.yml` pins, downloaded **on
  his word** (a download is his to allow; he is told the file's name, its source — the tool's own release page on
  GitHub — and its size) and checked against its published checksum — **his yes given 7 Dec 26 (D3420)**, for
  `gitleaks_8.30.1_windows_x64.zip`, 8.4 MB — downloaded the same day with the release's checksum list into
  `D:/raptor-work/keep/talon/gitleaks/`, its SHA-256 matching the published one; not yet unpacked. Step 3.8 needs it, and nothing — not `main`,
  not any branch — becomes public before 3.8 has passed on the exact history that will be pushed. If he would
  rather not have it on the PC, the job waits and he is told why.
- [ ] 0.4 **The reads — three rounds done, the cap reached** (D3376, how-we-work §Models and readers): round 1 on
  the first draft, round 2 on revision 2, round 3 on revision 3, each by Astra first and a fresh, blind Opus, each
  blind to the other; their findings and where each landed are the last three sections of this file. **Rehearsal 2
  is the proof of revision 5; a fourth round of reads only on his word.** One thing short of a round was put to the
  host as a recommendation: revision 4 changed all three scripts and the hand-kept list, and one fresh, blind Opus
  read of appendices A–D alone — do the three agree with each other and with §The keep list — before rehearsal 2
  runs them is cheap against a rehearsal re-run; the same one read for any script a rehearsal failure changes.
  **That read was made on 7 Dec 26, on the host's call, and is folded in as revision 5** — its findings and where
  each landed are the last section of this file. Revision 5 changed all three scripts again; they were run end to
  end on two small made-up projects and read-only on backup 1 (§The keep list), and have had no reader.
  Rehearsal 2's results, and what was done about each failure, gate his go (1.6).
- [ ] 0.5 [WALK-PICS-TO-D] is live (D3374, D3376; pull request 917) — otherwise the next walk puts pictures straight
  back. Its `.gitignore` rule and the document check refuse a new picture under the walk folders outside the drawing
  check's; read both on `main` on the day.

### 1 — The quiet moment (the day)

- [ ] 1.1 Pull request 826 is merged live and `main`'s run is green. No other chat is running (ask him; list the
  sessions). The checks lock and the merge lock are free.
- [ ] 1.2 Every open pull request is either merged, closed on his word, or listed here as "carried over" (its
  branch goes across by itself; its pull request is re-opened in talon at step 6.6). **The live branches are
  listed** to `R/live-branches.txt`: **every branch not merged into `main`, whatever its age, that is still on
  GitHub. The list is made at the end of 1.4, not here** — it needs 1.4's fetch and 1.4's `R/stale-heads.txt`
  (the scripts' read, finding 3: backup 1 keeps a branch that was deleted on GitHub; listed here and then deleted
  from the mirror at 2.2, such a branch stops the keep-list script at 2.3 with nothing written). One line, in Git
  Bash: `git -C B1 for-each-ref --no-merged main --format="%(refname:short)" refs/heads | grep -vx gh-pages | grep
  -vxF -f <(cut -f2 R/stale-heads.txt | sed "s#^refs/heads/##") > R/live-branches.txt` — the unmerged branches,
  `gh-pages` aside, with each stale head taken out by its whole name. **Checked every time it is run:** with
  `stale-heads.txt` empty, the list has as many lines as the same line without its last `grep` — an empty file
  takes nothing out (tried on backup 1, the night of 7 Dec 26: 110 and 110, the same with a file of one empty
  line; with one unmerged branch made stale, 109, that branch alone gone; a merged one, 110); with stale heads,
  no line of the list is a stale head's name. 110 on backup 1 of 6 Dec, the oldest of 2026-08-09. The list holds
  every carried-over pull request's branch
  and every section chat's branch with no pull request. Age decides nothing (round 3, row 5): a drawing on an old
  branch is kept as one on a new branch is, and the list does not shift as branches grow old. The keep list is
  made from `main` and all of them (1.5).
- [ ] 1.3 **The inventory of every copy — written to `K/copies-<date>.tsv`, one line a copy** (`git worktree list
  --porcelain` from the main folder, the main folder itself, Codex's copies under his user folder): its full path, **and whether that path is inside the main folder**
  (`…/projects/Raptor/.claude/worktrees/<name>` — such a copy moves with the folder at the swap; 7.5 needs to know);
  its branch, or "detached"; its HEAD; whether that HEAD is on `OLD` (`git -C B1 fetch origin '+refs/*:refs/*'`
  first, then `git -C B1 branch --contains <HEAD>` names at least one branch — **asked of every copy, a detached one
  too**; `git log --branches --not --remotes` alone misses a detached commit); `git status --porcelain` (uncommitted);
  `git stash list`; and `git status --porcelain --ignored` without `node_modules/` and `dist*/` (ignored files — a
  fresh walk's pictures are ignored since [WALK-PICS-TO-D]). Then, for each finding: a commit not on `OLD` is put on
  a named branch and pushed to `OLD`; a stash that matters likewise; uncommitted work is committed by the chat that
  owns it or, with no chat, put on a branch named `rescue/<copy>` and pushed; ignored pictures, logs and reports are
  copied to `K/copies/<copy>/` and the copy's file count and total bytes compared with the source. The inventory is
  run again until it is clean. Other devices: he confirms nothing unpushed sits on another PC or a cloud chat.
  **No copy is deleted, today or at step 7** — see 7.1.
- [ ] 1.4 **Backups refreshed and proven readable.**
  Backup 1: `git -C B1 fetch origin '+refs/*:refs/*'` (no prune — a branch deleted on GitHub stays in the backup);
  `git -C B1 fsck --full` (every object read, not only the links between them) ends with no error; the heads, in
  the one shape of the runbook's head, to `R/b1-heads.txt` (backup 1) and `R/old-heads.txt` (`OLD`). Pass: **every
  line of `old-heads.txt` is in `b1-heads.txt`** (`comm -23 R/old-heads.txt R/b1-heads.txt` prints nothing). Lines
  only in the backup (`comm -13 …`) are branches deleted on GitHub since 6 Dec: saved as `R/stale-heads.txt`
  (empty if none), they stay in both backups and are left out of talon at 2.2 (round 2, row 11). **Now step 1.2's
  live-branch list is made**, by its line and with its check, from the backup as just fetched and this file.
  Backup 2: `git -C B1 bundle create D:/raptor-work/raptor-backup-<date>.bundle --all`; its SHA-256 written into
  `K` (`certutil -hashfile <file> SHA256`). **His step:** copy that one file (about 10 GB) to his external 2 TB drive
  — the drive that took the 7 Dec copy, so it takes a file this big — and say where it is (File Explorer: drag the
  file across; when the bar finishes, right-click the copy → Properties shows the same "Size … bytes"). Then the
  agent, with the drive still plugged in: `certutil -hashfile <the copy> SHA256` equals the one written down — a
  matching size alone does not pass this; and **a restore test from the copy on the drive**: `git clone --mirror
  <the copy> D:/raptor-work/<chat>/restore-test.git`, `git -C restore-test.git fsck --full` clean, and every
  reference equal to backup 1's, id for id (`for-each-ref --format="%(objectname)%09%(refname)" | sort` in both,
  compared with `cmp`). If the drive cannot be read from the PC, he copies the file back to a second place on D and
  the same three checks run there. His folder copy of 7 Dec on that drive stays as it is, an extra. No step 2
  before every check here has passed.
- [ ] 1.5 **The keep list made and looked at.** First `K/extra-keep.txt` is read line by line against the backlog
  as it stands that day: a line whose item has closed and whose pictures were never put to him comes off, a new
  open finding's folder goes on, each with its reason (the file is the one place a picture is added by hand —
  never the output files). Then `node K/talon-keep-list.mjs B1 R/day --extra K/extra-keep.txt main <each live
  branch of 1.2>`, its exit code read (a failure writes nothing, so the command runs again as it is). Read its
  summary against §The keep list's figures — a count far from them is explained before going on. Open
  `R/day/citing-main.tsv` (the biggest keepers), `story-folders-not-kept-main.tsv` (what a story named by folder
  and the list still drops, biggest first), `extra-main.tsv` (what each hand-kept line added) and
  `pages-main.tsv`; check the named folders and examples of §The keep list again.
  **Then the hand read for pictures put to him that no rule finds** (round 3, row 1) — three lists the script
  writes, each line ending either on `extra-keep.txt` with its reason or marked "a walk" in `R/day/hand-read.tsv`:
  - `put-to-him-main.tsv` — every folder a story's paragraph names while saying its pictures were put to him (a
    claude.ai page, "put to him", "pictured for him", "his pick", "he picked", "question page", "designs were
    drawn", "for his look", "for him to pick"), with the pictures directly in it that the list still drops
    (43 folders on backup 1; most are walks, which is why this is a read and not a rule);
  - `named-like-an-option-main.txt` — every dropped picture whose own name says option, candidate or variant
    (9 on backup 1);
  - `pages-building-names-main.tsv` — every page whose script builds a picture's address from pieces
    (4 on backup 1): each is opened in a browser from a checkout of the old `main`, **every size button,
    tab and option pressed**, and every picture any state shows is checked to be on the list — one that is not goes
    on `extra-keep.txt`.
  If the hand read added a line, the list is made again into a fresh `R/day2` and that one is "the day's list"
  from here on. The same three lists for each live branch are skimmed for a line `main`'s lacks. The list is the
  host's to read, not his: he gets its size and its kinds in plain words at 1.6.
- [ ] 1.6 **Ask for his go, in one message** — not before every line of §Rehearsal 2 has a result and round 3's
  reads and the scripts' read are folded in. It carries: rehearsal 2's size and times; both backups proven; the keep list in plain words
  (how many pictures stay, of what kinds, how many go — and that about 1,800 old walk pictures stay only because a
  plan points at their folder, his to drop if he would rather); the list of working copies on the PC and that none
  is deleted today; each thing he will do, with what he will see; and **four choices, each with the
  recommendation**: (a) make the Raptor project read-only right after talon is live (recommended); (b) switch the
  old `/Raptor/` link off at the same moment (recommended); (c) whether `OverFridge`, who can write to Raptor
  today, is invited to talon (no recommendation — his to say who that is for); (d) close Raptor's carried-over pull
  requests with a line pointing to talon (recommended). Wait. His go is recorded as a ruling before step 2.

### 2 — Make the slim history (nothing leaves the PC)

- [ ] 2.1 Fresh mirror, from backup 1 as just refreshed and proven to hold `OLD` (no 10 GB download): `git clone
  --mirror --no-local B1 D:/raptor-work/<chat>/talon.git` (never the rehearsal copies — they are older than the
  batch). `git ls-remote --heads OLD | sort` still equals `R/old-heads.txt` (nothing was pushed since 1.4 — if it
  was, redo 1.4), and the mirror's heads, in the same shape, equal `R/b1-heads.txt`.
- [ ] 2.2 In the mirror, delete `refs/pull/*`, `refs/heads/gh-pages` (GitHub refuses the first; the second is old
  builds made for `/Raptor/`, rebuilt by the workflow) and every head of `R/stale-heads.txt`, the mirror named by its
  full path in every line (8 Dec 26, the run sheet's Fable check, finding 4 — the piped form had no path, so it acted
  on whatever folder the shell stood in, and the pipe hid the first command's exit code): `git -C
  D:/raptor-work/<chat>/talon.git for-each-ref --format="delete %(refname)" refs/pull refs/heads/gh-pages >
  R/delete-refs.txt`, the file read, then `git -C D:/raptor-work/<chat>/talon.git update-ref --stdin <
  R/delete-refs.txt`, then one `git -C D:/raptor-work/<chat>/talon.git update-ref -d <name>` for each stale
  head. Check: `git -C D:/raptor-work/<chat>/talon.git for-each-ref --format="%(refname)" | grep -v "^refs/heads/"`
  prints nothing, and the mirror's heads now equal `R/old-heads.txt` without its `gh-pages` line.
- [ ] 2.3 The keep list made again, from the mirror itself: `node K/talon-keep-list.mjs
  D:/raptor-work/<chat>/talon.git R/final --extra K/extra-keep.txt main <each live branch>`.
  `R/final/talon-keep-list.txt` must be byte-identical to the day's list — `R/day/talon-keep-list.txt`, or
  `R/day2/talon-keep-list.txt` if the hand read of 1.5 made one (`cmp`); if not, something moved since 1.5 — stop
  and find out what.
- [ ] 2.4 **The filter — the command rehearsal 2 ran, unchanged but for the mirror's name**, the mirror given by
  its full path as the second argument, from whatever folder the shell is in:
  `python K/talon-filter.py R/final/talon-keep-list.txt D:/raptor-work/<chat>/talon.git` (appendix B: drops a
  picture or video under the walk folders unless its path is on the list or its name keeps it by rule a, c or d;
  `--prune-empty never --prune-degenerate never`, so every old commit has exactly one new commit). **The script
  rewrites the repository it is given and no other, and refuses — with nothing run — anything but the top folder
  of a bare repository under `D:/raptor-work/` that is not a backup** (the scripts' read, finding 4: before, with
  `--force` and no path, it rewrote whatever folder the shell stood in — after a `cd` that failed, or one typed as
  a call of its own, the main folder: every branch rewritten, its link to GitHub dropped, uncommitted work
  lost). No `cd` is needed and none is typed. **Plain `python` — no `-I` here**, though the house habit for a
  script that reads downloaded files is `python -I`: the filter tool sits in the user's own Python packages, which
  `-I` switches off, so the run would stop at once with "No module named git_filter_repo" (finding 5); `K` holds
  only our own files. Its output and run time are saved to `R/final/`.
- [ ] 2.5 Keep `filter-repo/commit-map` (old id → new id): copy to `R/final/` and into the tree at step 6.2. Check
  it has no line mapping a commit to nothing (`grep -c " 0000000" commit-map` is 0). **The boundary is written
  down** (round 2, row 8): `R/final/boundary.txt` holds `F_old` — the old `main`'s id from `old-heads.txt` — and
  `F_new`, its line in the commit map, checked to be the mirror's new `main`. Whatever talon's `main` later holds
  beyond `F_new` is work that exists only in talon; step 6's way back measures from here.

### 3 — Check the slim history (still nothing has left the PC)

- [ ] 3.1 `node K/talon-verify.mjs B1 D:/raptor-work/<chat>/talon.git R/final R/old-heads.txt R/live-branches.txt`
  ends **ALL PASS**
  (about two minutes). V0: backup 1 holds every branch of `old-heads.txt` at its listed id. V1: the same branches
  as `old-heads.txt` without `gh-pages`, none missing, none extra. V2: the same number of commits on `main`, and on
  all those branches together, old and new. It prints the keep files it read and checks them itself against its
  fifth argument, the live-branch list: made from `main` and each live branch, none other and none missing (the
  scripts' read, finding 8 — before, a check by eye); run without the list, that check fails.
- [ ] 3.2 V3: no dropped picture is left anywhere in the new history — 0, by the objects every reference reaches and
  by every path any commit touches.
- [ ] 3.3 V4: every branch's new tip equals its old tip with the rule applied — nothing else missing, nothing
  changed, by kind, id and path. V5: every kept picture of `main` and of each live branch — the extra-keep list's
  among them — is at its path with its id, and the count of pictures left in the walk folders equals what the list
  and the name rules keep on the old tip.
- [ ] 3.4 The keep-list script run on the new history: `node K/talon-keep-list.mjs D:/raptor-work/<chat>/talon.git
  R/after --extra K/extra-keep.txt main <each live branch>`. **The same pictures, by id and path** — the reasons
  may grow, so the third column is left out of the comparison (the scripts' read, finding 2: on the new history
  five `2026-11-03-talon/names` pictures gain a reason — a mock-up page's bare link finds one picture where it
  found several — and a whole-file comparison would stop the day on that). For `main` and for each live branch:
  `cut -f1,2 R/final/keep-<branch>.tsv | cmp - <(cut -f1,2 R/after/keep-<branch>.tsv)` is silent, and `R/after`
  holds the same `keep-*.tsv` names as `R/final`. Then `diff R/final/keep-<branch>.tsv R/after/keep-<branch>.tsv`
  lists the lines whose reasons changed, and each is read: a reason gained is expected, **a reason lost is a
  stop**. And `named-but-absent-<branch>.tsv` has no line `R/final/`'s lacks (`comm -13 <(sort R/final/…) <(sort
  R/after/…)` prints nothing). Simulated on backup 1, the night of 7 Dec 26, each tree read with the filter's
  rule applied: `main` and all 110 live branches, 111 keep files — every one the same by id and path, no new "named but absent" line, no reason lost, 190 lines with a reason gained (on `main` those five and no other). By
  hand, the named folders and examples of §The keep list once more on the new `main` (`git ls-tree -r --name-only
  main -- <folder> | wc -l`).
- [ ] 3.5 **Every page shows what it showed — in every state.** Two checkouts on D, each `git clone -c
  core.autocrlf=false`: the old `main` (from `B1`) and the new `main` (from the mirror). The page list is made from
  the old `main`'s own files, not from the keep-list script: **every `.html` outside `raptor-port/reference/` and
  `raptor-port/src/`** (`git -C B1 ls-tree -r --name-only main | grep -iE "\.html?$" | grep -vE
  "^raptor-port/(reference|src)/"` — 231 on backup 1, 171 of them under `docs/mock/`, 32 under the walk
  folders; round 3, row 8). A Playwright script (the repo's own browser fallback) opens each by `file://` in both
  checkouts and, for the page as it opens **and again after pressing each control that can change a picture** —
  every `button`, tab, `select` option, radio and element with a click handler, one at a time, the page opened
  afresh in a new browser profile for each press, since a page may remember its last state (round 3, row 7: the Desktop button of `2026-10-17-allavail-common`'s page shows two pictures
  its text never names) — first makes every picture load (each `img`'s `loading` set to `eager`, the page
  scrolled to its foot and back, the network left to go quiet — 20 pages load their pictures lazily and a
  headless browser never fetches one below the fold), then lists every `img` with whether it loaded, counted as
  loaded only when `complete` and `naturalWidth > 0`. Pass: **for every page and every state, the pictures that
  load in the new checkout are exactly those that load in the old** — a state that could not be pressed in both is
  a failure, not a pass. A picture missing in both is not the shrink's doing (403 links of pages
  are dead today); the list of those is saved, and any among them that the keep-list script found elsewhere
  (`file-elsewhere`, `file-elsewhere-in-walk` in `R/final/keep-main.tsv`) is covered by V5, by id. A screenshot
  from the new checkout of each page `R/final/pages-main.tsv` names (37 on backup 1), in each of its
  states, is saved to `R/final/mock-pages/` and looked at.
- [ ] 3.6 Size (`git gc --prune=now --aggressive`, then `git count-objects -vH`) as rehearsal 2's, within a few
  per cent; `git fsck --full` clean.
- [ ] 3.7 In the new-`main` checkout of 3.5: `npm ci`, `npm run build`, the unit tests of both projects (checks
  lock), `node reference/tfin.js` 728/0, `npm run docsize` green (the rulings' homes — D340's picture among them),
  the Docs guard's self-tests, the drawing-check tests. All as on the old `main`'s checkout.
- [ ] 3.8 **The strict secrets scan of the whole slim history, before anything is public.** In the new-`main`
  checkout (a clone carries every branch as `origin/…`, which the scan's `--all` reads): `.gitleaksignore` replaced
  by its re-keyed copy (each of the 21 commit ids looked up in the commit map — by a script, the result diffed by
  eye: same lines, new ids), then `node raptor-port/scripts/secrets-scan-selftest.mjs <gitleaks>` and `node
  raptor-port/scripts/secrets-scan.mjs history --bin <gitleaks> --event workflow_dispatch` — the manual-run mode,
  the only one in which a history finding fails. Pass: exit 0, both passes, no finding. A finding: stop; nothing is
  listed as "not a secret" without opening it as the allow-list's own header says, and a real key is changed, not
  only deleted (D1408).
- **Way back from here:** nothing has changed anywhere but the scratch folder; stop, and it waits for the sweep.

### 4 — Create talon and fill it

- [ ] 4.1 `gh repo create seejiaokai/talon --public` (empty: no README, no licence), on his go of 1.6. Then at once
  switch Actions **off** (`PUT …/actions/permissions` `enabled=false`) so nothing runs half-set-up, and switch
  **secret scanning and its push protection on** (step 5.2's `PATCH`, done here so the project's own protection
  stands before the first push — round 2, row 11), read back. *Not tried: whether GitHub takes that setting on an
  empty project. If it refuses, say so, go on, and set it at 5.2 — step 3.8's strict scan is the guard that the
  pushed history is clean, and the account's own push protection, if he has it on, is a second.* Rehearsal 2's
  private project refused it ("not available for this repository"): still untried on a public one.
- [ ] 4.2 `git -C D:/raptor-work/<chat>/talon.git remote add talon NEW`, then `git -C D:/raptor-work/<chat>/talon.git
  config --unset-all remote.talon.fetch` (rehearsal 2's check: without it a push would write `refs/remotes/talon/*`
  into the mirror); `git -C … remote -v` shows `talon` alone.
- [ ] 4.3 **His step — one pasted line.** Rehearsal 2 measured `main`'s whole history at 1.80 GB on 8 Dec 26 —
  **under** GitHub's 2 GB-a-push limit, but growing about 0.4 GB a fortnight — so it is measured again on the day
  (pack each tenth of `main`'s first-parent line, as rehearsal 2's `part9-measure`), and the agent first pushes
  older stretches of `main` — each a commit id it names, each under 2 GB; rehearsal 2 used one, `main` as of 2 Nov — to branches
  `load-1`, `load-2`… (`git push talon <new id>:refs/heads/load-1`; none lands on `main`, so the guard lets them
  through), so that his push carries only the last stretch. Then he is sent, in one message:
  *"Open the Terminal panel in the Claude app (or Windows Terminal — either works). Paste this one line and press
  Enter:* `git --git-dir=D:/raptor-work/<chat>/talon.git push talon main` *(the chat's real folder written in). A GitHub
  sign-in window may open — sign in as yourself. It takes about a minute. It worked if the last lines
  include* `* [new branch]      main -> main`*. If you see* `rejected`*,* `remote: error` *or* `GH013`*, change
  nothing — copy what it says to me."* **Then, in this order** (round 2, row 5 — the first branch pushed into an
  empty project, `load-1`, became its default branch, and GitHub refuses to delete a default branch): `gh api -X
  PATCH repos/seejiaokai/talon -f default_branch=main`; `gh api repos/seejiaokai/talon -q .default_branch` reads
  `main`; only then the load branches are deleted (`git push talon --delete load-1 …`) and `git ls-remote --heads
  NEW` shows `main` alone. If push protection refuses a push (`GH013`), stop: read what it names; nothing is
  bypassed without his word (D1408).
- [ ] 4.4 The agent pushes every other branch **by its own name, about 50 names a push, never a pattern**: a script
  prints the push lines from `old-heads.txt` without `main` and `gh-pages` (700 names → 14 lines of the form `git -C
  …/talon.git push talon <name> <name> …`; rehearsal 2's first 50 took 5.5 s), each run as printed — by the agent as
  its own command, never inside a script, which the guard cannot read; the guard looks every name up, so small batches
  stay inside its time. Never `--all`, `--mirror`, `--branches`, a `*`; nothing aimed at `main`. No tags exist.
- [ ] 4.5 Check: `git ls-remote --heads NEW | sort` equals the mirror's heads in the same shape, id for id; default
  branch is `main`; `git ls-remote --heads OLD | sort` still equals `R/old-heads.txt` (nobody pushed to the old
  project meanwhile — if they did, stop and redo from 1.4). `gh api repos/seejiaokai/talon -q .size` (it lags up to
  an hour) is about rehearsal 2's figure.
- **Way back:** he deletes talon (Settings → the bottom of the page → Delete this repository → type the name).
  Raptor is unchanged. Deleting talon and making it again under the same name is a clean second start, as long as
  no real work has begun there.

### 5 — GitHub settings (the agent, through `gh api`, each read back and compared with the table above)

- [ ] 5.1 Wiki off, issues and projects on, the three merge kinds, delete-branch-on-merge off, auto-merge off.
  The collaborator `OverFridge`: invited with write access only if he said so at 1.6(c); otherwise recorded here as
  "not added, his word of <date>".
- [ ] 5.2 Secret scanning and push protection on (`PATCH` `security_and_analysis`) — set at 4.1, before the first
  push; read back here, and set now if GitHub refused it on the empty project; Dependabot left off.
- [ ] 5.3 Actions: all actions allowed; workflow permission read-only; may not approve reviews. No secret or
  variable is needed — the workflows read only `github.token` and `vars.CI_ON_GITHUB` (unset on purpose).
- [ ] 5.4 The ruleset, copied from Raptor's (`gh api repos/seejiaokai/Raptor/rulesets/26267463`, posted to talon
  without its ids): default branch; no deletion; no force-push; required checks from GitHub Actions as Raptor's
  ruleset reads that day (20 Dec 26: `checks passed` and `docs-guard`, D4270; `secrets scan` is no longer one); not strict; no bypass. Made **after** 4.3, or it would refuse the first push. Read back through
  the API and compared field by field — that read is the proof `main` is guarded; nobody is asked to try a push.
  The Secrets scan workflow is switched off by hand on Raptor (D3988); a new project does not inherit that, so switch it off on talon too, but only after step 6.5's manual whole-history scan is green.
- [ ] 5.5 His PC's runner is not registered to talon (not needed while public; if the project ever goes private he
  registers it himself, D89). *Seen 6 Dec 26: Raptor's runner "JK" shows online though D106 says it stays stopped
  while public — told to him, his call.*
- [ ] 5.6 Pages is set at step 6.3 (it needs the `gh-pages` branch to exist).

### 6 — The first change in talon proves the whole chain

- [ ] 6.1 Clone talon fresh: `git clone -c core.autocrlf=false NEW D:/raptor-work/<chat>/talon-work`, then
  `user.name`, `user.email` and `push.default upstream` set in it as in the main folder (never a working copy of the
  old project — see the top risk). Branch `claude/talon-switch`. If rehearsal 2 showed the agent's Write and Edit
  are refused outside its own working copy, he starts a fresh chat in `talon-work` with the opening line this chat
  gives him, and that chat does 6.2–6.6.
- [ ] 6.2 One change, on that branch:
  - `pages.yml`'s six lines to `/talon/`;
  - the notes and scripts of the facts table: `shipping-steps.md` (both lines — where the preview link is, and the
    "done means live" fetch), `gates-and-deploy.md`, `data-schema.md`, `file-map.md`, `guide-full.md`,
    `raptor-port/CLAUDE.md`, `dataspace.ts`'s comment, `live-check.mjs`, `bre-pages-check.mjs`, `HANDOFF.md`,
    `OUTSTANDING.md`;
  - `.gitleaksignore` as re-keyed and proven at 3.8;
  - the commit map as `raptor-port/docs/archive/talon-commit-map.txt` (about 1 MB) and the keep list as
    `raptor-port/docs/archive/talon-keep-list.txt` (the hand-kept list beside it, `talon-extra-keep.txt`), with one passage in `gates-and-deploy.md` saying: ids and pull
    request numbers before the switch date are the archive's; which pictures were kept and why (the rule of §The
    keep list, in short); and **old walk pictures are only in the Raptor archive**;
  - **the lean-copy note and guide made true** (`lean-copy.mjs`'s printed note, its test, and `gates-and-deploy.md`
    §Lean working copies): `get` fetches a picture talon kept; an old walk's dropped pictures are fetched from the
    archive into the chat's folder on D, never into a talon copy, by this recipe, tested in rehearsal 2 —
    `git clone --filter=blob:none --no-checkout --depth 1 OLD D:/raptor-work/<chat>/old-walk`, then in it
    `git sparse-checkout set --no-cone "raptor-port/docs/img/handpass/<walk folder>/"` (no leading `/` — Git Bash
    rewrites one) and `git checkout main`; for a walk at an older commit, `git fetch --depth 1 origin <old id>` and
    `git checkout <old id>` instead, the old id from the evidence sheet or the commit map;
  - the records ([GITHUB-SHRINK] closed with its homes, `HANDOFF.md`; **[EVIDENCE-RECORD-SIZE] closed with a
    pointer to D3374 and D3376**, which answer its one question — whether the old pictures are kept whole — D201).
  **Its bug-check tier is LOOK, said out loud:** `pages.yml`'s `--base` lines are not comments — they change how the
  GitHub link is built; the look is 6.3's opening of the preview link at his iPhone's and a desktop's size, with
  pictures, which gives the closing report its `Walk:` line. It touches a workflow, two scripts, a source file's
  comment and working guides (`shipping-steps.md`, `raptor-port/CLAUDE.md`): so **Astra and a fresh, blind Opus read
  it**, and it merges only on his "merge live".
- [ ] 6.3 Switch Actions on. Open pull request 1. Expect all checks green; the preview job makes `gh-pages`. **A
  green pull request does not prove the re-keyed allow-list** — a history finding only warns there: open the secrets
  scan's summary and require it to list no finding in the history (3.8 already proved it strictly). Then set Pages:
  from a branch, `gh-pages`, root, HTTPS (`POST …/pages`; if the API refuses, his clicks: Settings → Pages → Branch:
  gh-pages, / (root) → Save). Check `https://seejiaokai.github.io/talon/pr/1/` opens the app and its entry file is
  the built one; the look of 6.2, both sizes, pictures saved to the chat's folder on D.
- [ ] 6.4 **His clicks — Vercel** (on his PC, before "merge live"): Vercel → the project **raptor** → Settings →
  Git → **Disconnect** → confirm in the box that opens → **Connect Git Repository** → GitHub → **seejiaokai/talon**
  (if it is not in the list: "Adjust GitHub App Permissions" → tick talon → Save, then pick it) → Production Branch
  stays `main`. **What he sees when it worked:** Settings → Git shows `seejiaokai/talon`. The project is not
  renamed, so the live address stays. The live app keeps serving its last build meanwhile. If he uses the Claude
  GitHub app with chosen projects only, the same tick there: github.com → his picture, top right → Settings →
  Applications → Installed GitHub Apps → Claude → Configure → Repository access → add talon → Save. It worked if
  talon shows in that list.
- [ ] 6.5 His look at the preview link, then his **"merge live"**; the four merge steps of `shipping-steps.md`.
  Then, as "done means live": `main`'s run green → the "GitHub link and previews" run publishes →
  `https://seejiaokai.github.io/talon/` serves the merge → **the manual whole-history secrets scan** (`gh workflow
  run "Secrets scan" --ref main`) green → a READY Production deployment on Vercel holding the merge. **If Vercel
  refuses the build for its daily limit** (its own message says so; any other failure is chased): say plainly that
  the GitHub link is current and Vercel is behind, and keep the catch-up owed under D3356 and [VERCEL-CATCH-UP] —
  brought up to date once the limit allows, with no push to `main` and no Promote asked of him. **Right after
  `/talon/` serves, the agent carries out his choices of 1.6, in this order, each read back** (round 2, row 11 —
  they are the agent's to do on his word, not clicks left to him): (d) each of Raptor's carried-over pull requests
  closed with a line naming talon (`gh pr close <n> -R seejiaokai/Raptor -c "Continues in seejiaokai/talon"`) —
  first, a read-only project takes no comment; (b) the old link switched off (`gh api -X DELETE
  repos/seejiaokai/Raptor/pages`; read back: `gh api repos/seejiaokai/Raptor/pages` answers "Not Found"), so the
  stale old app stops reading and writing the same saved data on his phone; (a) Raptor made read-only (`gh repo
  archive seejiaokai/Raptor --yes`; read back: `gh api repos/seejiaokai/Raptor -q .archived` is `true`; undone by
  `gh repo unarchive` or one click), so no stray old copy can push to it. If GitHub refuses the agent any of the
  three, he is given the clicks instead (Raptor → Settings → Pages → Unpublish site; Settings → the bottom of the
  page → Archive this repository → confirm). He is told what he will now see — the old link shows GitHub's "404"
  page, the Raptor project a band saying it is archived — and to replace his iPhone bookmark, and his Home Screen
  icon if he has one, with the `/talon/` link.
- [ ] 6.6 Each carried-over branch: `gh pr create` in talon, its text naming the archive's pull request it
  continues. Its checks and preview start by themselves. (A preview's saved test data is named by its pull request
  number; talon's numbers will in time repeat Raptor's old ones — demo data, cleared by the next preview opened,
  D3367.)
- **Way back:** Vercel reconnected to Raptor by the same clicks; Raptor un-archived and its link published again
  if those were done; work carries on in Raptor. **Before talon is deleted on a way back, whatever exists only
  there** — pull request 1, the records it changed, any later work, merged or not — **is carried to Raptor, each
  branch measured from its own last commit that came across in the switch, not from talon's `main` as it then
  stands** (round 2, row 8: once work has merged into talon, its `main` is its own base and the difference from it
  is empty; round 3, row 6: an old carried-over branch left `main` long before the switch, so measured from the
  switch's `main` its difference would carry the branch's old copies of every file `main` changed since, and
  undo that work in Raptor). First a `git bundle` of every talon branch, into `K`. Then, in a fresh clone of `OLD`
  (Raptor made writable again first, if (a) was done), for talon's `main` and for every talon branch **whose tip is
  not in the commit map's new column** (a tip that is there has nothing made in talon): walk the branch's
  first-parent line back from its tip to the first commit that **is** in the commit map's new column — `N`, whose
  old twin on the same line of the map is `O` (for `main` these are `F_new` and `F_old` of 2.5's boundary, read
  back to agree); cut `recover/<name>` from `O`; every path that `git -C <a clone of talon> diff --no-renames
  --name-status -z N <tip>` lists is copied in from the tip, or removed; commit once, the message naming the talon
  tip's id. `N`'s files are `O`'s without the dropped pictures, so the difference lays on cleanly and the old
  pictures stay as they were. The switch's own changes — `pages.yml`'s `/talon/` lines, the notes naming talon, the
  re-keyed `.gitleaksignore`, the commit map and the keep lists (pull request 1's file list) — are gone through one
  by one and left out. The proof, before any copy of talon is let go: each recovery branch's files — the dropped
  pictures and those listed changes aside — equal the talon tip's, by kind, id and path, and each differs from its
  `O` only by the paths its talon work touched; then a pull request in Raptor for each, merged on his word.
  Rehearsed on the PC at 0.2, three cases: one change merged, one on a new branch, one on an old carried-over
  branch.

### 7 — The PC: the main folder onto the new history

**Never re-point an old copy** (`git remote set-url` on a copy holding the old history): its next push would upload
the pictures again. Old copies are left as they are; new ones are made from talon.

- [ ] 7.1 **No old working copy is deleted** (D3373: a chat never deletes another chat's copies; the sweep deletes
  only on his go). After the swap of 7.4 an old copy's link still points at
  `…/projects/Raptor/.git/worktrees/<its folder's name>` — a path now inside the new project's store. Git refuses
  to run there only until a new copy with the same folder name is made; from then the old copy answers from
  talon's store with its old files on disk, and an `add` and a push from it would carry old walk pictures into
  talon (round 2, row 10; seen on a throwaway pair on this PC, 7 Dec 26). So 7.5's first act — each old copy named by its path as it then is, a copy inside the main folder having moved
  with it (round 3, row 4) — ties every old copy
  to the archive folder again (`git worktree repair`), from where a push can reach only the read-only Raptor.
  They stay, whole, with the archive main folder, for 8.2. Before 7.4: `git ls-remote --heads OLD` compared with
  `old-heads.txt` once more, and the inventory of 1.3 run again — a new commit, a changed head or a new ignored file
  since the morning goes the 7.6 route or into `K/copies/` first. The main folder's own untracked and ignored files
  worth keeping are listed (`git status --porcelain --ignored`): `.claude/settings.local.json` and anything else
  local, never `node_modules`.
- [ ] 7.2 `git clone -c core.autocrlf=false NEW C:/Users/User/projects/talon-new`; copy 7.1's kept files in; in it
  set and read back all five settings of the facts table (`core.autocrlf false`, `user.name`, `user.email`,
  `extensions.worktreeConfig true`, `push.default upstream` — the trap of 17 Oct stays guarded); `npm ci` in
  `raptor-port`; `npm run build`; `npm run docsize`; `node --test` of the hooks' tests.
- [ ] 7.3 **This chat's last writes, before the swap:** the handoff goes into talon as a notes-only pull request
  pushed from `talon-work` and merged by the notes rule (the four merge steps); the opening line for the fresh chat
  is given to him now — it names the new main folder, `HANDOFF.md`, and step 7.5 as its first job. **Then the new
  main folder is brought level** (round 2, row 9 — it was cloned at 7.2, before this note existed): `git -C
  C:/Users/User/projects/talon-new pull --ff-only`; its `HEAD` equals `git ls-remote NEW refs/heads/main`, and its
  `HANDOFF.md` holds this chat's closing block — both read before he is asked to swap. After 7.4 this
  chat's own working copy no longer works with git (expected), and it does nothing more there.
- [ ] 7.4 **His step — the swap** (the app holds the main folder open, so the agent cannot rename it): *"1. Copy
  the opening line I just gave you. 2. Close the Claude app completely. 3. In File Explorer open*
  `C:\Users\User\projects`*. 4. Rename the folder* `Raptor` *to* `Raptor-archive-<date>`*. 5. Rename* `talon-new`
  *to* `Raptor`*. 6. Open the Claude app, start a new chat in* `Raptor` *and paste the line. If Windows says the
  folder is in use, restart the PC; if the Claude app opens by itself after the restart, close it completely
  again; then do 3–6."* **The folder keeps the name Raptor** — the app's memory, the hooks'
  paths and his settings hang on that path.
- [ ] 7.5 The fresh chat, in the new main folder — **first, before it makes any working copy: every old copy is
  tied to the archive folder's store again, each named by its path as it now is** (round 3, row 4): `git -C
  C:/Users/User/projects/Raptor-archive-<date> worktree repair <path> <path> …`, the paths from 1.3's inventory —
  a copy that was **inside** the main folder (`…/Raptor/.claude/worktrees/<name>`) moved with it and is now at
  `…/Raptor-archive-<date>/.claude/worktrees/<name>`; every other copy is where it was. Run with no paths, the
  command would leave a moved inside copy answering from talon's store and could tie a new talon copy of the same
  name to the archive (round 3's finding; with the paths given it re-tied both kinds of old copy and left a new
  copy of the same name alone — tried 7 Dec 26 on this PC). Read back: **for each old copy, at its path as it now
  is,** `git -C <copy> rev-parse --git-common-dir` names the archive folder and `git -C <copy> remote get-url
  origin` is Raptor's; **and for every copy `git -C C:/Users/User/projects/Raptor worktree list` shows** (the new
  main folder and any copy the app has already made for this chat), `--git-common-dir` names the new main folder
  and `origin` is talon's. If the app made this chat a copy before its first command, nothing is lost — the
  read-back is what proves each copy is on the right store. Then: `git remote -v` shows talon; the five settings
  read back; `node raptor-port/scripts/lean-copy.mjs install` (git's two hooks, per clone); its rules and hooks
  loaded (the start hook's note appears); `npm run docsize`; it makes one lean working copy and removes it. Codex
  makes its own copy from the new main folder on its next run.
- [ ] 7.6 **A commit an old copy still held and nobody pushed** (found late) — never fetched across, never by
  re-pointing. In an isolated scratch clone of talon: find the old branch's base `M` (its merge-base with the old
  `main`), look up `M`'s new id in the commit map, branch there. Then carry **the final difference**, merge
  resolutions included: for every path `git -C <archive folder> diff --no-renames --name-status -z M <old tip>` lists
  (`--no-renames`: a rename then shows as one file removed and one added — round 2, row 11), copy the
  old tip's file in (or remove it), **leaving out only a picture under the walk folders that is not on the keep
  list** — the same rule as the filter, never the whole walk folder; commit once, the message naming the old branch,
  its old tip id and "its commits are in the archive". "On the keep list" here means what the filter keeps: on
  `talon-keep-list.txt`, or kept by name under rules (a), (c), (d). Step 6's way back is this step run the other
  way — the base found through the commit map, each branch from its own. Where the stretch is linear and its separate commits matter,
  `git format-patch --binary M..<old tip>` and `git am` may be used instead, the same pictures left out. Either way,
  the proof before the source is let go: the new tip's file list equals the old tip's with the rule applied — kind,
  id and path, by the verifier's V4 comparison for that one branch — and the tests of what it changed pass.
- [ ] 7.7 Other devices and cloud chats — **he says which exist**; for each, the agent gives the steps and he or a
  chat on that device runs them: the old copy is first inventoried as in 1.3 (HEAD on `OLD` or not, uncommitted,
  stash, ignored files — anything found goes the 7.6 route), then left or renamed, never re-pointed; talon is cloned
  beside it with `-c core.autocrlf=false`. The cloud environment's project list is his setting (claude.ai →
  Settings → the environment → Repositories: add talon, remove Raptor) — his clicks, on the agent's steps. His
  memory notes naming the old link (`pages-preview-is-shared`, `git-bash-mangles-vite-base`,
  `vercel-can-miss-a-merge`) corrected.
- **Way back:** he closes the app and renames the two folders back; the archive folder is the old main folder,
  whole, and every old working copy works again once `git worktree repair <each old copy's path as it then is>` has been run
  in that folder (a copy inside the main folder is back under `Raptor/.claude/worktrees/`) after the rename
  back (7.5 tied them to the archive folder's name).

### 8 — Success, and what stays for two weeks

- [ ] 8.1 The list, each seen, not assumed: talon's size about rehearsal 2's (GitHub's figure, read the next
  day too); every branch present (4.5); the app builds and the unit tests pass from the new main folder; pull
  request 1's checks, `main`'s run and the manual whole-history secrets scan green; the ruleset read back from the
  API, field for field (5.4); `/talon/` and `/talon/pr/<n>/` serve; **Vercel recorded as one of two: "current —
  READY from talon, holding the merge" or "catch-up still owed — refused for its daily limit on <date>",** the
  second left open under [VERCEL-CATCH-UP]; secret scanning and push protection read back as on; the fresh chat's
  checks of 7.5; one kept drawing opened from the new main folder and one old walk fetched from the archive by
  6.2's recipe.
- [ ] 8.2 Kept two weeks, then **listed to him and deleted only on his go** (D3373's sweep): the archive main
  folder; every old working copy of 1.3's list, each inventoried once more before it goes; the rehearsal copies; the
  scratch mirror and checkouts; `talon-rehearsal` on GitHub if it still exists (his clicks, spelled out at 0.2). Kept for good: backup 2 on his
  drive, backup 1 until he says otherwise, the keep folder `K` (the commit map, the keep list and its reports, the
  copies' saved files), the Raptor project.
- [ ] 8.3 The four choices of 1.6 — (a) Raptor read-only, (b) its link off, (c) the collaborator, (d) its open pull
  requests closed with a pointer — are his, asked once at 1.6 and carried out at 5.1 and 6.5, not at the end: each
  hour the old project stays writable and its link stays up is an hour a push can be stranded there or the stale app
  can write to his phone's saved data. Each changes the archive's settings, not its contents, and is undone by a
  click.
- [ ] 8.4 The closing report: Status / Changes / Checks / Walk (the look of 6.3, its pictures) / Not checked (D4301) / Rulings /
  reads done and owed; `OUTSTANDING.md` item closed with its homes; a row in the walk ledger for the look.

## Risks, worst first

1. **An approved drawing or a deciding picture is dropped from talon for good** — once real work has begun there, a
   dropped picture can only come back as a new commit, never into the history. Guarded by the keep list being made
   by rule and by naming (not by the two folder names the first draft trusted); the name rules holding on every
   branch and in every old commit; every page opened, old and new, whether or not the script found it (3.5); the
   list read by the host and by three rounds of readers — **each of the three rounds found pictures the list before
   it dropped — 123 in the third — and the one read of the scripts found 90 more on `main` that a sheet names by
   name (revision 5 keeps those and 37 like them); there is no fourth round: what these did not find, the
   hand read of 1.5 and the archive answer for**; every page pressed through every state, old and new (3.5); proof
   by id after the filter (3.3–3.5) and by `docsize` (3.7); and the archive keeps every picture, so
   one found missing later is fetched and added back by 6.2's recipe. What no rule can see: a picture nothing
   names and no folder name marks — by D3374 that is a walk picture; a deciding picture a sheet points at only
   by a range ("W1.2–W1.8") or only by its whole walk folder; **and a picture put to him on a page that lived only
   on claude.ai, named in the project only by its folder** — round 3 found 123 of these, now on the hand-kept
   list; step 1.5's hand read is the guard for the next one, and it is a person's read, not a proof.
2. **An old copy pushes into talon** and brings 10 GB back (GitHub never forgets a pushed pull request). Guarded by
   step 7's rule, 7.5's tying of every old copy back to the archive folder, each by its path as it then is and each read back,
   talon's own copies too (after the swap an old copy can
   otherwise answer from talon's store — round 2, row 10), 0.5's check, and Raptor made read-only. Before real work has begun in talon the cure is to delete it and make it again; after, a third project.
3. **Work stranded on the old history** — a branch, a detached commit, a stash, an ignored file or another device
   nobody listed; or a push to Raptor after the mirror was taken. Guarded by 1.3's inventory of every copy whatever
   its state, the re-checks of the old heads at 4.5 and 7.1, Raptor read-only right after 6.5, 7.6's rescue, and no
   copy deleted for two weeks.
4. **The command that runs is not the command that was rehearsed** — the first rehearsal's was not (no `.webp`,
   default pruning, 11 commits short, most checks never run). Guarded by rehearsal 2 running step 1.5 and steps 2.2–3.8 as
   written, from the same three script files, each result recorded, and 2.4 running that command unchanged but
   for the mirror's name — the filter itself refusing any repository but a bare mirror under `D:/raptor-work/`
   (the scripts' read, finding 4).
5. **A secret in the slim history goes public unseen**, the allow-list's ids having all changed. Guarded by 3.8's
   strict scan before anything is pushed — the scanner on the PC, the only route (0.3); the project's own push
   protection switched on at 4.1, before the first push (if GitHub takes the setting on an empty project — not
   tried; else the account's own, if he has it on); and the manual run at 6.5.
6. **Commit ids in the notes no longer resolve** (handoffs, evidence sheets). The allow-list is re-keyed; the rest
   are history, answered by the commit map and the archive. `#123` in an old commit message will in time link to
   talon's own number 123 — cosmetic, left. The filter tool also takes the signature off every signed commit
   (GitHub's merges show as unverified in talon; said in "For him") and, by its default, rewrites an old commit id
   quoted inside a commit message to the new one (the scripts' read, finding 9) — nothing is lost by either.
7. **Evidence sheets' picture links go dead** for old walks, where the sheet named a folder rather than the
   picture. Accepted by D3374; the pictures remain in the archive and 6.2's recipe fetches them. `docsize` at 3.7
   shows whether any gate minds.
8. **The first push** — the 2 GB limit (expected, at about 2.4 GB), the default branch landing on `load-1` (set to
   `main` before the load branches are deleted), push protection, or the guard. Each has its
   branch in step 4, and rehearsal 2 tries each on a private project first.

## The rehearsals

### Rehearsal 1 (6 Dec 26, the disk-clean-up chat) — a different command from the one that will run

It proved the route and gave the first size; **it did not rehearse step 2.4's command** (reads' row 2): no keep
list, `.webp` not dropped (32 left), default pruning (11 picture-only commits dropped — `main` 9,278 → 9,267),
`gh-pages` left in, and none of the document check, the Docs guard's self-tests, the drawing-check tests, the
id-for-id comparison, the secrets scan or the trial push was run. Its figures are kept as it wrote them:

- **Command:** a `--no-local` mirror copy of Backup 1 (`D:\raptor-work\github-backup-2026-12-06.git`) into
  `D:\raptor-work\rehearsal-talon.git`; `refs/pull/*` deleted; `python -m git_filter_repo --force --filename-callback`
  dropping every `.png .jpg .jpeg .gif .mp4 .webm` under `raptor-port/docs/img/handpass/` outside any `/drawcheck/` or
  `/drawcheck-records/` folder (the callback: return `None` for such a path, else the name), then `git gc --prune=now
  --aggressive`. The copy took about 40 minutes; the rewrite 12 seconds; the repack 11 seconds.
- **Size:** 10.14 GiB → **1.41 GiB**. 702 branches before and after; 11,191 commits; `main`'s 5,991 files under
  `raptor-port/docs/mock/` all present; 147 pictures left under the walk folders (the drawing check's); a checkout of
  `main` 2.7 GB with the main folder's tools linked in.
- **Checks on `main`:** `npm run build` green; the full unit suite 17,106 passed, 1 failed in 5 files, and the original's
  checks 726/2 — **all from line endings, not the shrink:** a fresh clone takes Git for Windows' `core.autocrlf=true`,
  while the main folder sets `false`. With `git config core.autocrlf false` and a fresh checkout the 5 files pass
  (78 tests) and the original's checks are 728/0. **So every fresh clone of talon (step 7's main folder, every
  copy) sets `core.autocrlf false` before its first checkout** — `git clone -c core.autocrlf=false …`.

### Rehearsal 2 — owed (step 0.2): every line passed, failed or not run

The commands are step 1.5 (its own baseline list) and steps 2.2–2.5 and 3.1–3.8 as written, from the script files
in `K`, every output under `K/r2/`. Filled in by the chat that runs it; until then every line reads **not run**,
and step 1.6 may not be asked.

| Check | Result | Number or evidence |
|---|---|---|
| The three scripts and the extra-keep list in `K` equal appendices A–D (`cmp` with a copy cut from this file) | passed | Cut from `main`'s copy of this file: keep-list 22,124 bytes, filter 3,630, verify 8,297, extra-keep 3,371 (28 lines); each byte-identical to chat 308's cut, copied into `K` and compared again |
| Tool versions: Python, `git_filter_repo`, git, the shell (Git Bash); the scanner of 0.3 on the PC, its checksum | passed | Python 3.14.7, `import git_filter_repo` ok, git 2.55.0.windows.5, Git Bash, node 24.21.0; gitleaks 8.30.1, its download's SHA-256 (`d29144de…afc4e`) equal to the release's checksum list, unpacked into its own empty folder |
| `live-branches.txt` by step 1.2's line: every unmerged branch (as many as the line gives without its last `grep`, the stale file being empty), how many, the oldest; the aged-branch fixture's picture on the list | passed | 110 on backup 1; without the last `grep` 110, byte-identical; the oldest `claude/read-handoff-tnpepg` (last commit 9 Aug 26). The aged fixture (cut from `main` as of 1 Oct, its picture named nowhere on `main`) made 111, its picture kept as `b:plans:file` |
| The stale, unmerged branch fixture: left off the list by step 1.2's line; the keep-list script runs through after 2.2's deletions; with a list made without the last `grep` it stops with nothing written | passed | Left off (110, equal to the real list); after 2.2's deletions in the copy, exit 0, 266 s; the list without the last `grep` (111) stops, exit 1, "Not a valid object name stale-proof", no folder written |
| The baseline list (`K/r2/day`): paths, MB, by reason; the hand read of its three lists done, lines added or none | passed | Exit 0, 251 s; `main`: 101,186 pictures, 8,485 kept (909.4 MB), 92,701 dropped; 10,423 paths in all; 614 `e:extra` (by reason: the files in `K/r2/day`). Hand read of 52 lines (39 folders, 9 option names, 4 pages): none added in the rehearsal; **one recommended for the day's extra-keep list at 1.5: `2026-10-19-rally-changes/final/`** (4 pictures its sheet calls "final pictures for his look") |
| References removed before the filter (`refs/pull/*`, `gh-pages`; `stale-heads.txt` empty): how many | passed | 919 (913 `refs/pull/*/head`, 5 `refs/pull/*/merge`, `gh-pages`), the list equal to backup 1's own; `stale-heads.txt` 0 bytes; 701 heads left, no other reference |
| The keep list from the mirror (`K/r2/final`) byte-identical to the baseline (2.3); time for one run | passed | Byte-identical, its page lists too; 286 s (251 s on backup 1, 134 s on the new history) |
| The extra-keep list: its `e:extra` lines on the list (614 expected on `main`) and passed by V5; one scratch-added picture shows with `e:extra`; a line matching nothing writes nothing and the re-run is accepted | passed | 614 on `main`, every row checked by V5; a dropped picture added in a scratch copy kept as `e:extra`; a line matching nothing stops, exit 1, nothing written; the re-run into the same folder accepted, exit 0 |
| The filter's command line as typed (the mirror's full path its second argument, no `cd`, plain `python`), its run time, its output saved | passed | `python K/talon-filter.py R/final/talon-keep-list.txt D:/raptor-work/319/rehearsal2.git` — exit 0, 33 s (11,201 commits, history written in 13.7 s); output `K/r2/final/filter-run.txt`; the mirror's remotes after: none |
| The filter's guard: a scratch clone that is not bare, a bare one outside `D:/raptor-work/`, a bare one named as a backup — each refused with nothing run, its references unchanged | passed | Each exit 1, refused for its own reason ("not a bare repository", "not under D:/raptor-work/", "a backup, by its name"), nothing run, references unchanged |
| The commit map: lines, none mapped to nothing; `boundary.txt` written | passed | 11,202 lines (a header and 11,201), 0 mapped to nothing; `boundary.txt`: old `main` `115ff8108…`, new `17e164ea4…` = the mirror's `main` |
| 3.1–3.3 the verifier: V0, V1, V2, V3, V4, V5 each; the keep files it read, checked against the live-branch list | passed | 206 s, all pass: V0 701 listed, 0 missing; V1 701/701; V2 `main` 9,278/9,278 commits, all 11,201/11,201; V3 0 dropped pictures left; V4 701 tips, 10,261,177 files compared, 0 differ; V5 111 keep files = `main` + the 110, 295,706 kept rows by path and id, 0 missing. 67 branches with no walk pictures have a keep file of one blank line, never empty |
| The verifier's negative tests fail as they must, each running through to the end: step 0.2's four; a live-branch list with a branch too many, one with a branch missing, no list given | passed | All seven exit 1 and run to the count: a kept picture removed (V5, also V2, V4); a dropped picture left in (V3); a stray keep file (V5 names it); a list naming no branch; one too many; one missing; none |
| 3.4 the keep-list script on the new history keeps the same pictures by id and path, `main` and every live branch; the lines whose reasons changed, none lost; no new "named but absent" line; the named folders and examples | passed | 134 s; 111 keep files each side, id and path equal in every one; reasons: 190 lines gained, 0 lost (on `main` the five `2026-11-03-talon/names` pictures gaining `b:mock-page:file-elsewhere`, as the plan foresaw); no new "named but absent"; all 18 named folders and the 4 single examples as the plan counts |
| 3.5 every page (231 expected), every state: pages opened, controls pressed, pictures loading old / new, pages or states that differ (0 to pass); `allavail-common`'s Desktop state shows its two pictures in the new | passed | Chat B: 231 pages, 0 failing; 8,195 controls pressed each side, 8,426 states compared; 608 pictures reached only by a link checked; 828 dead in both (never committed — not the shrink's); 84 min. Two planted failures caught in their own states, `allavail-common`'s only in Desktop; passed again put back. The 37 pages' 860 screenshots looked at (`D:/raptor-work/320/mock-pages/`). Not covered: background pictures (2 pages), video, two presses in a row, keyboard-only controls, hover, sliders and text boxes, timed swaps (6 pages), preloaded pictures, links to another page beyond the file's presence |
| 3.6 size after repack (was 1.41 GiB without the kept pictures; expected about 2.4 GB); `fsck --full` | passed | Chat B: 2.33 GiB after `gc --aggressive` (2.4 GB on disk), one pack, 163,357 objects; `fsck --full` clean; 350 s |
| 3.7 build; unit tests of both projects; the original's 728/0; `docsize`; Docs guard self-tests; drawing-check tests | passed (one failed run explained) | Chat B, old and new alike: build; 17,176 unit tests passed, 0 failed; 728/0; `docsize`; 388 self-test scenarios; the Docs guard 220/220; the drawing check 22/22. The new copy's first unit run failed 7 tests because chat B ran a browser check alongside it; re-run alone, the old copy's exact counts |
| Every file under `raptor-port/docs/mock/` has the old `main`'s id | passed | 5,991 entries old and new, byte-identical |
| 3.8 the strict whole-history secrets scan with the re-keyed allow-list | failed, then passed | The re-keyed list (21 lines, 12 ids, each checked by a fresh Fable) passed its self-test; the scan found 3 `generic-api-key` lines in three walk scripts of 1–3 Dec 26 — picture file names, already in Raptor's history, after the 31 Oct scan the list was made from. On his D3435 they were counted as not secrets in a working copy of the list: 9,843 commits and 740 merges, nothing found, 117 s. **Done 8 Dec 26 (D3447):** the three lines on the project's own allowed list by file and line; Raptor's whole history scanned with it, nothing found (10,112 commits, 754 merges) |
| Trial push to private `talon-rehearsal`: time; stretches `main` needed; default branch set to `main` and read back, then the load branches deleted; a 50-name batch line and a `load-1` push accepted by the guard | passed | `main`'s whole history packs to 1.80 GB — **under** the 2 GB limit (16 Oct 0.71 GB, 2 Nov 1.05 GB, 20 Nov 1.44 GB): one stretch was used anyway to prove the way, `load-1` = `main` as of 2 Nov, 1.05 GB in 65 s, accepted by the guard; his own pasted line then sent the rest of `main`, 722 MiB in about 40 s (19 MiB/s). Default set to `main` and read back, `load-1` deleted, `main` alone; a 50-name batch line accepted by the guard, 5.5 s; 51 branches on the project equal the mirror's, id for id. GitHub refused its secret scanning on a private project ("not available"), so 4.1 stays untried for a public talon; it warned (not refused) of one 58.41 MB file, `2026-10-02-rally-workspan-evidence.zip`, over its 50 MB advice. **His first paste was refused, nothing sent:** his Terminal panel's git will not open a bare copy named with `-C` (`safe.bareRepository` is `explicit` there); `git --git-dir=<copy> …` works — every line he pastes on the day uses that form |
| One old walk fetched from the archive to D by 6.2's recipe: time, pictures counted | not run | |
| The agent's Write and Edit into a separate clone: allowed or refused | not run | |
| Step 6's way back, on the PC, three cases — a change merged, one on a new branch, one on an old carried-over branch: each recovery branch equals its talon tip, dropped pictures aside; the third carries that one commit's files only | not run | |
| The old copies after the swap, on a throwaway set — one inside the main folder, one beside it, a new copy of the same inside name: `git worktree repair` with the paths re-ties both old ones, leaves the new one, all three read back | not run | |
| `talon-rehearsal` deleted (his clicks, his go) | not run | Waiting on his clicks, put to him at the end of part 9 (8 Dec 26) |
| Backup 1 only read: its references compared after parts 6 and 12 and at the end | passed | 1,620 lines, byte-identical to `R/b1-refs-before.txt`: chat B after part 6; chat A after part 1, after part 12's copies were made, and at the end, after part 9 |

Run on 8 Dec 26 by chat 319 (chat A: parts 0–5, 8, 9, 12, 14) and chat 320 (chat B: parts 6, 7, 10, 11, 13 —
its own lines in `K/r2/chat-b-results.md`), both Opus, with seven narrow Fable checks (his D3421, D3422); the
running log `D:/raptor-work/319/log.md`. **Failed on the way, and what was done:** part 12's first run (chat A's
own removal step used a command git refuses in a bare copy — put back, fixed, re-read by a fresh Fable, then
passed); part 8's scan (three old findings, judged on his D3435, then passed); the new copy's first unit run (chat
B's browser check alongside — re-run alone, passed); part 9's ready check (a loop in chat A's script ran one turn
too many and refused; fixed, passed) and his first paste (`-C` on a bare copy, refused before anything was sent;
`--git-dir=` works). Every script ran from a frozen copy after part 4's slip (a script edited while it ran read on
into its new end). **Not covered:** a push refused by GitHub's push protection (`GH013`) — the private practice
project has none, so 4.3's stop is unproven; secret scanning on a public project (4.1); the page check's gaps
listed in its row (3.5).

## Not determined when this was written

- ~~The rehearsal's command, time and resulting size~~ — rehearsal 1 above; the final command's are rehearsal 2's.
- ~~Whether the lean rule's match on file endings is case-sensitive, and 34 oddly named files ending `png"`~~ —
  settled by the Opus read: the names are git's quoted display of `✕`, ordinary `.png` files; no upper-case ending
  and no other picture kind exists under the walk folders; the filter matches any letter case all the same.
- ~~Whether the open backlog's folder mentions should keep their pictures~~ — answered by round 2: not all 2,260
  (1,298 are `2026-10-06-rest-blank-line`, named only by [EVIDENCE-RECORD-SIZE], whose question D3374 and D3376
  answer; no item holding a look-only choice names a walk folder). Kept by hand, through the extra-keep list
  (appendix D): the folders and patterns open items name for an unfixed finding or a picture still to be put to
  him — 348 pictures, 16 MB (the Opus reader counted 378; one pattern holds 3 pictures, not 33). The pictures a
  backlog item names one by one inside a folder it names are kept by the script.
- **Whether another picture put to him is still dropped.** All three rounds found some; round 3's 123 are on the
  hand-kept list; the one read of revision 4's scripts found 90 more on `main` that a sheet names by name, which
  revision 5's form 4 keeps; and no reader checks revision 5. The guard is step 1.5's hand read of three lists
  (`put-to-him-main.tsv` — 44 folders on backup 1, 43 on revision 5's list, that a story says were put to him and that still lose
  pictures directly in them; the planner went through them on 7 Dec and added four lines, the Opus reader of round
  3 fifteen — the rest read as walks, by the wording of their sheets, not by opening every picture). What is
  knowingly dropped: the pictures of `2026-10-21-consistency-round3` in its sub-folders that no page shows; the
  walks under `look-phone`, `look-desktop` and other longer `look-…` names; `before` / `after` / `final` walk
  folders; the "today" pictures of `2026-11-04-ask-at-the-control` (129, a survey's walk by its sheet's wording —
  not opened one by one); pictures named option, candidate or variant in walk folders (9, on the hand
  read's list).
- **Whether the plans' and specs' walk folders stay** (1,791 pictures, 227 MB, kept only because a plan names their
  folder). Kept, on the safe side; said to him at 1.6; if he would rather drop them, plans and specs are read as
  stories for folders — a change to appendix A's class table, read once more before it runs.
- ~~Rules (b) and (e) do not reach an unmerged branch older than 30 days~~ — round 3, row 5: every unmerged branch
  is read, whatever its age (110 on backup 1).- **How long the keep list takes for every unmerged branch** — about 4 minutes for 111 on 7 Dec; it
  runs three times on the day (1.5, 2.3, 3.4). Rehearsal 2 timed it: 251 s on backup 1, 286 s on the mirror, 134 s
  on the new history.
- **Whether step 3.5's script can press every control of every page** — written as a rule (every button, tab,
  option; a state that cannot be pressed in both checkouts fails), not yet written as a script; Astra's proof by
  hand on one page (`D:/raptor-work/303/copy3/.astra-out/page-proof/`) is the model. Rehearsal 2 writes and runs
  it; the pages whose script builds a picture's address (4 on backup 1) are also pressed by hand at 1.5.
- ~~Whether the changed scripts get one fresh read before rehearsal 2~~ — read on 7 Dec 26 by one fresh, blind
  Opus, on the host's call, and folded in as revision 5 (the last section of this file). Revision 5's own changes
  to the three scripts have had no reader: rehearsal 2 is their proof; a further read only on his word.
- **Whether form 4 as widened keeps more than it should.** It keeps a picture a story names by its bare name
  anywhere in a walk that story names — so same-named copies in sister folders stay too (`walk/` and `rewalk/`
  of one walk). 127 pictures, 9 MB on `main`: it leans the safe way and costs little.
- The filter (appendix B) has not been run on the real history: it is the documented way to call the tool from a
  file, written so because a callback typed into this shell loses its backslashes; rehearsal 2 is its proof. It
  has been run on small made-up projects only — revision 4's by the scripts' reader, revision 5's twice by its
  writer — each run ending in the verifier's ALL PASS. Its rule alone — which paths it would drop — was run over
  backup 1's `main`, its biggest branch and its oldest, the night of 7 Dec 26, and agreed with the keep-list
  script. The keep-list script and the verifier were run read-only the same night (figures above).
- Whether GitHub takes the secret-scanning setting on an empty project (4.1), and whether the agent's sign-in may
  switch Raptor's link off and archive it (6.5) — each has its other way written at its step.
- Whether the agent's file tools may write into a separate clone on D (6.1) — rehearsal 2.
- Vercel's side: whether its GitHub app, and Claude's, see all his projects or chosen ones; any setting kept only
  in Vercel's dashboard. GitHub's "approve workflow runs from forks" setting (not readable here; left at default).
- Which other devices and cloud chats hold a copy (7.7) — his to say at 1.6.
- ~~Whether the main folder can be renamed while the app is open~~ — not relied on: 7.4 is his step, app closed.
- ~~Whether anything already refuses a new walk picture being committed (0.4).~~ — answered by [WALK-PICS-TO-D]
  (chat 303, branch `claude/walk-pics-to-d-303`, pull request 917, not yet live): `.gitignore` and the document check.

## Appendix A — `talon-keep-list.mjs` (revision 5; run read-only on backup 1 the night of 7 Dec 26 — the figures of §The keep list are its output; run end to end with B and C on two made-up projects)

```js
// talon-keep-list.mjs — read-only: it reads git objects and writes only into <out-dir>.
// Usage: node talon-keep-list.mjs <repo> <out-dir> [--extra <extra-keep.txt>] <ref> [<ref>…]
// For each ref it lists every picture under the walk folders and decides which are KEPT, and why.
import { spawnSync } from 'node:child_process'
import { writeFileSync, mkdirSync, existsSync, readdirSync, readFileSync } from 'node:fs'
import { posix } from 'node:path'

const argv = process.argv.slice(2)
const xi = argv.indexOf('--extra')
const extraFile = xi >= 0 ? argv.splice(xi, 2)[1] : null
const [repo, outDir, ...refs] = argv
if (!repo || !outDir || !refs.length) { console.error('usage: node talon-keep-list.mjs <repo> <out-dir> [--extra <file>] <ref> [<ref>…]'); process.exit(2) }
// a folder that already holds a run's files is never written into: the verifier reads every keep-*.tsv it finds
if (existsSync(outDir) && readdirSync(outDir).some(f => /^keep-.*\.tsv$/.test(f))) { console.error(`${outDir} already holds a keep-*.tsv — give an empty folder; nothing was run`); process.exit(2) }
const HP = 'raptor-port/docs/img/handpass/'
const MEDIA = /\.(png|jpe?g|gif|webp|mp4|webm)$/i
const BINARY = /\.(png|jpe?g|gif|webp|mp4|webm|ico|pdf|woff2?|ttf|otf|zip|xlsx|pptx|docx|bundle)$/i
const git = (args, input) => {
  const r = spawnSync('git', ['-C', repo, '-c', 'core.quotepath=false', ...args], { input, maxBuffer: 2 ** 31 - 1 })
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr)
  return r.stdout
}
// The extra-keep list: pictures the host adds by hand, each with its reason. One line each: <what><TAB><reason>.
// <what> is a path under the walk folders (with or without "raptor-port/docs/img/handpass/" before it): a picture,
// a folder ending in "/" (every picture under it), or a name with "*" in it (any run of characters but "/").
const extra = !extraFile ? [] : readFileSync(extraFile, 'utf8').split('\n').map(l => l.replace(/\r$/, '')).filter(l => l.trim() && !l.startsWith('#')).map(l => {
  const [what, reason] = l.split('\t')
  if (!what || !reason || !reason.trim()) { console.error(`extra-keep line without a reason: ${l} — nothing was run`); process.exit(2) }
  return { what: what.trim().replace(/^raptor-port\/docs\/img\/handpass\//, ''), reason: reason.trim(), n: 0 }
})
// Who may name a kept picture. First match wins.
// RECORD = a place that states what a screen must look like: a file, a folder or a pattern it names is kept.
// STORY  = a place that tells what a walk did: a picture it names is kept — by its full path, or by its name or
//          its path inside a walk folder the same file names, or names anything in; its mention of a whole folder
//          keeps nothing.
// PAGE   = a page (.html) that lives inside a walk folder — a questions page, a mock-up page: the pictures it shows.
// DRAW   = a drawing, mock-up or question script among the walk scripts: the pictures directly in a folder it names.
// null   = not read (the other walk scripts make pictures, they cite none; the walk folders' other files).
const base = p => p.slice(p.lastIndexOf('/') + 1)
// Kept by name — the same three rules stand in talon-filter.py and talon-verify.mjs, where they hold for every
// branch and every old commit, whatever refs this list was made from. r is a path under the walk folders.
const WORD = /(^|-)(draw|drawings?|mock(up)?s?|proposals?|questions?|q\d+|pairs|sbs|compare)(-|$)/i
const PROPOSED = /(^|[-_.])(proposed|proposal)([-_.]|$)/i
const nameRules = r => {
  const segs = r.split('/'), dirs = segs.slice(0, -1), why = []
  // (a) the drawing check's folders
  if (dirs.some(s => s.toLowerCase().includes('drawcheck'))) why.push('a:drawcheck-folder')
  // (c) his own pictures: a folder named owner, or a folder or a picture whose name begins "his-"
  if (dirs.includes('owner') || segs.some(s => /^his-/i.test(s))) why.push('c:his-own')
  // (d) a folder named as something drawn for him or put to him: draw, drawing(s), mock, mockup(s), proposal(s),
  //     question(s), q and a number, pairs, sbs (side by side), compare — alone or as a word of the name — or
  //     named exactly "look" (the pictures of a look put to him)
  if (dirs.some(s => s === 'look' || WORD.test(s))) why.push('d:drawing-folder')
  //     and a picture whose own name has the word "proposed" or "proposal": it was drawn as one
  if (PROPOSED.test(segs[segs.length - 1])) why.push('d:proposed-name')
  return why
}
const CLASSES = [
  ['walk-page', 'PAGE', p => p.startsWith(HP) && /\.html?$/i.test(p)],
  ['draw-script', 'DRAW', p => p.startsWith('raptor-port/scripts/handpass/') && /(^|[^a-z])(draw|mock|question|propos)/i.test(base(p)) && !/drawer/i.test(base(p))],
  [null, p => p.startsWith(HP) || p.startsWith('raptor-port/scripts/handpass/') || p.startsWith('raptor-port/reference/')],
  ['rulings', 'RECORD', p => /^\.claude\/(decisions-full|rules)\//.test(p) || /^DECISIONS(-ARCHIVE)?\.md$/.test(p)],
  ['mock-page', 'RECORD', p => p.startsWith('raptor-port/docs/mock/') && /\.(html?|css|md|svg)$/i.test(p)],
  ['code', 'RECORD', p => /^raptor-port\/(src|e2e|probes|scripts\/drawcheck)\//.test(p)],
  ['plans', 'RECORD', p => /^raptor-port\/docs\/superpowers\/(plans|specs)\//.test(p)],
  ['inventory', 'STORY', p => /^raptor-port\/docs\/(file-map|walk-ledger)\.md$/.test(p)],
  ['guides', 'RECORD', p => /^raptor-port\/docs\/[^/]+\.md$/.test(p) || /(^|\/)(CLAUDE|AGENTS)\.md$/.test(p) || /^\.claude\/(skills|agents)\//.test(p)],
  ['walker-reports', 'STORY', p => p.startsWith('raptor-port/docs/handpass/parts/')],
  ['sheets', 'STORY', p => p.startsWith('raptor-port/docs/handpass/')],
  ['other', 'STORY', () => true],
]
const classOf = p => { const c = CLASSES.find(c => c[c.length - 1](p)); return c[0] ? { cls: c[0], tier: c[1] } : null }
const CODE = new Set(['code', 'mock-page', 'draw-script'])
// words that say a folder's pictures were put to him — for a report the host reads by hand, never a rule
const PUT = /claude\.ai\/artifact|put to him|pictured for him|his pick|he picked|questions? page|designs were drawn|for his look|for him to (choose|pick)/i
// a picture's name, or its path inside a walk folder, standing by itself in a naming file's text
const RELNAME = /(?<![A-Za-z0-9_/.✕×-])((?:[A-Za-z0-9_.()+✕×-]+\/)*[A-Za-z0-9_.,()+✕×-]+\.(?:png|jpe?g|gif|webp|mp4|webm))(?![A-Za-z0-9])/gi

const keepAll = new Map() // path -> Set(blob)
// nothing is written until every ref has been read and every extra-keep line has matched: a failed run leaves the
// out-folder as it was, so the same command can be run again
const writes = []; const put = (name, text) => writes.push([name, text])
const summary = {}
for (const ref of refs) {
  const tree = git(['ls-tree', '-r', '-z', '-l', ref]).toString('utf8').split('\0').filter(Boolean).map(l => {
    const [meta, path] = l.split('\t'); const [, , blob, size] = meta.split(/\s+/); return { path, blob, size: +size || 0 }
  })
  const media = tree.filter(f => f.path.startsWith(HP) && MEDIA.test(f.path))
  const rel = new Map(media.map(f => [f.path.slice(HP.length), f]))
  const paths = new Set(tree.map(f => f.path))
  const relKeys = [...rel.keys()]
  const byBase = new Map()
  for (const r of relKeys) { const b = base(r); if (!byBase.has(b)) byBase.set(b, []); byBase.get(b).push(r) }
  // every folder under the walk folders, with the pictures anywhere under it
  const inDir = new Map(); const tops = new Set()
  for (const r of relKeys) { const s = r.split('/'); for (let i = 1; i < s.length; i++) { const d = s.slice(0, i).join('/'); if (!inDir.has(d)) inDir.set(d, []); inDir.get(d).push(r) } }
  const dirs = inDir
  const direct = d => (inDir.get(d) || []).filter(r => !r.slice(d.length + 1).includes('/'))
  // the walk folders' names, from every file there (a folder keeps its notes and results when its pictures go)
  for (const f of tree) if (f.path.startsWith(HP) && f.path.indexOf('/', HP.length) > 0) tops.add(f.path.slice(HP.length).split('/')[0])
  const why = new Map() // rel -> Set(reason)
  const perFile = new Map(); let cur = ''
  const add = (r, reason) => {
    if (!why.has(r)) why.set(r, new Set()); why.get(r).add(reason)
    if (cur) { const k = reason + '\t' + cur; if (!perFile.has(k)) perFile.set(k, new Set()); perFile.get(k).add(r) }
  }
  // (a), (c), (d) by name, anywhere in the path
  for (const r of relKeys) for (const w of nameRules(r)) add(r, w)
  // (b) named by a file
  const cites = tree.filter(f => !BINARY.test(f.path) && classOf(f.path))
  const out = git(['cat-file', '--batch'], cites.map(f => f.blob).join('\n') + '\n')
  let off = 0; const absent = new Set(); const storyFolders = new Map(); const pages = new Map()
  let walks = new Set(); const building = new Map(); const putToHim = new Set()
  const under = (tok, fixed, isDir) => isDir ? inDir.get(tok) : relKeys.filter(r => r.startsWith(fixed))
  const resolveTok = (tok, c, from, bare) => {
    tok = tok.replace(/[.,:;)\]]+$/, '').replace(/\/+$/, '')
    if (!tok) return
    // the walk folder of whatever a file names — a picture, a folder, a pattern, a name no longer there — is one of
    // that file's walks (form 4). It rests on the text and the walk folders' names alone, never on which pictures a
    // folder still holds, so it is the same on the old history and on the new
    if (tops.has(tok.split('/')[0])) walks.add(tok.split('/')[0])
    if (rel.has(tok)) return add(tok, `b:${c.cls}:file`)
    const fixed = tok.split(/[*$]|\{/)[0]
    const isDir = dirs.has(tok), isPattern = fixed !== tok && fixed.includes('/')
    if (c.tier === 'PAGE') {
      // a page inside a walk folder often shows a picture that is not beside it in the project (the page was put to
      // him with its pictures copied in): find it by its path's tail, else by its name, anywhere in that page's walk
      if (!MEDIA.test(tok)) return
      const top = from.slice(HP.length).split('/')[0] + '/', here = (byBase.get(base(tok)) || []).filter(r => r.startsWith(top))
      const tails = tok.split('/').map((_, i, a) => a.slice(i).join('/')).slice(1)
      const hit = tails.map(t => here.filter(r => r.endsWith('/' + t))).find(h => h.length) || []
      if (!hit.length) absent.add(`${from}\t${tok}`)
      return hit.forEach(r => add(r, `b:${c.cls}:file-elsewhere-in-walk`))
    }
    if (isDir || isPattern) {
      // a walk's bare folder name in prose (no "handpass/" before it, nothing after it) mentions the walk, not a picture
      if (isDir && bare && !CODE.has(c.cls) && !tok.includes('/')) return
      if (c.tier === 'DRAW') { if (isDir) direct(tok).forEach(r => add(r, `b:${c.cls}:folder-direct`)); return }
      if (c.tier === 'RECORD') return under(tok, fixed, isDir).forEach(r => add(r, `b:${c.cls}:${isDir ? 'folder' : 'pattern'}`))
      storyFolders.set(`${from}\t${tok}`, { tok, fixed, isDir })
      return
    }
    if (MEDIA.test(tok)) absent.add(`${from}\t${tok}`)
  }
  for (const f of cites) {
    const nl = out.indexOf(10, off); const size = +out.subarray(off, nl).toString().split(' ')[2]
    let text = out.subarray(nl + 1, nl + 1 + size).toString('utf8'); off = nl + 1 + size + 1
    const c = classOf(f.path); cur = f.path; walks = new Set()
    // a run of %XX codes is decoded together (a name with "✕" in a link is %E2%9C%95 — three codes, one character);
    // a run that does not decode whole is decoded one code at a time
    const pct = m => { try { return decodeURIComponent(m) } catch { return m } }
    text = text.replace(/(?:%[0-9A-Fa-f]{2})+/g, m => { const d = pct(m); return d !== m ? d : m.replace(/%[0-9A-Fa-f]{2}/g, pct) })
    text = text.replace(/&amp;/g, '&').replace(/\\+(?=[A-Za-z0-9_.-])/g, '/')
    if (c.tier !== 'PAGE') {
      // form 1: whatever follows "img/handpass/" — a full path, a path from the project's top, a "../img/handpass/…" link
      for (const m of text.matchAll(/img\/handpass\/([^\s"'`<>|\\]+)/g)) resolveTok(m[1], c, f.path, false)
      // form 2: a walk folder's own name, alone or with a path after it (a path built in pieces, a short mention)
      for (const m of text.matchAll(/(?<![A-Za-z0-9_/.-])((?:20\d\d-\d\d-\d\d-|drawcheck)[A-Za-z0-9._-]*)((?:\/[^\s"'`<>|\\,]+)?)/g)) {
        if (tops.has(m[1])) resolveTok(m[1] + m[2], c, f.path, true)
      }
      // form 5: "…/x" (or ".../x") after a full walk path on the same line — that path's own folder, or the nearest
      // folder above it that holds x, then x ("…/2026-09-28-draft-pending/byitem/ and …/histphone/")
      if (/(?:…|\.\.\.)\//.test(text)) for (const line of text.split('\n')) {
        if (!line.includes('img/handpass/') || !/(?:…|\.\.\.)\//.test(line)) continue
        let prev = null
        for (const m of line.matchAll(/img\/handpass\/([^\s"'`<>|\\]+)|(?:…|\.\.\.)\/([^\s"'`<>|\\]+)/g)) {
          const t = (m[1] ?? m[2]).replace(/[.,:;)\]]+$/, '').replace(/\/+$/, '')
          if (m[1] !== undefined) { if (tops.has(t.split('/')[0])) prev = t; continue }
          if (!prev || !t) continue
          const up = prev.split('/')
          for (let i = up.length; i >= 1; i--) { const cand = up.slice(0, i).join('/') + '/' + t; if (rel.has(cand) || dirs.has(cand)) { resolveTok(cand, c, f.path, false); break } }
        }
      }
      // for the host's hand read (step 1.5): a story's paragraph that says its pictures were put to him and names a folder
      if (c.tier === 'STORY' && c.cls !== 'walker-reports' && PUT.test(text)) for (const para of text.split(/\n\s*\n|\n(?=\|)/)) {
        if (!PUT.test(para)) continue
        for (const m of para.matchAll(/img\/handpass\/([^\s"'`<>|\\)]+)/g)) { const d = m[1].replace(/[.,:;)\]]+$/, '').replace(/\/+$/, ''); if (dirs.has(d)) putToHim.add(`${f.path}\t${d}`) }
      }
    }
    // form 3: a relative link in a page or a note, resolved from that file's own folder
    const isPage = /\.html?$/i.test(f.path)
    if (/\.(html?|css|md|svg)$/i.test(f.path)) {
      const link = l => {
        if (/^[a-z]+:|^\//i.test(l)) return
        const abs = posix.normalize(posix.join(posix.dirname(f.path), l))
        if (abs.startsWith(HP)) { const r = abs.slice(HP.length).replace(/\/+$/, ''); return resolveTok(r, c, f.path, false) }
        // a mock-up page outside the walk folders whose picture is not where its link points (the page was put to him
        // with its pictures copied in; in the project they live in a walk folder): found by its path's end in the walk
        // folder of the page's own dated name, else where one picture alone in all the walk folders ends so
        if (c.cls !== 'mock-page' || !isPage || !MEDIA.test(abs) || paths.has(abs)) return
        const tails = l.replace(/^(\.\.?\/)+/, '').split('/').map((_, i, a) => a.slice(i).join('/'))
        const same = byBase.get(base(abs)) || [], top = f.path.split('/')[3]
        const here = tops.has(top) ? same.filter(r => r.startsWith(top + '/')) : []
        const hit = tails.map(t => here.filter(r => r.endsWith('/' + t))).find(h => h.length) || tails.map(t => same.filter(r => r.endsWith('/' + t))).find(h => h.length === 1)
        if (!hit) return void absent.add(`${f.path}\t${l}`)
        hit.forEach(r => add(r, `b:${c.cls}:file-elsewhere`))
      }
      // a link is read up to its "#" or "?"; and when the whole of it up to the "?" ends in a picture kind, as that
      // whole too — a picture whose own name holds "#" (a#0.png)
      for (const m of text.matchAll(/(?:src|href|poster)\s*=\s*["']([^"'?]+)|url\(\s*["']?([^"')?]+)|\]\(([^)\s?]+)/g)) {
        const l = m[1] || m[2] || m[3], cut = l.split('#')[0]
        if (cut) link(cut)
        if (cut !== l && MEDIA.test(l)) link(l)
      }
      // a page's script may hold its pictures as a list of names: any quoted name ending in a picture kind
      if (isPage) for (const m of text.matchAll(/["'`]([^"'`\s<>]+\.(?:png|jpe?g|gif|webp|mp4|webm))["'`]/gi)) link(m[1])
      // a page whose script sets a picture's address from pieces (a size button, a tab): its states cannot be read from
      // its text — a page inside a walk folder keeps every picture directly beside it, and every such page is reported
      if (isPage && /\.src\s*=[^;\n]*(\+|\$\{)|setAttribute\(\s*["']src["']/.test(text)) {
        const d = posix.dirname(f.path), beside = c.tier === 'PAGE' ? direct(d.slice(HP.length)) : []
        beside.forEach(r => add(r, `b:${c.cls}:beside-a-page-that-builds-names`))
        building.set(f.path, beside.length)
      }
    }
    // form 4: a picture named by its file name, or by its path inside a walk folder — anywhere in a walk folder this
    // same file names, or names anything in ("Pictures: …/2026-11-08-oil-earn-board/", then
    // "w1/W1.2-phone-words-on-now.png"; a sheet that names "…/week-drag-edge-pan/walk/" and then
    // "rewalk/w1-one-day.png"). A name between quote marks may hold a space, "#" and the like
    // (`Edit Schedule-phone-lit1.png`). Not for the walkers' own reports (they list every picture a walker took),
    // nor for code, pages and scripts.
    if (walks.size && c.cls !== 'walker-reports' && c.tier !== 'PAGE' && !CODE.has(c.cls)) {
      for (const m of [...text.matchAll(RELNAME), ...text.matchAll(/[`"']([^`"'\n]{1,200}?\.(?:png|jpe?g|gif|webp|mp4|webm))[`"']/gi)]) {
        const tok = m[1].replace(/^(\.\/)+/, '')
        for (const r of byBase.get(base(tok)) || []) {
          if ((r === tok || r.endsWith('/' + tok)) && walks.has(r.split('/')[0])) add(r, `b:${c.cls}:named-in-folder`)
        }
      }
    }
  }
  cur = ''
  // (e) the extra-keep list — added by hand, each with its reason
  const extraRows = []
  for (const e of extra) {
    const hit = e.what.endsWith('/') ? (inDir.get(e.what.slice(0, -1)) || [])
      : e.what.includes('*') ? relKeys.filter(r => new RegExp('^' + e.what.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*') + '$').test(r))
        : rel.has(e.what) ? [e.what] : []
    e.n += hit.length; extraRows.push(`${hit.length}\t${hit.filter(r => !why.has(r)).length}\t${e.what}\t${e.reason}`)
    hit.forEach(r => add(r, 'e:extra'))
  }
  // every page that keeps a walk-folder picture, wherever the page lives (step 3.5 opens every page all the same)
  for (const [k, v] of perFile) { const p = k.slice(k.indexOf('\t') + 1); if (/\.html?$/i.test(p)) pages.set(p, new Set([...(pages.get(p) || []), ...v])) }
  const kept = [...why.keys()].sort()
  const safe = ref.replace(/[^A-Za-z0-9._-]/g, '_')
  const mb = n => +(n / 1048576).toFixed(1)
  // what a story named by folder and the list still drops: pictures dropped, pictures in the folder, who, what
  const storyRows = [...storyFolders].map(([k, s]) => { const hit = under(s.tok, s.fixed, s.isDir); return [hit.filter(r => !why.has(r)).length, hit.length, k] }).filter(r => r[0] > 0).sort((a, b) => b[0] - a[0])
  put(`keep-${safe}.tsv`, kept.map(r => `${rel.get(r).blob}\t${HP}${r}\t${[...why.get(r)].sort().join(',')}`).join('\n') + '\n')
  put(`ref-${safe}.txt`, ref + '\n')
  put(`citing-${safe}.tsv`, [...perFile].map(([k, v]) => `${v.size}\t${k}`).join('\n') + '\n')
  put(`named-but-absent-${safe}.tsv`, [...absent].sort().join('\n') + '\n')
  put(`story-folders-not-kept-${safe}.tsv`, storyRows.map(r => r.join('\t')).join('\n') + '\n')
  put(`pages-${safe}.tsv`, [...pages].sort().map(([p, v]) => `${v.size}\t${p}`).join('\n') + '\n')
  put(`extra-${safe}.tsv`, extraRows.join('\n') + '\n')
  const droppedNow = relKeys.filter(r => !why.has(r)).sort()
  put(`dropped-${safe}.txt`, droppedNow.join('\n') + '\n')
  // three lists the host reads by hand at step 1.5: each line goes onto the extra-keep list with its reason, or is a walk
  const putRows = [...putToHim].map(k => { const [from, d] = k.split('\t'); return [direct(d).filter(r => !why.has(r)).length, d, from] }).filter(r => r[0] > 0).sort((a, b) => b[0] - a[0])
  put(`put-to-him-${safe}.tsv`, putRows.map(r => r.join('\t')).join('\n') + '\n')
  const likeOption = droppedNow.filter(r => /(^|[-_.])(options?|candidates?|variants?)([-_.]|$)/i.test(base(r)))
  put(`named-like-an-option-${safe}.txt`, likeOption.join('\n') + '\n')
  put(`pages-building-names-${safe}.tsv`, [...building].sort().map(([p, n]) => `${n}\t${p}`).join('\n') + '\n')
  const by = {}; const only = {}; const kinds = {}; let bytes = 0
  for (const r of kept) {
    bytes += rel.get(r).size
    const cs = new Set([...why.get(r)].map(w => w.split(':').slice(0, 2).join(':')))
    for (const k of cs) by[k] = (by[k] || 0) + 1
    for (const w of why.get(r)) { const k = w.split(':').slice(2).join(':'); if (k) kinds[k] = (kinds[k] || 0) + 1 }
    if (cs.size === 1) { const k = [...cs][0]; only[k] = only[k] || { n: 0, b: 0 }; only[k].n++; only[k].b += rel.get(r).size }
  }
  summary[ref] = { pictures: media.length, picturesMB: mb(media.reduce((s, f) => s + f.size, 0)), kept: kept.length, keptMB: mb(bytes), dropped: media.length - kept.length, keptBy: by,
    keptOnlyBy: Object.fromEntries(Object.entries(only).map(([k, v]) => [k, `${v.n} / ${mb(v.b)} MB`])), keptByHowNamed: kinds,
    namedButAbsent: absent.size, storyFoldersStillDropping: storyRows.length, pagesShowingWalkPictures: pages.size,
    forTheHandRead: { putToHimFolders: putRows.length, namedLikeAnOption: likeOption.length, pagesBuildingNames: building.size } }
  for (const r of kept) { const p = HP + r; if (!keepAll.has(p)) keepAll.set(p, new Set()); keepAll.get(p).add(rel.get(r).blob) }
}
const unmatched = extra.filter(e => !e.n)
if (unmatched.length) { console.error('extra-keep lines that match no picture on any ref given — fix the list (nothing was written):\n' + unmatched.map(e => '  ' + e.what).join('\n')); process.exit(1) }
put('talon-keep-list.txt', [...keepAll.keys()].sort().join('\n') + '\n')
put('talon-keep-blobs.tsv', [...keepAll].sort().flatMap(([p, bs]) => [...bs].map(b => `${b}\t${p}`)).join('\n') + '\n')
mkdirSync(outDir, { recursive: true })
for (const [name, text] of writes) writeFileSync(`${outDir}/${name}`, text)
console.log(JSON.stringify({ keepListPaths: keepAll.size, extraKeepLines: extra.length, summary }, null, 1))
```

## Appendix B — `talon-filter.py` (revision 5; not yet run on the real history — rehearsal 2 is its proof; run on two made-up projects, the verifier passing each; its guard tried on six kinds of wrong folder; its rule alone run over the paths of `main` and three branches of backup 1, agreeing with appendix A)

```python
# talon-filter.py — python <this file> <talon-keep-list.txt> <the mirror's folder>
# It rewrites the history of the repository it is given and of no other: it refuses, with nothing run, anything
# but the top folder of a bare repository under D:/raptor-work/ that is not a backup and was not fetched from GitHub.
# Drops every picture or video under the walk folders that is neither on the keep list nor kept by its folder's or
# its own name (rules a, c, d — the same three as in talon-keep-list.mjs and talon-verify.mjs); keeps every commit.
import os
import re
import subprocess
import sys
import git_filter_repo as fr

KEEP = set(open(sys.argv[1], 'rb').read().split(b'\n')) - {b''}
HP = b'raptor-port/docs/img/handpass/'
MEDIA = re.compile(rb'\.(png|jpe?g|gif|webp|mp4|webm)$', re.I)
PROPOSED = re.compile(rb'(^|[-_.])(proposed|proposal)([-_.]|$)', re.I)
WORD = re.compile(rb'(^|-)(draw|drawings?|mock(up)?s?|proposals?|questions?|q\d+|pairs|sbs|compare)(-|$)', re.I)
if len(KEEP) < 1000 or any(b'\r' in p or not p.startswith(HP) for p in KEEP):
    sys.exit('the keep list looks wrong (too short, a CR in it, or a path outside the walk folders) - nothing was run')


def by_name(path):
    # kept on every branch and in every old commit, whatever refs the keep list was made from
    segs = path[len(HP):].split(b'/')
    dirs = segs[:-1]
    return (any(b'drawcheck' in s.lower() for s in dirs)                             # (a) the drawing check's folders
            or b'owner' in dirs or any(s.lower().startswith(b'his-') for s in segs)  # (c) his own pictures
            or any(s == b'look' or WORD.search(s) for s in dirs)                     # (d) drawn for him or put to him
            or bool(PROPOSED.search(segs[-1])))                                      # (d) its own name says "proposed"


def name(path):
    return None if path.startswith(HP) and MEDIA.search(path) and path not in KEEP and not by_name(path) else path


def refuse(repo):
    # why this repository may not be rewritten, or None. --force below switches off the tool's own fresh-clone check,
    # so this is the only guard: started on the main folder the filter would rewrite every branch there, drop its
    # link to GitHub and reset its working files.
    def ask(*a):
        r = subprocess.run(['git', '-C', repo, *a], capture_output=True, text=True)
        return r.stdout.strip() if r.returncode == 0 else ''
    def norm(p):
        return os.path.realpath(p).replace('\\', '/').rstrip('/').lower()
    if not os.path.isdir(repo):
        return 'not a folder'
    here = norm(repo)
    if not here.startswith('d:/raptor-work/'):
        return 'not under D:/raptor-work/'
    if ask('rev-parse', '--is-bare-repository') != 'true':
        return 'not a bare repository'
    if norm(ask('rev-parse', '--absolute-git-dir')) != here:
        return 'not the top folder of a bare repository'
    if 'backup' in here:
        return 'a backup, by its name'
    if 'github.com' in ask('config', '--get-all', 'remote.origin.url').lower():
        return 'fetched from GitHub (a backup, not a mirror made from one)'
    return None


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit('usage: python talon-filter.py <talon-keep-list.txt> <the mirror> - nothing was run')
    why = refuse(sys.argv[2])
    if why:
        sys.exit(sys.argv[2] + ': ' + why + ' - not a bare mirror under D:/raptor-work/ - nothing was run')
    os.chdir(sys.argv[2])
    args = fr.FilteringOptions.parse_args(['--force', '--prune-empty', 'never', '--prune-degenerate', 'never'])
    fr.RepoFilter(args, filename_callback=name).run()
```

## Appendix C — `talon-verify.mjs` (revision 5; tried read-only the night of 7 Dec 26 against backup 1 and rehearsal 1's copy; passed two made-up projects and failed their wrong live-branch lists)

```js
// talon-verify.mjs — read-only. Proves the slim history against the old one and the keep list.
// Usage: node talon-verify.mjs <old.git> <new.git> <keep-dir> <old-heads.txt> <live-branches.txt>
//   <keep-dir> holds talon-keep-list.txt and the keep-<ref>.tsv files talon-keep-list.mjs wrote from the OLD history.
//   <old-heads.txt>, when given, is "git ls-remote --heads" of the old project (id<TAB>refs/heads/<name>): only those
//   branches are expected, each at that id in <old.git> (a branch deleted on GitHub may linger in the backup).
//   <live-branches.txt> is the list the keep files were to be made from, one branch a line (step 1.2): the keep
//   files must have been made from main and exactly those branches. Without it that check fails.
// Exit 0 only when every check passes; each check prints PASS or FAIL with its numbers.
import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync, existsSync } from 'node:fs'

const [OLD, NEW, keepDir, headsFile, liveFile] = process.argv.slice(2)
const HP = 'raptor-port/docs/img/handpass/'
const MEDIA = /\.(png|jpe?g|gif|webp|mp4|webm)$/i
const git = (repo, args, input) => {
  const r = spawnSync('git', ['-C', repo, '-c', 'core.quotepath=false', ...args], { input, maxBuffer: 2 ** 31 - 1 })
  if (r.status !== 0) throw new Error(`git -C ${repo} ${args.join(' ')}: ${r.stderr}`)
  return r.stdout.toString('utf8')
}
let bad = 0
const say = (ok, name, detail) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} — ${detail}`) }
const keep = new Set(readFileSync(`${keepDir}/talon-keep-list.txt`, 'utf8').split('\n').filter(Boolean))
// kept by name — the same three rules as talon-keep-list.mjs and talon-filter.py
const WORD = /(^|-)(draw|drawings?|mock(up)?s?|proposals?|questions?|q\d+|pairs|sbs|compare)(-|$)/i
const PROPOSED = /(^|[-_.])(proposed|proposal)([-_.]|$)/i
const byName = p => {
  const segs = p.slice(HP.length).split('/'), dirs = segs.slice(0, -1)
  return PROPOSED.test(segs[segs.length - 1]) || dirs.some(s => s.toLowerCase().includes('drawcheck')) || dirs.includes('owner') || segs.some(s => /^his-/i.test(s)) || dirs.some(s => s === 'look' || WORD.test(s))
}
const dropped = p => p.startsWith(HP) && MEDIA.test(p) && !keep.has(p) && !byName(p)
const heads = repo => new Map(git(repo, ['for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/heads']).split('\n').filter(Boolean).map(l => l.split(' ')))
const tree = (repo, id) => git(repo, ['ls-tree', '-r', '-z', id]).split('\0').filter(Boolean)

// V1 the same branches (the old published-builds branch aside)
const oh = heads(OLD); oh.delete('gh-pages'); const nh = heads(NEW)
if (headsFile) {
  const want = new Map(readFileSync(headsFile, 'utf8').split('\n').filter(Boolean).map(l => { const [id, ref] = l.trim().split(/\s+/); return [ref.replace(/^refs\/heads\//, ''), id] }))
  want.delete('gh-pages')
  const stale = [...want].filter(([b, id]) => oh.get(b) !== id).map(([b]) => b)
  say(stale.length === 0, 'V0 the old history holds every listed branch at its listed id', `${want.size} listed, ${stale.length} missing or at another id ${stale.slice(0, 5).join(' ')}`)
  for (const b of [...oh.keys()]) if (!want.has(b)) oh.delete(b)
}
const missing = [...oh.keys()].filter(b => !nh.has(b)), extra = [...nh.keys()].filter(b => !oh.has(b))
say(!missing.length && !extra.length, 'V1 branches', `${oh.size} old, ${nh.size} new, ${missing.length} missing, ${extra.length} extra ${[...missing, ...extra].slice(0, 5).join(' ')}`)

// V2 the same number of commits — on main, and on all branches together
const count = (repo, ids) => +git(repo, ['rev-list', '--count', '--stdin'], ids.join('\n') + '\n')
const cm = [count(OLD, [oh.get('main')]), count(NEW, [nh.get('main')])], ca = [count(OLD, [...oh.values()]), count(NEW, [...nh.values()])]
say(cm[0] === cm[1] && ca[0] === ca[1], 'V2 commits', `main ${cm[0]} old / ${cm[1]} new; all branches ${ca[0]} old / ${ca[1]} new`)

// V3 no dropped picture anywhere in the new history — by the objects every ref reaches, and by every path any commit touched
const objPaths = git(NEW, ['rev-list', '--objects', '--all']).split('\n').map(l => l.slice(l.indexOf(' ') + 1))
const logPaths = git(NEW, ['log', '--all', '-m', '--format=', '--name-only', '-z', '--', HP]).split('\0').map(s => s.replace(/^\n+/, ''))
const left = new Set([...objPaths, ...logPaths].filter(dropped))
say(left.size === 0, 'V3 nothing dropped is left', `${left.size} dropped pictures still in the new history ${[...left].slice(0, 3).join(' ')}`)

// V4 every branch's tip: the old tip's files with the rule applied == the new tip's files (mode, kind, id, path)
let v4bad = [], files = 0
for (const [b, oid] of oh) {
  if (!nh.has(b)) continue
  const want = tree(OLD, oid).filter(l => !dropped(l.slice(l.indexOf('\t') + 1))), got = tree(NEW, nh.get(b))
  files += got.length
  if (want.length !== got.length || want.some((l, i) => l !== got[i])) v4bad.push(b)
}
say(v4bad.length === 0, 'V4 every branch tip', `${oh.size} branches, ${files} files compared, ${v4bad.length} differ ${v4bad.slice(0, 5).join(' ')}`)

// V5 the keep list itself, read from the files made BEFORE the filter: every kept picture is at its path with its id
let v5n = 0, v5bad = []
const keepFiles = readdirSync(keepDir).filter(f => /^keep-.*\.tsv$/.test(f))
console.log(`V5 reads ${keepFiles.length} keep file(s): ${keepFiles.join(' ')}`)
say(keepFiles.includes('keep-main.tsv'), 'V5 keep files', `keep-main.tsv ${keepFiles.includes('keep-main.tsv') ? 'is' : 'is NOT'} among them`)
// the branches the keep files say they were made from (every ref-*.txt) are main and the live-branch list, no more, no fewer
if (!liveFile) say(false, 'V5 keep files against the live-branch list', 'no live-branch list was given (the fifth argument) — not checked')
else {
  const want = new Set(['main', ...readFileSync(liveFile, 'utf8').split('\n').map(l => l.trim()).filter(Boolean)])
  const made = readdirSync(keepDir).filter(f => /^ref-.*\.txt$/.test(f)).map(f => readFileSync(`${keepDir}/${f}`, 'utf8').trim()).filter(Boolean)
  const got = new Set(made), lacking = [...want].filter(b => !got.has(b)), over = [...got].filter(b => !want.has(b))
  say(!lacking.length && !over.length && made.length === got.size, 'V5 keep files against the live-branch list', `${want.size} branches wanted (main and ${want.size - 1} live), ${made.length} ref- files; ${lacking.length} with no keep file ${lacking.slice(0, 5).join(' ')}; ${over.length} not on the list ${over.slice(0, 5).join(' ')}${made.length === got.size ? '' : '; one branch named by two files'}`)
}
for (const f of keepFiles) {
  const rows = readFileSync(`${keepDir}/${f}`, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'))
  const refFile = `${keepDir}/${f.replace(/^keep-/, 'ref-').replace(/\.tsv$/, '.txt')}`
  if (!existsSync(refFile) || !readFileSync(refFile, 'utf8').trim()) { say(false, `V5 keep file ${f}`, 'it has no ref- file beside it saying which branch it was made from — a stray file'); continue }
  const ref = readFileSync(`${keepDir}/${f.replace(/^keep-/, 'ref-').replace(/\.tsv$/, '.txt')}`, 'utf8').trim() // the branch that file was made from
  if (!nh.has(ref) || !oh.has(ref)) { say(false, `V5 pictures on ${ref}`, `${f} was made from a branch that is not in both histories — a leftover file, or a branch that went`); continue }
  const at = new Map(tree(NEW, nh.get(ref)).map(l => { const [meta, p] = l.split('\t'); return [p, meta.split(' ')[2]] }))
  for (const [blob, path] of rows) { v5n++; if (at.get(path) !== blob) v5bad.push(`${ref}:${path}`) }
  const pics = [...at.keys()].filter(p => p.startsWith(HP) && MEDIA.test(p)).length
  const oldPics = tree(OLD, oh.get(ref)).map(l => l.slice(l.indexOf('\t') + 1)).filter(p => p.startsWith(HP) && MEDIA.test(p) && !dropped(p)).length
  say(pics === oldPics, `V5 pictures on ${ref}`, `${pics} pictures in the walk folders on the new tip; ${oldPics} kept by the list or by name on the old tip; ${rows.length} kept for this branch's own reasons`)
}
say(v5bad.length === 0, 'V5 kept pictures', `${v5n} checked by path and id, ${v5bad.length} missing or changed ${v5bad.slice(0, 3).join(' ')}`)

console.log(bad ? `\n${bad} CHECK(S) FAILED — stop` : '\nALL PASS')
process.exit(bad ? 1 : 0)
```

## Appendix D — `extra-keep.txt` (the hand-kept list of 7 Dec 26, 28 lines, unchanged by revision 5 and read by its every run — 29 since 8 Dec 26, when D3447 added `rally-changes/final/` from rehearsal 2's hand read; each line is a path, one tab, its reason — the tab must survive the copy)

```text
# extra-keep.txt — pictures added to the keep list by hand, each with its reason. One line each: <what><TAB><reason>.
# <what>: a picture, a folder ending in "/", or a name with "*" — all under raptor-port/docs/img/handpass/.
# Reviewed by the host before every run; passed to every run of talon-keep-list.mjs with --extra.
# Lines 1-9: open backlog items (round 2). Lines 10-24: pictures put to him that no rule finds (the Opus reader, round 3).
# Lines 25-28: the same, from the planner's hand read of put-to-him-main.tsv (revision 4).
2026-11-08-board-layout/walk/c/	open backlog item [BOARD-OTHER-RINGS] names this folder — the keyboard pictures still to be shown him
2026-11-08-board-layout/walk/b/chromium-844x390/	open backlog item [BOARD-SIDEWAYS-SMALL-PHONE] names this folder — an open finding's pictures
2026-11-24-words-r4-walk/d/d34-r3/	open backlog item [UI-SLEEK-PASS] and the words-pass sheet name this folder — the stale Ground Programme time
2026-11-29-round3-words/C/run-5/	open backlog item [OIL-EARN-HOVER-WORDS] names this folder — an open finding's pictures
2026-11-20-multi-sqn-b1-fixread15/w4/	open backlog item [MSQ-FIXREAD10-LEFT] names this folder — open findings' pictures
2026-11-08-chat20-tracker/walk/s4-desktop-*-keyboard-crop.png	open backlog item [TRK-MENU-KEYS] names these pictures by pattern
2026-10-08-inputs-sans-calendar-check/H/x10-*.png	open backlog item [CAL-UNDO-OTHERS] names these pictures by pattern
2026-12-03-sel-jump/	open backlog item [SEL-JUMP] names this folder — his reported fault's pictures
2026-11-17-lw-four-items/candidate-pair-days/	open backlog item [LW-FOUR-ITEMS-LEFTOVERS] names this folder — still to be put to him
2026-11-03-input-ask-look/A/	the three close-question designs put to him; he picked C (sheet 2026-11-03-input-win-x-asks)
2026-10-17-medical-cards/button/	the "+ Medical" button variations A-D he asked for (D963, D964)
2026-10-17-medical-cards-r2/	before, A and B put to him on a page (D967)
2026-10-31-week-drag-edge-pan/*.png	the two marked pictures put to him (D1529)
2026-10-15-two-leftovers/	pictured for him (D921)
2026-11-03-talon/names/	the ringed name search put to him
2026-11-03-talon/lockup/	the three lockup gaps for him to pick
2026-10-27-trk-scrollbars/*.png	the question page's pictures (D1405, D1406)
2026-10-17-allavail-common/*.png	today and proposed for the questions of D955
2026-10-19-rally-changes/*.png	the candidate marks put to him (D1035-D1037)
2026-10-19-rally-changes/final/	the four final pictures for his look (its sheet: "Final pictures for his look"); found by rehearsal 2's hand read, added on his D3447
2026-11-04-topbar-names/topbar/	shown by the questions page docs/mock/2026-11-04-topbar-names (D1643)
2026-11-08-lw-pin-last-frame/pics/	shown by the page docs/mock/2026-11-08-lw-pin-last-frame
2026-10-11-group-input-one-row/w2/s6-before.png	shown by docs/mock/leftovers-built-14oct.html
2026-11-08-chat9-tracker/f8/	F8's before and after with its recommendation
2026-09-28-draft-pending/histphone/	D345's approved mock-up "History on a phone"
2026-10-17-medical-cards/*.png	the before and after drawing of the medical cards put to him (the backlog: "Drawing:", D960-D964)
2026-10-24-lw-declutter/*.png	question pictures (q3d, q6, q7) of the declutter round put to him on its page
2026-10-24-lw-round1/*.png	question pictures (q1, q3, q4, q12) of round 1 put to him on its page
2026-10-21-consistency-round3/*.png	round 3's question pictures directly in its folder, today and proposed (D1135, D1136)
```

## The reads of 7 Dec 26 — step 0.3, round 1 (chat 303)

Astra (`gpt-6-astra`, on an exported copy of `915e5be79`) and a fresh, blind Opus, each blind to the other, briefed
alike (`raptor-port/docs/superpowers/briefs/2026-12-07-talon-plan-read-brief.md`); their reports whole beside it
(`…-talon-plan-read-astra.md`, `…-talon-plan-read-opus.md`). **Both: revise before running.** The host checked each
finding against the project before it counts. **Not yet folded into the steps above** — the next step is that fold-in,
then a second round (about three at most).

| # | Finding (A = Astra, O = Opus) | Host's check | Disposition |
|---|---|---|---|
| 1 | A1, O1 — the filter drops approved drawings and deciding pictures: drawings of record cited by contracts, code, rulings and drawing-check specs, pictures shown by approved mock-up pages, the drawing check's own `<date>-drawcheck-<x>` folders, his own pictures (`owner/`, `his-recording/`) | Confirmed: 273 pictures in four cited folders (`2026-10-17-till-switch`, `2026-11-05-consistency-round4`, `2026-11-07-pictures-round`, `2026-10-19-standby-flies/mock`); 713 in drawing-check folders not named exactly `drawcheck`; 6 mock-up pages showing 41 walk-folder pictures | Blocker. A keep list made by script (paths named by any tracked non-picture file outside the walk folders, rulings rows included; any folder whose name contains `drawcheck`; `owner/`, `his-recording/`), put to him at 1.5; step 3 checks every kept path's blob and that each mock-up page opens with no missing picture. The walk change's reader (Opus) adds: copy each to `docs/handpass/kept/` on `main` first and point its citing line there — the fold-in chooses |
| 2 | A7, O2 — the rehearsal's recorded command is not the runbook's (`.webp` left out; default pruning dropped 11 commits); most of 0.1's checks never ran | Confirmed against the rehearsal section | Blocker. Re-rehearse the exact final command (keep list, both prune flags), pasted verbatim; every 0.1 check recorded pass / fail / not run |
| 3 | O3 — D340's full row names a walk-folder picture as its home, so the document check goes red on talon | Confirmed (`2026-09-28-draft-pending/byitem/byitem-mockup.png`) | Should-fix: covered by 1's keep list (rulings rows); `npm run docsize` on the new `main` in 3.5 |
| 4 | A2, O5 — the checks before deleting copies miss work on a detached commit and ignored files (walk pictures now ignored); 7.1 deletes other chats' copies, against D3373 | Confirmed: most of the PC's working copies sit on detached commits | Should-fix: per copy, HEAD checked against OLD whatever its state; `--ignored` inventory copied to a keep folder; the list of copies put to him at 1.5 |
| 5 | A4 — a pull request's green run does not prove the re-keyed secrets list: history findings only warn there | Confirmed (`secrets-scan.yml`, its header) | Should-fix: a strict whole-history scan of the candidate before step 4, and the manual run after merge |
| 6 | A5 — the backup checks read no file contents; a byte count is not a checksum | Confirmed in principle | Should-fix: full `fsck` of backup 1, a restore test of backup 2, its SHA-256 at its place |
| 7 | A6 — step 7.6's rescue drops the whole walk folder (sheets' records, drawings) and `format-patch` loses merge resolutions | Confirmed (the plan's text) | Should-fix: the rescue uses 1's keep list and keeps merge resolutions |
| 8 | A8 — `lean-copy.mjs get` cannot fetch an old picture after the switch | Confirmed (talon holds none) | Should-fix: the guide and note say old pictures are the archive's; a tested way to fetch one walk from it to D |
| 9 | A9 — a Vercel daily-limit refusal is a catch-up still owed (D3356, [VERCEL-CATCH-UP]), not "left" | Confirmed (`shipping.md`) | Should-fix |
| 10 | O4 — `shipping-steps.md` (two lines), `scripts/handpass/live-check.mjs` and `bre-pages-check.mjs` name `/Raptor/` | Confirmed (`shipping-steps.md`) | Should-fix: into 6.2 |
| 11 | O9 — the push guard refuses any refspec with `*` | Confirmed (`push-guard.mjs`) | Should-fix: explicit names in batches |
| 12 | O11 — a second collaborator has write access, not in the table | Confirmed | Should-fix: his word whether talon needs it |
| 13 | O6, O7, O8, O10, O12–O16 — clone settings beyond line endings; OLD's heads checked once; this chat's own copy breaks at the swap; his steps not spelled out enough; 6.2's tier LOOK; the `png"` names are git's quoting; commit counts; unpublish `/Raptor/` sooner; clone from backup 1 | Read; not each re-run | Should-fix or note, as each reader rated it |
| 14 | A3 — a push made with the workflow's own token does not rebuild GitHub's link | **Rejected:** GitHub's own record shows the link rebuilt by such pushes, five times on 5–7 Dec 26, the last for pull request 917 | None |

His Backup 2 (7 Dec 26): he copied `D:\raptor-work\github-backup-2026-12-06.git` to his 2 TB drive (`E:\New folder\raptor-work\`);
the host compared it with Backup 1 — the same 1,620 references, id for id, the same 241,465 objects, 10.14 GiB — and
`git fsck --connectivity-only` passed. Finding 6's fuller check, and a refresh after the batch, are still owed on the day.

**Folded into the plan — revision 2, 7 Dec 26 (a fresh Fable); one line a row:**

- Row 1 — a keep list at the filter (chosen over copying to a kept folder; why: §The keep list, its first lines): §The keep list, appendices A–C, steps 0.1, 1.5, 2.3, 2.4, 3.3–3.5, "For him", the facts table, risk 1.
- Row 2 — step 0.2 and §The rehearsals (rehearsal 1 marked as a different command; rehearsal 2's table, every line "not run" until filled); step 2.4 runs that command unchanged; step 1.6 waits for every line; risk 4.
- Row 3 — the rulings are a naming source of the keep list (D340's picture measured kept); `npm run docsize` in step 3.7.
- Row 4 — step 1.3 (every copy inventoried whatever its state, ignored files saved), step 7.1 (no copy deleted; re-checked before the swap), step 8.2 (deleted only on his go), "For him", risk 3.
- Row 5 — step 3.8 (the strict whole-history scan before anything is pushed), step 6.3 (a green pull request is not the proof), step 6.5 (the manual run after the merge), the facts table, risk 5.
- Row 6 — step 1.4 (`fsck --full`, the checksum at its place, a restore test from the copy on his drive).
- Row 7 — step 7.6 (the keep-list rule, the final difference with merge resolutions, proven before the source goes); step 6's way back.
- Row 8 — step 6.2 (the lean-copy note, its test and the guide; the archive recipe), tested at 0.2, seen at 8.1; the facts table.
- Row 9 — steps 6.5 and 8.1 (behind, catch-up owed under D3356 and [VERCEL-CATCH-UP]).
- Row 10 — the facts table and step 6.2 (`shipping-steps.md`, `live-check.mjs`, `bre-pages-check.mjs`).
- Row 11 — step 4.4 (explicit names, about 50 a push) and the facts table; the `load-N` pushes of 4.3 named the same way.
- Row 12 — the facts table, step 1.6 choice (c), step 5.1.
- Row 13 — O6: the facts table, steps 3.5, 6.1, 7.2, 7.5, 7.7; O7: steps 7.1, 6.5, 8.3; O8: steps 6.1, 7.3, 7.4, 7.5; O10: steps 1.4, 4.3, 6.4, 6.5, 7.4, 7.7, 5.4; O12: step 6.2 (tier LOOK) and 8.4; O13: the runbook's head and §Not determined; O14: the facts table and V2; O15: steps 6.5, 6.6, 8.3; O16: step 2.1, step 4's way back, risk 2.
- Row 14 — rejected: steps 5.6 and 6.3's Pages set-up left as they were.

## The reads of 7 Dec 26 — round 2, of Revision 2 (chat 303)

Astra (`gpt-6-astra`) and a fresh, blind Opus, each blind to the other, on an exported copy of `ce0857da6` with backup 1
for history (`…/briefs/2026-12-07-talon-plan-read-r2-brief.md`; reports beside it, `…-r2-astra.md`, `…-r2-opus.md`).
Both ran appendix A read-only against backup 1 and reproduced the plan's figures exactly. **Both: revise again before
rehearsal 2.** The host checked the rows marked so; the rest are as each reader measured them. **Folded into
revision 3 — the list under the table.**

| # | Finding (A = Astra, O = Opus) | Host's check | Disposition |
|---|---|---|---|
| 1 | A1, O1 — deciding pictures named by a sheet relative to its walk folder (`w1/W1.2-…png`), or with the path broken by a code mark, are dropped (O: 1,161 pictures, 125 MB, on sheets, briefs, backlog and archives); an approved questions or mock-up page that lives inside a walk folder is never read as a naming source (the round-3 consistency page, D1135, D1136) | Confirmed: `2026-10-21-consistency-round3` holds 215 pictures on backup 1's `main`, none on the keep list, its `index.html` showing them; the oil-earn board sheet names `w1/W1.2-phone-words-on-now.png`, not kept | **Blocker.** Resolve bare and relative picture names against the folders the same file names; read every questions or mock-up page as a record wherever it lives, with the pictures it shows; correct "For him" and the figures |
| 2 | O2, A (open point b) — three kinds of picture put to him dropped: what the draw and mock scripts under `scripts/handpass` wrote into walk folders with neither word in the name (291, 38 MB: `lw-postin-q23`, `week-arrows`, the whole-leave options); question and proposal folders (208, 15 MB: D587's `save-note-controls/proposal`, D1355's `lw-r2/questions`); his own `lw-m2-looks/his-look` (7); the calendar check's `pairs/` (36, approved mock-ups beside their builds) | Read, not re-run | Should-fix: rule (d) adds `proposals?`, `questions?`, `q` and a number, `pairs`; rule (c) adds `his-look`; the draw, mock and question scripts read as records of the folders they write |
| 3 | A2 — `K/day/extra-keep.txt` is read by no script: appendix A takes the repo, the out-dir and refs; B reads only the keep list | Confirmed (no appendix names it) | Should-fix: one reviewed extra-keep list outside the output folders, passed to every run of A, its paths and reasons in every report; rehearsal 2 proves one picture added through it reaches the filter and passes V5 |
| 4 | A4, O3 — rehearsal 2 starts at 2.2 but 2.3 needs 1.5's list; rehearsal and the day share `K/day`, `K/final`, `K/after`; V5 reads every `keep-*.tsv` it finds, a leftover giving a false fail | Read | Should-fix: rehearsal 2 makes its own baseline list from the frozen backup; folders `K/r2/…` and `K/<date>/…`; appendix A refuses an out-dir already holding a `keep-*.tsv` |
| 5 | A6, O4 — the first push into an empty talon (`load-1`) becomes its default branch; deleting it is refused and the ruleset guards the wrong branch | Confirmed (step 4.3's text) | Should-fix: right after his `main` push, set talon's default branch to `main` and read it back, then delete the load branches; in rehearsal 2's trial push |
| 6 | A5 — step 1.4's comparison cannot pass: plain `for-each-ref` prints id, kind and name, `ls-remote --heads` id and name | Confirmed (step 1.4's text) | Should-fix: `for-each-ref --format="%(objectname)%09%(refname)" refs/heads`, sorted, the same shape in every later comparison |
| 7 | A3 — if he declines the local secrets scanner, step 0.3's other route lets `main` go public before the day's strict scan | Read | Should-fix: the local scanner required before rehearsal 2 and the day, or a route that scans the exact final candidate before anything is public; "before any branch but main" → "before any branch becomes public" |
| 8 | A7 — step 6's way back, "the rescue run the other way", cannot recover work already merged into talon | Read | Should-fix: record the frozen old `main` and its rewritten twin before talon-only work; a way back measures from that boundary, onto a Raptor recovery branch; a rehearsal case with one change merged and one not |
| 9 | A8 — the replacement main folder (7.2) is cloned before the final handover note is merged (7.3) | Read | Should-fix: bring it level with `main` after that merge and check it holds the note, before his swap |
| 10 | O5 — after the swap, an old working copy reconnects to the new store when a new copy takes its last folder name; a parked chat's `git add -A` under its old `.gitignore` then pushes old walk pictures to talon | Read | Should-fix: `git worktree repair` on the archive folder after the swap, read back; "cut off" reworded |
| 11 | O6–O12, A's open-point answers — plans and specs keep 1,853 old walk pictures (233 MB) only because a plan names their folders; the story-folders report counts matches, not drops; the 2,260 backlog pictures not kept whole (1,298 are `rest-blank-line`, D3374/D3376 answer [EVIDENCE-RECORD-SIZE]), the narrow open-finding mentions (378, 24 MB) added by hand; backup 1 fetched without pruning; `--no-renames` in 7.6; his steps 6.5, 7.4, 6.4 and the rehearsal copy's delete spelled out; the changed appendices read once more before rehearsal 2; risk 5's push protection on only from 5.2 | Read | Should-fix or note, as each reader rated it |

**Folded into the plan — revision 3, 7 Dec 26 (a fresh Fable); one line a row:**

- Row 1 — a story's picture named by its file name or its path inside a walk folder the same file names, and every
  page inside a walk folder read for the pictures it shows (found beside it or elsewhere in its walk): §The keep
  list (rule b, path forms 3 and 4), appendix A; every page opened old and new from the project's own file list:
  step 3.5; "For him", the facts table, the figures, risk 1. Measured: the 72 pictures round 3's consistency page
  shows and `w1/W1.2-phone-words-on-now.png` are kept.
- Row 2 — rule (d) takes `proposal`, `question`, `q` and a number, `pairs` (and, the planner's own, `sbs`,
  `compare`, a folder named `look`); rule (c) takes `his-look` and any name beginning `his-`; the drawing, mock-up
  and question scripts keep the pictures directly in the folders they name: §The keep list, appendices A–C.
- Row 3 — one hand-kept list, `K/extra-keep.txt` (appendix D), outside every output folder, passed to every run
  (`--extra`), its pictures and reasons in every report, a line that matches nothing stopping the run: §The keep
  list rule (e), appendix A, steps 0.1, 1.5, 2.3, 3.4; its proof through the filter and V5 in step 0.2 and
  §Rehearsal 2.
- Row 4 — rehearsal 2 makes its own baseline list from backup 1 as it stands; `K/r2/…` for the rehearsal,
  `K/<date>/…` for the day; appendix A refuses a folder that already holds a list; appendix C prints the keep files
  it read and fails, without stopping short, on one that belongs to no branch: the runbook's head, steps 0.2, 1.5,
  2.3, 3.1, 3.4, §Where it is saved.
- Row 5 — step 4.3: after his push, the default branch set to `main` and read back, then the load branches
  deleted; in rehearsal 2's trial push; risk 8.
- Row 6 — the runbook's head (one shape for every comparison of heads), steps 1.4, 2.1, 2.2, 4.5; step 2.2's own
  check corrected the same way (it searched for a space where git prints a tab).
- Row 7 — step 0.3: the scanner on the PC is required before rehearsal 2 and the day, the other route removed;
  "before any branch becomes public"; "For him"; risk 5. **His word is needed for the download.**
- Row 8 — step 2.5 writes the boundary (the old `main` and its twin in talon); step 6's way back measures from it,
  onto recovery branches in Raptor, proven before any copy of talon goes; rehearsed on the PC with one change
  merged and one not (step 0.2, §Rehearsal 2).
- Row 9 — step 7.3: the new main folder brought level after the handover note merges, and read, before his swap.
- Row 10 — step 7.5's first act, `git worktree repair` on the archive folder, read back; steps 7.1 and 7's way
  back reworded; risk 2; tried on a throwaway pair on this PC, and a line of §Rehearsal 2.
- Row 11 — O6 (plans keep 1,791 old walk pictures by folder): kept, on the safe side, said in "For him", §The keep
  list and step 1.6, his to overrule — not changed to a story, since telling a plan's drawing folder from its walk
  folder by rule would risk a drawing; O7: the story-folders report counts pictures dropped, biggest first, no
  line that drops nothing (appendix A); O8 and A's answer (a): the extra-keep list's nine lines, 348 pictures —
  not the whole 2,260 — and [EVIDENCE-RECORD-SIZE] closed at step 6.2; A's answer (b): the calendar check's
  `pairs/` kept by rule (d); O9: step 1.4's stale heads, left out at 2.2, and the verifier's V0 and V1 read
  `old-heads.txt`; O10: `--no-renames` in step 7.6 and in step 6's way back; O11: step 6.5's three acts made the
  agent's, each read back, with his clicks if GitHub refuses, step 7.4's restart line, step 6.4's path to the
  Claude GitHub app, the practice project's deletion spelled out at 0.2; O12: step 0.4 (round 3 reads the changed
  appendices before rehearsal 2; a script a rehearsal failure changes is read once more), and push protection
  switched on at 4.1 — with the plain statement that it is not known whether GitHub takes it on an empty project.
- Beyond the rows, found while folding in: **the keep list was made only from `main` and the open pull requests'
  branches**, so a live branch with no pull request lost its drawings (the drawing check's folder on
  `claude/msq-s3-bell-next`, 11 pictures). Rules (a), (c), (d) now stand in the filter and the verifier too, for
  every branch and every old commit, and the list is made from every branch not merged into `main` with a commit
  in the last 30 days (step 1.2). And pages inside walk folders mostly show pictures that are **not beside them**
  in the project (177 on `main`): found by name within the page's own walk.

**Next:** round 3 of the two reads (the last by the cap of about three), reading the changed appendices too; then
rehearsal 2; then his go.

## The reads of 7 Dec 26 — round 3, of Revision 3, the last by the cap (chat 306)

Astra and a fresh, blind Opus, each blind to the other, on an exported copy holding Revision 3, backup 1 for history
(`…/briefs/2026-12-07-talon-plan-read-r3-brief.md`; reports beside it, `…-r3-astra.md`, `…-r3-opus.md`). Both ran
appendix A with appendix D against backup 1's `main` and reproduced 8,194 kept, 92,992 dropped exactly; Opus loaded
appendix B's rule and found it drops the same 92,992. **Both: not ready for rehearsal 2.** Round 2's rows 3, 4, 5, 6,
7, 9, 11 answered; 1, 2, 8, 10 half (below). The host checked the rows marked so against Revision 3's own keep list
(`D:/raptor-work/303/talon-r3-fable/out/talon-keep-list.txt`). The cap is reached: these are folded in, and rehearsal 2
is their proof — a fourth round of reads only on his word.

| # | Finding (A = Astra, O = Opus) | Host's check | Disposition |
|---|---|---|---|
| 1 | A1, A2, O1 — pictures put to him as designs, options or questions still dropped: named only by a folder in a sheet or the backlog, by a page on claude.ai, by a script without "draw" or "mock" in its name, or built by a page's own script (the Desktop button of `2026-10-17-allavail-common`'s questions page, D955); O: 123 pictures, 11.4 MB, 121 kept nowhere else — `input-ask-look/A/`, `medical-cards/button/` (D963, D964), `medical-cards-r2/` (D967), `week-drag-edge-pan/` (D1529), `two-leftovers/` (D921), `talon/names/` and `talon/lockup/`, `trk-scrollbars/` (D1406), `rally-changes/` (D1035–D1041), `topbar-names/topbar/` (D1643); a wider name rule adds 710 plain walk pictures and still misses some (O, measured) | Confirmed: `allavail-common/desk-*` 0 kept; `talon/names` and `talon/lockup` 0 of 19 kept | **Blocker.** Appendix D takes Opus's 15 lines and Astra's rally and History lines, each with its reason; step 1.5 adds a hand-read report of folder mentions saying "put to him", "his pick", an artifact link and the like, and a list of dropped pictures named proposed, option or candidate; every picture state of an interactive page (its size buttons, tabs) inventoried and kept; "For him" corrected |
| 2 | A2, O2 — D345's "History on a phone" (`…/histphone/`, the ruling and `ChangesWindow.tsx`) loses 4 of 5: the shorthand `…/x` after a full walk path on the same line is read by no path form | Confirmed: 1 `histphone/` picture kept | **Blocker.** Path form 5: `…/x` after a full walk path on the same line means that walk folder plus `x` |
| 3 | O3 — mock-up pages in `docs/mock/` (topbar-names, D1643; lw-pin-last-frame; one more) show pictures that live in the same-dated walk folder; their links are already broken, so step 3.5 sees no change and the pictures go | Read | **Blocker.** A mock page gets the "found by its path's end" lookup pages in walk folders have; its unresolved links go into the "named but absent" report |
| 4 | O4 — many old copies sit inside the main folder (`.claude/worktrees/`), so his rename moves them; `git worktree repair` with no paths does not re-tie them, and re-ties a new talon copy of the same name to the archive, which 7.5's read-back then passes | Read | **Blocker.** `worktree repair` with each moved copy's new path; read back at the new paths and for talon's own copies; rehearsal 2 uses one copy inside the folder, one beside it, and a new copy of the same name |
| 5 | A3, O12 — the 30-day branch window: a drawing only on an older unmerged branch is dropped (A, a fixture); one branch dated 13 Nov keeps 995 pictures that would leave after 13 Dec (O); of the 75 older branches, 8 hold pictures, nothing they keep lost today (O) | Read | Should-fix: every unmerged branch read whatever its age; the aged-branch fixture in rehearsal 2 |
| 6 | O5 — the way back measures every talon branch from the switch's `main`; a carried-over old branch with new talon work would undo `main`'s later work if merged into Raptor | Read | Should-fix: each branch measured from its own last pre-switch commit, by the commit map; a third rehearsal case |
| 7 | A1, O6 — step 3.5 only opens each page: a picture shown after a button press, or loaded lazily below the fold, shows "not loaded" in both copies, so the comparison misses it | Read | Should-fix: every picture state pressed in both copies; pictures forced to load, counted only with width |
| 8 | A4, O8, O9, O10, O11, O7 — V5 crashes on a stray keep file without its companion; rehearsal 2 never makes 2.2's stale-heads file; appendix A writes its files before failing on a bad extra line, so its re-run is refused; the runbook names no shell (PowerShell's `sort` and `>` differ); step 3.5's page list leaves out `docs/img/mock/`, specs and evidence folders; the `look` rule's text does not match what it keeps (a 705-picture desktop walk, 1.6 MB) | Read | Should-fix or note, as rated |

**Folded into the plan — revision 4, 7 Dec 26 (a fresh Fable); one line a row:**

- Row 1 — appendix D takes the Opus reader's 15 lines (Astra's rally and History pictures are two of them) and four
  more from the planner's own hand read, 28 lines in all; step 1.5 has the hand read, of three lists the script
  now writes (folders a story says were put to him that still lose pictures; dropped pictures named option,
  candidate or variant; pages that build a picture's address); a page inside a walk folder that builds addresses
  keeps every picture beside it; a picture whose own name says `proposed` or `proposal` is kept by name, on every
  branch (the planner's addition); "For him", §The keep list rules (b), (d), (e), risk 1. Measured:
  `allavail-common`'s `desk-1-today.png` and `desk-2-proposed.png`, `talon/names` and `talon/lockup` 12 of 12 and
  every other folder the two reports name are kept.
- Row 2 — path form 5 in §The keep list and appendix A; `2026-09-28-draft-pending/histphone` 5 of 5 kept, by the
  ruling and the code as well as by its hand-kept line.
- Row 3 — a page under `docs/mock/` whose picture is not where its link points is looked up in the walk folder of
  its own dated name, else where one picture alone ends so; its dead links go to "named but absent": §The keep
  list rule (b), appendix A. Measured: 8 pages, 60 pictures found so — more than the three pages round 3 named.
- Row 4 — step 7.5: `git worktree repair` with each old copy's path as it then is, read back at those paths and
  for talon's own copies; step 1.3 records which copies are inside the main folder; steps 7.1 and 7's way back,
  risk 2; rehearsal 2's case has a copy inside, a copy beside and a new copy of the same name. Tried on this PC:
  before the repair the moved inside copy answered from the new store; after, both old copies from the old one
  and the new copy from the new.
- Row 5 — step 1.2: every branch not merged into `main`, whatever its age (110 on backup 1, not 35); §The keep
  list; the aged-branch fixture in step 0.2 and §Rehearsal 2. The script was made about five times faster (a
  folder index, its output unchanged) so that 111 branches take minutes.
- Row 6 — step 6's way back: each branch measured from its own last commit that came across, found through the
  commit map; a third rehearsal case, an old carried-over branch with one new commit.
- Row 7 — step 3.5: every control pressed in both checkouts, each state compared; pictures forced to load, counted
  only with width; a state that cannot be pressed in both fails.
- Row 8 — A4: appendix C names a keep file with no `ref-` file beside it, fails and runs on (two negative tests
  in step 0.2); O8: `K/r2/stale-heads.txt` written empty at step 0.2; O9: appendix A writes nothing until the
  whole run has succeeded, and the steps read its exit code; O10: the runbook's head names Git Bash; O11: step
  3.5's page list is every `.html` outside the app's own code (231 on backup 1); O7: §The keep list says what the
  `look` rule really keeps — the rule stays, since dropping it would risk the pictures of the looks put to him.

**Not folded, and why:** nothing was left out. One thing is beyond the rows and is the host's call: step 0.4
recommends one fresh, blind Opus read of the changed appendices A–D before rehearsal 2 runs them (the Opus reader
of round 3 asked for the same) — a read of four scripts, not a fourth round.

**Next:** rehearsal 2 runs the final scripts on a copy (the local secrets scanner needs his yes first); nothing
reaches GitHub before it passes and he says go; the switch after 826 is merged live.

## The read of the scripts, 7 Dec 26 — step 0.4, of Revision 4 (chat 306)

One fresh, blind Opus read of appendices A–D (the host's call, step 0.4), its report
`…/briefs/2026-12-07-talon-plan-read-r5-scripts-opus.md`, its work files `D:/raptor-work/303/talon-r5-opus/`. It
confirmed the copies on D byte-identical to the appendices; reproduced 8,358 kept, 92,828 dropped on backup 1's `main`;
ran A, then B, then C on a small made-up project with awkward names (a space, `✕`, `é`, `#`, a comma folder, a rename,
a signed commit, a merge) — all passed, and C failed the unfiltered copy as it must; sampled 20 dropped (all plain walk
pictures) and 20 kept (all justified). **Verdict: not yet fit for rehearsal 2. Folded in as revision 5 — the lines
under the table.** The scanner is on the PC (step 0.3, his D3420).

| # | Finding | Host's check | Disposition |
|---|---|---|---|
| 1 | A drops pictures an evidence sheet names as deciding: it looks only under the exact folder a sheet names, not the whole walk it sits in, and its name pattern cannot read a space or `#` — 90 on `main` (6 MB), 196 with the branches (18 MB); e.g. `2026-10-31-week-drag-edge-pan.md` row W1 names `rewalk/w1-one-day.png`; the 2026-10-11 group-input sheet's "Pictures opened by the host: `Edit Schedule-phone-lit1.png` …" (four) | Confirmed: `week-drag-edge-pan/rewalk/w1-one-day.png` is on backup 1's `main` and on neither of Revision 4's keep lists | **Blocker.** The report's two lines for A; then no picture lost, 90 / 196 more kept |
| 2 | Step 3.4's "byte-identical `keep-main.tsv`" fails on the true new history: five `talon/names` pictures gain a reason once same-named walk pictures are gone | Read | Should-fix: compare the id and path columns only (`cut -f1,2`) |
| 3 | Step 1.2's branch list comes from backup 1, which keeps branches deleted on GitHub; such a branch, unmerged, is listed, then deleted from the mirror at 2.2, and A stops at 2.3 (C's V5 fails too); rehearsal 2's empty stale-heads file cannot show it | Read | Should-fix: the stale branches taken out of the list; 1.2 run after 1.4 |
| 4 | B rewrites whatever repository it is started in, with `--force` — started in the main folder it would rewrite its history, drop its GitHub link and wipe uncommitted work | Read | Should-fix: B takes the mirror's path and refuses unless it is a bare copy under `D:/raptor-work` |
| 5 | Notes: `python -I` cannot load filter-repo (a user package) — the plan's plain `python` is right, say "no `-I` here" at 2.4; escaped names in links (`%E2%9C%95`) are not decoded and a link is cut at `#` (nothing lost on `main` today; one-line fix in the report); 2.3 compares with `R/day` though 1.5 may have made `R/day2`; C does not itself check it read exactly the keep files for `main` and the live branches; filter-repo strips commit signatures (GitHub's signed merges show unverified in talon; nothing lost); the "…/x" path form reads one line only | Read | Notes, as rated |

**Folded into Revision 5, the night of 7 Dec 26 (a fresh Fable); one line a finding.** The four files as revised are
the appendices and, byte for byte, the files in `D:/raptor-work/308/talon-r5-fable/` (cut out of this file by a script
and compared); every run named below is in that folder, each script beside its output (`*-out.txt`).

- **1 — Folded into Revision 5: appendix A, form 4; §The keep list (the story rule, form 4, the figures, the
  examples); "For him"'s figures.** The reader's second line (a name between quote marks may hold a space, `#` and
  the like) is taken as written. **The first is not:** widening the roots to the walk folder of each *folder that
  still holds pictures* gave a list the new history cannot reproduce — run on `main` with the filter's rule applied,
  16 of the 90 added pictures lost their one reason (the sheet's `…/walk/` holds no picture after the filter), and
  step 3.4 would have stopped rehearsal 2. Form 4 now looks in every walk folder the file names or names anything
  in, read from the file's words and the walk folders' names alone. Run read-only on backup 1: `main` 8,358 →
  **8,485** (+127, 9 MB), all branches 10,171 → **10,423** paths (+252), none of revision 4's lost on `main`, on the
  whole list or on any branch's own file; the reader's 90 and 196 are all among them (37 and 56 more). Step 3.4
  simulated on all 111: the same pictures, no reason lost.
- **2 — Folded into Revision 5: step 3.4, §The keep list's "How step 3 proves it", rehearsal 2's 3.4 row.** The id
  and path columns only (`cut -f1,2 … | cmp -`), for `main` and each live branch; the lines whose reasons changed
  are listed and read, a reason lost is a stop; "no new named-but-absent line" stays.
- **3 — Folded into Revision 5: steps 1.2 and 1.4, step 0.2 (a new fixture), rehearsal 2's table (a new row).** The
  list is made at the end of 1.4, by the reader's line, the stale heads taken out; an empty stale file was proven
  to take nothing out (110 of 110 on backup 1; a file of one empty line the same; one unmerged branch made stale,
  109), and the count is checked each time the line runs. Rehearsal 2 gains a made-up stale, unmerged branch on a
  scratch copy. Tried end to end on a made-up project: with the line, the keep-list script, the filter and the
  verifier pass; with revision 4's line the keep-list script stops with nothing written.
- **4 — Folded into Revision 5: appendix B, step 2.4, step 0.2 (the guard's fixture), rehearsal 2's table, risk 4.**
  The filter takes the mirror's full path as its second argument, needs no `cd`, and refuses — with nothing run —
  a folder that is not there, one not under `D:/raptor-work/` (letter case and slashes set aside, links followed),
  one that is not bare, and one that is not the top of a bare repository. **Two refusals more than the reader
  asked:** a folder with `backup` in its name, and one whose `origin` is on GitHub — backup 1 is itself a bare
  repository under `D:/raptor-work/`, and the reader's check would have let the filter rewrite it. Tried: each
  refusal on a scratch copy, the copy's references unchanged; backup 1, the main folder and a chat's working copy
  asked of the guard alone, the filter not started — all three refused.
- **5 — Folded into Revision 5: step 2.4.** "Plain `python` — no `-I` here", and why.
- **6 — Folded into Revision 5: appendix A; §The keep list's forms.** A run of `%XX` codes is decoded together
  (`%E2%9C%95` → `✕`); a run that will not decode whole is decoded one code at a time, as before — the reader's
  one line would have left such a run untouched, `%20` and all. Form 3 is no longer cut short at `#`: a link is
  still read up to its `#`, and as its whole too when that ends in a picture kind — so nothing read before is
  read differently. On backup 1 neither change keeps or drops a single picture today (the list with them equals
  the list without, on `main` and on all branches); on a made-up project a page's `x%E2%9C%95y.png` link is
  kept where revision 4 dropped it.
- **7 — Folded into Revision 5: step 2.3.** "The day's list — `R/day/…`, or `R/day2/…` if the hand read of 1.5
  made one."
- **8 — Folded into Revision 5: appendix C, step 3.1, step 0.2's negative tests, rehearsal 2's table.** A fifth
  argument, the live-branch list; the verifier fails unless the `ref-*.txt` files name `main` and exactly those
  branches, each once — and fails when the list is not given, so the check cannot be skipped by leaving it off.
  Tried on a made-up project: ALL PASS with the right list; one check failed with a branch too many, a branch
  missing, and no list.
- **9 — Folded into Revision 5: "For him" (one line), risk 6.** Old merges show without GitHub's "Verified" mark in
  talon; nothing is lost. The tool's rewriting of commit ids quoted in commit messages is noted at risk 6.
- **10 — Covered by 1.** The walk folder of anything a file names is now one of its roots, so a folder named on the
  line after an `img/handpass/…` line is looked in without form 5 reading it.

**Found while folding in, beyond the read** (each reported to the host, chat 308): the reader's form-4 line fails step 3.4 (finding
1 above); the reader's guard for the filter would have accepted backup 1 (finding 4 above); the reader's decode
line would have stopped decoding `%20` beside a code that does not decode (finding 6 above).

**Next:** rehearsal 2 on a copy, from these files — its press-every-control script written there; nothing reaches
GitHub before it passes and he says go; the switch after 826 is merged live. Revision 5's scripts have had no
reader; a further read only on his word.

## What has changed since 8 Dec 26, to fold in before the day (31 Dec 26, chat 702)

**What has changed since the plan was last touched (8 Dec 26), to fold in before the day, by a fresh Fable (D3421) and the Opus host:**

- (a) `main` has 6,927 more commits. Its history less the pictures was 1.80 GB of the 2 GB GitHub takes in one push: measure it again, the push in stretches (4.3) is likely needed for real.
- (b) 117,169 pictures under the walk folders on `main` (101,186 then), 16,394 of them added since; the keep list and the hand read (1.5) are due on more.
- (c) 181 branches not wholly on `main` (110 then); 44 branches and about 58 working folders with unsaved changes on his PC alone (1.3; [MOVE-CARRY-OVER]).
- (d) `.gitleaksignore` has 90 lines (21 then), and the secrets scan is switched off and no longer a required check (D3988): steps 3.8, 5 and 6.5 to match. The scan before anything becomes public stays.
- (e) Workflows the plan never read: `breaks.yml`, `tests-send.yml`, `walk-trial.yml`; `pages.yml`'s address now stands on lines 4, 7, 142, 164, 218 and 240. Walks in Claude's cloud and the sending of tests to GitHub (D4424, D4430) must be tried once in talon.
- (f) Choice (c) of step 1.6: the second account with write access is his IT side's (D4140), so the question to him can say so.
- (g) Rehearsal 2's five lines still "not run" (an old walk fetched from the archive, the agent's edits in a separate clone, the way back, the old copies after the swap); `talon-rehearsal` is deleted, that line is done.

**When:** (a) to (g) from 4 Jan 27, or once no more than two of the open jobs are left, so the counts are not done twice; the switch itself is about half a day with no other chat running.
