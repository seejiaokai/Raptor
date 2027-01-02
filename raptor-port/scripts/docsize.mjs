#!/usr/bin/env node
/* THE DOCUMENT GATE — two jobs, docs/doc-budget.md (owner D14, 21 Sep 26) and [DOCS-GUARD]
 * (Fable's attack on D29, D30, 22 Sep 26: docs/superpowers/specs/2026-09-22-backlog-process-attack.md).
 *
 * JOB 1, THE INVENTORY (F1) — does a filed record survive the change? On 22 Sep 26 a trim script
 * destroyed two filed items, one of them a ruling's only recorded home, and NOTHING went red: this
 * gate counted lines only, and a heading count passes a file whose every body has been doubled.
 * So it now compares the backlog against the BASE of the change (the fork point from main, or
 * DOCSGUARD_BASE in CI) and fails, naming each record, when:
 *   - an item id present at the base is gone from BOTH OUTSTANDING.md and OUTSTANDING-ARCHIVE.md;
 *   - an id now appears more often than it did (a new duplicate);
 *   - a non-blank archive line from the base is gone (the archive is append-only);
 *   - any non-blank line of a block that LEFT the live file is missing from the archive (this is
 *     the one that catches truncation, which no heading count can see);
 *   - a long line now appears more times than it did (this catches doubling).
 * A deliberate exception is declared in a commit message, never in this file:
 *   `Docs-guard-allow: [ITEM-ID]` (lost or duplicated on purpose), `archive-lines`,
 *   `duplicate-lines`, `homes` — or, before committing, DOCSGUARD_ALLOW=... in the environment.
 * It also reads the home every DECISIONS.md row claims (F6) — job 1b below.
 *
 * JOB 2, THE CEILINGS (F3) — a line budget per always-read file. It must NEVER demand a trim inside
 * a code change (D29 rule 3): a squeeze inside a money change is what made the 22 Sep destruction
 * happen. So: over a ceiling AND the change touches raptor-port/src → reported as deferred, exit 0.
 * Over a ceiling on a docs-only change → fail, because that change IS the trim pass. A ceiling
 * constant may change only in a commit that touches no raptor-port/src file.
 *
 * CEILINGS CARRY HEADROOM ON PURPOSE. The old rule here was a ratchet that lowered a ceiling to the
 * file's new size after every trim — zero headroom — and Fable measured seven of eight files sitting
 * at exactly zero, so every mandatory addition during a fix tripped the gate. That clause is
 * WITHDRAWN (D29 as corrected). Raise or lower a ceiling only as a deliberate, argued edit with the
 * reason in the commit, in a commit that touches no src. There are no TARGETS any more (owner, D141, 24 Sep 26):
 * a ceiling is a tripwire — crossing it means "move what does not belong here", never "cut to a number".
 *
 * JOB 1d, MISFILING (owner, D140, 24 Sep 26) — a document put where the structure has no place for it: a new
 * root .md outside ROOT_ALLOW, a document outside the one docs tree, an always-loaded rules file nobody
 * registered, two HANDOFF.md ## Now blocks for one branch, HANDOFF.md losing its shape (a block's end marker or one
 * of its three headings — [HANDOFF-SHAPE-GUARD]), a new reference doc no map names. Where each fact
 * belongs is `.claude/rules/doc-structure.md`. It runs with the inventory, so the Stop hook enforces it.
 *
 * THE RULINGS SINCE D390 (28 Sep 26): each ruling is a short line in its area file and a full row, kept whole, in
 * .claude/decisions-full/ — the shape both this gate and the converter read is docsize-rulings.mjs.
 * SINCE D1735 (7 Nov 26, the rules diet) an area may convert to a PAGE of how it works now, marked in its body by
 * `<!-- shape: page -->`: its rulings then have no short lines, and the gate checks instead that each live ruling is
 * cited on a statement that loads, beside every ruling that changed it, and that no line cites a replaced one (job 1c).
 * Areas convert one at a time; until one does, it is checked exactly as before.
 *
 * Flags: --inventory runs job 1 only (the Stop hook .claude/hooks/backlog-guard.sh uses it); --moves lists
 * every line that left a Markdown file on this branch and arrived nowhere (the reading list of a D138 check);
 * --marks lists the rulings' back-marks, their drift since the base, and which short lines are extracts (D390).
 * --reads [--verbose] prints what a chat reads, in tokens, by kind of job — docsize-reads.mjs (D1735; a report, never a gate).
 * The closing report copies the `Docs:` and `docsize:` lines this prints (bug-check-order §9). */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as RL from './docsize-rulings.mjs'
import { checkRules, report as staleReport } from './docsize-stale.mjs'
import { check as readingsCheck, readGit } from './readings.mjs'
import { checkRegister, heldUnder } from './held-by-tests.mjs'
import { LIST_FILE as TODAY, readList } from './ask-gate-lib.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const REPO = join(ROOT, '..')
const SELF = 'raptor-port/scripts/docsize.mjs'
const LIVE = 'OUTSTANDING.md'
const ARCHIVE = 'OUTSTANDING-ARCHIVE.md'
const DECISIONS = 'DECISIONS.md'
/* THE RULINGS ARE SPLIT BY AREA (owner, D136 + D137, 24 Sep 26): one file per area under RULINGS_DIR —
   How we work loads in every session, each other area loads by itself when a file in that area is read
   (its `paths:`) — the replaced and spent ones in RULINGS_ARCHIVE, and DECISIONS.md is the front door
   holding only the MAP of which file carries which D-number. Every check on the rulings reads all of
   them together, so a row moved between files is a move, never a loss. */
const RULINGS_DIR = '.claude/rules/decisions'
const RULINGS_ARCHIVE = 'DECISIONS-ARCHIVE.md'
/* SINCE D390 (28 Sep 26) each ruling is a SHORT LINE in its area file (what a chat loads) and a FULL ROW, kept whole, in
   the same-named file here — searched, never loaded. A ruling's identity is its full row; the short lines are an index
   checked against it. The shape of both: docsize-rulings.mjs, which the converter (backlog-archive.mjs --rulings)
   reads too, so the two cannot disagree. */
const FULL_DIR = RL.FULL_DIR
const INVENTORY_ONLY = process.argv.includes('--inventory')

/* file, tier, CEILING. Keep one row per line in exactly this shape: the ceiling-change check below reads the
   rows back out of older versions of this file (which also carried a fourth number, the TARGET).
   NO TARGETS (owner, D141, 24 Sep 26 — "no hard line, more of like is this info needed etc and optimised"):
   a ceiling is a TRIPWIRE, never a number to cut to. Crossing it means "look at what in this file does not
   belong here and move it to its home" (`.claude/rules/doc-structure.md`); when what crossed it belongs, the
   ceiling RISES here, with its reason, in a docs-only commit. */
const FILES = [
  /* 1539 -> 1543, 23 Sep 26 (owner, D60): push a BRANCH freely, ASK before `main` — a rule the
     agent must check before acting, so it belongs in the always-loaded tier.
     1543 -> 760, 24 Sep 26 (the spring clean, D140 + D141): each area's settled decisions and
     architecture moved WHOLE to its area file, the shipping rules to .claude/rules/shipping.md, the
     Pages-era text to raptor-port/docs/archive/ — 702 lines left, the rest is room. A tripwire, not a target.
     760 -> 340, 28 Sep 26 (D391, the slim-down's guide step): most rules became one-line short forms, their full text
     moved whole to raptor-port/docs/guide-full.md (284 lines left). Lowered so a crossing is SEEN — a crossing asks
     "what here is detail that belongs in the full text?", never "cut to a number" (D141); each short form also has a
     character cap (GUIDE_SHORT_MAX, below). */
  ['raptor-port/CLAUDE.md',              0,  340],
  /* 108 -> 110, 25 Nov 26 (chat 173, his D2610, [READINGS-LAPSE-FIX] plan C2): the builder's stop now names a reading
     of his words, and the closing report gains a Readings line — a rule the builder must have in hand while building,
     so it belongs in this loaded file. A tripwire, not a target (D141). */
  ['.claude/rules/raptor-executor.md',   0,  111],   // 110 -> 111 (20 Dec 26, chat 494 - a rule file: on his "merge live"): D4301's line in the closing report's template
  /* 63 -> 76, 23 Sep 26 (owner, D56): data-only problems are not findings, in the always-loaded
     copy so it is in force before the order is opened. */
  /* 76 -> 78, 7 Oct 26 (owner, D608): the approved walk-sizing wording adds two lines to step 4 - sizing never
     means no walk, and a test that changes the data directly never stands in for pressing a control. They belong
     in the always-loaded copy (Astra's read: the marker is a tripwire, not a limit - D141). The file was already
     2 over before this and still is; that excess waits for his ruling on [START-CONTEXT-AUDIT]. */
  /* 78 -> 80, 7 Oct 26 (D609): the two lines it stood over since 5 Oct are the model line of D590 (who reviews now) -
     a live rule that belongs in the always-loaded copy. Nothing in the file is spent. */
  /* 80 -> 83, 13 Oct 26 (owner, D790 - "Yes option 2"): three lines beside the model line of D590 say who reads
     finished code while the ChatGPT readers are out - a fresh, blind Opus read on every job that needs one, Fable
     as well only on the riskiest. A live rule every chat needs before it chooses its readers. Nothing is spent. */
  /* 83 -> 88, 26 Oct 26 (the records of the night of 21 Oct 26, pull request 560, merged on his D1402): five lines of
     his D1297 (24 Oct 26 - a fault he finds that the walk missed is learned from by itself, the same day), merged with a
     code change while the size check was deferred (D29). A live rule every chat needs; nothing is spent. */
  /* THE FIVE ALWAYS-LOADED FILES AS CHECKLISTS (8 Nov 26, claude/rules-diet-step-4-7b92cb, owner D1735 - the rules
     diet's step 4, part 2): each file's old text moved whole to raptor-port/docs/archive/rule-files-2026-11-08.md
     (D138), a checklist written in its place stating every rule it carried, one statement each with its numbers. Each
     tripwire reset to about a tenth above the checklist's line count - room for the next ruling, a tripwire, not a
     target (D141). bug-check 88 -> 85 (77 lines); record-decisions 160 -> 93 (84); plain-language 70 -> 65 (60);
     doc-structure 100 -> 106 (96) and shipping 135 -> 172 (156) RISE: this check counts lines, and the old text held
     long unwrapped lines that the checklists wrap at 120 characters - in bytes doc-structure is about the same (its
     table kept whole) and shipping is smaller (14,913 -> 13,816). */
  ['.claude/rules/bug-check.md',         0,   85],
  /* 60 -> 100, 23 Sep 26 ([DOCS-GUARD] step 1). The file had ALREADY grown to 95 with the ceiling
     unmoved — the D53 "read it before you ask him anything" rule, a genuinely live rule — and
     nothing noticed, because this gate ran nowhere. Raised to what is true plus a little room,
     never paid for by trimming a live rule. 100 -> 125, 24 Sep 26 (owner, D136 + D137): the rule for
     keeping the rulings whole and split by area, and how a new or replaced ruling is filed, are live
     rules every session must carry — the same argument. 125 -> 145, 26 Sep 26 (owner, D201): what to fix when a
     ruling overwrites another is a live rule every session must carry, the moment a ruling is heard. 145 -> 160,
     28 Sep 26 (owner, D390): how a ruling is read and filed now that each loads as one line — open its full row
     before acting on its detail; search the full-text folder with the shell — is a live rule every session carries. */
  /* record-decisions 93 -> 95 (8 Dec 26, chat 318, on his "merge live"): one pointer to DECISIONS.md's new paragraph
     "A ruling held by tests" (D3380, D3393), beside the look-only pointer. Room, not a target (D141). */
  ['.claude/rules/record-decisions.md',  0,   109],   // 100 -> 109 (18 Dec 26, chat 467): his D4229 (when an answer gets a ruling number - the two-question test) stated in the rule it narrows, where a chat applies it the moment he answers; both blind readers advised the raise over a move; 95 -> 100 (16 Dec 26, chat 431): his D4172 (a round of questions: his words at once, the rules at the round's end) stated in the rule it narrows, the rule's own safeguards kept; 160 -> 93 (8 Nov 26): a checklist of 84 lines (D1735) - the head of the bug-check row above
  /* plain-language 60 -> 70 and shipping 110 -> 115 (16 Oct 26, the documents tidy after pull request 519 went live): both
     crossed with his rulings of 15 Oct 26 on when the preview link, the pictures and the handoff prompt come (D904-D906)
     and that pictures come whenever anything on screen is talked about (D921) - live rules every chat must carry before
     any project file is read; none is trimmed (D136, D141). Room for the next, not a target. */
  ['.claude/rules/plain-language.md',    0,   65],   // 70 -> 65 (8 Nov 26): a checklist of 60 lines (D1735) - the head of the bug-check row above
  /* NEW 24 Sep 26 (owner, D140 + D143): the two rule files every chat carries so the structure and the way a
     change ships are in force before any project file is read. Ceilings set at what they hold plus room. */
  ['.claude/rules/doc-structure.md',     0,  106],   // 100 -> 106 (8 Nov 26): a checklist of 96 lines, wrapped (D1735) - the head of the bug-check row above
  ['.claude/rules/shipping.md',          0,  129],   // 123 -> 129 (28 Dec 26, chat 635): a tripwire (D141) - his D4701 adds the full and the quick check, and the tests that fail and then pass, which every chat that ships meets; // 122 -> 123 (13 Dec 26, chat 376, a rule file: on his "merge live" of pull request 967): a tripwire (D141) - his D3993 and D3994 add a clause to the checks lock bullet (walks to GitHub when his PC is busy; booked places once [PC-PLACES] is live), which belongs there, tightened first; nothing else fits to move.   // 120 -> 122 (11 Dec 26, chat 344, on his "merge live" of this rule file's change): a tripwire (D141) - his D3603 adds one clause to the notes-only bullet (a rules-diet step on his rulings is notes too), which belongs there and wraps to one more line; nothing else fits to move.   // 115 -> 120 (6 Dec 26, the disk-clean-up chat, pull request 911 - merged only on his "merge live"): a tripwire (D141) - `main` stood at 117 lines, 2 over, after pull request 910 merged with code while the size check was deferred (D29), so no notes-only change could pass; this branch adds nothing to it; 185 -> 115 (24 Nov 26, claude/rules-tighten-158, owner D2460): the short form, 100 lines - every rule and the moment to open its steps; the full wording moved whole to raptor-port/docs/shipping-steps.md. Before that: 172 -> 185 (8 Nov 26, claude/merge-one-at-a-time): D1746 - every merge into main under the merge lock and a level check, its four steps, each command whole on one line; a live rule every chat ships by, none moved out; 135 -> 172 (8 Nov 26): a checklist of 156 lines, wrapped, fewer bytes (D1735) - the head of the bug-check row above; 130 → 135 (21 Oct 26): D1093 (his "auto merge live" covers a run) and D1097 (a notification at every stop that waits on him) — live rules every chat ships by, none moved out; 115 → 130 (20 Oct 26): D1086–D1088 — which machine runs the full check, batches by area, the one run after "merge live"; rules every chat ships by
  /* 961 -> 1000, 23 Sep 26 ([DOCS-GUARD] step 1). Already at 969: the two OIL merges (#424, #425)
     added lines inside code changes, which is exactly what F3 now allows and defers. HANDOFF must
     accept a known-issue entry during a fix (CLAUDE.md), so it carries declared headroom. */
  /* 1000 -> 250, 24 Sep 26 (the spring clean, D140): HANDOFF.md became the ONE current-state handoff — a block per
     chat under ## Now, the order, the standing facts; its history, file map and traps moved whole to their homes
     (86 lines left). The room is for parallel chats' blocks; a crossing means a merged block or a story is sitting
     there (the session-handoff skill removes those), never "cut to fit". HANDOFF-NEXT.md is its three-line
     signpost — a tight ceiling so it can never grow back into a second handoff. */
  ['HANDOFF.md',                         1,  345],   // 301 -> 345 (27 Dec 26, chat 607): a tripwire (D141) - `main` itself stood at 345 lines once pull request 965 was live, its raise deferred as a code change; no line more here. 291 -> 301 (25 Dec 26, chat 586): a tripwire (D141) - `main` at 294 with the in-time batch in, and this chat's block of 7 lines, the other chats' blocks being theirs to remove. 285 -> 291 (25 Dec 26, chat 582): a tripwire (D141) - this chat's block of 7 lines beside the fourteen of other chats, `main` at 283. 260 -> 285 (5 Dec 26, chat A279 — merged only on his "merge live"): a tripwire (D141) — `main` stood at 299 lines with fourteen chats' blocks, 39 over, when pull request 901 merged; this chat cut its own block from 29 lines to 11 and the file to 282, and the other thirteen blocks are not this chat's to remove; 250 -> 260 (4 Dec 26, chat 258 — merged only on his "merge live"): the file stood at 250 with nine open chats' blocks, none of them this chat's to remove; this chat's own block is 9 lines
  ['HANDOFF-NEXT.md',                    1,   12],
  /* 1240 -> 1400, 23 Sep 26 ([DOCS-GUARD] step 1). Already at 1335 through the same two merges.
     The bug-check order §7.6 requires a MISSING to be filed here during a fix, so it too carries
     declared headroom. [DOC-TRIM] owns the 600 target — as its own docs-only pass. */
  /* 1400 -> 1150, 24 Sep 26 (the spring clean): the old priority list and plain-terms block archived whole, nine
     finished items archived by the item mover, a live-only list written; eight items filed (1,025 lines). A tripwire
     (D141): crossing it asks "is a finished item still sitting here?", never "cut to a number". 1150 -> 1260,
     26 Sep 26: two days of filing from the amendment, accounts and late-published work crossed it; the answer to
     "what is finished here?" needs a reading of each item, so it is its own docs pass, filed as [BACKLOG-TIDY] —
     not a trim squeezed into a rulings change (D29). 1260 -> 1290 the same day: D203 filed [DB-READINESS] and
     [IT-QUESTIONS]; the tidy stays [BACKLOG-TIDY]'s. 1290 -> 1330 the same day: [ACCOUNTS]' plan read filed two
     questions for him ([MED-VISIBILITY], [SIGNOFF-SELF]) and notes on three items; still [BACKLOG-TIDY]'s pass.
     1330 -> 1430, 27 Sep 26 ([BACKLOG-TIDY], D324): every item was read; the three finished ones left for the archive
     (1,452 -> 1,367 lines) and the other 75 are live work — open, deferred, or a question for him — so what crossed the
     line belongs here (D141: the ceiling rises with its reason, never "cut to a number"). Set about 60 lines above what
     the file holds, the room two parallel chats ([ONE-DOOR], [LW-MOVE-STANDARD]) need to merge in beside it.
     1430 -> 1650, 2 Oct 26 ([DOCS-SIZE-PASS]): the file had reached 1,706 lines. Every item's heading and first line was
     read, and each one that looked finished was read whole: the five finished ones left for the archive (1,706 -> about
     1,590); three that looked finished stay because part of each is still open ([GLOBAL-UNDO]'s seven deferrals,
     [AMEND-SMALL-SEEN], [DEPLOY-DOCS]). The other 94 are live work — 19 more than at the last tidy, most of them small
     finds filed by the walks of [DB-READINESS] and the checks since — so what crossed the line belongs here (D141).
     Set about 60 lines above what the file holds. NOT done here, and owed: the priority list at the head of the file
     still tells finished stories — rewriting it is a reword, which needs a reader's check (D138): [PRIORITY-LIST-REWRITE].
     1650 -> 1750, 2 Oct 26 (the planning and filing chat, D484, D490): the file crossed the line by ONE line when the
     three tidy-ups he approved (D493) were filed as their own items; nothing here is finished ([DOCS-SIZE-PASS] read
     every item the same day). He is giving his features and bugs to be FILED until the reset, so what crosses belongs
     here (D141) — set with room for those items. */
  /* 1750 -> 2150, 7 Oct 26 (owner, D609 - the documents pass he ordered): nineteen finished items went to the archive
     first (2,496 -> 2,062 lines). What is left is 134 open items and their priority list - every one an open job, a
     found-not-fixed or a question for him; none belongs anywhere else, and an open item is never trimmed to fit
     (D141, D29). The backlog is searched, not loaded whole: a chat reads its priority list and the item it works on. */
  /* 2150 -> 2400, 10 Oct 26 (the documents tidy-up after pull request #488 went live): ten finished items went to the
     archive first (the Inputs pages' eight and the calendar job's two). What is left is 153 open items - nineteen
     more than when 2150 was set - and their priority list; a helper's scan found no other item whose own text says it
     is finished without something still open in it. An open item is never trimmed to fit (D141, D29). */
  /* 2400 -> 2460, 13 Oct 26 (`main` merged into the Calendar branch after the skills review went live): 2,403 lines -
     `main` alone stood at 2,387 with 165 open items, twelve more than when 2400 was set; both of the day's other chats
     had sent their finished items to the archive first (the tidy after the OIL job, the skills review's close-out).
     This branch adds two open items - [ONE-DATE-CALENDAR], and what was put to him under [CAL-PHONE-SWIPE-FIT] -
     neither finished. The file was not scanned again for finished items here; an open item is never trimmed to fit
     (D141, D29). Set about 60 lines above what the file holds, as the first of these notes says. */
  /* 2460 -> 2530, 13 Oct 26 (the design page, `[DESIGN-LOOK-13OCT]` - documents and pictures only): 2,470 lines. The
     look filed three found-not-fixed items ([LOOK-13OCT-SMALL-FIXES], [KBD-PUCK], [TRK-KBD-CHART]) and wrote what was
     put to him into three open ones; none is finished. The one item whose heading says "merged" ([GLOBAL-UNDO]) still
     carries seven open deferrals; the priority list's finished stories are [PRIORITY-LIST-REWRITE]'s, a job that needs
     a reader. An open item is never trimmed to fit (D141, D29). About 60 lines above what the file holds, as before. */
  /* 2530 -> 2590, 15 Oct 26 (`[GUIDE-NO-GLOW]`'s rounds, documents and hooks only): 2,530 lines. This chat archived the
     one item it found finished ([COMPACT-BANDS-WINDOW]) and filed three open ones - [LW-LANDING-LINE-FIGURES] (his
     D883), [OVERNIGHT-RETRY-TRIAL] (his D885) and the rounds' notes under [GUIDE-NO-GLOW]; none is finished. An open
     item is never trimmed to fit (D141, D29). About 60 lines above what the file holds, as before. */
  /* 2590 -> 2660, 16 Nov 26 (chat 88, `[LEGEND-TAB-STRIP]`'s branch, documents only before the build): 2,602 lines. This
     chat archived the one item it found finished ([WARN-WORDS-STANDALONE], pull request 784 live) and filed two open ones -
     [STANDBY-NO-TIMES-SEAT] and [LEGEND-TAB-STRIP] (his D2081); none is finished. The file was not scanned again for
     finished items here; an open item is never trimmed to fit (D141, D29). About 60 lines above what it holds, as before. */
  /* 2660 -> 2830, 20 Nov 26 (chat 121, the skill-notes review's install, his D2230 and D2231): 2,764 lines. The review
     filed two open items ([CSS-SCOPE-GUARD], [ASK-PAGE-CHECK]) and added open points to [CHECK-TOOLS-HARDEN],
     [RULE-FILE-LESSONS] and [START-CONTEXT-AUDIT]; none is finished. An open item is never trimmed to fit (D141, D29).
     About 60 lines above what it holds, as before. */
  ['OUTSTANDING.md',                     1, 6409],   // 6386 -> 6409 (2 Jan 27, chat 735): main's lines joined with this branch's; 6230 -> 6386 (2 Jan 27, chat 731): what the walks and reads of pull request 1088 found, all open items, nine finished ones gone to the archive; 6190 -> 6230 (2 Jan 27, chat 723): main brought in, both sides' entries kept; 6163 -> 6190 (1 Jan 27, chat 722): OUTSTANDING.md: 27 over since pull request 1122, all open items; 6071 -> 6163 (1 Jan 27, chat 713): OUTSTANDING.md: 88 over since pull request 1109, all open items, and D4962's; 6053 -> 6071 (31 Dec 26, chat 699): OUTSTANDING.md: main and this branch together stood 18 over it, all open items; 5998 -> 6053 (31 Dec 26, chat 702): OUTSTANDING.md: main stood 66 over it from the bell's filed faults, and [MOVE-CARRY-OVER] is filed; five finished items archived first; 5979 -> 5998 (31 Dec 26): OUTSTANDING.md: main stood 11 over it, the one list of what is left, and two lines of his words on the features ahead and the low-priority fixes (D4910); 5788 -> 5979 (31 Dec 26, chat 686): OUTSTANDING.md: main stood about 180 over it, from items filed by the app changes of 29 to 31 Dec, and the trial of ten bugs (D4870) is filed; one finished item archived first; 5783 -> 5788 (29 Dec 26, chat 648): OUTSTANDING.md: the gap left in whose click it is, and what job 2's builders left (chat 648); 5775 -> 5783 (29 Dec 26, chat 648): OUTSTANDING.md: main's shared inputs brought in beside the night's filed faults (chat 648); 5772 -> 5775 (29 Dec 26, chat 648): OUTSTANDING.md: the cloud walk's two older faults (chat 648); 5761 -> 5772 (29 Dec 26, chat 648): OUTSTANDING.md: what the last reads of the record of presses left (chat 648); 5760 -> 5761 (29 Dec 26, chat 648): OUTSTANDING.md: what the reads of the double tap's mend left (chat 648); 5754 -> 5760 (29 Dec 26, chat 648): OUTSTANDING.md: what the three walks of 29 Dec met and left (chat 648); 5746 -> 5754 (29 Dec 26, chat 648): OUTSTANDING.md: the second reads' leftovers of the double tap (chat 648); 5736 -> 5746 (29 Dec 26, chat 648): the double tap's older faults and one tool fault filed; 5717 -> 5736 (29 Dec 26, chat 648): the walk's older Leave War faults filed, all open work ([LW-GRID-LANDINGS], [LW-DOUBLETAP-LEFTOVERS] 8); 5710 -> 5717 (29 Dec 26, chat 648): `main` brought in - this branch's own seven lines, all open work: what step 1 of [CHECKS-EACH-MERGE] left (chat 635, 5667 -> 5669) and chat 642's finds; 5667 -> 5710 (28 Dec 26, chat 634): a tripwire (D141, D4623) - `main` itself stood at 5,710 lines after today's merges of the look-back's accounts and shared inputs, app changes that may not touch this figure; D4770 adds no line of its own. 5666 -> 5667 (28 Dec 26, chat 623): `main` brought in again before the OIL fixes go live; 5657 -> 5666 (28 Dec 26, chat 623): `main` brought in, and his D4671 filed as [PH-MOVE-IMPORT-WARNS]; 5623 -> 5657 (28 Dec 26, chat 623): the OIL fixes' full check filed 24 small older leads in [OIL-WALK-LEADS-623] and two jobs, all open work. 5613 -> 5623 (28 Dec 26, chat 616): a tripwire (D141, D4623) - his go of 27 Dec filed two items, [PLAN-GATE] and [REPORT-PRINTED] (D4643). 4299 -> 5613 (28 Dec 26, chat 618): a tripwire (D141) - the multi-squadron build (pull request 826) brought 129 items, its raise deferred as a code change; 37 finished ones archived, the rest open work as eleven readers judged it (docs/superpowers/briefs/2026-12-28-notes-trim-618.md). 4212 -> 4299 (27 Dec 26, chat 607): a tripwire (D141) - `main` itself stood at 4299 lines once pull request 965 was live, its raise deferred as a code change; no line more here. 4180 -> 4212 (26 Dec 26, chat 602): a tripwire (D141) - `main` itself stood at 4211 lines once pull request 1072 was live, its raise deferred as a code change; one line more, [ASK-GATE]'s list. 4171 -> 4180 (25 Dec 26, chat 594): a tripwire (D141) - his order [ASK-GATE] brought over word for word from chat 593's branch: its item and its line in the priority list. 4168 -> 4171 (25 Dec 26, chat 587): a tripwire (D141) - `main` at 4168 lines, and three added to two open items. 4140 -> 4168 (25 Dec 26, chat 586): a tripwire (D141) - `main` itself stood at 4167 lines once the in-time batch was in; one line more, [COPY-CLEANUP-STEPS]. 4134 -> 4140 (25 Dec 26, chat 569): a tripwire (D141) - [CUT-INPUT-AL-MARK]'s two last leftovers, open work. 4120 -> 4134 (24 Dec 26, chat 582): a tripwire (D141) - main itself stood at 4134 lines once pull request 1056 was live, its raise deferred as a code change, so the next change without app code failed; no item added here. 4115 -> 4120 (24 Dec 26, chat 569): a tripwire (D141) - [SIGNED-DAY-NAMES] beside the items main brought in, all open work. 4105 -> 4115 (24 Dec 26, chat 569, merged only on his "merge live"): a tripwire (D141) - main's items beside [CUT-INPUT-AL-MARK], [LOAD-CUT-INPUT-PLACE] and [SIGN-OFF-SMALL-SEEN], all open work. 4095 -> 4105 (24 Dec 26, merged only on his "merge live"): a tripwire (D141) - main's items beside [HOW-WE-WORK-MOVE-REST], [WHEN-NEEDED-GUIDE-SIZE] and [D4368-MARK], 4,101 lines, all open work. 4085 -> 4095 (23 Dec 26, chat 559, merged only on his "merge live"): a tripwire (D141) - main's items and this branch's three together, 4,088 lines, all open work. This branch's own, before main came in: 4041 -> 4050 (23 Dec 26, chat 559, merged only on his "merge live"): a tripwire (D141) - [PC-DOOR-GUARD-GAPS], open work. 4035 -> 4041 (23 Dec 26, chat 540, main brought in; merged only on his "merge live"): a tripwire (D141) - [PC-DOOR] and [PC-PLACES-JAM], open work. main's: 4040 -> 4085 (23 Dec 26, chat 538, merged only on his "merge live"): a tripwire (D141) - main's new items ([E2E-SEND], the Quals and Leave War finds) beside this branch's, all open work.   // 3970 -> 4040 (23 Dec 26, chat 538, main brought in): a tripwire (D141) - [INTIME-GLUED-TIME], the older faults found by its walks and the stopped heights job, all open work.   // 3965 -> 3970 (23 Dec 26, merged only on his "merge live"): a tripwire (D141) - [FIND-YOUR-WAY], open work.   // 3955 -> 3965 (22 Dec 26, the cloud walks chat - merged only on his "merge live"): a tripwire (D141) - [CLOUD-WALKS-2], open work, on top of main's [PHONE-SMALL-FINDS].   // 3940 -> 3955 (22 Dec 26, chat 511 - merged only on his "merge live"): a tripwire (D141) - [QCARD-BIG-BUTTONS], [SANS-EDGE-OVER-FOOT] and [AGREED-DESIGN-SEARCH] with their priority lines, open work.   // 3930 -> 3940 (20 Dec 26, chat 481 - merged only on his "merge live"): a tripwire (D141) - [BELL-KEYS-INTO-LIST] and its priority line, open work.   // 3910 -> 3930 (20 Dec 26, chat 482 - merged only on his "merge live"): a tripwire (D141) - [DOCS-GUARD-REQUIRED] and the lighter download's leftovers, all open work; 3,916 lines.   // 3900 -> 3910 (18 Dec 26, chat 472 - merged only on his "merge live"): a tripwire (D141) - his D3090's open item [TEST-WEAKEN-GUARD] and its priority line brought from pull request 880 ([BRANCH-ONLY-RULINGS] (2)), with his call of 18 Dec on that item; 3,906 lines; every line open work.   // 3830 -> 3900 (18 Dec 26, chat 472 - merged only on his "merge live"): a tripwire (D141) - `main` stood at 3,877 lines, 47 over, after code merges while the size check was deferred (D29), so no notes-only change could pass; this branch brings the new kinds of leave's open item [LW-LEAVE-KINDS] and its priority line from claude/lw-leave-types-246-7dcc8b ([BRANCH-ONLY-RULINGS] (1)), 3,898 lines; every line open work as far as this chat could judge.   // 3820 -> 3830 (16 Dec 26, chat 443 - merged only on his "merge live", with [RECORDS-MERGE-SAME-ADD]'s fix): a tripwire (D141) - the fix's reads file one open item, [RECORDS-MERGE-READS-443], and its priority line: 3,824 lines; [RECORDS-MERGE-SAME-ADD] itself leaves for the archive once the fix is live, every other line open work.   // 3805 -> 3820 (15 Dec 26, the unhobble-audit chat): a tripwire (D141) - his D4053-D4066 add one new item and notes on two open ones; 3,817 lines.   // 3800 -> 3805 (13 Dec 26, chat 383 - merged only on his "merge live"): a tripwire (D141) - pull request 967, a code change, left main at 3,809 (D29: it could not trim); this close archives the one finished item, [WALK-TRIAL-2] (live, pull request 967), 3,802 lines, every other line open work as far as this chat could judge.   // 3780 -> 3800 (12 Dec 26, chat 375): a tripwire (D141) - pull request 952, a code change, left main at 3811 (D29: it could not trim); its close archived [CHECKS-ON-GITHUB] and [PROBES-ADAPTED-RED] and filed two open items found by its reads, [CHECKS-TIDY] and [SECRETS-OCTOPUS-MERGE], which belong here.   // 3770 -> 3780 (12 Dec 26, chat 363): a tripwire (D141) - the new item [ASTRA-BLIND-TEST] (his D3940) and its priority line put the file 5 lines over; both belong here.   // 3700 -> 3770 (11 Dec 26, chat 361 - merged only on his "merge live", with [DRAFT-COUNT-HANDOVER]'s build): a tripwire (D141) - `main` stood at 3,759 lines, 59 over, after code merges while the size check was deferred (D29), so no notes-only change could pass; this branch adds one line to [DRAFT-COUNT-HANDOVER] (his D3495's words and the build's full list of places holding the old ones), 3,760; every line open work as far as this chat could judge. 3680 -> 3700 (11 Dec 26, chat 348 - merged only on his "merge live"): a tripwire (D141) - `main` stood at 3,695 lines, 15 over, after code merges while the size check was deferred (D29), so no notes-only change could pass; this branch archives the one finished item, [CI-SPEED] (live, pull request 946), and files its open leftover, [MAIN-REPEAT-RUN]: 3,694 lines, every other line open work as far as this chat could judge. 3675 -> 3680 (10 Dec 26, chat 335): a tripwire (D141) - [FILE-MAP-ROWS-OWED] filed (172 files owed their map row), no finished item left to move out. 3660 -> 3675 (10 Dec 26, chat 333 - merged only on his "merge live"): a tripwire (D141) - his D3475 files [HOW-WE-WORK-SHORTEN] and D201 files [MODEL-RULES-RIPPLE], and his D3477 files [AGENTS-NOT-FOR-CLAUDE]: three items and their three priority lines, the backlog their only home;   // 3655 -> 3660 (8 Dec 26, chat 322 - merged only on his "merge live" of pull request 925): a tripwire (D141) - D3434 files [PLAN-AHEAD-ACTIVE] again (its only home, a handoff block, had gone) and the fresh reader's finding gives D3244's chains their own item, [RULES-CHAINS-RESTATE], as [RULES-PAGES-TIGHTEN] closes (D3441); a stale priority line ([ROW-NO-TIME-MARK], archived 27 Nov) removed; 3,659 lines, every line open work; 3635 -> 3655 (6 Dec 26, the disk-clean-up chat - merged only on his "merge live"): a tripwire (D141) - his D3374, D3375 and D3376 file three new open items ([WALK-PICS-TO-D], [WALK-LOOK-TRIAL], [GITHUB-SHRINK]) and their priority lines, 3,648 lines; every line open work; 3625 -> 3635 (6 Dec 26, the disk-clean-up chat, pull request 911 - merged only on his "merge live"): a tripwire (D141) - `main` stood at 3,628 lines, 3 over, after pull request 910 merged with code while the size check was deferred (D29), so no notes-only change could pass; this branch adds nothing to it, and nothing there is this chat's to archive; 3615 -> 3625 (5 Dec 26, chat 292 — merged only on his "merge live"): a tripwire (D141) — his D3356 files one new open item, [VERCEL-CATCH-UP], and its priority line, 3,617 lines; every line open work, nothing here this chat's to archive; 3605 -> 3615 (5 Dec 26, coordinator C286 — merged only on his "merge live"): a tripwire (D141) — `main` stood at 3,607, two over, after pull request 896 merged with code, so no notes-only change from any chat could pass; every line open work as far as the coordinator could judge (nothing clearly finished to archive; the owed sweep is a job of its own); 3590 -> 3605 (5 Dec 26, chat A279 — merged only on his "merge live"): a tripwire (D141) — `main` stood at 3,596, six over, when pull request 901 merged; this branch adds one open item, [INSIGHTS-STANDBY-KEY] (his D3309), and its priority line, 7 lines: 3,603; no finished item here is this chat's to archive; 3580 -> 3590 (4 Dec 26, chat 263): a tripwire (D141) — bringing `main` into claude/plan-banner-241 joins this branch's open [PLAN-BANNER-IN-USE] and [BANNER-OLD-FINDS] lines with main's 3,577: 3,583 lines, every line open work; 3560 -> 3580 (4 Dec 26, chat 265 — merged only on his "merge live" of pull request 882): a tripwire (D141) — bringing `main` into claude/docs-pictures-234 joins both sides' 3550 -> 3560 raises, 3,577 lines; every line open work. This branch's: 3550 -> 3560 (4 Dec 26, chat 245): his D3156–D3160 and D3175–D3178 added to [DOC-ONE-BUTTON] and filed [DOC-APPROVE-IN-VIEWER]. Main's: 3550 -> 3560 (3 Dec 26, chat 239 — merged only on his "merge live", with the Traffic fix): a tripwire (D141) — his D3141's [TRAFFIC-FROZEN], a fault found on `main` by the [SEL-JUMP] plan's red team, took it 3 over; every line open work. Before: 3530 -> 3550 (2 Dec 26, chat 227 — merged only on his "merge live"): a tripwire (D141) — `main` stood at 3,536 lines, 6 over, after pull request 875 merged with code while the size check was deferred (D29), so no notes-only change could pass; this branch adds his D3048's [DOC-ONE-BUTTON], 3,543 in all; every line open work. Before: 3520 -> 3530 (1 Dec 26, chat 226): a tripwire (D141) - the five older Leave War faults the night's walk and reads found, filed as one open item; every line open work. 3490 -> 3520 (1 Dec 26, chat 226 — merged only on his "merge live", with the day-window branch): a tripwire (D141) — bringing `main` into the day-window branch joined both sides' open items, 3,514 lines, every line open work; the branch's own earlier raise, 3480 -> 3490 (29 Nov 26, chat 221), for his D2968's [LW-HOURS-BY-LENGTH], met main's same figure. Before on main: 3480 -> 3490 (29 Nov 26, chat 220 — merged only on his "merge live", with the View-only look's branch): a tripwire (D141) — `main` stood at 3,488 lines, 8 over, after pull requests 866 and 867 merged with code; the one finished item, [READINGS-CHECK-NARROW] (live, pull request 866), archived, leaving 3,483, every other line open work. Before: 3460 -> 3480 (28 Nov 26, chat 198 — merged only on his "merge live", with the notes branch): a tripwire (D141) — bringing `main` into `claude/leave-points-notifications-7a2f04` joined both sides' open items ([LW-PERIODS-MANAGE], [COMBINED-INPUT-ROWS] beside [VERCEL-NOT-CHASED], [LW-POSTIN-BALANCE]), 3,464 lines after [LW-DECIDE-LOOK] left; nothing there is finished; 3440 -> 3460 (28 Nov 26, chat 211 — merged only on his "merge live", with the readings-lapse branch): a tripwire (D141) — bringing `main` into `claude/readings-lapse-fix-fdbb3c` joined both sides' new open items (3,458 lines); the one finished item, [OIL-LATER-PASSES-ON] (live, pull request 860), archived; the rest open work. Before: 3340 -> 3440 (27 Nov 26, chat 206 — put to him, merged only on his "merge live"): a tripwire (D141) — the file stood at 3,379 lines on `main`, 39 over, merged with code while the size check was deferred (D29), so no notes-only change could pass; every line open work; the archive pass at the next sweep brings it back down. Before: 3330 -> 3340 (26 Nov 26, chat 200 — put to him, merged only on his "merge live"): a tripwire (D141) — the file stood exactly at 3,330, so the one new open item [LW-POSTIN-BALANCE] (his D2747, D2749, D2810, filed by D201) took it 6 over; every line open work, the last sweep (25 Nov 26) found nothing finished to archive. Before: 3310 -> 3330 (25 Nov 26, chat 183 — put to him, merged only on his "merge live"): a tripwire (D141) — the file stands at 3,323 lines on `main`, 13 over, again merged with code while the size check was deferred (D29: pull requests 845 and 843 — [SHARED-ROW-HELD-LEFTOVERS] and its four added findings, every line open work), so no notes-only change could pass; the sweep of the same morning (below) found nothing more to archive. Before: 3030 -> 3310 (25 Nov 26, chat 176, on his word "Raise"): a tripwire (D141) — the file stood at 3,309 lines; a sweep of all 198 items found only two finished ([WALK-SCRIPT-UTF8], [LW-PO-DAYS-DRAWING], archived), every other item open work, so the archive pass that the two raises below counted on frees nothing more. Before: 2910 -> 3030 (24 Nov 26, the settings health-check chat): a tripwire (D141) — the file stood at 2,982 lines on `main`, 72 over, merged with code while the size check was deferred (D29), so no docs-only change could pass; plus the 31 lines of [TURN-END-CHECK-SLOW], every line open work; the archive pass of the finished items is still owed, then this comes back down. Before: 2830 -> 2910 (22 Nov 26, chat 132): a tripwire (D141) — batch 1 merged (pull request 806) and three new open items ([FABLE-READ-FAULTS], [MSQ-MIDNIGHT-CLOCK], [SCHED-RIGHT-EDGE]); the archive pass of batch 1's finished items is owed at the next handoff, then this comes back down Joined 29 Dec 26 with: 5710 -> 5764 (29 Dec 26, chat 657): a tripwire (D141) - `main` itself stood at 5,760; [DB-LIMITS-TEST]'s own paragraphs, 4 lines, open work. Before: 5667 -> 5704 (28 Dec 
  /* THE RULINGS (owner, D136 + D137, 24 Sep 26). They are MEANT to grow, so each ceiling is its target,
     and a rulings file is NEVER trimmed to fit: at a ceiling, archive what is replaced or spent
     (DECISIONS.md, step 2) and then RAISE the ceiling here, with the reason. DECISIONS.md is now only
     the front door and the map (was 150 with every row in it). How we work loads in EVERY session, so
     it is tier 0; each other area loads only when a file in that area is read, so it is tier 2. Set
     24 Sep 26 at roughly two to three times each file's size on the day it was split — "increase the
     budget to be safe". DECISIONS-ARCHIVE.md has no ceiling: searched, never loaded. */
  /* 80 -> 90, 28 Sep 26 (owner, D390): the recording steps now say where a full row and its short line go, and how a
     merge across the slim-down runs — live rules every chat that records a ruling follows (D141: the ceiling rises
     with its reason). */
  /* DECISIONS.md 90 -> 92 (13 Oct 26, D802): the map gained ONE row - the Inputs pages' own rulings file - and that
     row belongs there (D141: a line needed where it sits). Two lines of room, not a target. */
  /* DECISIONS.md 92 -> 95 (27 Oct 26, the skill-notes review): three lines in the recording steps — the one command that
     finds the highest ruling number on every branch (observation 670); the file holds the steps every chat follows, so
     the line goes where the step is. Room, not a target. */
  /* DECISIONS.md 96 -> 110 (7 Nov 26, D1735 — the rules diet, plan §3): the steps for an area converted to a page, beside
     the three for an area still in short lines — both routes stand until the last area converts, and this file holds the
     steps every chat follows. Room, not a target; the paragraph leaves when the last area converts. */
  /* DECISIONS.md 110 -> 120 (25 Nov 26, chat 173, his D2610, [READINGS-LAPSE-FIX] plan C1): "A reading" — the one place
     the rule is stated, beside the recording steps every role already comes here for; every pointer names it. Room,
     not a target (D141). */
  /* 120 -> 140 (4 Dec 26, chat 258 — merged only on his "merge live"): the recording steps gained his D3241, D3243 (the
     paragraph "A look-only design choice", 13 lines) and D3244 (step 2 states restating whole as the usual way, 5 lines) —
     the head of this file is those steps' one full home; the always-loaded rule files only point to it */
  /* 140 -> 152 (8 Dec 26, chat 318 — merged only on his "merge live"): the recording steps gained his D3380, D3393 (the
     paragraph "A ruling held by tests", 12 lines), the same shape as the look-only paragraph above — its one full home;
     record-decisions.md only points to it. Room, not a target (D141). */
  ['DECISIONS.md',                       1,  152],   // 95 -> 96 (1 Nov 26, D1554): the map gained ONE row - the screen-design rulings' own area file
]
/* THE AREA RULINGS FILES — a tripwire in UTF-8 BYTES of the whole file, frontmatter and every section included (owner,
   D390 narrowing D141, 28 Sep 26): since each ruling became ONE short line, a line count cannot see a file growing
   (Astra's red team). EVERY file under .claude/rules/decisions/ must have a row here — the gate fails one that has
   none, path-scoped or not. Crossing a tripwire means SPLIT THE AREA (a new area file, paths, map row and full-text
   file, with `backlog-archive.mjs --rulings --move-rows`) or raise it here with its reason — never trim a ruling (D136).
   The full-text files under .claude/decisions-full/ have none: searched, never loaded. Same row shape as FILES, so the
   ceiling-moved-with-code check reads these too. Set 28 Sep 26 at what each held after the conversion (How we work
   11.6k bytes, People & accounts 13.7k, scheduler 47.0k — most of it the settled notes and architecture, not rows —
   OIL 7.0k, Leave War 24.2k, Tracker 13.1k) plus room for about thirty more rulings each. */
/* How we work 18000 → 22000 (3 Oct 26, with D491–D492): the thirty rulings of room were used in five days (D453–D492
   are nearly all general rulings — the order to the database, the reviewers, the allowance). No row here is replaced
   or spent yet (D484 and D492 are spent only after the 5 Oct 26 reset — archive them then), and a ruling is never
   trimmed (D136), so the tripwire rises (D390). */
/* How we work 22000 -> 26000, the scheduler 69000 -> 100000, the Leave War 32000 -> 37000 (10 Oct 26, the documents
   tidy-up after pull request #488 went live): the Inputs / SANS calendar job and the Inputs pages' work added about 120
   rulings in four days (D617-D733), all carried over their markers through code changes (D29). No ruling is trimmed
   (D136); the rows that are spent or replaced are still to be marked and archived - OUTSTANDING.md
   [RULINGS-SPENT-PASS]. The scheduler's new marker IS the size D611 named for looking again at splitting that file
   (about 100,000 bytes): crossing it means the question goes back to him, never a further raise. */
const RULING_BYTES = [
  /* how-we-work 26000 -> 28000 (12 Oct 26): the file crossed the marker with D774 and D775 (26,999 bytes with one row
     still whole) - fifteen rulings on how the one-rule job is run and reviewed (D752-D766) and two on the order of work
     since. None is spent or replaced, and a ruling is never trimmed (D136). The spent one-off permissions among them
     (D749, D746 - the shared-row job's readers) are for the next rulings pass to mark and archive, not for this number. */
  /* how-we-work 28000 -> 30000 (13 Oct 26): the file crossed the marker (28,480 bytes) when the night's rulings on how
     the run itself is worked (D799) and where the Inputs pages' rulings live (D802) met the skill-notes review's
     (D794, D810, D811) and D785-D790. None is trimmed (D136). The one-off permissions among them that are now spent
     (the skill-notes review's, the one-rule and shared-row jobs' readers) are for the rulings pass to mark and archive -
     OUTSTANDING.md [RULINGS-SPENT-PASS] - which is what brings this file back down, not this number. */
  /* how-we-work 30000 -> 32000 (13 Oct 26, late): the file stood at 29,812 bytes and crossed the marker with D835 - his
     direction that the writing guide, once approved, is adopted for how the agent writes to him too. A general ruling
     every chat must carry; none is trimmed (D136). The spent one-off permissions still wait for [RULINGS-SPENT-PASS],
     which is what brings this file down. */
  /* how-we-work 32000 -> 34000 (15 Oct 26): 32,994 bytes with D856-D859 (the unattended night of 14 Oct) and D864 (one
     pull request for the night's work) - all live; none is trimmed (D136). [RULINGS-SPENT-PASS] still brings it down. */
  /* how-we-work 34000 -> 36000 (15 Oct 26): 34,520 bytes with D867-D869 (the overnight command: his correction of its
     shape, when to compact, his approval) - all live; none is trimmed (D136). [RULINGS-SPENT-PASS] still brings it down. */
  /* how-we-work 36000 -> 38000 (15 Oct 26, later): 36,502 bytes with D876-D878 (the guide's one mark, the board's glows,
     the compaction notes) and D880 (the guide's "a ring never glows") - all live; none is trimmed (D136).
     [RULINGS-SPENT-PASS] still brings it down (D856-D858, D864, D875 read as spent permissions once checked row by row). */
  /* how-we-work 38000 -> 39500 (15 Oct 26, night): 38,287 bytes with D894 and D895 (the design guide's two drag rules, his
     word and his approval of the wording) - live; none is trimmed (D136). [RULINGS-SPENT-PASS] still brings it down. */
  /* how-we-work 39500 -> 42000 (16 Oct 26, the documents tidy after pull request 519): 40,313 bytes with D902-D906, D926 and
     D911, D921 (the small-fix checks, the readers, when he is told and shown) - live; none is trimmed (D136).
     [RULINGS-SPENT-PASS] still brings it down. */
  /* how-we-work 42000 -> 44000 (21 Oct 26, round 2 of the consistency look): 42,803 bytes with D1124, D1126, D1127 (the
     consistency look, the top bar to 1599, one search box) and D1086-D1097 - live; none is trimmed (D136).
     [RULINGS-SPENT-PASS] still brings it down. */
  /* how-we-work 44000 -> 46000 (22 Oct 26, the Leave War overhaul's round 17): 44,268 bytes with D1237 (what he should
     look at stands at the top of every mock-up page) - live; none is trimmed (D136). [RULINGS-SPENT-PASS] still brings it down. */
  /* how-we-work 46000 -> 47000 (24 Oct 26, the night records of 21 Oct brought level with main): 46,098 bytes with D1103 and
     D1104 (an overnight run's jobs each in a fresh session, the effort it runs at) - live; none is trimmed (D136).
     [RULINGS-SPENT-PASS] still brings it down. */
  /* how-we-work 47000 -> 49000 (26 Oct 26): 47,311 bytes with D1402 (his "merge live" for the six old pull requests of
     21-23 Oct 26, one at a time) - live, none trimmed (D136). Room, not a target. */
  /* how-we-work 49000 -> 50500 (27 Oct 26, the skill-notes review): 49,667 bytes with D1414-D1418 (its reader, the
     overnight run's 90% stop, a helper per overnight job, a design lesson in his words, the checking guides' lines) after
     D1402, D1403 and D1366 left as spent; D1414, D1418 and D1419 left as spent at the install, 49,144 bytes then. Room, not a target. */
  /* how-we-work 50500 -> 52000 (28 Oct 26, D1478 — an approved drawing is the sole source of any later drawing of it):
     about 50,550 bytes with its line, none trimmed (D136). Room, not a target. */
  /* how-we-work 52000 -> 54000 (29 Oct 26, the closing records of pull request 588): 52,308 bytes with D1494-D1496 (the
     drawing check and a mock-up standardised to the app) and D1507-D1509 (M5b's look), merged with code while the size
     check was deferred (D29); every line live (D136), and what a chat loads is not trimmed without his word (D1262).
     The spent and restated rows are still [RULINGS-SPENT-PASS]'s. Room, not a target. */
  /* how-we-work 54000 -> 56000 (31 Oct 26, the records of the night of 31 Oct): 54,231 bytes with D1530-D1533 (the SWiFT
     kit set aside in part, React Doctor's permissions, the M365 hosting trial before the database step); D1531 stays live
     (its "nothing fixed without his word" and "not added to the project's tools" still hold), every line live (D136), and
     what a chat loads is not trimmed without his word (D1262). Room, not a target. */
  /* how-we-work 56000 -> 58000 (31 Oct 26, [LW-HELD-DAY-ADD]'s branch): 56,324 bytes on main with D1534-D1551 (the React
     Doctor clean-up, strict checking, the secrets scan required, the M365 platform flags), merged over the marker; every
     line live (D136), not trimmed without his word (D1262). Room, not a target. */
  /* how-we-work 58000 -> 56000 (1 Nov 26, [START-LOAD-TRIM], owner D1554): 56,481 bytes down to about 50,800 - three
     rulings a later one restates in full archived (D1103, D1133, D1507 - D971, each read by a fresh reader) and nineteen
     screen-design rulings moved whole to their own area (design.md). Set about a tenth above - a tripwire, not a target. */
  /* how-we-work 57000 -> 59000 (7 Nov 26, claude/rules-diet-plan): 57,787 bytes with D1735-D1738 (his approval of the rules
     diet's plan v3, and seven change tails it put on older rows). A rulings file is never trimmed (D136); the diet's step 4
     turns this file into a page of about 17,500 bytes (D1735), and its tripwire is reset then. */
  /* how-we-work 59000 -> 61000 (7 Nov 26, claude/merge-at-once): 59,493 bytes with D1741-D1744 (the start-size item closed, merging at once on his word, both allowances used up by Monday, chats numbered); the rules diet's step 4 rewrites this file as a page (D1735), so raised, not split; a rulings file is never trimmed (D136) */
  /* how-we-work 61000 -> 25000 (7 Nov 26, claude/rules-diet-step-4-7b92cb, owner D1735): the rules diet's step 4 turned
     the file into a page of how it works now - 21,430 bytes, every live general ruling stated on it or in the five
     always-loaded rule files, ten spent permissions archived. Reset about a sixth above, room for the next rulings - a
     tripwire, not a target (D141). Raised 25000 -> 36000 the same night: the step's account by requirement found 66
     gaps, parts of rulings the first page had dropped or narrowed, and restoring them took it to 31,022 bytes (D138). */
  /* how-we-work 36000 -> 38000 (8 Nov 26, claude/merge-one-at-a-time): 36,091 bytes once main was brought in with D1746 and
     D1747 stated on the page (the pictures round's night, the step-4 line pointing at the merge lock's steps); live
     rulings every chat reads, none spent or replaced - a rulings file is never trimmed (D136). */
  ['.claude/rules/decisions/how-we-work.md', 0, null],   // its figure stands in raptor-port/docs/how-we-work-room.md, with the guide's sections (his D4502, 24 Dec 26); how it grew before: git log
  ['.claude/rules/decisions/people-accounts.md', 2, 71717],   // 71582 -> 71717 (2 Jan 27, chat 733): his D3601, named to him - D4993 cited beside D4992, nothing trimmed; 71360 -> 71582 (2 Jan 27, chat 732): his D3601, named to him - main brought in, both sides' lines, D4942's, D4980's, D4991's and D4992's; 71310 -> 71360 (1 Jan 27, chat 723): his D3601, named to him - D4980 on the line of ✕ and Escape; 71128 -> 71310 (1 Jan 27, chat 716, main brought in): his D3601, named to him - D4942's line and D4960's on one page; 71055 -> 71128 (1 Jan 27, chat 713): his D3601, named to him - D4960's line says who is white in Copy to… and the marking window; 70997 -> 71055 (1 Jan 27, chat 713): his D3601, named to him - D4960's line says the puck on the Students card fades; 70893 -> 70997 (1 Jan 27, chat 713): his D3601, named to him - D4960's line whole, and its number cited beside D4611 on seven lines; 70886 -> 70893 (31 Dec 26, chat 686): his D3601, named to him - D4870 cited beside D4597 on one line; 70719 -> 70886 (30 Dec 26, chat 667): his D3601, named to him - D4812's line in place of D4811's; 70623 -> 70719 (30 Dec 26, chat 667): his D3601, named to him - D4811's line in place of D4810's; 70305 -> 70623 (30 Dec 26, chat 663): his D3601, named to him - the join of chat 661's one new line, D4810, with chat 657's; 67881 -> 70305 (29 Dec 26, chat 657): his D3601, named to him - D4803, D4804, D4534 and D4604 from the database limits test's branch, D1653's line replaced; 67867 -> 67881 (29 Dec 26, chat 644): his D3601, named to him - the join of D4723 with chat 624's D4669 and chat 647's lines; 67786 -> 67867 (28 Dec 26, chat 644): his D3601, named to him - one new line, D4723; 67542 -> 67786 (28 Dec 26, chat 644): his D3601, named to him - the join of D4720 with chat 621's D4661; 66963 -> 67542 (28 Dec 26, chat 632): his D3601, named to him - one new line, D4720; 66857 -> 66963 (28 Dec 26, chat 622): his D3601, named to him - D4639 on its lines; 66590 -> 66857 (28 Dec 26, chat 617): his D3601, named to him - D4637 on six lines; 66333 -> 66590 (27 Dec 26, chat 614): his D3601, named to him - D4636 on four lines; 66121 -> 66333 (27 Dec 26, chat 603): his D3601, named to him - one new line, D4614; 65664 -> 66121 (26 Dec 26, chat 599): his D3601, named to him - D4611 on six lines; 65309 -> 65664 (26 Dec 26, chat 599): his D3601, named to him - one new line, D4610; 63100 -> 65309 (26 Dec 26, chat 599): his D3601, named to him - four new lines (D4590 to D4593) and D4590 cited beside D4249 on 14; 63000 -> 63100 (24 Dec 26, chat 570): his D3601, named to him - D4512 in place of D4418, wider, and D4513 cited beside D2194; 62700 -> 63000 (23 Dec 26, chat 561): his D3601, named to him - D4480 on 16 lines; 61800 -> 62700 (23 Dec 26, chat 550): his D3601, named to him - the join with the faults branch, both sides' lines; 61550 -> 61800 (23 Dec 26, chat 550): his D3601, named to him - D4439 in place of D3164; 61450 -> 61550 (23 Dec 26, chat 546): his D3601, named to him - D4432's pointer; 60800 -> 61450 (23 Dec 26, chat 530): his D3601, named to him - main's lines of D4420 and D4421 joined; 61400 bytes. 60500 -> 60800 (23 Dec 26, chat 530): his D3601, named to him - D4418 stated. 60400 -> 60500 (22 Dec 26, chat 512): his D3601, named to him - Model C's citations joined to this branch's lines; 60406 bytes. 60000 -> 60400 (21 Dec 26, chat 505): his D3601, named to him - D4331's line; 60349 bytes. 59200 -> 60000 (20 Dec 26, chat 496): his D3601, named to him - the bring-in of main joins both sides' lines; 59956 bytes. This branch: 56100 -> 59200 (19 Dec 26, chat 483): his D3601, named to him - D4247-D4253 on the page. 54850 -> 56100 (17 Dec 26, chat 457): his D3601, named to him - the tripwire brought level with the hard limit chat 452 set for his D4217, D4218, D4221, D4222 (D1932: the two agree); 56037 bytes after the guard branch's bring-in. 54600 -> 54850 (16 Dec 26, chat 447): his D3601, named to him - the bring-in of main joins this branch's D4183 line with main's lines; 54836 bytes. 54200 -> 54600 (13 Dec 26, chat 376): his D3601, for D4005's line and its cites; 54000 -> 54200(11 Dec 26, chat 359): his D3601, for D3612's words on the Squadrons line (his answers to D3609's readings, a fresh Fable's line); named to him; 54051 bytes.   // 53800 -> 54000 (11 Dec 26, chat 356): his D3601, for D3609's line (his Squadrons ask, a fresh Fable's words); named to him; 53910 bytes.   // 53500 -> 53800 (11 Dec 26, chat 344): his D3601, for D3607's line (the readings he confirmed); named to him; 53719 bytes.   // 53300 -> 53500 (11 Dec 26, chat 344): his D3601, for D3604's clause on the filter line; named to him; 53437 bytes.   // 53000 -> 53300 (11 Dec 26, chat 344's helper, before joining claude/squadron-switch-filter-clear-0b5a3c with the batch at 3795ae026): his D3601, the page's line of D3316-D3318 (every page's filter and search clear at a change of squadron) joined with the bell section's, 53,224 bytes joined. Before: 51800 -> 53000 (11 Dec 26, chat 344's night helper: the bell section ([MSQ-S3-BELL]) joined into the batch, both sides' lines joined, 52,594 bytes, with room for D3360's line rewritten as built; raised without asking him, his D3600, which restates D2148 in full). The batch's own, before the join: 51600 -> 51800 (8 Dec 26, chat 325: his D3446 and D3491; his standing word D2148, named to him; 51660 bytes). Before: 51300 -> 51600 (8 Dec 26, chat 323: his D3442, card 154's seventeen readings, one line; his standing word D2148, named to him; 51,514 bytes). Before: 51100 -> 51300 (8 Dec 26, chat 321: his D3436, cards 148 A and 152 A, on the Logout line; his standing word D2148, named to him; 51,187 bytes). Before: 50700 -> 51100 (7 Dec 26, chat 308: his D3413, round two of the discard question's answers, and its citation on the 18 lines stating the rulings it changes; his standing word D2148, named to him; 51,066 bytes); 50400 -> 50700 (6 Dec 26, chat A300: his D3368, the three answered readings of D2825, D2148, named to him); 50100 -> 50400 (5 Dec 26, chat A297: his D3613, round one of the discard question's answers, and its citation on the lines stating D3349; his standing word D2148, named to him; 50,352 bytes); 49500 -> 50100 (5 Dec 26, chat A285, the batch brought in: his D3349 and D3350 on the guard rail's question and Fable's role, beside A288's D3340-D3342; both sides' lines together 50,048 bytes; his standing D2148). Before: 49200 -> 49500 (5 Dec 26, chat A288, D3340-D3342 - his answers to cards 113-115, his standing D2148; the new lines tightened first). Before: 49000 -> 49200 (5 Dec 26, chat A283, D3337 and D3338 - his answers to cards 110 and 111, his standing D2148; 49,147 bytes). Before: 48100 -> 49000 (5 Dec 26, coordinator C280, D3323-D3331 - his answers to the night questions page 90-110, his standing D2148; 48,865 bytes). Before: 47600 -> 48100 (5 Dec 26, chat 248, D3304, D3305, D3226 - card answers of round 4, his standing D2148; 48,005 bytes). Before: 47100 -> 47600 (3 Dec 26, chat 238, D3164-D3170, D3222 - U6's round-3 cards and the posting guard, his standing D2148; 47,583 bytes). Before: 46700 -> 47100 (3 Dec 26, chat 235, D3161, D3302, D3303, D3128 - U6's cards, his standing D2148). Before: 45900 -> 46700 (2 Dec 26, chat 232, D3097-D3104, his standing D2148). Before: 45300 -> 45900 (1 Dec 26, chat 230, D3082-D3086, his standing D2148). Before: 45000 -> 45300 (1 Dec 26, chat 230, D3081, his standing D2148). Before: 44600 -> 45000 (1 Dec 26, chat 227, D3004-D3007, his standing D2148). Before: 44050 -> 44600 (30 Nov 26, chat 224, D3092-D3095, his standing D2148). Before: 43750 -> 44050 (30 Nov 26, chat 223, D2990, his standing D2148). Before: 43350 -> 43750 (29 Nov 26, chat 218, D2960-D2962, his standing D2148). Before: 43100 -> 43350 (29 Nov 26, A217, D2955, his standing D2148). Before: 43000 -> 43100 (29 Nov 26, A217, D2952, his standing D2148). Before: 42800 -> 43000 (28 Nov 26, A216, D2910, D2911, his standing D2148). Before: 42300 -> 42800 (28 Nov 26, C214, D2907, D2908, his standing D2148). Before: 41900 -> 42300 (28 Nov 26, C210, D2899, D2900, D2902, D2903, his standing D2148). Before: 41700 -> 41900 (27 Nov 26, chat 206, D2845-D2847, his standing D2148). Before: 41400 -> 41700 (27 Nov 26, chat 206): his standing word (D2148), for D2834-D2838 (open records at a move; his answers to 31-34); 41100 -> 41400 (27 Nov 26, chat 206): his standing word (D2148), for D2821 (his answer to the questions page's 26); 40900 -> 41100 (27 Nov 26, chat 206): his standing word (D2148), for D2816-D2817 (his answer to the questions page's 22); 40800 -> 40900 (26 Nov 26, chat 206): his standing word (D2148), for D2813-D2814 (his answers to the questions page's 19-20); 40400 -> 40800 (26 Nov 26, chat 202): his standing word (D2148), for D2806-D2808 (his answers to the questions page's 13-15); 40000 -> 40400 (26 Nov 26, chat 193): his standing word (D2148), for D2740-D2742 (the five Leave War windows at a pick, the SANS settings note, the save's give-up filed); 39800 -> 40000 (26 Nov 26, chat 191): his standing word (D2148), for D2729-D2731 (his go for sections 1-3); 39700 -> 39800 (26 Nov 26, chat 191): his standing word (D2148), for D2726 (never two add buttons at once); 38900 -> 39700 (26 Nov 26, chat 190): his standing word (D2148), for D2652, D2654, D2655 (round 6 answered) and D2653 cited, the narrowed rulings' lines citing them; 38800 -> 38900 (26 Nov 26, chat 188): his standing word (D2148), for D2651 (a jump to each heading on Admin → Users); 38650 -> 38800 (26 Nov 26, chat 188): his standing word (D2148), for D2650 (Admin → Users' order and folding groups); 38550 -> 38650 (26 Nov 26, chat 188): his standing word (D2148), for D2649 (no closeness warning on Display); 38450 -> 38550 (26 Nov 26, chat 188): his standing word (D2148), for D2647 (one search at the top of Admin → Users); 38300 -> 38450 (26 Nov 26, chat 188): his standing word (D2148), for D2646 (the sign-off boxes and "+ Input" keep the browser's own list); 38150 -> 38300 (26 Nov 26, chat 187): his standing word (D2148), for D2642 and D2643 (the phone fade after the menu; Incoming and Outgoing); 38000 -> 38150 (26 Nov 26, chat 187): his standing word (D2148), for D2640 and D2641 (Display grows; Admin → Users across squadrons); 37850 -> 38000 (26 Nov 26, chat 187): his standing word (D2148), for D2639 (each admin's own squadron colours on Admin → Display); 37650 -> 37850 (26 Nov 26, chat 187): his standing word (D2148), for D2638 (the bell's number in its squadron's colour; D2638 cited on the four lines that cite D2628); 37400 -> 37650 (25 Nov 26, chat 176, main brought in): his standing word (D2148) — main raised this page 28600 -> 28800 for D2345 (the one-door line's dated posting) while this branch raised it to 37400 for its own rulings; the two sides' lines together are 37611 bytes, main's D2345 clause joined to this branch's D2634 on the one-door line; no rule dropped; 37250 -> 37400 (25 Nov 26, chat 175): his standing word (D2148), for D2635 and D2636; 37050 -> 37250 (25 Nov 26, chat 175): his standing word (D2148), for D2634 (postings on Admin → Users too, D2634 cited on ten lines); 36950 -> 37050 (25 Nov 26, chat 175): his standing word (D2148), for D2633 ("It's him" waits for the Transfer step); 36650 -> 36950 (25 Nov 26, chat 175): his standing word (D2148), for D2632 (another squadron's archived callsign); 36550 -> 36650 (25 Nov 26, chat 175): his standing word (D2148), for D2631 (a master admin's own squadron open in "All squadrons"); 36400 -> 36550 (25 Nov 26, chat 175): his standing word (D2148), for D2630 (examples consider more than two squadrons); 36100 -> 36400 (25 Nov 26, chat 175): his standing word (D2148), for D2629 (other squadrons folded on Admin → Users); 35300 -> 36100 (25 Nov 26, chat 175): his standing word (D2148), for D2628 (group C of the guard rail's questions); 34200 -> 35300 (25 Nov 26, chat 175): his standing word (D2148), for D2627 (group A of the guard rail's questions, three lines); 33800 -> 34200 (25 Nov 26, chat 175): his standing word (D2148), for D2625 and D2626 (D2626 cited on seven lines that name D2199 or D2201); 33700 -> 33800 (25 Nov 26, chat 175): his standing word (D2148), for D2623; 33500 -> 33700 (25 Nov 26, chat 175): his standing word (D2148), for D2622; 33300 -> 33500 (25 Nov 26, chat 175): his standing word (D2148), for D2621; 32900 -> 33300 (25 Nov 26, chat 175): his standing word (D2148), for D2598, D2599, D2620; 32700 -> 32900 (25 Nov 26, chat 175): his standing word (D2148), for D2596 and D2597 (windows that only show things close themselves at a pick); 32000 -> 32700 (24 Nov 26, chat 166): his standing word (D2148), for D2590-D2595; 31800 -> 32000 (24 Nov 26, chat 162): his standing word (D2148), for D2405; 31600 -> 31800 (24 Nov 26, chat 162): his standing word (D2148), for D2402 and D2403; 31450 -> 31600 (24 Nov 26, chat 153): his standing word (D2148), for D2400 and D2401; 31300 -> 31450 (24 Nov 26, chat 151): his standing word (D2148), for D2395 and D2396 (the Tracker follows the pick; the questions (b)-(p) as recommended); 31200 -> 31300 (23 Nov 26, chat 151): his standing word (D2148), for D2389 (the member-view band's words on a held window); 31100 -> 31200 (23 Nov 26, chat 151): his standing word (D2148), for D2387 (a View holder sees another squadron's medical inputs in full on its View-only Sched); 31000 -> 31100 (23 Nov 26, chat 150): his standing word (D2148), for D2383 and D2384 (the access line under the ☰ menu's TALON mark; version D built as drawn); 30900 -> 31000 (23 Nov 26, chat 149): his standing word (D2148), for D2382 (the ☰ menu's TALON mark as the squadron drop-down); 30800 -> 30900 (23 Nov 26, chat 149): his standing word (D2148), for D2381 (a View holder offered only View-only Sched and Help); 28600 -> 30800 (22 Nov 26, chat 148, main brought in into claude/msq-b1-screens-135): this branch's own raises 27900 -> 30100 (chats 137 and 139, his standing word D2148, for D2303-D2311 and D2317-D2326) added on top of main's 28600; 28150 -> 28600 (22 Nov 26, chat 140): his standing word (D2148), for D2327 (his answer on the SANS tick put back, how SANS ends, what goes by today); 27900 -> 28150 (22 Nov 26, chat 139): his standing word (D2148), for D2313 (SANS from its date on every screen); 27650 -> 27900 (22 Nov 26, chat 132): his standing word (D2148), for D2270 (Admin → Users' filter row and "All squadrons"); 27100 -> 27650 (22 Nov 26, chat 132): his standing word (D2148), for D2261, D2265, D2266 (his answers on a man's move and the re-link); 26950 -> 27100 (21 Nov 26, chat 131): his standing word (D2148), for D2260 (a master admin never made a member while he holds the mark); 26750 -> 26950 (21 Nov 26, chat 129): his standing word (D2148), for D2253 (a Plan holder's or master admin's member view). 26450 -> 26750 (21 Nov 26, chat 129): his standing word (D2148), for D2252 (View never reaches another squadron's own pages). 26100 -> 26450 (21 Nov 26, chat 128): his standing word (D2148), for D2250 (an admin of his own squadron makes a Plan holder a member) and D2251 (a person told when his account status changes). 25650 -> 26100 (21 Nov 26, chat 128): his standing word (D2148), for D2248 and D2249 (making a Plan holder a member; nobody moves himself). 25400 -> 25650 (21 Nov 26, chat 128): his standing word (D2148), for D2247 (a Plan holder never counts as a squadron's last admin while it has one of its own). 25000 -> 25400 (21 Nov 26, chat 127): his standing word (D2148), for D2245 and D2246 (Plan holders in the sign-off boxes; the last-admin words for one who cannot fix it). 24650 -> 25000 (20 Nov 26, chat 125): his standing word (D2148), for D2243 (his answers on a man's move). 24450 -> 24650 (20 Nov 26, chat 125): his standing word (D2148), for D2239-D2242 (guest view removed, master admin, Plan holders named, the Plan audit). 24300 -> 24450 (19 Nov 26, chat 116): his standing word (D2148), for D2225, a filer who never moved. 24100 -> 24300 (19 Nov 26, chat 111): his standing word (D2148), for D2222 and D2223. 23600 -> 24100 (19 Nov 26, chat 110): his standing word (D2148), for D2217, D2218, D2221. 23350 -> 23600 (19 Nov 26, chat 109): his standing word (D2148), for D2215, D2216. 23150 -> 23350 (19 Nov 26, chat 109): his standing word (D2148), for D2214.23050 -> 23150 (19 Nov 26, chat 109): his standing word (D2148), for D2211, the Plan line's words. 22950 -> 23050 (18 Nov 26, chat 108): his standing word (D2148), for D2205, the master's account and the held sign-in. 22850 -> 22950 (18 Nov 26, chat 108): his standing word (D2148), for D2203, rights cleared on a move. 22700 -> 22850 (18 Nov 26, chat 108): his standing word (D2148), for D2202, a planner's bell. 22500 -> 22700 (18 Nov 26, chat 108): his standing word (D2148), for D2200, each person's own notifications. 22150 -> 22500 (18 Nov 26, chat 108): his standing word (D2148), for D2199, the per-person edit of another squadron. 21800 -> 22150 (18 Nov 26, chat 108): his standing word (D2148), for D2197 and D2198, the master admin's pages and bell. 21600 -> 21800 (18 Nov 26, chat 108): his standing word (D2148), for D2192, admins of their own squadron only. 21200 -> 21600 (17 Nov 26, chat 106): his standing word (D2148), for D2191, the batch-1 access ruling. 21160 -> 21200 (17 Nov 26, chat 103): his standing word to raise a page for new features' rulings (D2148), D2165 cited on two lines. 8 Nov 26, D1932: set to the one-line list's size the page replaced (97eaa5251) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 22000: the rules diet's step 5a made it a page (D1735); the account by requirement put back 35 gaps of rulings the short lines had cut and merged 10 doubled ones, and the two blind reads 15 more, the Inputs pages' and the scheduler's later rulings among them (50,466 bytes); a ruling is never cut to fit (D141), a tenth above again The bell branch's own, before the join: 50500 -> 51000 (7 Dec 26, chat 305, D3400 - his answers to cards 128-136, its line and its citation beside D2652 and D2639 on 15 lines, his standing D2148). Before: 50400 -> 50500 (6 Dec 26, chat 298, D3363 - his answer to card 125, his standing D2148). Before: 50100 -> 50400 (5 Dec 26, chat A296, D3359 and D3360 - his answers to cards 123 and 124, his standing D2148; 50,357 bytes). Before: 49500 -> 50100 (5 Dec 26, chat A285, the batch brought in: his D3349 and D3350 on the guard rail's question and Fable's role, beside A288's D3340-D3342; both sides' lines together 50,048 bytes; his standing D2148). Before: 49200 -> 49500 (5 Dec 26, chat A288, D3340-D3342 - his answers to cards 113-115, his standing D2148; the new lines tightened first). Before: 49000 -> 49200 (5 Dec 26, chat A283, D3337 and D3338 - his answers to cards 110 and 111, his standing D2148; 49,147 bytes). Before: 48100 -> 49000 (5 Dec 26, coordinator C280, D3323-D3331 - his answers to the night questions page 90-110, his standing D2148; 48,865 bytes). Before: 47600 -> 48100 (5 Dec 26, chat 248, D3304, D3305, D3226 - card answers of round 4, his standing D2148; 48,005 bytes). Before: 47100 -> 47600 (3 Dec 26, chat 238, D3164-D3170, D3222 - U6's round-3 cards and the posting guard, his standing D2148; 47,583 bytes). Before: 46700 -> 47100 (3 Dec 26, chat 235, D3161, D3302, D3303, D3128 - U6's cards, his standing D2148). Before: 45900 -> 46700 (2 Dec 26, chat 232, D3097-D3104, his standing D2148). Before: 45300 -> 45900 (1 Dec 26, chat 230, D3082-D3086, his standing D2148). Before: 45000 -> 45300 (1 Dec 26, chat 230, D3081, his standing D2148). Before: 44600 -> 45000 (1 Dec 26, chat 227, D3004-D3007, his standing D2148). Before: 44050 -> 44600 (30 Nov 26, chat 224, D3092-D3095, his standing D2148). Before: 43750 -> 44050 (30 Nov 26, chat 223, D2990, his standing D2148). Before: 43350 -> 43750 (29 Nov 26, chat 218, D2960-D2962, his standing D2148). Before: 43100 -> 43350 (29 Nov 26, A217, D2955, his standing D2148). Before: 43000 -> 43100 (29 Nov 26, A217, D2952, his standing D2148). Before: 42800 -> 43000 (28 Nov 26, A216, D2910, D2911, his standing D2148). Before: 42300 -> 42800 (28 Nov 26, C214, D2907, D2908, his standing D2148). Before: 41900 -> 42300 (28 Nov 26, C210, D2899, D2900, D2902, D2903, his standing D2148). Before: 41700 -> 41900 (27 Nov 26, chat 206, D2845-D2847, his standing D2148). Before: 41400 -> 41700 (27 Nov 26, chat 206): his standing word (D2148), for D2834-D2838 (open records at a move; his answers to 31-34); 41100 -> 41400 (27 Nov 26, chat 206): his standing word (D2148), for D2821 (his answer to the questions page's 26); 40900 -> 41100 (27 Nov 26, chat 206): his standing word (D2148), for D2816-D2817 (his answer to the questions page's 22); 40800 -> 40900 (26 Nov 26, chat 206): his standing word (D2148), for D2813-D2814 (his answers to the questions page's 19-20); 40400 -> 40800 (26 Nov 26, chat 202): his standing word (D2148), for D2806-D2808 (his answers to the questions page's 13-15); 40000 -> 40400 (26 Nov 26, chat 193): his standing word (D2148), for D2740-D2742 (the five Leave War windows at a pick, the SANS settings note, the save's give-up filed); 39800 -> 40000 (26 Nov 26, chat 191): his standing word (D2148), for D2729-D2731 (his go for sections 1-3); 39700 -> 39800 (26 Nov 26, chat 191): his standing word (D2148), for D2726 (never two add buttons at once); 38900 -> 39700 (26 Nov 26, chat 190): his standing word (D2148), for D2652, D2654, D2655 (round 6 answered) and D2653 cited, the narrowed rulings' lines citing them; 38800 -> 38900 (26 Nov 26, chat 188): his standing word (D2148), for D2651 (a jump to each heading on Admin → Users); 38650 -> 38800 (26 Nov 26, chat 188): his standing word (D2148), for D2650 (Admin → Users' order and folding groups); 38550 -> 38650 (26 Nov 26, chat 188): his standing word (D2148), for D2649 (no closeness warning on Display); 38450 -> 38550 (26 Nov 26, chat 188): his standing word (D2148), for D2647 (one search at the top of Admin → Users); 38300 -> 38450 (26 Nov 26, chat 188): his standing word (D2148), for D2646 (the sign-off boxes and "+ Input" keep the browser's own list); 38150 -> 38300 (26 Nov 26, chat 187): his standing word (D2148), for D2642 and D2643 (the phone fade after the menu; Incoming and Outgoing); 38000 -> 38150 (26 Nov 26, chat 187): his standing word (D2148), for D2640 and D2641 (Display grows; Admin → Users across squadrons); 37850 -> 38000 (26 Nov 26, chat 187): his standing word (D2148), for D2639 (each admin's own squadron colours on Admin → Display); 37650 -> 37850 (26 Nov 26, chat 187): his standing word (D2148), for D2638 (the bell's number in its squadron's colour; D2638 cited on the four lines that cite D2628); 37400 -> 37650 (25 Nov 26, chat 176, main brought in): his standing word (D2148) — main raised this page 28600 -> 28800 for D2345 (the one-door line's dated posting) while this branch raised it to 37400 for its own rulings; the two sides' lines together are 37611 bytes, main's D2345 clause joined to this branch's D2634 on the one-door line; no rule dropped; 37250 -> 37400 (25 Nov 26, chat 175): his standing word (D2148), for D2635 and D2636; 37050 -> 37250 (25 Nov 26, chat 175): his standing word (D2148), for D2634 (postings on Admin → Users too, D2634 cited on ten lines); 36950 -> 37050 (25 Nov 26, chat 175): his standing word (D2148), for D2633 ("It's him" waits for the Transfer step); 36650 -> 36950 (25 Nov 26, chat 175): his standing word (D2148), for D2632 (another squadron's archived callsign); 36550 -> 36650 (25 Nov 26, chat 175): his standing word (D2148), for D2631 (a master admin's own squadron open in "All squadrons"); 36400 -> 36550 (25 Nov 26, chat 175): his standing word (D2148), for D2630 (examples consider more than two squadrons); 36100 -> 36400 (25 Nov 26, chat 175): his standing word (D2148), for D2629 (other squadrons folded on Admin → Users); 35300 -> 36100 (25 Nov 26, chat 175): his standing word (D2148), for D2628 (group C of the guard rail's questions); 34200 -> 35300 (25 Nov 26, chat 175): his standing word (D2148), for D2627 (group A of the guard rail's questions, three lines); 33800 -> 34200 (25 Nov 26, chat 175): his standing word (D2148), for D2625 and D2626 (D2626 cited on seven lines that name D2199 or D2201); 33700 -> 33800 (25 Nov 26, chat 175): his standing word (D2148), for D2623; 33500 -> 33700 (25 Nov 26, chat 175): his standing word (D2148), for D2622; 33300 -> 33500 (25 Nov 26, chat 175): his standing word (D2148), for D2621; 32900 -> 33300 (25 Nov 26, chat 175): his standing word (D2148), for D2598, D2599, D2620; 32700 -> 32900 (25 Nov 26, chat 175): his standing word (D2148), for D2596 and D2597 (windows that only show things close themselves at a pick); 32000 -> 32700 (24 Nov 26, chat 166): his standing word (D2148), for D2590-D2595; 31800 -> 32000 (24 Nov 26, chat 162): his standing word (D2148), for D2405; 31600 -> 31800 (24 Nov 26, chat 162): his standing word (D2148), for D2402 and D2403; 31450 -> 31600 (24 Nov 26, chat 153): his standing word (D2148), for D2400 and D2401; 31300 -> 31450 (24 Nov 26, chat 151): his standing word (D2148), for D2395 and D2396 (the Tracker follows the pick; the questions (b)-(p) as recommended); 31200 -> 31300 (23 Nov 26, chat 151): his standing word (D2148), for D2389 (the member-view band's words on a held window); 31100 -> 31200 (23 Nov 26, chat 151): his standing word (D2148), for D2387 (a View holder sees another squadron's medical inputs in full on its View-only Sched); 31000 -> 31100 (23 Nov 26, chat 150): his standing word (D2148), for D2383 and D2384 (the access line under the ☰ menu's TALON mark; version D built as drawn); 30900 -> 31000 (23 Nov 26, chat 149): his standing word (D2148), for D2382 (the ☰ menu's TALON mark as the squadron drop-down); 30800 -> 30900 (23 Nov 26, chat 149): his standing word (D2148), for D2381 (a View holder offered only View-only Sched and Help); 28600 -> 30800 (22 Nov 26, chat 148, main brought in into claude/msq-b1-screens-135): this branch's own raises 27900 -> 30100 (chats 137 and 139, his standing word D2148, for D2303-D2311 and D2317-D2326) added on top of main's 28600; 28150 -> 28600 (22 Nov 26, chat 140): his standing word (D2148), for D2327 (his answer on the SANS tick put back, how SANS ends, what goes by today); 27900 -> 28150 (22 Nov 26, chat 139): his standing word (D2148), for D2313 (SANS from its date on every screen); 27650 -> 27900 (22 Nov 26, chat 132): his standing word (D2148), for D2270 (Admin → Users' filter row and "All squadrons"); 27100 -> 27650 (22 Nov 26, chat 132): his standing word (D2148), for D2261, D2265, D2266 (his answers on a man's move and the re-link); 26950 -> 27100 (21 Nov 26, chat 131): his standing word (D2148), for D2260 (a master admin never made a member while he holds the mark); 26750 -> 26950 (21 Nov 26, chat 129): his standing word (D2148), for D2253 (a Plan holder's or master admin's member view). 26450 -> 26750 (21 Nov 26, chat 129): his standing word (D2148), for D2252 (View never reaches another squadron's own pages). 26100 -> 26450 (21 Nov 26, chat 128): his standing word (D2148), for D2250 (an admin of his own squadron makes a Plan holder a member) and D2251 (a person told when his account status changes). 25650 -> 26100 (21 Nov 26, chat 128): his standing word (D2148), for D2248 and D2249 (making a Plan holder a member; nobody moves himself). 25400 -> 25650 (21 Nov 26, chat 128): his standing word (D2148), for D2247 (a Plan holder never counts as a squadron's last admin while it has one of its own). 25000 -> 25400 (21 Nov 26, chat 127): his standing word (D2148), for D2245 and D2246 (Plan holders in the sign-off boxes; the last-admin words for one who cannot fix it). 24650 -> 25000 (20 Nov 26, chat 125): his standing word (D2148), for D2243 (his answers on a man's move). 24450 -> 24650 (20 Nov 26, chat 125): his standing word (D2148), for D2239-D2242 (guest view removed, master admin, Plan holders named, the Plan audit). 24300 -> 24450 (19 Nov 26, chat 116): his standing word (D2148), for D2225, a filer who never moved. 24100 -> 24300 (19 Nov 26, chat 111): his standing word (D2148), for D2222 and D2223. 23600 -> 24100 (19 Nov 26, chat 110): his standing word (D2148), for D2217, D2218, D2221. 23350 -> 23600 (19 Nov 26, chat 109): his standing word (D2148), for D2215, D2216. 23150 -> 23350 (19 Nov 26, chat 109): his standing word (D2148), for D2214.23050 -> 23150 (19 Nov 26, chat 109): his standing word (D2148), for D2211, the Plan line's words. 22950 -> 23050 (18 Nov 26, chat 108): his standing word (D2148), for D2205, the master's account and the held sign-in. 22850 -> 22950 (18 Nov 26, chat 108): his standing word (D2148), for D2203, rights cleared on a move. 22700 -> 22850 (18 Nov 26, chat 108): his standing word (D2148), for D2202, a planner's bell. 22500 -> 22700 (18 Nov 26, chat 108): his standing word (D2148), for D2200, each person's own notifications. 22150 -> 22500 (18 Nov 26, chat 108): his standing word (D2148), for D2199, the per-person edit of another squadron. 21800 -> 22150 (18 Nov 26, chat 108): his standing word (D2148), for D2197 and D2198, the master admin's pages and bell. 21600 -> 21800 (18 Nov 26, chat 108): his standing word (D2148), for D2192, admins of their own squadron only. 21200 -> 21600 (17 Nov 26, chat 106): his standing word (D2148), for D2191, the batch-1 access ruling. 21160 -> 21200 (17 Nov 26, chat 103): his standing word to raise a page for new features' rulings (D2148), D2165 cited on two lines. 8 Nov 26, D1932: set to the one-line list's size the page replaced (97eaa5251) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 22000: the rules diet's step 5a made it a page (D1735); the account by requirement put back 35 gaps of rulings the short lines had cut and merged 10 doubled ones, and the two blind reads 15 more, the Inputs pages' and the scheduler's later rulings among them (50,466 bytes); a ruling is never cut to fit (D141), a tenth above again Main's side: 28800 -> 29900 (19 Dec 26, chat 479): his D3601 - the listings that load this page on the accounts, sign-in and Quals files (D4232); 28600 -> 28800 (23 Nov 26, chat 148): his standing word (D2148), for D2345 (the one-door line's dated posting); 28150 -> 28600 (22 Nov 26, chat 140): his standing word (D2148), for D2327 (his answer on the SANS tick put back, how SANS ends, what goes by today); 27900 -> 28150 (22 Nov 26, chat 139): his standing word (D2148), for D2313 (SANS from its date on every screen); 27650 -> 27900 (22 Nov 26, chat 132): his standing word (D2148), for D2270 (Admin → Users' filter row and "All squadrons"); 27100 -> 27650 (22 Nov 26, chat 132): his standing word (D2148), for D2261, D2265, D2266 (his answers on a man's move and the re-link); 26950 -> 27100 (21 Nov 26, chat 131): his standing word (D2148), for D2260 (a master admin never made a member while he holds the mark); 26750 -> 26950 (21 Nov 26, chat 129): his standing word (D2148), for D2253 (a Plan holder's or master admin's member view). 26450 -> 26750 (21 Nov 26, chat 129): his standing word (D2148), for D2252 (View never reaches another squadron's own pages). 26100 -> 26450 (21 Nov 26, chat 128): his standing word (D2148), for D2250 (an admin of his own squadron makes a Plan holder a member) and D2251 (a person told when his account status changes). 25650 -> 26100 (21 Nov 26, chat 128): his standing word (D2148), for D2248 and D2249 (making a Plan holder a member; nobody moves himself). 25400 -> 25650 (21 Nov 26, chat 128): his standing word (D2148), for D2247 (a Plan holder never counts as a squadron's last admin while it has one of its own). 25000 -> 25400 (21 Nov 26, chat 127): his standing word (D2148), for D2245 and D2246 (Plan holders in the sign-off boxes; the last-admin words for one who cannot fix it). 24650 -> 25000 (20 Nov 26, chat 125): his standing word (D2148), for D2243 (his answers on a man's move). 24450 -> 24650 (20 Nov 26, chat 125): his standing word (D2148), for D2239-D2242 (guest view removed, master admin, Plan holders named, the Plan audit). 24300 -> 24450 (19 Nov 26, chat 116): his standing word (D2148), for D2225, a filer who never moved. 24100 -> 24300 (19 Nov 26, chat 111): his standing word (D2148), for D2222 and D2223. 23600 -> 24100 (19 Nov 26, chat 110): his standing word (D2148), for D2217, D2218, D2221. 23350 -> 23600 (19 Nov 26, chat 109): his standing word (D2148), for D2215, D2216. 23150 -> 23350 (19 Nov 26, chat 109): his standing word (D2148), for D2214.23050 -> 23150 (19 Nov 26, chat 109): his standing word (D2148), for D2211, the Plan line's words. 22950 -> 23050 (18 Nov 26, chat 108): his standing word (D2148), for D2205, the master's account and the held sign-in. 22850 -> 22950 (18 Nov 26, chat 108): his standing word (D2148), for D2203, rights cleared on a move. 22700 -> 22850 (18 Nov 26, chat 108): his standing word (D2148), for D2202, a planner's bell. 22500 -> 22700 (18 Nov 26, chat 108): his standing word (D2148), for D2200, each person's own notifications. 22150 -> 22500 (18 Nov 26, chat 108): his standing word (D2148), for D2199, the per-person edit of another squadron. 21800 -> 22150 (18 Nov 26, chat 108): his standing word (D2148), for D2197 and D2198, the master admin's pages and bell. 21600 -> 21800 (18 Nov 26, chat 108): his standing word (D2148), for D2192, admins of their own squadron only. 21200 -> 21600 (17 Nov 26, chat 106): his standing word (D2148), for D2191, the batch-1 access ruling. 21160 -> 21200 (17 Nov 26, chat 103): his standing word to raise a page for new features' rulings (D2148), D2165 cited on two lines. 8 Nov 26, D1932: set to the one-line list's size the page replaced (97eaa5251) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 22000: the rules diet's step 5a made it a page (D1735); the account by requirement put back 35 gaps of rulings the short lines had cut and merged 10 doubled ones, and the two blind reads 15 more, the Inputs pages' and the scheduler's later rulings among them (50,466 bytes); a ruling is never cut to fit (D141), a tenth above again
  /* scheduler 62000 -> 69000 and Tracker 18000 -> 19000 (7 Oct 26, D609 - the documents pass he ordered): every row
     that was spent or replaced went to the archive first (the scheduler's D515, D549, D556, D559; the Tracker's D190,
     D565); what is left - 161 and 34 rulings, and the scheduler's settled notes - is live, and a ruling is never
     trimmed (D136). Splitting the scheduler's rulings by screen (option 8 of [START-CONTEXT-AUDIT]) was put to him and he
     ruled NO the same day (D611): they stay in one file; this marker is the tripwire that brings the question back
     if the file grows by about half again (about 100,000 bytes). */
  /* scheduler 100000 -> 103000 (11 Oct 26): the file crossed the marker with D753 (100,212 bytes) - the Inputs and SANS
     calendar jobs and the shared row added about 130 rulings in four days. Nothing here is spent or replaced, and a
     ruling is never trimmed (D136). D611's question is therefore DUE and is put to him, not answered by this number:
     keep one file, or give the Inputs pages an area of their own (OUTSTANDING.md [SCHEDULER-RULINGS-SIZE]). The
     3,000 bytes are room for the rulings he makes before he answers - not a new target. */
  /* scheduler 103000 -> 106000 (12 Oct 26): 103,817 bytes with D767-D773 - his answers on the cancelled look, the
     bell's wording and the Inputs export, all live (D772 alone is replaced, and goes to the archive by its mark). His
     question [SCHEDULER-RULINGS-SIZE] is still WITH HIM and still due; this is room until he answers, not a target. */
  /* scheduler 106000 -> 109000 (13 Oct 26): 106,294 bytes with D795-D797 - his answers on the Calendar window on a phone
     and the one date calendar, all live (D795 is narrowed by D796, not replaced). His question [SCHEDULER-RULINGS-SIZE]
     is still WITH HIM and still due - put to him again the same day; this is room until he answers, not a target. */
  /* scheduler 109000 -> 90000, and a NEW area, the Inputs pages, 32000 (13 Oct 26 - owner D802, his answer to
     [SCHEDULER-RULINGS-SIZE]: "the Inputs pages get a rulings file of their own"). 101 rulings moved out of the
     scheduler's file whole, by the script (backlog-archive.mjs --rulings --move-rows), none reworded: the Inputs list
     and calendar, the SANS calendar, the Calendar window, an input's own window and card. The scheduler's file holds
     84,3xx bytes after it (218 rulings, its settled notes and its pointer) and the new file 27,1xx; each marker is set about a tenth above what its file holds - a
     tripwire for the next look, never a number to cut to (D141), and a ruling is never trimmed (D136). */
  /* scheduler 90000 -> 92000 (15 Oct 26): 90,523 bytes with D860 and D866 - his correction of the just-added mark and
     his answers on it, live; none is trimmed (D136). Room for the next rulings, not a target. */
  /* scheduler 92000 -> 96000 (16 Oct 26, the documents tidy after pull request 519): 94,224 bytes with the Logic page's
     rulings (D925, D928-D933, D936) - live; none is trimmed (D136). Still under the size D611 named for putting the
     split back to him (about 100,000 bytes, after D802's split). Room, not a target. */
  /* scheduler 96000 -> 99000 (16 Oct 26, round 1b of the words pass): 96,097 bytes with D945 and D947 - his rulings on
     the input's Reject button and round 1b's answers, live; none is trimmed (D136). The next rise meets D611's ~100,000
     bytes: put the scheduler's split back to him then. Room, not a target. */
  /* scheduler 99000 -> 103000 (19 Oct 26, his three changes to the rally box): 99,401 bytes with D1035-D1037 - live; none
     is trimmed (D136). The split was put back to him and he kept one file (D976, 17 Oct 26 - D611's mark standing). Room,
     not a target. */
  /* scheduler 103000 -> 107000 (19 Oct 26, [STANDBY-FLIES]): 103,062 bytes with D1060-D1067 - live; none is trimmed
     (D136); the file stays one (D976). Room, not a target. */
  /* scheduler 107000 -> 111000 (21 Oct 26, [BOARD-SIDE-WIDTH]): 107,280 bytes with D1113-D1118 - his right-panel rulings,
     live; none is trimmed (D136); the file stays one (D976). Room, not a target. */
  /* scheduler 111000 -> 115000 (27 Oct 26, the skill-notes review): 111,099 bytes — D1412 (the keyboard's feel, 27 Oct
     26) took it over on main, where a docs-only change then failed this check; live, none trimmed (D136), the file stays
     one (D976). Room, not a target. */
  /* scheduler 115000 -> 119000 (3 Nov 26, claude/inputs-small-fixes-2): 115,226 bytes with D1586, D1588, D1589 - his
     answers on the late mark, Make public and history names, live; none is trimmed (D136); the file stays one (D976).
     Room, not a target. */
  /* 119000 -> 125000 (8 Nov 26, claude/pictures-round): 119,637 bytes with D1780–D1782 and D1784–D1786, his answers to the pictures round; a rulings file is never trimmed (D136), about a twentieth above again */
  ['.claude/rules/decisions/scheduler.md', 2, 184742],   // 184317 -> 184740 (2 Jan 27, chat 731): his D3601, to be named to him - D5002, a new input at its time on each plan is right; 183690 -> 184317 (2 Jan 27, chat 731): his D3601, to be named to him - D5000, an input's place on every plan as it comes on; 183166 -> 183690 (1 Jan 27, chat 717): his D3601, to be named to him - D4965, a new order not highlighted; 182116 -> 183166 (1 Jan 27, chat 717): his D3601, to be named to him - D4964, the day's notes marked by their words; 181656 -> 182116 (1 Jan 27, chat 717): his D3601, to be named to him - D4963, the words a new wave or block brings with it; 181311 -> 181656 (1 Jan 27, chat 680): his D3601, to be named to him - main's lines joined with this branch's D4885; 180506 -> 181311 (1 Jan 27, chat 680): his D3601, to be named to him - D4885, his design for a load; 180358 -> 180506 (31 Dec 26, chat 680): his D3601, named to him - D4883 and D4884, his 'Yes to both'; 179954 -> 180358 (31 Dec 26, chat 680): his D3601, named to him - D4882, his 'act like a new input', one line made two; 179876 -> 179954 (31 Dec 26, chat 680): his D3601, named to him - D4881, his choice of the sign; 179684 -> 179876 (31 Dec 26, chat 680): his D3601, named to him - the join of D4880's lines with main's; 179383 -> 179684 (31 Dec 26, chat 680): his D3601, named to him - D4880's two lines in the place of D4840's one; the larger of the two kept, the joined page needs 173184 (27 Dec 26, chat 603, the practice join); on the multi-squadron branch: 155011 -> 155077 (26 Dec 26, chat 599): his D3601, named to him - D4590 and D4592 cited on two lines; 154674 -> 155011 (25 Dec 26, chat 593): his D3601 - D4566's line; 154602 -> 154674 (25 Dec 26, chat 593): his D3601, named to him - main's D4552 on its line; 151630 -> 154602 (25 Dec 26, chat 593): his D3601, named to him - main's lines of the In-time batch (D4444 to D4479) joined with this branch's, 154602 bytes; on the day count's: 178260 -> 178900 (26 Dec 26, chat 600): his D3601, named to him - D4585's two lines and its number on the lines it changes; 178000 -> 178260 (26 Dec 26, chat 600): his D3601, named to him - D4582's and D4583's lines; 177600 -> 178000 (26 Dec 26, chat 598): his D3601, named to him - D4580's line; 176200 -> 177600 (25 Dec 26, chat 595): his D3601, named to him - D4571 and D4572's two lines; 176000 -> 176200 (25 Dec 26, chat 595): his D3601, named to him - the simple "N new" line says its exception whole (D4292); 175100 -> 176000 (25 Dec 26, chat 590): his D3601, named to him - D4567's two lines and its number on nine others; 167500 -> 175100 (25 Dec 26, chat 590, main brought in): his D3601, named to him - main's in-time lines (D4444 to D4479) joined with this branch's; 167220 -> 167500 (25 Dec 26, chat 590, main brought in): his D3601, named to him - main's D4499 lines joined with this branch's; 166540 -> 167220 (25 Dec 26, chat 585, main brought in): his D3601, named to him - main's D4490, D4494, D4496 and D4498 lines joined with this branch's; 165870 -> 166540 (24 Dec 26, chat 581): his D3601, named to him - his D4540; 165330 -> 165870 (24 Dec 26, chat 573): his D3601, named to him - his D4532; 165200 -> 165330 (24 Dec 26, chat 573): his D3601, named to him - his D4531 stated; 165100 -> 165200 (24 Dec 26, chat 566): his D3601, named to him - his D4530 stated; 164940 -> 165100 (24 Dec 26, chat 566): his D3601, named to him - the open reading of his D4470 stated in its line; 164050 -> 164940 (23 Dec 26, chat 554): his D3601, named to him - his D4470 and D4471; 160600 -> 164050 (23 Dec 26, chat 544, main brought in): his D3601, named to him - main's in-time lines (D4317 to D4425) joined with this branch's; 160300 -> 160600 (23 Dec 26, chat 543, main brought in): his D3601, named to him - main's lines joined with this branch's; 159700 -> 160300 (22 Dec 26, chat 519): his D3601, named to him - his D4314 (altitudes are never clock times) adds one bullet; 159100 -> 159700 (22 Dec 26, chat 516): his D3601, named to him - his D4313 (Q6, a line known again wherever it sits) adds one bullet; 158700 -> 159100 (21 Dec 26, chat 504): his D3601, named to him - his D4308 and D4309 stated (Q4, Q5), 159048 bytes; 156592 -> 158700 (20 Dec 26, chat 493): his D3601, named to him - his D4290-D4294 stated (round 14), 158644 bytes; 152939 -> 156592 (17 Dec 26, chat 451) - D3601, his D4200–D4210, round 13 of the draft count: the page lines and citations Astra drafted, D4210 and D4209 cited where they extend D4197, D4198 and D4190, and D4202 cited on its own line only, so the window line's citation chain fits.  // 151625 -> 152939 (16 Dec 26, chat 448) - D3601, his D4189–D4199, round 12 of the draft count, and the changes-window bullet split so its citations state their rulings.  // 149345 -> 151625 (16 Dec 26, chat 433) - D3601, his D4163–D4168, six count rules and their required citations.  // 149100 -> 149345 (16 Dec 26, chat 433) - his D3601, named to him - his D4162 (speed comes first for "N new") adds one bullet, 149345 bytes.  // 148800 -> 149100 (16 Dec 26, chat 433): his D3601, named to him - his D4161 (shared record plus a bookmark, if Q-A) adds one bullet; 149060 bytes.  // 146710 -> 148800 (16 Dec 26, chat 419): his D3601, named to him - his D4146-D4150 (round 10: a calendar note follows its moves, someone else's move on both days, the bubble's history, a leave moved in part, the folded readings) add three bullets; 148792 bytes.  // 146230 -> 146710 (16 Dec 26, chat 419): his D3601, named to him - his D4141-D4143 (J1, his own idea: a moved input's history goes with it) split one bullet in two and add their citations; 146700 bytes.  // 143710 -> 146230 (16 Dec 26, chat 419): his D3601, named to him - his D4130-D4134 and D4136-D4139 (the draft count's last answers) fold into eleven bullets and add four, and the citations the filing step asks for; 146221 bytes.  // 143500 -> 143710 (15 Dec 26, chat 418): his D3601, named to him - his D4077 (a publish and its used signatures never marked NEW) rewrites two bullets; 143400 -> 143500 (15 Dec 26, chat 414): his D3601, named to him - his D4076 (a publish counts nothing) rewrites four bullets and cites itself on six.  // 142800 -> 143400 (15 Dec 26, chat 406): his D3601, named to him - his D4073 (A by detail) in D4048's place, its two bullets and the citations the filing step asks for; 143330 bytes, main's +60 on top.  //142060 -> 142800 (15 Dec 26, chat 401): his D3601, to be named to him - his D4048 (build the simpler count) in D4029's place and D4049's new line, with the citations the filing step asks for; 142727 bytes, main's +60 on top.  //141900 -> 142060 (15 Dec 26, chat 401): his D3601, to be named to him - his D4047 (Mark all as seen stays) restates the no-hand-over line in place of D4028's; 141945 bytes, main's +60 on top.  //141300 -> 141900 (14 Dec 26, chat 397): his D3601 — his D4028 and D4029 (opening the changes window counts as seen; the count redesigned first) needed the room; 140500 -> 141300 (12 Dec 26, chat 368): his D3601 — his D3954-D3957 and D3959 (round 4: how "new to you" counts; View-only's issued face shows the History button); 140200 -> 140500 (11 Dec 26, chat 361): his D3601 — his D3498 and D3501 (the heading in fixed places; one count place on every day) restating D3494's and D3467's lines; named in the closing report. 140000 -> 140200 (11 Dec 26, chat 360): his D3601 — his D3495 ("To sign" / "To publish") restating D97's line; named in the closing report. 139600 -> 140000 (11 Dec 26, chat 360): his D3601 — his D3494 (a day's heading short, lined up, intuitive) stated under The week on Edit Schedule; named in the closing report. 139400 -> 139600 (11 Dec 26, chat 351): his D3601 — the lines his D3466/D3467 changed, rewritten for a day not yet published and marked not built ([DRAFT-COUNT-HANDOVER]); 139,568 bytes; named in the closing report. 139100 -> 139400 (5 Dec 26, chat 277): his standing word D2148 — his D3280-D3282 ([TRAFFIC-DRAG], a new feature) stated under Not built yet; 138900 -> 139100 (4 Dec 26, chat 263): his standing word D2148 — bringing `main` into claude/plan-banner-241 joins main's D3156 line (chat 265's 138700 -> 138900, chat 245's D3156 narrowing D731 (10)) with this branch's D3223 and D3272 lines (138,998 bytes); 138800 -> 138900 (4 Dec 26, chat 249): D2148 — his D3223 (a renamed plan by its name alone); 138700 -> 138800 (4 Dec 26, chat 249): D2148 — the page's paths: list names e2e/lookbanner.spec.ts, D3272's browser test (D1973); 138600 -> 138700 (3 Dec 26, chat 241): his standing word D2148 — his D3172 (question T2: a saved plan's look reads that plan's traffic) joins the Traffic window line; 138400 -> 138600 (3 Dec 26, chat 241): his standing word D2148 — his D3171 (the saved-plan banner names the plan in use) stated; 138300 -> 138400 (3 Dec 26, chat 241): his standing word D2148 — his D3163 (question T1: Edit Schedule's look back keeps the Traffic button) joins the Traffic window line; 138000 -> 138300 (3 Dec 26, chat 236): his standing word D2148 — his D3133, D3134, D3139 (questions 24, 25, 29) stated; 137800 -> 138000 (3 Dec 26, chat 236): his standing word D2148 — his D3131 (the phone's sign-off boxes two by two, without "BY") stated under Publishing; 137600 -> 137800 (3 Dec 26, chat 233): his standing word D2148 — his D3122-D3125 join the [SEL-JUMP] line; 137400 -> 137600 (3 Dec 26, chat 233): his standing word D2148 — his D3078, D3079 join the [SEL-JUMP] line; 137200 -> 137400 (3 Dec 26, chat 233): his standing word D2148 — his D3077 ([SEL-JUMP], the version selector stays put) stated on View-only Sched; 136900 -> 137200 (2 Dec 26, chat 233): his standing word D2148 — his D3073, D3074 (questions 18 and 19) join the amendment-look line; 136400 -> 136900 (2 Dec 26, chat 233): his standing word D2148 — bringing `main` into the amendment-look branch joins main's D2958 and D3032 lines (chat 226's raise 135700 -> 136100 there) with this branch's; 136000 -> 136400 (2 Dec 26, chat 233): his standing word D2148 — his D3072, D3068, D3069 (no VoiceOver work: questions 15 and 16) joins the amendment-look line; 135700 -> 136000 (1 Dec 26, chat 229): his standing word D2148 — his D3060-D3065 (the amendment look's last questions) join the amendment-look lines; 134200 -> 135700 (30 Nov 26, chat 223): his standing word D2148 — his D3010-D3020 (the amendment look's round 4) join the amendment-look lines and D91's; 133700 -> 134200 (30 Nov 26, chat 222): his standing word D2148 — his D2980, D2981, D2982 join the amendment-look line and D91's; 133300 -> 133700 (30 Nov 26, chat 221): his standing word D2148 — his D2974, D2975, D2976 join the amendment-look line and D91's; 133100 -> 133300 (29 Nov 26, chat 221): his standing word D2148 — his D2970 and D2971 join the amendment-look line; 132900 -> 133100 (29 Nov 26, chat 214): his standing word D2148 — his D2947 and D2949 join the round-3 sentences line; 132700 -> 132900 (29 Nov 26, chat 212): his standing word D2148 — his D2944 and D2945 join the round-3 sentences line; 130800 -> 132700 (28 Nov 26, chat 198): his standing word D2148 — main brought into the notes branch joins its D2777, D2779, D2780, D2882, D2883, D2928 lines; 126400 -> 130800 (28 Nov 26, chat 211): his standing word D2148 — the merge of main into claude/readings-lapse-fix-fdbb3c joins that branch's lines (its own raises, 121400 -> 126000 by chats 180–209, for D2612–D2619, D2734–D2738, D2803, D2850–D2869 and [END-TIME-GUARD] live — the chain in that branch's history, docsize.mjs at 6cc24ff72) with main's below;   // 125000 -> 126400 (27 Nov 26, chat 208): D2148, for D2753–D2759 (his answers to the SANS warning-lines questions) stated; 124800 -> 125000 (27 Nov 26, chat 207): D2148, for D2579 / D2581 / D2582 / D2584 / D2750 / D2751 marked built and D2584 Q2's words stated, after the bug check's reads; 124400 -> 124800 (26 Nov 26, chat 203): D2148, for main's D2770–D2775 (chat 189, the combined-row job's answers) joined with this branch's lines at the merge of main; 124100 -> 124400 (25 Nov 26, chat 181): D2148, for D2587–D2588 stated; 123800 -> 124100 (25 Nov 26, chat 181): D2148, for D2585–D2586 stated; 123500 -> 123800 (25 Nov 26, chat 179): D2148, for D2583–D2584 stated; 123300 -> 123500 (25 Nov 26, chat 179): D2148, for D2581 stated; 123000 -> 123300 (25 Nov 26, chat 176): D2148, for D2575–D2578 stated; 122700 -> 123000 (25 Nov 26, chat 176): D2148, for D2570–D2574 (round A's answers) stated; 122400 -> 122700 (25 Nov 26, chat 176): D2148, for D2569 (round A's question 3 put again in clearer words) stated; 121900 -> 122400 (25 Nov 26, chat 174): D2148, for main's D2600 and D2601 (chat 170) joined with this branch's lines; 121400 -> 121900 (25 Nov 26, chat 174): D2148, for main's D2521 line (round 4 of the words pass) joined with this branch's D2564–D2568 at the merge of main; 120888 -> 121400 (24 Nov 26, chat 169): his standing word D2148, for D2564–D2566 (the SANS reminder's flying-and-sims rule and the SANS info line) stated; 9 Nov 26, D1932, D1944: the trial on the scheduler; set to the one-line list's size the page replaced (5d8ddf6f8) — a HARD LIMIT (PAGE_LIMITS below). Before that, 125000 (above)  // main: 139600 -> 139700 (14 Dec 26, chat 397): his D3601 — his D4037/D4038's citations on the take-back lines needed the room
  /* inputs 32000 -> 37000 (16 Oct 26, the documents tidy after pull request 519): 35,026 bytes with the calendar's step
     two, the input window's and the Medical tab's rulings of 14-15 Oct (D900-D920, D927) - live; none is trimmed (D136). [RULINGS-SPENT-PASS]
     reads it for spent rows. Room, not a target. */
  /* inputs 37000 -> 42000 (17 Oct 26, the handoff after pull request 524): 39,350 bytes with the words pass round 3 and
     the Medical tab's cards (D959-D968) - live, none trimmed (D136); the one replaced row of them (D962) is archived.
     [RULINGS-SPENT-PASS] reads it for spent rows. Room, not a target. */
  /* inputs 42000 -> 46000 (26 Oct 26, pull request 560 on his D1402): 42,909 bytes on main with the Inputs pages' rulings
     of the Leave War's M3 (D1367-D1396 - Other's two sections, Attach, the calendar's colours, widths and expand), merged
     with code while the size check was deferred (D29); live, none trimmed (D136). Room, not a target. */
  ['.claude/rules/decisions/inputs.md', 2, 52689],   // 9 Nov 26, D1932, D1943: the trial on Inputs; set to the one-line list's size the page replaced (b87243496) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 7 Nov 26 from 50500 (rules diet step 2): the pointer list to the Leave War's rulings that govern the Inputs pages (plan §2) took it to 50,569; never trimmed (D136), a tenth above. Before: raised 5 Nov 26 from 46000 for D1702
  /* 12000 until 12 Oct 26: raised for D780–D782 (the OIL question a holiday or a swap leaves open) — three live
     rulings of this area, none replaced; a rulings file is never trimmed (D136, D390) */
  /* oil 14000 -> 15500 (15 Oct 26): 14,617 bytes with D862, D863 and D865 - his answers on the small OIL job, live;
     none is trimmed (D136). Room for the next rulings, not a target. */
  ['.claude/rules/decisions/oil.md', 2, 24889],   // 24850 -> 24889 (1 Jan 27, chat 680): his D3601, to be named to him - main's lines joined with this branch's D4885; 24656 -> 24850 (1 Jan 27, chat 680): his D3601, to be named to him - D4885, his design for a load; 24611 -> 24656 (31 Dec 26, chat 680): his D3601, named to him - the join of this branch's D4781 and D4783 with main's D4830; 24370 -> 24611 (30 Dec 26, chat 672): his D3601, named to him - D4830 in place of D4745; 24270 -> 24370 (29 Dec 26, chat 651): his D3601, named to him - the join of chat 647's D4762 and chat 639's D4744, D4745 and D4747; 23465 -> 23530 (29 Dec 26, chat 647): his D3601, named to him - D4762 on the lines that state D2802, and whom a holiday's open questions go to; 23548 -> 24270 (29 Dec 26, chat 639): his D3601, named to him - D4744, D4745 and D4747 stated.   // 23423 -> 23548 (29 Dec 26, chat 639): his D3601, named to him - the join of chat 624's D4665 and D4667 and chat 639's D4740; 23158 -> 23423 (28 Dec 26, chat 624): his D3601, named to him - the join of chat 623's D4671 and chat 624's D4665 and D4667; 23158 -> 23235 (28 Dec 26, chat 624): his D3601, named to him - D4665 and D4667 cited beside D4239 and D762; 23151 -> 23158 (26 Dec 26, chat 599): his D3601, named to him - D4590 cited beside D4249; 22200 -> 23151 (25 Dec 26, chat 570): his D3601, named to him - main's lines of D4490, D4491 and D4497 joined with this branch's, 23151 bytes; main's own, joined 25 Dec 26 (chat 570): 19290 -> 20220 (24 Dec 26, chat 569): his D3601 - his answers D4491 and D4497 on their lines; 19250 -> 19290 (24 Dec 26, chat 569): his D3601 - D4490 cited beside D4347 on every line stating it. Here: 22100 -> 22200 (23 Dec 26, chat 550): his D3601, named to him - the join with the faults branch, both sides' lines; 21450 -> 22100 (23 Dec 26, D4450 to D4455, chat 543): his D3601, named to him; 20950 -> 21450 (23 Dec 26, D4441 and D4442, chat 536): his D3601, named to him; 19700 -> 20950 (22 Dec 26, D4356 to D4358, chat 515): his D3601, named to him; 19650 -> 19700 (22 Dec 26, D4347 joined; main (1a7be7af68) brought into claude/msq-faults-486, chat 515): his D3601, named to him; 19250 -> 19650 (20 Dec 26, chat 496): his D3601, named to him - the bring-in of main joins both sides' lines; 19620 bytes. This branch: 18500 -> 18900 (19 Dec 26, chat 483): his D3601, named to him - D4254. 18300 -> 18500 (17 Dec 26, chat 457): his D3601, named to him - the tripwire brought level with the hard limit chat 452 set for his D4215 and D4219 (D1932: the two agree); 18424 bytes. 18200 -> 18300 (4 Dec 26, chat 272, the commit after main (e9c81160d) was brought into claude/msq-b1-screens-135): his standing word D2148 — both sides' lines joined, 18,205 bytes. Before: 18100 -> 18200 (1 Dec 26, chat 226): his standing word (D2148), for D3021 (Move on an OIL award's card) joined with main's lines at the merge; 17800 -> 18100 (29 Nov 26, chat 214): his standing word (D2148), for D2948 (the member's award card, OIL Earn's hovers, a tapped credit); 17700 -> 17800 (29 Nov 26, chat 211): his standing word (D2148), for D2940 (the OIL card's one-sentence source line), its line first tightened; 17600 -> 17700 (28 Nov 26, chat 198): his standing word (D2148), the notes branch's D2772, D2773 citations joined at the merge of main; 17500 -> 17600 (28 Nov 26, chat 210): his standing word (D2148), for D2895, its line first tightened; 17400 -> 17500 (27 Nov 26, chat 209): his standing word (D2148), for D2868, D2869; 17300 -> 17400 (27 Nov 26, chat 209): his standing word (D2148), for D2867 (the last box's Save line), its line first tightened; 17250 -> 17300 (27 Nov 26, chat 202): his standing word (D2148), for D360 narrowed to drafts by D2852; 17050 -> 17250 (27 Nov 26, chat 202): his standing word (D2148), for D2859 (the OIL list's foot words); 16950 -> 17050 (26 Nov 26, chat 202): his standing word (D2148), for D2801 and D2802; 16700 -> 16950 (26 Nov 26, chat 202): his standing word (D2148), for D2800 (Later passes the OIL question on), its words first tightened; 16450 -> 16700 (22 Nov 26, chat 139): his standing word (D2148), for D2314 and D2316 (the publish note's names; the held name kept); 16250 -> 16450 (22 Nov 26, chat 137): his standing word (D2148), for D2312 and D2297, the sign-off list's words and look. 15950 -> 16250 (22 Nov 26, chat 133): his standing word (D2148), for D2294, the open OIL list at the first sign-off. 15700 -> 15950 (22 Nov 26, chat 132): his standing word (D2148), for D2262, a day's OIL answer across a move. 15407 -> 15700 (18 Nov 26, chat 108): his standing word (D2148), for D2193, the holiday sentence's words. 8 Nov 26, D1932: set to the one-line list's size the page replaced (a6265cae0) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 15500: the rules diet's step 5a made it a page (D1735); the account by requirement put back 30 parts of rulings the sample had cut, and the two blind reads 18 more (20,560 bytes); a ruling is never cut to fit (D141), a tenth above again Main's side: 19200 -> 19250 (19 Dec 26, chat 480): his D3601, named to him - D4239 cited beside D755 on every line stating it; 19212 bytes.   // 18200 -> 19200 (19 Dec 26, chat 479): his D3601 - the listings that load this page on the app's own OIL and publishing files (D4232); 18100 -> 18200 (1 Dec 26, chat 226): his standing word (D2148), for D3021 (Move on an OIL award's card) joined with main's lines at the merge; 17800 -> 18100 (29 Nov 26, chat 214): his standing word (D2148), for D2948 (the member's award card, OIL Earn's hovers, a tapped credit); 17700 -> 17800 (29 Nov 26, chat 211): his standing word (D2148), for D2940 (the OIL card's one-sentence source line), its line first tightened; 17600 -> 17700 (28 Nov 26, chat 198): his standing word (D2148), the notes branch's D2772, D2773 citations joined at the merge of main; 17500 -> 17600 (28 Nov 26, chat 210): his standing word (D2148), for D2895, its line first tightened; 17400 -> 17500 (27 Nov 26, chat 209): his standing word (D2148), for D2868, D2869; 17300 -> 17400 (27 Nov 26, chat 209): his standing word (D2148), for D2867 (the last box's Save line), its line first tightened; 17250 -> 17300 (27 Nov 26, chat 202): his standing word (D2148), for D360 narrowed to drafts by D2852; 17050 -> 17250 (27 Nov 26, chat 202): his standing word (D2148), for D2859 (the OIL list's foot words); 16950 -> 17050 (26 Nov 26, chat 202): his standing word (D2148), for D2801 and D2802; 16700 -> 16950 (26 Nov 26, chat 202): his standing word (D2148), for D2800 (Later passes the OIL question on), its words first tightened; 16450 -> 16700 (22 Nov 26, chat 139): his standing word (D2148), for D2314 and D2316 (the publish note's names; the held name kept); 16250 -> 16450 (22 Nov 26, chat 137): his standing word (D2148), for D2312 and D2297, the sign-off list's words and look. 15950 -> 16250 (22 Nov 26, chat 133): his standing word (D2148), for D2294, the open OIL list at the first sign-off. 15700 -> 15950 (22 Nov 26, chat 132): his standing word (D2148), for D2262, a day's OIL answer across a move. 15407 -> 15700 (18 Nov 26, chat 108): his standing word (D2148), for D2193, the holiday sentence's words. 8 Nov 26, D1932: set to the one-line list's size the page replaced (a6265cae0) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 15500: the rules diet's step 5a made it a page (D1735); the account by requirement put back 30 parts of rulings the sample had cut, and the two blind reads 18 more (20,560 bytes); a ruling is never cut to fit (D141), a tenth above again
  /* leave-war 37000 -> 39000 (15 Oct 26, night): 37,040 bytes with D890-D892 (one landing line a gap, the other lists,
     a drag held at the edge scrolls - his finds on his iPhone) - live; none is trimmed (D136). Room, not a target. */
  /* leave-war 39000 -> 44000 (21 Oct 26): 39,630 bytes with D1140-D1143 (the Leave War overhaul, D1140, and his answers
     to its round 1 - "My leave", the bell, the day panel) and the narrowed lines of D678, D679, D1000. The overhaul has
     three more rounds of his questions to come (claude/leave-war-overhaul holds D1140-D1159), all Leave War rulings; none
     is trimmed (D136). Room for them, not a target. */
  /* leave-war 44000 -> 50000 (21 Oct 26, evening): 44,178 bytes with D1157-D1160 (his round 2 answers on the overhaul's
     full mock-up - the year grid kept, Ack gone, the one Document button, a half day's box filling its half) and the
     narrowed lines of D331 and D1145. Two more rounds of the overhaul's questions are to come (the branch now holds
     D1140-D1169), all Leave War rulings; none is trimmed (D136). Room for them, not a target. */
  /* leave-war 50000 -> 60000 (21 Oct 26, night): 53,927 bytes with rounds 3 to 5 of the overhaul's questions
     (D1172-D1203: the open-for-bidding window, Approvals in columns, the Available rows' amber and red settings, the
     person window) and their narrowed lines. The overhaul's build will retire the rulings it replaces; until then none
     is trimmed (D136). Room for the night's last answers, not a target. */
  /* leave-war 60000 -> 66000 (22 Oct 26, morning): 60,058 bytes with his morning answers to the overhaul's questions
     (D1208-D1226: notifications, OIL, remarks, past days, Date / Duration, pending, carried-forward leave, the lock,
     + SANS, the URHO). The overhaul's build retires what it replaces; until then none is trimmed (D136). */
  /* leave-war 66000 -> 72000 (22 Oct 26, afternoon): about 66,000 bytes with D1242-D1246 (his answers on the overhaul's
     navigation and balances page); live rulings are never trimmed (D136, D390) and the overhaul's questions are still open */
  /* leave-war 72000 -> 80000 (23 Oct 26): 73,999 bytes on main with D1263-D1279 (M1's and M2's answers at his look, merged
     with pull requests 566 and 567 while the size check was deferred for code riding along); every line a live ruling, none
     spent or restated in full yet, and the pinch-zoom job's answers are next. Raised, not trimmed (D136, D141). */
  /* leave-war 80000 -> 106000 (26 Oct 26, pull request 560 on his D1402): 99,086 bytes on main with D1282-D1401 (the
     pinch to zoom, rounds 2 and 3 of the bid windows, the M3 build's answers), merged with code while the size check was
     deferred (D29); the replaced ones are archived, the rest live; none is trimmed (D136, D141). The area's split, or the
     archive of what the overhaul's build retires, is [RULINGS-SPENT-PASS]'s, not this change's. Room, not a target. */
  /* leave-war 106000 -> 114000 (28 Oct 26, [LW-WHOLE-LEAVE-WINDOW] on his D1465-D1467): about 109,000 bytes on main with
     M4's answers (D1420-D1464, merged with code while the size check was deferred — D29), and three more lines here; every
     line a live ruling (D136, D141). The area's split or the archive of what the overhaul retires is [RULINGS-SPENT-PASS]'s.
     Room, not a target. */
  /* leave-war 114000 -> 118000 (28 Oct 26, M5a's drawings): 115,140 bytes with D1479-D1489 — his answers to M5a rounds 1
     and 2 (the person window, the Balances page, the leave year's other kinds); every line a live ruling (D136, D141).
     The split or the archive of what the overhaul retires is still [RULINGS-SPENT-PASS]'s. Room, not a target. */
  /* leave-war 118000 -> 124000 (29 Oct 26, the closing records of pull request 588): 121,292 bytes with D1490-D1517 -
     M5a's last answers, M5b (D1499-D1502), his look's finds (D1503-D1511), the Events list as redrawn (D1512-D1516) and
     D1517 - merged with code while the size check was deferred (D29); every line a live ruling (D136), not trimmed
     without his word (D1262). Room for M6's first answers; the split or the archive of what the overhaul retires is
     still [RULINGS-SPENT-PASS]'s. Room, not a target. */
  /* leave-war 124000 -> 128000 (31 Oct 26, [LW-HELD-DAY-ADD]'s branch): 124,705 bytes on main with D1541-D1550 (the Leave
     War's small fixes of 31 Oct), merged over the marker; every line a live ruling (D136), not trimmed without his word
     (D1262). Room for this job's answers; the split or archive is still [RULINGS-SPENT-PASS]'s. Room, not a target. */
  /* leave-war 128000 -> 132000 (4 Nov 26, claude/leave-war-small-fixes): 128,233 bytes with D1629 (the number pad's figure
     in a box, his answer to the batch's mock-up); every line a live ruling (D136), not trimmed without his word (D1262).
     Room for this batch's other answers; the split or archive is still [RULINGS-SPENT-PASS]'s. Room, not a target. */
  /* leave-war 132000 -> 136000 (6 Nov 26, claude/overnight-1106): 132,146 bytes with D1720-D1725 (his answers on the night's
     Leave War questions and his iPhone look); every line a live ruling (D136), not trimmed without his word (D1262).
     Room for the two Leave War jobs filed with them; the split or archive is still [RULINGS-SPENT-PASS]'s. Room, not a target. */
  ['.claude/rules/decisions/leave-war.md', 2, 152337],   // 152076 -> 152200 (2 Jan 27, chat 733): his D3601, named to him - D4993 cited beside D4992, nothing trimmed; 151359 -> 152076 (2 Jan 27, chat 733): his D3601, named to him - his D4993, unbuilt, nothing trimmed; 150795 -> 151359 (2 Jan 27, chat 730): his D3601, named to him - his D4991 and D4992, unbuilt, nothing trimmed; 150080 -> 150795 (2 Jan 27, chat 730): his D3601, named to him - his D4990, being built, nothing trimmed; 149060 -> 150080 (1 Jan 27, chat 725): his D3601, named to him - his D4971, unbuilt, nothing trimmed; 148464 -> 149060 (1 Jan 27, chat 722): his D3601, named to him - his D4970, unbuilt, nothing trimmed; 147400 -> 148464 (31 Dec 26, chat 711): his D3601, named to him - his D4950, unbuilt, beside main's lines, nothing trimmed; 144616 -> 147400 (31 Dec 26, chat 666): his D3601, named to him - his D4794 to D4799 and D4890 to D4892, beside chat 699's lines, nothing trimmed; 143697 -> 144616 (31 Dec 26, chat 699): his D3601, named to him - his D4920 (in place of D4752) and D4921, unbuilt, nothing trimmed; 141794 -> 143697 (31 Dec 26, chat 678): his D3601, named to him - his D4749-D4752, unbuilt, nothing trimmed; 141500 -> 141794 (30 Dec 26, chat 660): his D3601, named to him - the join of chat 639's D4744, D4745 and D4747 with chat 656's D4790-D4793.   // 139885 -> 141500 (29 Dec 26, chat 656): his D4790-D4793, unbuilt, nothing trimmed; 139691 -> 139885 (28 Dec 26, chat 621): his D3601, named to him - D4660 on two lines, my own wording tightened first; 139430 -> 139691 (27 Dec 26, chat 603): his D3601, named to him - D4622's line in "Not built yet"; 139400 -> 139430 (25 Dec 26, chat 570): his D3601, named to him - main's citations of D4491 and D4496 joined with this branch's lines, 139430 bytes; 138300 -> 139400 (24 Dec 26, chat 570): his D3601, named to him - D4510 and D4513, a line each, and D4511 on the line of D4435; 136300 -> 138300 (23 Dec 26, chat 561): his D3601, named to him - D4480 to D4483; 136250 -> 136300 (23 Dec 26, chat 556): his D3601, named to him - D4432, D4434, D4435 marked built; 136050 -> 136250 (23 Dec 26, chat 550): his D3601, named to him - D4439 on two lines; 135100 -> 136050 (23 Dec 26, chat 546): his D3601, named to him - D4432 to D4435; 134550 -> 135100 (23 Dec 26, chat 530): his D3601, named to him - main's line of D4422 joined; 135066 bytes. 132150 -> 134550 (23 Dec 26, chat 530): his D3601, named to him - D4414, D4415, D4417 and D4419 stated, D4416 cited. 130850 -> 132150 (23 Dec 26, chat 530): his D3601, named to him - D4410, D4411 and D4413 stated; 132128 bytes. 130550 -> 130850 (22 Dec 26, chat 530): his D3601, named to him - D4338 and D4339 stated; 130817 bytes. 129450 -> 130550 (21 Dec 26, chat 505): his D3601, named to him - D4278, D4279, D4330 and D4332 stated; 130492 bytes. 121825 -> 129450 (20 Dec 26, chat 496): his D3601, named to him - the bring-in of main joins both sides' lines; 129403 bytes. 9 Nov 26, D1932, D1947: the page; set to the one-line list's size the page replaced (0ce71adab) — a HARD LIMIT (PAGE_LIMITS below). Before that, 136000 (above) Joined 29 Dec 26 with: 139885 -> 139917 (29 Dec 26, chat 657): his D3601, named to him - D4575 and D4576 from the database limits test's branch, my own wording tightened first; 139691 -> 139885
  /* tracker 19000 -> 20500 (15 Oct 26, night): 19,067 bytes with D899 (the Tracker chart's drags pan at its edge, fixed
     that night - his answer on /overnight); none is trimmed (D136). Room for the next rulings, not a target. */
  /* tracker 20500 -> 23500 (17 Oct 26): 21,868 bytes with D979-D985 (the Tracker batch's answers, the landing, the glide);
     none is trimmed (D136). Room for the next rulings, not a target; the next crossing is the time to split the area. */
  /* tracker 23500 -> 27500 (18 Oct 26, the backlog tidy): 26,665 bytes on `main` with D1002-D1007, D1014, D1018 (the
     Tracker's down days, flex, legend - his directions of 18 Oct 26), already over on `main` when the tidy found it. A
     documents-only tidy is not the place to split an area; the split, or archiving the spent and restated rulings first
     (D560, D564 named as candidates, each checked by a fresh reader - D971), is filed in [RULINGS-SPENT-PASS]. */
  /* tracker 27500 -> 29500 (22 Oct 26, the Leave War design's merge on his "merge live"): 28,018 bytes on `main` with
     D1170, D1171 (main's round 3 - the Tracker bar's height), already over on `main` and failing the documents check of
     every pull request; none is trimmed (D136). The split or the spent-rulings pass stays filed in [RULINGS-SPENT-PASS]. */
  ['.claude/rules/decisions/tracker.md', 2, 20600],   // 20593 -> 20600 (2 Jan 27, chat 733): his D3601, named to him - D4993 cited beside D4992, nothing trimmed; 20586 -> 20593 (2 Jan 27, chat 730): his D3601, named to him - his D4991 and D4992, unbuilt, nothing trimmed; 20380 -> 20586 (1 Jan 27, chat 713): D4962, + Add hides who is already on. Raised 31 Dec 26 from 20061 (D3601, named in chat 683's report): D4900, a student is one of the app's people, the pencil gone too. 8 Nov 26, D1932: set to the one-line list's size the page replaced (aee0de3f2) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 32500: the rules diet's step 5a made it a page (D1735) stating each ruling's full requirements, which the short lines had cut — the account by requirement put back 31 gaps where the first draft bent or dropped a part (8 of them a rule: readings stated as his rule, a one-off reminder widened, the drag rules' safeguards), the two blind reads 15 more (D191 against D1005 put to him as a question, Retry's no-reload case, the drag rules' bottom edge, D1004 answered), and about 30 pointer lines cite about 70 rulings of other areas (37,758 bytes); a ruling is never cut to fit (D141), a tenth above again. Before that, raised 5 Nov 26 from 29500: D1705 (round 4's Tracker marks) took it 91 over; never trimmed (D136), a tenth above
  /* 7 Nov 26 (D1735, the rules diet's step 1): the two seam files, registered before they are written (step 2 moves
     the Leave War's and the Tracker's "## Architecture" sections into them whole — 13,077 and 10,988 bytes measured
     that day), each a tenth above its section and its paths: header. Registered with their probe files in
     docsize-rulings.mjs SEAMS; until step 2 writes them they are not there, and not reported missing. */
  ['.claude/rules/seams/leave-war.md', 2, 19500],   // raised 7 Nov 26 from 15000 (step 2): the project guide's Leave War map row and the qual catalogue bullet moved in whole beside the architecture — 17,582 bytes
  ['.claude/rules/seams/tracker.md', 2, 14500],   // raised 7 Nov 26 from 12500 (step 2): the project guide's Tracker map row moved in whole beside the architecture — 13,015 bytes
  /* 2 Oct 26 ([DOCS-SIZE-PASS]): a new area — the nine rulings on what the IT flow guide shows and when it is rebuilt
     (D403, D410-D417) moved here from How we work, which had crossed its tripwire carrying them into every chat; only
     a chat working on the guide needs them (D137, D141). Set about 1.5 kB above what it holds. */
  ['.claude/rules/decisions/it-flow-guide.md', 2, 4028],   // 9 Nov 26, chat 45: D1225 cited on the two lines stating D1177 (owed once the Leave War is a page, D1947), fitted by tighter wording, no raise (his D1948, spent). 8 Nov 26, D1932: set to the one-line list's size the page replaced (cd8a5dd67) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 5000: the rules diet's step 5a made it a page (D1735); the account by requirement put back the slide parts and the agent's calls the short lines had cut, and the two blind reads the Leave War's later rulings the guide draws (D1166, D1208, D1724 — 9,330 bytes); a ruling is never cut to fit (D141), a tenth above again
  /* NEW 1 Nov 26 ([START-LOAD-TRIM], owner D1554): the screen-design rulings - how a screen looks and behaves (the gear,
     the pencils, the top bar, search boxes, arrows, pinned bars, the failed-save band, rings, glows, drag) - moved here
     whole by the script from How we work, which carried them into every chat; they load with the design guide's paths
     and the walks' pictures (D137, D141). Set about a tenth above what it holds - a tripwire, not a target. */
  /* design 7600 -> 9000 (3 Nov 26, claude/inputs-small-fixes-2): 7,709 bytes with D1590, D1591 - the app's new name and
     its loading screen, live; none is trimmed (D136). Room, not a target. */
  /* design 9000 -> 11500 (3 Nov 26, claude/talon-claw-pages): 9,012 bytes on main with D1605-D1608 (the loading claw, the
     name, the sign-in mark), 10,506 with D1610 (the claw on slow pages); live rulings, never trimmed (D136). Room, not a
     target (D141). */
  /* design 11500 -> 14000 (4 Nov 26, claude/ask-at-the-control): 11,694 bytes with D1627, D1628 (which questions hang from
     their button); live rulings, never trimmed (D136). Room, not a target (D141). */
  ['.claude/rules/decisions/design.md', 2, 31156],   // 31128 -> 31156 (2 Jan 27, chat 733): his D3601, named to him - D4993 cited beside D4992, nothing trimmed; 31100 -> 31128 (2 Jan 27, chat 732): his D3601, named to him - main brought in, both sides' lines, D4942's, D4980's, D4991's and D4992's; 31000 -> 31100 (2 Jan 27, chat 723): main brought in, both sides' lines, D4982's and D4990's; 30630 -> 31000 (2 Jan 27, chat 723): his D3601, named to him - D4982's line; 30150 -> 30630 (1 Jan 27, chat 723): his D3601, named to him - D4981's line; 29640 -> 30150 (1 Jan 27, chat 723): his D3601, named to him - D4980's line; 29520 -> 29640 (1 Jan 27, D4942, chat 710): his D3601, named to him; 29040 -> 29520 (31 Dec 26, D4941, chat 697): his D3601, named to him; 28484 -> 29040 (31 Dec 26, D4940, chat 697): his D3601, named to him; 28400 -> 28484 (28 Dec 26, chat 644): his D3601, named to him - D4723 on its lines; 27300 -> 28400 (23 Dec 26, chat 550): his D3601, named to him - the join with the faults branch, both sides' lines; 26500 -> 27300 (23 Dec 26, D4450 to D4455, chat 543): his D3601, named to him; 25550 -> 26500 (22 Dec 26, D4360, chat 515): his D3601, named to him; 25450 -> 25550 (22 Dec 26, D4359, chat 515): his D3601, named to him; 25400 -> 25450 (22 Dec 26, chat 515): his D3601, named to him - what is built so far said on the D4346 line; 25100 -> 25400 (22 Dec 26, D4346 joined; main (1a7be7af68) brought into claude/msq-faults-486, chat 515): his D3601, named to him; 24600 -> 25100 (20 Dec 26, chat 496): his D3601, named to him - the bring-in of main joins both sides' lines; 25091 bytes. This branch: 24400 -> 24600 (13 Dec 26, chat 388, main (3202e1d9c: pull request 970, his D3999 replaced by D4004) brought into claude/msq-s1-guard-340): his D3601, for main's D4004 line joined with this branch's; main's own raises meanwhile 22900 -> 23100 -> 23300 (chat 382) are in main's history; named to him; 24558 bytes.  // 24300 -> 24400 (5 Dec 26, chat A297: his D3614, look A for every question card, D2148, named to him; 24,332 bytes); 24200 -> 24300 (5 Dec 26, chat A297: his D3361's line, the question card redesigned everywhere, his standing word D2148, named to him; 24,281 bytes); 24000 -> 24200 (4 Dec 26, chat 276: his D3314's clause, D2148, named to him); 23600 -> 24000 (4 Dec 26, chat 276: his D3292's line, his standing word D2148, named to him); before that 23200 -> 23600 (4 Dec 26, chat 275): his standing word D2148 — his answers D3286, D3287, D3288 (a press off a question card, Add closing "Close it and lose them?", the second finger left as built), 23,511 bytes. Before: 22900 -> 23200 (4 Dec 26, chat 272, the commit after main (e9c81160d) was brought into claude/msq-b1-screens-135): his standing word D2148 — both sides' lines joined, 23,102 bytes. Before: 22700 -> 22900 (4 Dec 26, chat 263): his standing word D2148 — bringing `main` into claude/plan-banner-241 joins main's D3154 line (chat 237's 22050 -> 22350) with this branch's D3271, D3224, D3272 lines (22,868 bytes); 22500 -> 22700 (4 Dec 26, chat 255): D2148 — his D3271 (the banner's drawing of record is version E); 22300 -> 22500 (4 Dec 26, chat 249): D2148 — his D3224 (the banner's Back shares the first row); 22050 -> 22300 (4 Dec 26, chat 244): his standing word D2148 — his D3272 (every look banner one sentence). 8 Nov 26, D1932: set to the one-line list's size the page replaced (0abda89d5) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 23700: the rules diet's step 5a made it a page (D1735) stating each ruling's full requirements, which the short lines had cut; the account by requirement corrected 17 places where the first draft bent or dropped a part, the two blind reads 17 more (the design guide's wording of the drag, one-row, feedback, one-mark and no-glow rules among them), D1901 was stated at the merge of main, and about 35 pointers to other areas were found by subject (42,087 bytes); a ruling is never cut to fit (D141), a tenth above again. Before that, raised 8 Nov 26 from 21500: D1792–D1793, his pictures-round answers, took it 179 over; never trimmed (D136), a tenth above again. Before that, raised 7 Nov 26 from 19000: D1667–D1670 (the grey "Blocked" refusal, his answers) took it 2085 over once main and the branch met; a rulings file is never trimmed (D136). Before that, raised 5 Nov 26 from 17000: round 4's answers D1701–D1707 took it 266 over. Before that, raised 5 Nov 26 from 15500: D1700 (one icon, one thing — his OIL Earn / History catch) took it 266 over; never trimmed (D136), a tenth above again. Before that, raised 4 Nov 26 from 14000: D1641–D1643 (the top bar) took it 350 over; a rulings file is never trimmed (D136), a tenth above again Main's side: 23300 -> 23700 (20 Dec 26, chat 481): D3601 — his D4258 (the bell's list closes when you act elsewhere by keyboard), 341 over; 23100 -> 23300 (13 Dec 26, chat 382): D3601 — his D4004 restating D3999 with the switch, 8 over; 22900 -> 23100 (13 Dec 26, chat 382): D3601 — his D3999 (the keys after ✓ Done with the OIL list up), 81 over; 22700 -> 22900 (4 Dec 26, chat 263): his standing word D2148 — bringing `main` into claude/plan-banner-241 joins main's D3154 line (chat 237's 22050 -> 22350) with this branch's D3271, D3224, D3272 lines (22,868 bytes); 22500 -> 22700 (4 Dec 26, chat 255): D2148 — his D3271 (the banner's drawing of record is version E); 22300 -> 22500 (4 Dec 26, chat 249): D2148 — his D3224 (the banner's Back shares the first row); 22050 -> 22300 (4 Dec 26, chat 244): his standing word D2148 — his D3272 (every look banner one sentence). 8 Nov 26, D1932: set to the one-line list's size the page replaced (0abda89d5) — a HARD LIMIT (PAGE_LIMITS below). Before that, raised 8 Nov 26 from 23700: the rules diet's step 5a made it a page (D1735) stating each ruling's full requirements, which the short lines had cut; the account by requirement corrected 17 places where the first draft bent or dropped a part, the two blind reads 17 more (the design guide's wording of the drag, one-row, feedback, one-mark and no-glow rules among them), D1901 was stated at the merge of main, and about 35 pointers to other areas were found by subject (42,087 bytes); a ruling is never cut to fit (D141), a tenth above again. Before that, raised 8 Nov 26 from 21500: D1792–D1793, his pictures-round answers, took it 179 over; never trimmed (D136), a tenth above again. Before that, raised 7 Nov 26 from 19000: D1667–D1670 (the grey "Blocked" refusal, his answers) took it 2085 over once main and the branch met; a rulings file is never trimmed (D136). Before that, raised 5 Nov 26 from 17000: round 4's answers D1701–D1707 took it 266 over. Before that, raised 5 Nov 26 from 15500: D1700 (one icon, one thing — his OIL Earn / History catch) took it 266 over; never trimmed (D136), a tenth above again. Before that, raised 4 Nov 26 from 14000: D1641–D1643 (the top bar) took it 350 over; a rulings file is never trimmed (D136), a tenth above again
]
/* THE CONVERTED PAGES' HARD LIMITS (owner, D1932, 8 Nov 26 — narrowing D141's "a tripwire, never a target" for a page):
   the rules diet's five pages came out about twice the one-line lists they replaced, through five tripwire raises
   none of which was told to him plainly. His ruling: each page is brought back UNDER THE SIZE OF THE LIST IT REPLACED,
   no rule dropped, and a converted page's tripwire is a HARD LIMIT — never raised without his word. So, for every
   area file that is a page (`<!-- shape: page -->`): its RULING_BYTES ceiling must equal the `limit` here; a page over
   it FAILS, on a code change too (no D29 deferral — a page is tightened in wording, never trimmed of a rule); and
   `limit` may stand above `set` (the figure D1932 fixed) only when `by` names a LIVE ruling of his, later than D1932,
   that allows it — cite its number here when he gives the word, never before. A new page gets a row here first.
   Since 11 Dec 26 his standing word is D3601 (restating D3600, and D2148 before it, which covered new features' rulings
   only): the agent raises a page's limit without asking him whenever a line needs the room, a step of the rules diet
   included, never ahead, names each raise in its closing report, and cites D3601 in `by`; a page is still tightened in
   wording, never by dropping a rule.
   THE GENERAL PAGE, how-we-work.md, IS NOT HERE (his D4502, 24 Dec 26): its figure, and one for each section of the guide
   opened when needed, stand in raptor-port/docs/how-we-work-room.md, read by docsize-rulings.mjs roomProblems. */
const PAGE_LIMITS = [
  // file,                                         set (D1932),  limit, by
  ['.claude/rules/decisions/oil.md', 18200, 24889, 'D3601'],   // 24850 -> 24889 (1 Jan 27, chat 680): his D3601, to be named to him - main's lines joined with this branch's D4885; 24656 -> 24850 (1 Jan 27, chat 680): his D3601, to be named to him - D4885, his design for a load; 24611 -> 24656 (31 Dec 26, chat 680): his D3601, named to him - the join of this branch's D4781 and D4783 with main's D4830; 24370 -> 24611 (30 Dec 26, chat 672): his D3601, named to him - D4830 in place of D4745; 24270 -> 24370 (29 Dec 26, chat 651): his D3601, named to him - the join of chat 647's D4762 and chat 639's D4744, D4745 and D4747; 23465 -> 23530 (29 Dec 26, chat 647): his D3601, named to him - D4762 on the lines that state D2802; 23548 -> 24270 (29 Dec 26, chat 639): his D3601, named to him - D4744, D4745 and D4747 stated.   // 23423 -> 23548 (29 Dec 26, chat 639): his D3601, named to him - the join of chat 624's D4665 and D4667 and chat 639's D4740; 23158 -> 23423 (28 Dec 26, chat 624): his D3601, named to him - the join of chat 623's D4671 and chat 624's D4665 and D4667; 23158 -> 23235 (28 Dec 26, chat 624): his D3601, named to him - D4665 and D4667 cited beside D4239 and D762; 23151 -> 23158 (26 Dec 26, chat 599): his D3601, named to him - D4590 cited beside D4249; 22200 -> 23151 (25 Dec 26, chat 570): his D3601, named to him - main's lines of D4490, D4491 and D4497 joined with this branch's, 23151 bytes; main's own, joined 25 Dec 26 (chat 570): 19290 -> 20220 (24 Dec 26, chat 569): his D3601 - his answers D4491 and D4497 on their lines; 19250 -> 19290 (24 Dec 26, chat 569): his D3601 - D4490 cited beside D4347 on every line stating it. Here: 22100 -> 22200 (23 Dec 26, chat 550): his D3601, named to him - the join with the faults branch, both sides' lines; 21450 -> 22100 (23 Dec 26, D4450 to D4455, chat 543): his D3601, named to him; 20950 -> 21450 (23 Dec 26, D4441 and D4442, chat 536): his D3601, named to him; 19700 -> 20950 (22 Dec 26, D4356 to D4358, chat 515): his D3601, named to him; 19650 -> 19700 (22 Dec 26, D4347 joined; main (1a7be7af68) brought into claude/msq-faults-486, chat 515): his D3601, named to him; 19250 -> 19650 (20 Dec 26, chat 496): his D3601, named to him - the bring-in of main joins both sides' lines; 19620 bytes. This branch: 18500 -> 18900 (19 Dec 26, chat 483): his D3601, for D4254.   // 18300 -> 18500 (17 Dec 26, chat 452): his D3601, for the holiday warning's line restated by Astra with his D4215 (new words) and D4219 (the Leave War's PH event warns too); named to him; 18424 bytes.by: D3601 (11 Dec 26, chat 344) restates D3600 in full, which restated D2148 in full, so it carries every raise below made under D2148;   // 18200 -> 18300 (4 Dec 26, chat 272, the commit after main (e9c81160d) was brought into claude/msq-b1-screens-135): his standing word D2148 — both sides' lines joined, 18,205 bytes. Before: 18100 -> 18200 (1 Dec 26, chat 226): D2148, for D3021; 17800 -> 18100 (29 Nov 26, chat 214): D2148, for D2948; 17700 -> 17800 (29 Nov 26, chat 211): D2148, for D2940;17600 -> 17700 (28 Nov 26, chat 198): D2148, the notes branch's D2772, D2773 joined;17500 -> 17600 (28 Nov 26, chat 210): D2148, for D2895;17400 -> 17500 (27 Nov 26, chat 209): D2148, for D2868, D2869;17300 -> 17400 (27 Nov 26, chat 209): D2148, for D2867;17250 -> 17300 (27 Nov 26, chat 202): D2148, D360 narrowed;17050 -> 17250 (27 Nov 26, chat 202): D2148, for D2859;16950 -> 17050 (26 Nov 26, chat 202): D2148, for D2801, D2802;16700 -> 16950 (26 Nov 26, chat 202): D2148, for D2800; 16450 -> 16700 (22 Nov 26, chat 139): D2148, for D2314 and D2316; the one-line list at a6265cae0; 16250 -> 16450 (22 Nov 26, chat 137): D2148, for D2312 and D2297; 15950 -> 16250 (22 Nov 26, chat 133): D2148, for D2294; 15700 -> 15950 (22 Nov 26, chat 132): D2148, for D2262; 15407 -> 15700 (18 Nov 26, chat 108): his standing word (D2148), for D2193; 9 Nov 26, D1945: the scheduler's page made it owe 32 numbers of later rulings — room made by tighter wording, never a raise; D1946 the same for D1041's two Main's side: 19200 -> 19250 (19 Dec 26, chat 480): his D3601, named to him - D4239 cited beside D755 on every line stating it; 19212 bytes.   // 18200 -> 19200 (19 Dec 26, chat 479): his D3601 - its listings (D4232); 18100 -> 18200 (1 Dec 26, chat 226): D2148, for D3021; 17800 -> 18100 (29 Nov 26, chat 214): D2148, for D2948; 17700 -> 17800 (29 Nov 26, chat 211): D2148, for D2940;17600 -> 17700 (28 Nov 26, chat 198): D2148, the notes branch's D2772, D2773 joined;17500 -> 17600 (28 Nov 26, chat 210): D2148, for D2895;17400 -> 17500 (27 Nov 26, chat 209): D2148, for D2868, D2869;17300 -> 17400 (27 Nov 26, chat 209): D2148, for D2867;17250 -> 17300 (27 Nov 26, chat 202): D2148, D360 narrowed;17050 -> 17250 (27 Nov 26, chat 202): D2148, for D2859;16950 -> 17050 (26 Nov 26, chat 202): D2148, for D2801, D2802;16700 -> 16950 (26 Nov 26, chat 202): D2148, for D2800; 16450 -> 16700 (22 Nov 26, chat 139): D2148, for D2314 and D2316; the one-line list at a6265cae0; 16250 -> 16450 (22 Nov 26, chat 137): D2148, for D2312 and D2297; 15950 -> 16250 (22 Nov 26, chat 133): D2148, for D2294; 15700 -> 15950 (22 Nov 26, chat 132): D2148, for D2262; 15407 -> 15700 (18 Nov 26, chat 108): his standing word (D2148), for D2193; 9 Nov 26, D1945: the scheduler's page made it owe 32 numbers of later rulings — room made by tighter wording, never a raise; D1946 the same for D1041's two
  ['.claude/rules/decisions/it-flow-guide.md',    4028,  4028, 'D1932'],   // the one-line list at cd8a5dd67
  ['.claude/rules/decisions/tracker.md',         20061, 20600, 'D3601'],   // 20593 -> 20600 (2 Jan 27, chat 733): his D3601, named to him - D4993 cited beside D4992, nothing trimmed; 20586 -> 20593 (2 Jan 27, chat 730): his D3601, named to him - his D4991 and D4992, unbuilt, nothing trimmed; the one-line list at aee0de3f2
  ['.claude/rules/decisions/design.md', 22900, 31156, 'D3601'],   // 31128 -> 31156 (2 Jan 27, chat 733): his D3601, named to him - D4993 cited beside D4992, nothing trimmed; 31100 -> 31128 (2 Jan 27, chat 732): his D3601, named to him - main brought in, both sides' lines, D4942's, D4980's, D4991's and D4992's; 31000 -> 31100 (2 Jan 27, chat 723): main brought in, both sides' lines, D4982's and D4990's; 30630 -> 31000 (2 Jan 27, chat 723): his D3601, named to him - D4982's line; 30150 -> 30630 (1 Jan 27, chat 723): his D3601, named to him - D4981's line; 29640 -> 30150 (1 Jan 27, chat 723): his D3601, named to him - D4980's line; 29520 -> 29640 (1 Jan 27, D4942, chat 710): his D3601, named to him; 29040 -> 29520 (31 Dec 26, D4941, chat 697): his D3601, named to him; 28484 -> 29040 (31 Dec 26, D4940, chat 697): his D3601, named to him; 28400 -> 28484 (28 Dec 26, chat 644): his D3601, named to him - D4723 on its lines; 27300 -> 28400 (23 Dec 26, chat 550): his D3601, named to him - the join with the faults branch, both sides' lines; 26500 -> 27300 (23 Dec 26, D4450 to D4455, chat 543): his D3601, named to him; 25550 -> 26500 (22 Dec 26, D4360, chat 515): his D3601, named to him; 25450 -> 25550 (22 Dec 26, D4359, chat 515): his D3601, named to him; 25400 -> 25450 (22 Dec 26, chat 515): his D3601, named to him - what is built so far said on the D4346 line; 25100 -> 25400 (22 Dec 26, D4346 joined; main (1a7be7af68) brought into claude/msq-faults-486, chat 515): his D3601, named to him; 24600 -> 25100 (20 Dec 26, chat 496): his D3601, named to him - the bring-in of main joins both sides' lines; 25091 bytes. This branch: 24400 -> 24600 (13 Dec 26, chat 388, main (3202e1d9c: pull request 970, his D3999 replaced by D4004) brought into claude/msq-s1-guard-340): his D3601, for main's D4004 line joined with this branch's; main's own raises meanwhile 22900 -> 23100 -> 23300 (chat 382) are in main's history; named to him; 24558 bytes.  // by: D3601 (11 Dec 26, chat 344) restates D3600 in full, which restated D2148 in full, so it carries every raise below made under D2148;   // 24300 -> 24400 (5 Dec 26, chat A297: his D3614, D2148, named to him); 24200 -> 24300 (5 Dec 26, chat A297: his D3361's line, D2148, named to him); 24000 -> 24200 (4 Dec 26, chat 276: his D3314's clause, D2148, named to him); 23600 -> 24000 (4 Dec 26, chat 276: his D3292's line, his standing word D2148, named to him); before that 23200 -> 23600 (4 Dec 26, chat 275): his standing word D2148 — his answers D3286, D3287, D3288 (a press off a question card, Add closing "Close it and lose them?", the second finger left as built), 23,511 bytes. Before: 22900 -> 23200 (4 Dec 26, chat 272, the commit after main (e9c81160d) was brought into claude/msq-b1-screens-135): his standing word D2148 — both sides' lines joined, 23,102 bytes. Before: 22700 -> 22900 (4 Dec 26, chat 263): D2148, main's D3154 line joined at the merge of main; 22500 -> 22700 (4 Dec 26, chat 255): D2148, his D3271; 22300 -> 22500 (4 Dec 26, chat 249): D2148, his D3224; 22050 -> 22300 (4 Dec 26, chat 244): his standing word D2148 for a new feature's ruling — his D3272 (every look banner one sentence, [PLAN-BANNER-IN-USE]); 22050 was the one-line list at 0abda89d5 (D1932) Main's side: 23300 -> 23700 (20 Dec 26, chat 481): D3601, his D4258 line; 23100 -> 23300 (13 Dec 26, chat 382): D3601, his D4004 line; 22900 -> 23100 (13 Dec 26, chat 382): D3601, his D3999 line; 22700 -> 22900 (4 Dec 26, chat 263): D2148, main's D3154 line joined at the merge of main; 22500 -> 22700 (4 Dec 26, chat 255): D2148, his D3271; 22300 -> 22500 (4 Dec 26, chat 249): D2148, his D3224; 22050 -> 22300 (4 Dec 26, chat 244): his standing word D2148 for a new feature's ruling — his D3272 (every look banner one sentence, [PLAN-BANNER-IN-USE]); 22050 was the one-line list at 0abda89d5 (D1932)
  ['.claude/rules/decisions/people-accounts.md', 43000, 71717, 'D3601'],   // 71582 -> 71717 (2 Jan 27, chat 733): his D3601, named to him - D4993 cited beside D4992, nothing trimmed; 71360 -> 71582 (2 Jan 27, chat 732): his D3601, named to him - main brought in, both sides' lines, D4942's, D4980's, D4991's and D4992's; 71310 -> 71360 (1 Jan 27, chat 723): his D3601, named to him - D4980 on the line of ✕ and Escape; 71128 -> 71310 (1 Jan 27, chat 716, main brought in): his D3601, named to him - D4942's line and D4960's on one page; 71055 -> 71128 (1 Jan 27, chat 713): his D3601, named to him - D4960's line says who is white in Copy to… and the marking window; 70997 -> 71055 (1 Jan 27, chat 713): his D3601, named to him - D4960's line says the puck on the Students card fades; 70893 -> 70997 (1 Jan 27, chat 713): his D3601, named to him - D4960's line whole, and its number cited beside D4611 on seven lines; 70886 -> 70893 (31 Dec 26, chat 686): his D3601, named to him - D4870 cited beside D4597 on one line; 70719 -> 70886 (30 Dec 26, chat 667): his D3601, named to him - D4812's line in place of D4811's; 70623 -> 70719 (30 Dec 26, chat 667): his D3601, named to him - D4811's line in place of D4810's; 70305 -> 70623 (30 Dec 26, chat 663): his D3601, named to him - the join of chat 661's one new line, D4810, with chat 657's; 67881 -> 70305 (29 Dec 26, chat 657): his D3601, named to him - D4803, D4804, D4534 and D4604 from the database limits test's branch, D1653's line replaced; 67867 -> 67881 (29 Dec 26, chat 644): his D3601, named to him - the join of D4723 with chat 624's D4669 and chat 647's lines; 67786 -> 67867 (28 Dec 26, chat 644): his D3601, named to him - one new line, D4723; 67542 -> 67786 (28 Dec 26, chat 644): his D3601, named to him - the join of D4720 with chat 621's D4661; 66963 -> 67542 (28 Dec 26, chat 632): his D3601, named to him - one new line, D4720; 66857 -> 66963 (28 Dec 26, chat 622): his D3601, named to him - D4639 on its lines; 66590 -> 66857 (28 Dec 26, chat 617): his D3601, named to him - D4637 on six lines; 66333 -> 66590 (27 Dec 26, chat 614): his D3601, named to him - D4636 on four lines; 66121 -> 66333 (27 Dec 26, chat 603): his D3601, named to him - one new line, D4614; 65664 -> 66121 (26 Dec 26, chat 599): his D3601, named to him - D4611 on six lines; 65309 -> 65664 (26 Dec 26, chat 599): his D3601, named to him - one new line, D4610; 63100 -> 65309 (26 Dec 26, chat 599): his D3601, named to him - four new lines (D4590 to D4593) and D4590 cited beside D4249 on 14; 63000 -> 63100 (24 Dec 26, chat 570): his D3601, named to him - D4512 in place of D4418, wider, and D4513 cited beside D2194; 62700 -> 63000 (23 Dec 26, chat 561): his D3601, named to him - D4480 on 16 lines; 61800 -> 62700 (23 Dec 26, chat 550): his D3601, named to him - the join with the faults branch, both sides' lines; 61550 -> 61800 (23 Dec 26, chat 550): his D3601, named to him - D4439 in place of D3164; 61450 -> 61550 (23 Dec 26, chat 546): his D3601, named to him - D4432's pointer; 60800 -> 61450 (23 Dec 26, chat 530): his D3601, named to him - main's lines of D4420 and D4421 joined; 61400 bytes. 60500 -> 60800 (23 Dec 26, chat 530): his D3601, named to him - D4418 stated. 60400 -> 60500 (22 Dec 26, chat 512): his D3601, named to him - Model C's citations joined to this branch's lines; 60406 bytes. 60000 -> 60400 (21 Dec 26, chat 505): his D3601, named to him - D4331's line; 60349 bytes. 59200 -> 60000 (20 Dec 26, chat 496): his D3601, named to him - the bring-in of main joins both sides' lines; 59956 bytes. This branch: 56100 -> 59200 (19 Dec 26, chat 483): his D3601, for D4247-D4253.   // 54600 -> 56100 (17 Dec 26, chat 452): his D3601, for Astra's lines of his D4217 (a master admin's controls greyed), D4218 (the clear names its squadron), D4221 (the own row's phone line) and D4222 (View keeps Insights and Changes); the page stood 236 over before them (from older lines); named to him; 56045 bytes. // 54200 -> 54600 (13 Dec 26, chat 376): D3601, D4005's line and its cites; 54000 -> 54200 (11 Dec 26, chat 359): D3601, D3612's words.   // 53800 -> 54000 (11 Dec 26, chat 356): D3601, D3609's line; named to him.   // 53500 -> 53800 (11 Dec 26, chat 344): D3601, D3607's line; named to him.   // 53300 -> 53500 (11 Dec 26, chat 344): D3601, D3604's clause; named to him.   // 53000 -> 53300 (11 Dec 26, chat 344's helper): D3601, for D3316-D3318's line joined with the bell section's. Before: 51800 -> 53000 (11 Dec 26, chat 344's night helper: the bell section ([MSQ-S3-BELL]) joined into the batch, both sides' lines joined, 52,594 bytes, with room for D3360's line rewritten as built; raised without asking him, his D3600, which restates D2148 in full). The batch's own, before the join: by: D3601 (11 Dec 26, chat 344) restates D3600 in full, which restated D2148 in full, so it carries every raise below made under D2148;   // 51600 -> 51800 (8 Dec 26, chat 325: his D3446, D3491, D2148, named to him; 51660 bytes). Before: 51300 -> 51600 (8 Dec 26, chat 323: his D3442, D2148, named to him; 51,514 bytes). Before: 51100 -> 51300 (8 Dec 26, chat 321: his D3436, D2148, named to him; 51,187 bytes). Before: 50700 -> 51100 (7 Dec 26, chat 308: his D3413, D2148, named to him); 50400 -> 50700 (6 Dec 26, chat A300: his D3368, D2148, named to him); 50100 -> 50400 (5 Dec 26, chat A297: his D3613, D2148, named to him); 49500 -> 50100 (5 Dec 26, chat A285, the batch brought in): D2148, for D3349, D3350 beside A288's D3340-D3342. Before: 49200 -> 49500 (5 Dec 26, chat A288): D2148, for D3340-D3342. Before: 49000 -> 49200 (5 Dec 26, chat A283): D2148, for D3337, D3338. Before: 48100 -> 49000 (5 Dec 26, coordinator C280): D2148, for D3323-D3331. Before: 47600 -> 48100 (5 Dec 26, chat 248): D2148, for D3304, D3305, D3226. Before: 47100 -> 47600 (3 Dec 26, chat 238): D2148, for D3164-D3170, D3222. Before: 46700 -> 47100 (3 Dec 26, chat 235): D2148, for D3161, D3302, D3303, D3128. Before: 45900 -> 46700 (2 Dec 26, chat 232): D2148, for D3097-D3104. Before: 45300 -> 45900 (1 Dec 26, chat 230): D2148, for D3082-D3086. Before: 45000 -> 45300 (1 Dec 26, chat 230): D2148, for D3081. Before: 44600 -> 45000 (1 Dec 26, chat 227): D2148, for D3004-D3007. Before: 44050 -> 44600 (30 Nov 26, chat 224): D2148, for D3092-D3095. Before: 43750 -> 44050 (30 Nov 26, chat 223): D2148, for D2990. Before: 43350 -> 43750 (29 Nov 26, chat 218): D2148, for D2960-D2962. Before: 43100 -> 43350 (29 Nov 26, A217): D2148, for D2955. Before: 43000 -> 43100 (29 Nov 26, A217): D2148, for D2952. Before: 42800 -> 43000 (28 Nov 26, A216): D2148, for D2910, D2911. Before: 42300 -> 42800 (28 Nov 26, C214): D2148, for D2907, D2908. Before: 41900 -> 42300 (28 Nov 26, C210): D2148, for D2899, D2900, D2902, D2903. Before: 41700 -> 41900 (D2845-D2847). Before: 41400 -> 41700 (27 Nov 26, chat 206): D2148, for D2834-D2838; 41100 -> 41400 (27 Nov 26, chat 206): D2148, for D2821; 40900 -> 41100 (27 Nov 26, chat 206): D2148, for D2816-D2817; 40800 -> 40900 (26 Nov 26, chat 206): D2148, for D2813-D2814; 40400 -> 40800 (26 Nov 26, chat 202): D2148, for D2806-D2808; 40000 -> 40400 (26 Nov 26, chat 193): D2148, for D2740-D2742; 39800 -> 40000 (26 Nov 26, chat 191): D2148, for D2729-D2731; 39700 -> 39800 (26 Nov 26, chat 191): D2148, for D2726; 38900 -> 39700 (26 Nov 26, chat 190): D2148, for D2652-D2655; 38800 -> 38900 (26 Nov 26, chat 188): D2148, for D2651; 38650 -> 38800 (26 Nov 26, chat 188): D2148, for D2650; 38550 -> 38650 (26 Nov 26, chat 188): D2148, for D2649; 38450 -> 38550 (26 Nov 26, chat 188): D2148, for D2647; 38300 -> 38450 (26 Nov 26, chat 188): D2148, for D2646; 38150 -> 38300 (26 Nov 26, chat 187): D2148, for D2642, D2643; 38000 -> 38150 (26 Nov 26, chat 187): D2148, for D2640, D2641; 37850 -> 38000 (26 Nov 26, chat 187): D2148, for D2639; 37650 -> 37850 (26 Nov 26, chat 187): D2148, for D2638; 37400 -> 37650 (25 Nov 26, chat 176, main brought in): D2148, main's raise for D2345 added to this branch's, D2345 joined to D2634 on the one-door line; 37250 -> 37400 (25 Nov 26, chat 175): D2148, for D2635, D2636; 37050 -> 37250 (25 Nov 26, chat 175): D2148, for D2634; 36950 -> 37050 (25 Nov 26, chat 175): D2148, for D2633; 36650 -> 36950 (25 Nov 26, chat 175): D2148, for D2632; 36550 -> 36650 (25 Nov 26, chat 175): D2148, for D2631; 36400 -> 36550 (25 Nov 26, chat 175): D2148, for D2630; 36100 -> 36400 (25 Nov 26, chat 175): D2148, for D2629; 35300 -> 36100 (25 Nov 26, chat 175): D2148, for D2628; 34200 -> 35300 (25 Nov 26, chat 175): D2148, for D2627; 33800 -> 34200 (25 Nov 26, chat 175): D2148, for D2625 and D2626; 33700 -> 33800 (25 Nov 26, chat 175): D2148, for D2623; 33500 -> 33700 (25 Nov 26, chat 175): D2148, for D2622; 33300 -> 33500 (25 Nov 26, chat 175): D2148, for D2621; 32900 -> 33300 (25 Nov 26, chat 175): D2148, for D2598, D2599, D2620; 32700 -> 32900 (25 Nov 26, chat 175): D2148, for D2596, D2597; 32000 -> 32700 (24 Nov 26, chat 166): D2148, for D2590-D2595; 31800 -> 32000 (24 Nov 26, chat 162): D2148, for D2405; 31600 -> 31800 (24 Nov 26, chat 162): D2148, for D2402, D2403; 31450 -> 31600 (24 Nov 26, chat 153): D2148, for D2400, D2401; 31300 -> 31450 (24 Nov 26, chat 151): D2148, for D2395, D2396; 31200 -> 31300 (23 Nov 26, chat 151): D2148, for D2389; 31100 -> 31200 (23 Nov 26, chat 151): D2148, for D2387; 31000 -> 31100 (23 Nov 26, chat 150): D2148, for D2383, D2384; 30900 -> 31000 (23 Nov 26, chat 149): D2148, for D2382; 30800 -> 30900 (23 Nov 26, chat 149): D2148, for D2381; 28600 -> 30800 (22 Nov 26, chat 148, main brought in into claude/msq-b1-screens-135): this branch's own raises 27900 -> 30100 (chats 137 and 139, his standing word D2148, for D2303-D2311 and D2317-D2326) added on top of main's 28600; 28150 -> 28600 (22 Nov 26, chat 140): D2148, for D2327; 27900 -> 28150 (22 Nov 26, chat 139): D2148, for D2313; 27650 -> 27900 (22 Nov 26, chat 132): his standing word (D2148), for D2270; 27100 -> 27650 (22 Nov 26, chat 132): his standing word (D2148), for D2261, D2265, D2266; 26950 -> 27100 (21 Nov 26, chat 131): his standing word (D2148), for D2260; 26750 -> 26950 (21 Nov 26, chat 129): his standing word (D2148), for D2253; 26450 -> 26750 (21 Nov 26, chat 129): his standing word (D2148), for D2252; 26100 -> 26450 (21 Nov 26, chat 128): his standing word (D2148), for D2250, D2251; 25650 -> 26100 (21 Nov 26, chat 128): his standing word (D2148), for D2248, D2249; 25400 -> 25650 (21 Nov 26, chat 128): his standing word (D2148), for D2247; 25000 -> 25400 (21 Nov 26, chat 127): his standing word (D2148), for D2245, D2246; 24650 -> 25000 (20 Nov 26, chat 125): his standing word (D2148), for D2243; 24450 -> 24650 (20 Nov 26, chat 125): his standing word (D2148), for D2239-D2242; 24300 -> 24450 (19 Nov 26, chat 116): his standing word (D2148), for D2225; 24100 -> 24300 (19 Nov 26, chat 111): his standing word (D2148), for D2222, D2223; 23600 -> 24100 (19 Nov 26, chat 110), for D2217, D2218, D2221; 23350 -> 23600 (19 Nov 26, chat 109), for D2215, D2216; 23150 -> 23350 (19 Nov 26, chat 109), for D2214;the one-line list at 97eaa5251 (21160); 23050 -> 23150 (19 Nov 26, chat 109): his standing word (D2148), for D2211; 22950 -> 23050 (18 Nov 26, chat 108): his standing word (D2148), for D2205; 22850 -> 22950 (18 Nov 26, chat 108): his standing word (D2148), for D2203; 22700 -> 22850 (18 Nov 26, chat 108): his standing word (D2148), for D2202; 22500 -> 22700 (18 Nov 26, chat 108): his standing word (D2148), for D2200; 22150 -> 22500 (18 Nov 26, chat 108): his standing word (D2148), for D2199; 21800 -> 22150 (18 Nov 26, chat 108): his standing word (D2148), for D2197 and D2198;21600 -> 21800 (18 Nov 26, chat 108): his standing word (D2148), for D2192; 21200 -> 21600 (17 Nov 26, chat 106): his standing word (D2148), for D2191; 21160 -> 21200 (17 Nov 26, chat 103): his standing word (D2148), for D2165 cited beside D2160 The bell branch's own, before the join: 50500 -> 51000 (7 Dec 26, chat 305): D2148, for D3400. Before: 50400 -> 50500 (6 Dec 26, chat 298): D2148, for D3363. Before: 50100 -> 50400 (5 Dec 26, chat A296): D2148, for D3359, D3360. Before: 49500 -> 50100 (5 Dec 26, chat A285, the batch brought in): D2148, for D3349, D3350 beside A288's D3340-D3342. Before: 49200 -> 49500 (5 Dec 26, chat A288): D2148, for D3340-D3342. Before: 49000 -> 49200 (5 Dec 26, chat A283): D2148, for D3337, D3338. Before: 48100 -> 49000 (5 Dec 26, coordinator C280): D2148, for D3323-D3331. Before: 47600 -> 48100 (5 Dec 26, chat 248): D2148, for D3304, D3305, D3226. Before: 47100 -> 47600 (3 Dec 26, chat 238): D2148, for D3164-D3170, D3222. Before: 46700 -> 47100 (3 Dec 26, chat 235): D2148, for D3161, D3302, D3303, D3128. Before: 45900 -> 46700 (2 Dec 26, chat 232): D2148, for D3097-D3104. Before: 45300 -> 45900 (1 Dec 26, chat 230): D2148, for D3082-D3086. Before: 45000 -> 45300 (1 Dec 26, chat 230): D2148, for D3081. Before: 44600 -> 45000 (1 Dec 26, chat 227): D2148, for D3004-D3007. Before: 44050 -> 44600 (30 Nov 26, chat 224): D2148, for D3092-D3095. Before: 43750 -> 44050 (30 Nov 26, chat 223): D2148, for D2990. Before: 43350 -> 43750 (29 Nov 26, chat 218): D2148, for D2960-D2962. Before: 43100 -> 43350 (29 Nov 26, A217): D2148, for D2955. Before: 43000 -> 43100 (29 Nov 26, A217): D2148, for D2952. Before: 42800 -> 43000 (28 Nov 26, A216): D2148, for D2910, D2911. Before: 42300 -> 42800 (28 Nov 26, C214): D2148, for D2907, D2908. Before: 41900 -> 42300 (28 Nov 26, C210): D2148, for D2899, D2900, D2902, D2903. Before: 41700 -> 41900 (D2845-D2847). Before: 41400 -> 41700 (27 Nov 26, chat 206): D2148, for D2834-D2838; 41100 -> 41400 (27 Nov 26, chat 206): D2148, for D2821; 40900 -> 41100 (27 Nov 26, chat 206): D2148, for D2816-D2817; 40800 -> 40900 (26 Nov 26, chat 206): D2148, for D2813-D2814; 40400 -> 40800 (26 Nov 26, chat 202): D2148, for D2806-D2808; 40000 -> 40400 (26 Nov 26, chat 193): D2148, for D2740-D2742; 39800 -> 40000 (26 Nov 26, chat 191): D2148, for D2729-D2731; 39700 -> 39800 (26 Nov 26, chat 191): D2148, for D2726; 38900 -> 39700 (26 Nov 26, chat 190): D2148, for D2652-D2655; 38800 -> 38900 (26 Nov 26, chat 188): D2148, for D2651; 38650 -> 38800 (26 Nov 26, chat 188): D2148, for D2650; 38550 -> 38650 (26 Nov 26, chat 188): D2148, for D2649; 38450 -> 38550 (26 Nov 26, chat 188): D2148, for D2647; 38300 -> 38450 (26 Nov 26, chat 188): D2148, for D2646; 38150 -> 38300 (26 Nov 26, chat 187): D2148, for D2642, D2643; 38000 -> 38150 (26 Nov 26, chat 187): D2148, for D2640, D2641; 37850 -> 38000 (26 Nov 26, chat 187): D2148, for D2639; 37650 -> 37850 (26 Nov 26, chat 187): D2148, for D2638; 37400 -> 37650 (25 Nov 26, chat 176, main brought in): D2148, main's raise for D2345 added to this branch's, D2345 joined to D2634 on the one-door line; 37250 -> 37400 (25 Nov 26, chat 175): D2148, for D2635, D2636; 37050 -> 37250 (25 Nov 26, chat 175): D2148, for D2634; 36950 -> 37050 (25 Nov 26, chat 175): D2148, for D2633; 36650 -> 36950 (25 Nov 26, chat 175): D2148, for D2632; 36550 -> 36650 (25 Nov 26, chat 175): D2148, for D2631; 36400 -> 36550 (25 Nov 26, chat 175): D2148, for D2630; 36100 -> 36400 (25 Nov 26, chat 175): D2148, for D2629; 35300 -> 36100 (25 Nov 26, chat 175): D2148, for D2628; 34200 -> 35300 (25 Nov 26, chat 175): D2148, for D2627; 33800 -> 34200 (25 Nov 26, chat 175): D2148, for D2625 and D2626; 33700 -> 33800 (25 Nov 26, chat 175): D2148, for D2623; 33500 -> 33700 (25 Nov 26, chat 175): D2148, for D2622; 33300 -> 33500 (25 Nov 26, chat 175): D2148, for D2621; 32900 -> 33300 (25 Nov 26, chat 175): D2148, for D2598, D2599, D2620; 32700 -> 32900 (25 Nov 26, chat 175): D2148, for D2596, D2597; 32000 -> 32700 (24 Nov 26, chat 166): D2148, for D2590-D2595; 31800 -> 32000 (24 Nov 26, chat 162): D2148, for D2405; 31600 -> 31800 (24 Nov 26, chat 162): D2148, for D2402, D2403; 31450 -> 31600 (24 Nov 26, chat 153): D2148, for D2400, D2401; 31300 -> 31450 (24 Nov 26, chat 151): D2148, for D2395, D2396; 31200 -> 31300 (23 Nov 26, chat 151): D2148, for D2389; 31100 -> 31200 (23 Nov 26, chat 151): D2148, for D2387; 31000 -> 31100 (23 Nov 26, chat 150): D2148, for D2383, D2384; 30900 -> 31000 (23 Nov 26, chat 149): D2148, for D2382; 30800 -> 30900 (23 Nov 26, chat 149): D2148, for D2381; 28600 -> 30800 (22 Nov 26, chat 148, main brought in into claude/msq-b1-screens-135): this branch's own raises 27900 -> 30100 (chats 137 and 139, his standing word D2148, for D2303-D2311 and D2317-D2326) added on top of main's 28600; 28150 -> 28600 (22 Nov 26, chat 140): D2148, for D2327; 27900 -> 28150 (22 Nov 26, chat 139): D2148, for D2313; 27650 -> 27900 (22 Nov 26, chat 132): his standing word (D2148), for D2270; 27100 -> 27650 (22 Nov 26, chat 132): his standing word (D2148), for D2261, D2265, D2266; 26950 -> 27100 (21 Nov 26, chat 131): his standing word (D2148), for D2260; 26750 -> 26950 (21 Nov 26, chat 129): his standing word (D2148), for D2253; 26450 -> 26750 (21 Nov 26, chat 129): his standing word (D2148), for D2252; 26100 -> 26450 (21 Nov 26, chat 128): his standing word (D2148), for D2250, D2251; 25650 -> 26100 (21 Nov 26, chat 128): his standing word (D2148), for D2248, D2249; 25400 -> 25650 (21 Nov 26, chat 128): his standing word (D2148), for D2247; 25000 -> 25400 (21 Nov 26, chat 127): his standing word (D2148), for D2245, D2246; 24650 -> 25000 (20 Nov 26, chat 125): his standing word (D2148), for D2243; 24450 -> 24650 (20 Nov 26, chat 125): his standing word (D2148), for D2239-D2242; 24300 -> 24450 (19 Nov 26, chat 116): his standing word (D2148), for D2225; 24100 -> 24300 (19 Nov 26, chat 111): his standing word (D2148), for D2222, D2223; 23600 -> 24100 (19 Nov 26, chat 110), for D2217, D2218, D2221; 23350 -> 23600 (19 Nov 26, chat 109), for D2215, D2216; 23150 -> 23350 (19 Nov 26, chat 109), for D2214;the one-line list at 97eaa5251 (21160); 23050 -> 23150 (19 Nov 26, chat 109): his standing word (D2148), for D2211; 22950 -> 23050 (18 Nov 26, chat 108): his standing word (D2148), for D2205; 22850 -> 22950 (18 Nov 26, chat 108): his standing word (D2148), for D2203; 22700 -> 22850 (18 Nov 26, chat 108): his standing word (D2148), for D2202; 22500 -> 22700 (18 Nov 26, chat 108): his standing word (D2148), for D2200; 22150 -> 22500 (18 Nov 26, chat 108): his standing word (D2148), for D2199; 21800 -> 22150 (18 Nov 26, chat 108): his standing word (D2148), for D2197 and D2198;21600 -> 21800 (18 Nov 26, chat 108): his standing word (D2148), for D2192; 21200 -> 21600 (17 Nov 26, chat 106): his standing word (D2148), for D2191; 21160 -> 21200 (17 Nov 26, chat 103): his standing word (D2148), for D2165 cited beside D2160   // joined 17 Dec 26, chat 457 (the guard branch brought into claude/lookback-fable-441; the merged page 56037 bytes, inside 56100): 54600 -> 54850 (16 Dec 26, chat 447): his D3601, named to him - the bring-in of main joins this branch's D4183 line with main's lines; 54836 bytes. 54200 -> 54600 (13 Dec 26, chat 376): D3601, D4005's line and its cites; 54000 -> 54200 (11 Dec 26, chat 359): D3601, D3612's words.   // 53800 -> 54000 (11 Dec 26, chat 356): D3601, D3609's line; named to him.   // 53500 -> 53800 (11 Dec 26, chat 344): D3601, D3607's line; named to him.   // 53300 -> 53500 (11 Dec 26, chat 344): D3601, D3604's clause; named to him.   // 53000 -> 53300 (11 Dec 26, chat 344's helper): D3601, for D3316-D3318's line joined with the bell section's. Before: 51800 -> 53000 (11 Dec 26, chat 344's night helper: the bell section ([MSQ-S3-BELL]) joined into the batch, both sides' lines joined, 52,594 bytes, with room for D3360's line rewritten as built; raised without asking him, his D3600, which restates D2148 in full). The batch's own, before the join: by: D3601 (11 Dec 26, chat 344) restates D3600 in full, which restated D2148 in full, so it carries every raise below made under D2148;   // 51600 -> 51800 (8 Dec 26, chat 325: his D3446, D3491, D2148, named to him; 51660 bytes). Before: 51300 -> 51600 (8 Dec 26, chat 323: his D3442, D2148, named to him; 51,514 bytes). Before: 51100 -> 51300 (8 Dec 26, chat 321: his D3436, D2148, named to him; 51,187 bytes). Before: 50700 -> 51100 (7 Dec 26, chat 308: his D3413, D2148, named to him); 50400 -> 50700 (6 Dec 26, chat A300: his D3368, D2148, named to him); 50100 -> 50400 (5 Dec 26, chat A297: his D3613, D2148, named to him); 49500 -> 50100 (5 Dec 26, chat A285, the batch brought in): D2148, for D3349, D3350 beside A288's D3340-D3342. Before: 49200 -> 49500 (5 Dec 26, chat A288): D2148, for D3340-D3342. Before: 49000 -> 49200 (5 Dec 26, chat A283): D2148, for D3337, D3338. Before: 48100 -> 49000 (5 Dec 26, coordinator C280): D2148, for D3323-D3331. Before: 47600 -> 48100 (5 Dec 26, chat 248): D2148, for D3304, D3305, D3226. Before: 47100 -> 47600 (3 Dec 26, chat 238): D2148, for D3164-D3170, D3222. Before: 46700 -> 47100 (3 Dec 26, chat 235): D2148, for D3161, D3302, D3303, D3128. Before: 45900 -> 46700 (2 Dec 26, chat 232): D2148, for D3097-D3104. Before: 45300 -> 45900 (1 Dec 26, chat 230): D2148, for D3082-D3086. Before: 45000 -> 45300 (1 Dec 26, chat 230): D2148, for D3081. Before: 44600 -> 45000 (1 Dec 26, chat 227): D2148, for D3004-D3007. Before: 44050 -> 44600 (30 Nov 26, chat 224): D2148, for D3092-D3095. Before: 43750 -> 44050 (30 Nov 26, chat 223): D2148, for D2990. Before: 43350 -> 43750 (29 Nov 26, chat 218): D2148, for D2960-D2962. Before: 43100 -> 43350 (29 Nov 26, A217): D2148, for D2955. Before: 43000 -> 43100 (29 Nov 26, A217): D2148, for D2952. Before: 42800 -> 43000 (28 Nov 26, A216): D2148, for D2910, D2911. Before: 42300 -> 42800 (28 Nov 26, C214): D2148, for D2907, D2908. Before: 41900 -> 42300 (28 Nov 26, C210): D2148, for D2899, D2900, D2902, D2903. Before: 41700 -> 41900 (D2845-D2847). Before: 41400 -> 41700 (27 Nov 26, chat 206): D2148, for D2834-D2838; 41100 -> 41400 (27 Nov 26, chat 206): D2148, for D2821; 40900 -> 41100 (27 Nov 26, chat 206): D2148, for D2816-D2817; 40800 -> 40900 (26 Nov 26, chat 206): D2148, for D2813-D2814; 40400 -> 40800 (26 Nov 26, chat 202): D2148, for D2806-D2808; 40000 -> 40400 (26 Nov 26, chat 193): D2148, for D2740-D2742; 39800 -> 40000 (26 Nov 26, chat 191): D2148, for D2729-D2731; 39700 -> 39800 (26 Nov 26, chat 191): D2148, for D2726; 38900 -> 39700 (26 Nov 26, chat 190): D2148, for D2652-D2655; 38800 -> 38900 (26 Nov 26, chat 188): D2148, for D2651; 38650 -> 38800 (26 Nov 26, chat 188): D2148, for D2650; 38550 -> 38650 (26 Nov 26, chat 188): D2148, for D2649; 38450 -> 38550 (26 Nov 26, chat 188): D2148, for D2647; 38300 -> 38450 (26 Nov 26, chat 188): D2148, for D2646; 38150 -> 38300 (26 Nov 26, chat 187): D2148, for D2642, D2643; 38000 -> 38150 (26 Nov 26, chat 187): D2148, for D2640, D2641; 37850 -> 38000 (26 Nov 26, chat 187): D2148, for D2639; 37650 -> 37850 (26 Nov 26, chat 187): D2148, for D2638; 37400 -> 37650 (25 Nov 26, chat 176, main brought in): D2148, main's raise for D2345 added to this branch's, D2345 joined to D2634 on the one-door line; 37250 -> 37400 (25 Nov 26, chat 175): D2148, for D2635, D2636; 37050 -> 37250 (25 Nov 26, chat 175): D2148, for D2634; 36950 -> 37050 (25 Nov 26, chat 175): D2148, for D2633; 36650 -> 36950 (25 Nov 26, chat 175): D2148, for D2632; 36550 -> 36650 (25 Nov 26, chat 175): D2148, for D2631; 36400 -> 36550 (25 Nov 26, chat 175): D2148, for D2630; 36100 -> 36400 (25 Nov 26, chat 175): D2148, for D2629; 35300 -> 36100 (25 Nov 26, chat 175): D2148, for D2628; 34200 -> 35300 (25 Nov 26, chat 175): D2148, for D2627; 33800 -> 34200 (25 Nov 26, chat 175): D2148, for D2625 and D2626; 33700 -> 33800 (25 Nov 26, chat 175): D2148, for D2623; 33500 -> 33700 (25 Nov 26, chat 175): D2148, for D2622; 33300 -> 33500 (25 Nov 26, chat 175): D2148, for D2621; 32900 -> 33300 (25 Nov 26, chat 175): D2148, for D2598, D2599, D2620; 32700 -> 32900 (25 Nov 26, chat 175): D2148, for D2596, D2597; 32000 -> 32700 (24 Nov 26, chat 166): D2148, for D2590-D2595; 31800 -> 32000 (24 Nov 26, chat 162): D2148, for D2405; 31600 -> 31800 (24 Nov 26, chat 162): D2148, for D2402, D2403; 31450 -> 31600 (24 Nov 26, chat 153): D2148, for D2400, D2401; 31300 -> 31450 (24 Nov 26, chat 151): D2148, for D2395, D2396; 31200 -> 31300 (23 Nov 26, chat 151): D2148, for D2389; 31100 -> 31200 (23 Nov 26, chat 151): D2148, for D2387; 31000 -> 31100 (23 Nov 26, chat 150): D2148, for D2383, D2384; 30900 -> 31000 (23 Nov 26, chat 149): D2148, for D2382; 30800 -> 30900 (23 Nov 26, chat 149): D2148, for D2381; 28600 -> 30800 (22 Nov 26, chat 148, main brought in into claude/msq-b1-screens-135): this branch's own raises 27900 -> 30100 (chats 137 and 139, his standing word D2148, for D2303-D2311 and D2317-D2326) added on top of main's 28600; 28150 -> 28600 (22 Nov 26, chat 140): D2148, for D2327; 27900 -> 28150 (22 Nov 26, chat 139): D2148, for D2313; 27650 -> 27900 (22 Nov 26, chat 132): his standing word (D2148), for D2270; 27100 -> 27650 (22 Nov 26, chat 132): his standing word (D2148), for D2261, D2265, D2266; 26950 -> 27100 (21 Nov 26, chat 131): his standing word (D2148), for D2260; 26750 -> 26950 (21 Nov 26, chat 129): his standing word (D2148), for D2253; 26450 -> 26750 (21 Nov 26, chat 129): his standing word (D2148), for D2252; 26100 -> 26450 (21 Nov 26, chat 128): his standing word (D2148), for D2250, D2251; 25650 -> 26100 (21 Nov 26, chat 128): his standing word (D2148), for D2248, D2249; 25400 -> 25650 (21 Nov 26, chat 128): his standing word (D2148), for D2247; 25000 -> 25400 (21 Nov 26, chat 127): his standing word (D2148), for D2245, D2246; 24650 -> 25000 (20 Nov 26, chat 125): his standing word (D2148), for D2243; 24450 -> 24650 (20 Nov 26, chat 125): his standing word (D2148), for D2239-D2242; 24300 -> 24450 (19 Nov 26, chat 116): his standing word (D2148), for D2225; 24100 -> 24300 (19 Nov 26, chat 111): his standing word (D2148), for D2222, D2223; 23600 -> 24100 (19 Nov 26, chat 110), for D2217, D2218, D2221; 23350 -> 23600 (19 Nov 26, chat 109), for D2215, D2216; 23150 -> 23350 (19 Nov 26, chat 109), for D2214;the one-line list at 97eaa5251 (21160); 23050 -> 23150 (19 Nov 26, chat 109): his standing word (D2148), for D2211; 22950 -> 23050 (18 Nov 26, chat 108): his standing word (D2148), for D2205; 22850 -> 22950 (18 Nov 26, chat 108): his standing word (D2148), for D2203; 22700 -> 22850 (18 Nov 26, chat 108): his standing word (D2148), for D2202; 22500 -> 22700 (18 Nov 26, chat 108): his standing word (D2148), for D2200; 22150 -> 22500 (18 Nov 26, chat 108): his standing word (D2148), for D2199; 21800 -> 22150 (18 Nov 26, chat 108): his standing word (D2148), for D2197 and D2198;21600 -> 21800 (18 Nov 26, chat 108): his standing word (D2148), for D2192; 21200 -> 21600 (17 Nov 26, chat 106): his standing word (D2148), for D2191; 21160 -> 21200 (17 Nov 26, chat 103): his standing word (D2148), for D2165 cited beside D2160 The bell branch's own, before the join: 50500 -> 51000 (7 Dec 26, chat 305): D2148, for D3400. Before: 50400 -> 50500 (6 Dec 26, chat 298): D2148, for D3363. Before: 50100 -> 50400 (5 Dec 26, chat A296): D2148, for D3359, D3360. Before: 49500 -> 50100 (5 Dec 26, chat A285, the batch brought in): D2148, for D3349, D3350 beside A288's D3340-D3342. Before: 49200 -> 49500 (5 Dec 26, chat A288): D2148, for D3340-D3342. Before: 49000 -> 49200 (5 Dec 26, chat A283): D2148, for D3337, D3338. Before: 48100 -> 49000 (5 Dec 26, coordinator C280): D2148, for D3323-D3331. Before: 47600 -> 48100 (5 Dec 26, chat 248): D2148, for D3304, D3305, D3226. Before: 47100 -> 47600 (3 Dec 26, chat 238): D2148, for D3164-D3170, D3222. Before: 46700 -> 47100 (3 Dec 26, chat 235): D2148, for D3161, D3302, D3303, D3128. Before: 45900 -> 46700 (2 Dec 26, chat 232): D2148, for D3097-D3104. Before: 45300 -> 45900 (1 Dec 26, chat 230): D2148, for D3082-D3086. Before: 45000 -> 45300 (1 Dec 26, chat 230): D2148, for D3081. Before: 44600 -> 45000 (1 Dec 26, chat 227): D2148, for D3004-D3007. Before: 44050 -> 44600 (30 Nov 26, chat 224): D2148, for D3092-D3095. Before: 43750 -> 44050 (30 Nov 26, chat 223): D2148, for D2990. Before: 43350 -> 43750 (29 Nov 26, chat 218): D2148, for D2960-D2962. Before: 43100 -> 43350 (29 Nov 26, A217): D2148, for D2955. Before: 43000 -> 43100 (29 Nov 26, A217): D2148, for D2952. Before: 42800 -> 43000 (28 Nov 26, A216): D2148, for D2910, D2911. Before: 42300 -> 42800 (28 Nov 26, C214): D2148, for D2907, D2908. Before: 41900 -> 42300 (28 Nov 26, C210): D2148, for D2899, D2900, D2902, D2903. Before: 41700 -> 41900 (D2845-D2847). Before: 41400 -> 41700 (27 Nov 26, chat 206): D2148, for D2834-D2838; 41100 -> 41400 (27 Nov 26, chat 206): D2148, for D2821; 40900 -> 41100 (27 Nov 26, chat 206): D2148, for D2816-D2817; 40800 -> 40900 (26 Nov 26, chat 206): D2148, for D2813-D2814; 40400 -> 40800 (26 Nov 26, chat 202): D2148, for D2806-D2808; 40000 -> 40400 (26 Nov 26, chat 193): D2148, for D2740-D2742; 39800 -> 40000 (26 Nov 26, chat 191): D2148, for D2729-D2731; 39700 -> 39800 (26 Nov 26, chat 191): D2148, for D2726; 38900 -> 39700 (26 Nov 26, chat 190): D2148, for D2652-D2655; 38800 -> 38900 (26 Nov 26, chat 188): D2148, for D2651; 38650 -> 38800 (26 Nov 26, chat 188): D2148, for D2650; 38550 -> 38650 (26 Nov 26, chat 188): D2148, for D2649; 38450 -> 38550 (26 Nov 26, chat 188): D2148, for D2647; 38300 -> 38450 (26 Nov 26, chat 188): D2148, for D2646; 38150 -> 38300 (26 Nov 26, chat 187): D2148, for D2642, D2643; 38000 -> 38150 (26 Nov 26, chat 187): D2148, for D2640, D2641; 37850 -> 38000 (26 Nov 26, chat 187): D2148, for D2639; 37650 -> 37850 (26 Nov 26, chat 187): D2148, for D2638; 37400 -> 37650 (25 Nov 26, chat 176, main brought in): D2148, main's raise for D2345 added to this branch's, D2345 joined to D2634 on the one-door line; 37250 -> 37400 (25 Nov 26, chat 175): D2148, for D2635, D2636; 37050 -> 37250 (25 Nov 26, chat 175): D2148, for D2634; 36950 -> 37050 (25 Nov 26, chat 175): D2148, for D2633; 36650 -> 36950 (25 Nov 26, chat 175): D2148, for D2632; 36550 -> 36650 (25 Nov 26, chat 175): D2148, for D2631; 36400 -> 36550 (25 Nov 26, chat 175): D2148, for D2630; 36100 -> 36400 (25 Nov 26, chat 175): D2148, for D2629; 35300 -> 36100 (25 Nov 26, chat 175): D2148, for D2628; 34200 -> 35300 (25 Nov 26, chat 175): D2148, for D2627; 33800 -> 34200 (25 Nov 26, chat 175): D2148, for D2625 and D2626; 33700 -> 33800 (25 Nov 26, chat 175): D2148, for D2623; 33500 -> 33700 (25 Nov 26, chat 175): D2148, for D2622; 33300 -> 33500 (25 Nov 26, chat 175): D2148, for D2621; 32900 -> 33300 (25 Nov 26, chat 175): D2148, for D2598, D2599, D2620; 32700 -> 32900 (25 Nov 26, chat 175): D2148, for D2596, D2597; 32000 -> 32700 (24 Nov 26, chat 166): D2148, for D2590-D2595; 31800 -> 32000 (24 Nov 26, chat 162): D2148, for D2405; 31600 -> 31800 (24 Nov 26, chat 162): D2148, for D2402, D2403; 31450 -> 31600 (24 Nov 26, chat 153): D2148, for D2400, D2401; 31300 -> 31450 (24 Nov 26, chat 151): D2148, for D2395, D2396; 31200 -> 31300 (23 Nov 26, chat 151): D2148, for D2389; 31100 -> 31200 (23 Nov 26, chat 151): D2148, for D2387; 31000 -> 31100 (23 Nov 26, chat 150): D2148, for D2383, D2384; 30900 -> 31000 (23 Nov 26, chat 149): D2148, for D2382; 30800 -> 30900 (23 Nov 26, chat 149): D2148, for D2381; 28600 -> 30800 (22 Nov 26, chat 148, main brought in into claude/msq-b1-screens-135): this branch's own raises 27900 -> 30100 (chats 137 and 139, his standing word D2148, for D2303-D2311 and D2317-D2326) added on top of main's 28600; 28150 -> 28600 (22 Nov 26, chat 140): D2148, for D2327; 27900 -> 28150 (22 Nov 26, chat 139): D2148, for D2313; 27650 -> 27900 (22 Nov 26, chat 132): his standing word (D2148), for D2270; 27100 -> 27650 (22 Nov 26, chat 132): his standing word (D2148), for D2261, D2265, D2266; 26950 -> 27100 (21 Nov 26, chat 131): his standing word (D2148), for D2260; 26750 -> 26950 (21 Nov 26, chat 129): his standing word (D2148), for D2253; 26450 -> 26750 (21 Nov 26, chat 129): his standing word (D2148), for D2252; 26100 -> 26450 (21 Nov 26, chat 128): his standing word (D2148), for D2250, D2251; 25650 -> 26100 (21 Nov 26, chat 128): his standing word (D2148), for D2248, D2249; 25400 -> 25650 (21 Nov 26, chat 128): his standing word (D2148), for D2247; 25000 -> 25400 (21 Nov 26, chat 127): his standing word (D2148), for D2245, D2246; 24650 -> 25000 (20 Nov 26, chat 125): his standing word (D2148), for D2243; 24450 -> 24650 (20 Nov 26, chat 125): his standing word (D2148), for D2239-D2242; 24300 -> 24450 (19 Nov 26, chat 116): his standing word (D2148), for D2225; 24100 -> 24300 (19 Nov 26, chat 111): his standing word (D2148), for D2222, D2223; 23600 -> 24100 (19 Nov 26, chat 110), for D2217, D2218, D2221; 23350 -> 23600 (19 Nov 26, chat 109), for D2215, D2216; 23150 -> 23350 (19 Nov 26, chat 109), for D2214;the one-line list at 97eaa5251 (21160); 23050 -> 23150 (19 Nov 26, chat 109): his standing word (D2148), for D2211; 22950 -> 23050 (18 Nov 26, chat 108): his standing word (D2148), for D2205; 22850 -> 22950 (18 Nov 26, chat 108): his standing word (D2148), for D2203; 22700 -> 22850 (18 Nov 26, chat 108): his standing word (D2148), for D2202; 22500 -> 22700 (18 Nov 26, chat 108): his standing word (D2148), for D2200; 22150 -> 22500 (18 Nov 26, chat 108): his standing word (D2148), for D2199; 21800 -> 22150 (18 Nov 26, chat 108): his standing word (D2148), for D2197 and D2198;21600 -> 21800 (18 Nov 26, chat 108): his standing word (D2148), for D2192; 21200 -> 21600 (17 Nov 26, chat 106): his standing word (D2148), for D2191; 21160 -> 21200 (17 Nov 26, chat 103): his standing word (D2148), for D2165 cited beside D2160 Main's side: 28800 -> 29900 (19 Dec 26, chat 479): his D3601 - its listings (D4232); 28600 -> 28800 (23 Nov 26, chat 148): D2148, for D2345; 28150 -> 28600 (22 Nov 26, chat 140): D2148, for D2327; 27900 -> 28150 (22 Nov 26, chat 139): D2148, for D2313; 27650 -> 27900 (22 Nov 26, chat 132): his standing word (D2148), for D2270; 27100 -> 27650 (22 Nov 26, chat 132): his standing word (D2148), for D2261, D2265, D2266; 26950 -> 27100 (21 Nov 26, chat 131): his standing word (D2148), for D2260; 26750 -> 26950 (21 Nov 26, chat 129): his standing word (D2148), for D2253; 26450 -> 26750 (21 Nov 26, chat 129): his standing word (D2148), for D2252; 26100 -> 26450 (21 Nov 26, chat 128): his standing word (D2148), for D2250, D2251; 25650 -> 26100 (21 Nov 26, chat 128): his standing word (D2148), for D2248, D2249; 25400 -> 25650 (21 Nov 26, chat 128): his standing word (D2148), for D2247; 25000 -> 25400 (21 Nov 26, chat 127): his standing word (D2148), for D2245, D2246; 24650 -> 25000 (20 Nov 26, chat 125): his standing word (D2148), for D2243; 24450 -> 24650 (20 Nov 26, chat 125): his standing word (D2148), for D2239-D2242; 24300 -> 24450 (19 Nov 26, chat 116): his standing word (D2148), for D2225; 24100 -> 24300 (19 Nov 26, chat 111): his standing word (D2148), for D2222, D2223; 23600 -> 24100 (19 Nov 26, chat 110), for D2217, D2218, D2221; 23350 -> 23600 (19 Nov 26, chat 109), for D2215, D2216; 23150 -> 23350 (19 Nov 26, chat 109), for D2214;the one-line list at 97eaa5251 (21160); 23050 -> 23150 (19 Nov 26, chat 109): his standing word (D2148), for D2211; 22950 -> 23050 (18 Nov 26, chat 108): his standing word (D2148), for D2205; 22850 -> 22950 (18 Nov 26, chat 108): his standing word (D2148), for D2203; 22700 -> 22850 (18 Nov 26, chat 108): his standing word (D2148), for D2202; 22500 -> 22700 (18 Nov 26, chat 108): his standing word (D2148), for D2200; 22150 -> 22500 (18 Nov 26, chat 108): his standing word (D2148), for D2199; 21800 -> 22150 (18 Nov 26, chat 108): his standing word (D2148), for D2197 and D2198;21600 -> 21800 (18 Nov 26, chat 108): his standing word (D2148), for D2192; 21200 -> 21600 (17 Nov 26, chat 106): his standing word (D2148), for D2191; 21160 -> 21200 (17 Nov 26, chat 103): his standing word (D2148), for D2165 cited beside D2160
  ['.claude/rules/decisions/inputs.md', 52689, 52689, 'D1932'],   // the one-line list at b87243496
  ['.claude/rules/decisions/scheduler.md', 141300, 184742, 'D3601'],   // 184740 -> 184742 (2 Jan 27, chat 735): his D3601, to be named to him - main's lines joined with this branch's, nothing trimmed; 184317 -> 184740 (2 Jan 27, chat 731): his D3601, to be named to him - D5002, a new input at its time on each plan is right; 183690 -> 184317 (2 Jan 27, chat 731): his D3601, to be named to him - D5000, an input's place on every plan as it comes on; 183166 -> 183690 (1 Jan 27, chat 717): his D3601, to be named to him - D4965, a new order not highlighted; 182116 -> 183166 (1 Jan 27, chat 717): his D3601, to be named to him - D4964, the day's notes marked by their words; 181656 -> 182116 (1 Jan 27, chat 717): his D3601, to be named to him - D4963, the words a new wave or block brings with it; 181311 -> 181656 (1 Jan 27, chat 680): his D3601, to be named to him - main's lines joined with this branch's D4885; 180506 -> 181311 (1 Jan 27, chat 680): his D3601, to be named to him - D4885, his design for a load; 180358 -> 180506 (31 Dec 26, chat 680): his D3601, named to him - D4883 and D4884, his 'Yes to both'; 179954 -> 180358 (31 Dec 26, chat 680): his D3601, named to him - D4882, his 'act like a new input', one line made two; 179876 -> 179954 (31 Dec 26, chat 680): his D3601, named to him - D4881, his choice of the sign; 179684 -> 179876 (31 Dec 26, chat 680): his D3601, named to him - the join of D4880's lines with main's; 179383 -> 179684 (31 Dec 26, chat 680): his D3601, named to him - D4880's two lines in the place of D4840's one; 179218 -> 179383 (31 Dec 26, chat 680): his D3601, named to him - main's lines joined with this branch's; 178900 -> 179218 (30 Dec 26, chat 653): his D3601, named to him - the join of this branch's D4780 to D4806 with chat 657's D4548 and D4549; the larger of the two kept, the joined page needs 173184 (27 Dec 26, chat 603, the practice join); on the multi-squadron branch: 155011 -> 155077 (26 Dec 26, chat 599): his D3601, named to him - D4590 and D4592 cited on two lines; 154674 -> 155011 (25 Dec 26, chat 593): his D3601 - D4566's line; 154602 -> 154674 (25 Dec 26, chat 593): his D3601, named to him - main's D4552 on its line; 151630 -> 154602 (25 Dec 26, chat 593): his D3601, named to him - main's lines of the In-time batch (D4444 to D4479) joined with this branch's, 154602 bytes; on the day count's: 178260 -> 178900 (26 Dec 26, chat 600): his D3601, named to him - D4585's two lines and its number on the lines it changes; 178000 -> 178260 (26 Dec 26, chat 600): his D3601, named to him - D4582's and D4583's lines; 177600 -> 178000 (26 Dec 26, chat 598): his D3601, named to him - D4580's line; 176200 -> 177600 (25 Dec 26, chat 595): his D3601, named to him - D4571 and D4572's two lines; 176000 -> 176200 (25 Dec 26, chat 595): his D3601, named to him - the simple "N new" line says its exception whole (D4292); 175100 -> 176000 (25 Dec 26, chat 590): his D3601, named to him - D4567's two lines and its number on nine others; 167500 -> 175100 (25 Dec 26, chat 590, main brought in): his D3601, named to him - main's in-time lines (D4444 to D4479) joined with this branch's; 167220 -> 167500 (25 Dec 26, chat 590, main brought in): his D3601, named to him - main's D4499 lines joined with this branch's; 166540 -> 167220 (25 Dec 26, chat 585, main brought in): his D3601, named to him - main's D4490, D4494, D4496 and D4498 lines joined with this branch's; 165870 -> 166540 (24 Dec 26, chat 581): D3601, his D4540; 165330 -> 165870 (24 Dec 26, chat 573): D3601, his D4532; 165200 -> 165330 (24 Dec 26, chat 573): D3601, his D4531; 165100 -> 165200 (24 Dec 26, chat 566): D3601, his D4530; 164940 -> 165100 (24 Dec 26, chat 566): D3601, the open reading of his D4470; 164050 -> 164940 (23 Dec 26, chat 554): D3601, his D4470 and D4471; 160600 -> 164050 (23 Dec 26, chat 544, main brought in): his D3601, named to him - main's in-time lines (D4317 to D4425) joined with this branch's; 160300 -> 160600 (23 Dec 26, chat 543, main brought in): his D3601, named to him - main's lines joined with this branch's; 159700 -> 160300 (22 Dec 26, chat 519): D3601, his D4314; 159100 -> 159700 (22 Dec 26, chat 516): D3601, his D4313; 158700 -> 159100 (21 Dec 26, chat 504): his D3601, named to him - his D4308 and D4309 stated (Q4, Q5), 159048 bytes; 156592 -> 158700 (20 Dec 26, chat 493): his D3601, named to him - his D4290-D4294 stated (round 14), 158644 bytes; 152939 -> 156592 (17 Dec 26, chat 451) - D3601, his D4200–D4210, round 13 of the draft count: the page lines and citations Astra drafted, D4210 and D4209 cited where they extend D4197, D4198 and D4190, and D4202 cited on its own line only, so the window line's citation chain fits.  // 151625 -> 152939 (16 Dec 26, chat 448) - D3601, his D4189–D4199, round 12 of the draft count, and the changes-window bullet split so its citations state their rulings.  // 149345 -> 151625 (16 Dec 26, chat 433) - D3601, his D4163–D4168, six count rules and their required citations.  // 149100 -> 149345 (16 Dec 26, chat 433) - D3601, his D4162.  // 148800 -> 149100 (16 Dec 26, chat 433): D3601, his D4161.  // 146710 -> 148800 (16 Dec 26, chat 419): D3601, his D4146-D4150.  // 146230 -> 146710 (16 Dec 26, chat 419): D3601, his D4141-D4143.  // 143710 -> 146230 (16 Dec 26, chat 419): D3601, his D4130-D4134 and D4136-D4139.  // 143500 -> 143710 (15 Dec 26, chat 418): his D3601, named to him - his D4077 (a publish and its used signatures never marked NEW) rewrites two bullets; 143400 -> 143500 (15 Dec 26, chat 414): his D3601, named to him - his D4076 (a publish counts nothing) rewrites four bullets and cites itself on six.  // 142800 -> 143400 (15 Dec 26, chat 406): D3601, his D4073.  //142060 -> 142800 (15 Dec 26, chat 401): D3601, his D4048 and D4049.  //141900 -> 142060 (15 Dec 26, chat 401): D3601, his D4047.  //141300 -> 141900 (14 Dec 26, chat 397): D3601, his D4028 and D4029; 140500 -> 141300 (12 Dec 26, chat 368): D3601, his D3954-D3957 and D3959; 140200 -> 140500 (11 Dec 26, chat 361): D3601, his D3498 and D3501; 140000 -> 140200 (11 Dec 26, chat 360): D3601, his D3495; 139600 -> 140000 (11 Dec 26, chat 360): D3601, his D3494; 139400 -> 139600 (11 Dec 26, chat 351): D3601, the D3466/D3467 lines; 139100 -> 139400 (5 Dec 26, chat 277): D2148, his D3280-D3282; 138900 -> 139100 (4 Dec 26, chat 263): D2148, main's D3156 line joined at the merge of main; 138800 -> 138900 (4 Dec 26, chat 249): D2148, his D3223; 138700 -> 138800 (4 Dec 26, chat 249): D2148, D3272's browser test on the paths: list; 138600 -> 138700 (3 Dec 26, chat 241): D2148, his D3172; 138400 -> 138600 (3 Dec 26, chat 241): D2148, his D3171; 138300 -> 138400 (3 Dec 26, chat 241): D2148, his D3163; 138000 -> 138300 (3 Dec 26, chat 236): D2148, his D3133, D3134, D3139; 137800 -> 138000 (3 Dec 26, chat 236): D2148, his D3131; 137600 -> 137800 (3 Dec 26, chat 233): D2148, his D3122-D3125; 137400 -> 137600 (3 Dec 26, chat 233): D2148, his D3078, D3079; 137200 -> 137400 (3 Dec 26, chat 233): D2148, his D3077; 136900 -> 137200 (2 Dec 26, chat 233): D2148, his D3073, D3074; 136400 -> 136900 (2 Dec 26, chat 233): D2148, main's D2958 and D3032 lines joined at the merge of main; 136000 -> 136400 (2 Dec 26, chat 233): D2148, his D3072, D3068, D3069; 135700 -> 136000 (1 Dec 26, chat 229): D2148, his D3060-D3065; 134200 -> 135700 (30 Nov 26, chat 223): D2148, his D3010-D3020; 133700 -> 134200 (30 Nov 26, chat 222): D2148, his D2980, D2981, D2982; 133300 -> 133700 (30 Nov 26, chat 221): D2148, his D2974, D2975, D2976; 133100 -> 133300 (29 Nov 26, chat 221): D2148, his D2970 and D2971; 132900 -> 133100 (29 Nov 26, chat 214): D2148, his D2947 and D2949; 132700 -> 132900 (29 Nov 26, chat 212): D2148, his D2944 and D2945; 130800 -> 132700 (28 Nov 26, chat 198): D2148, the notes branch's lines joined at the merge of main; 126400 -> 130800 (28 Nov 26, chat 211): D2148, the readings-lapse branch's lines (to 126000, at 6cc24ff72) joined with main's at the merge of main;   // 125000 -> 126400 (27 Nov 26, chat 208): D2148, for D2753–D2759; 124800 -> 125000 (27 Nov 26, chat 207): D2148, for D2579 / D2581 / D2582 / D2584 / D2750 / D2751 marked built; 124400 -> 124800 (26 Nov 26, chat 203): D2148, for main's D2770–D2775 joined at the merge of main; 124100 -> 124400 (25 Nov 26, chat 181): D2148, for D2587–D2588; 123800 -> 124100 (25 Nov 26, chat 181): D2148, for D2585–D2586; 123500 -> 123800 (25 Nov 26, chat 179): D2148, for D2583–D2584; 123300 -> 123500 (25 Nov 26, chat 179): D2148, for D2581; 123000 -> 123300 (25 Nov 26, chat 176): D2148, for D2575–D2578; 122700 -> 123000 (25 Nov 26, chat 176): D2148, for D2570–D2574; 122400 -> 122700 (25 Nov 26, chat 176): D2148, for D2569; 121900 -> 122400 (25 Nov 26, chat 174): D2148, for D2600–D2601 joined at the merge of main; 121400 -> 121900 (25 Nov 26, chat 174): D2148, for D2521 joined with D2564–D2568 at the merge of main; 120888 -> 121400 (24 Nov 26, chat 169): D2148, for D2564–D2566; before, the one-line list at 5d8ddf6f8 (D1932)  // main: 139600 -> 139700 (14 Dec 26, chat 397): D3601, his D4037/D4038
  ['.claude/rules/decisions/leave-war.md', 121825, 152337, 'D3601'],   // 152200 -> 152337 (2 Jan 27, chat 735): his D3601, to be named to him - main's lines joined with this branch's, nothing trimmed; 152076 -> 152200 (2 Jan 27, chat 733): his D3601, named to him - D4993 cited beside D4992, nothing trimmed; 151359 -> 152076 (2 Jan 27, chat 733): his D3601, named to him - his D4993, unbuilt, nothing trimmed; 150795 -> 151359 (2 Jan 27, chat 730): his D3601, named to him - his D4991 and D4992, unbuilt, nothing trimmed; 150080 -> 150795 (2 Jan 27, chat 730): his D3601, named to him - his D4990, being built, nothing trimmed; 149060 -> 150080 (1 Jan 27, chat 725): his D3601, named to him - his D4971, unbuilt, nothing trimmed; 148464 -> 149060 (1 Jan 27, chat 722): his D3601, named to him - his D4970, unbuilt, nothing trimmed; 147400 -> 148464 (31 Dec 26, chat 711): his D3601, named to him - his D4950, unbuilt, beside main's lines, nothing trimmed; 144616 -> 147400 (31 Dec 26, chat 666): his D3601, named to him - his D4794 to D4799 and D4890 to D4892, beside chat 699's lines; 143697 -> 144616 (31 Dec 26, chat 699): his D3601, named to him - his D4920 (in place of D4752) and D4921, unbuilt, nothing trimmed; 141794 -> 143697 (31 Dec 26, chat 678): his D3601, named to him - his D4749-D4752, unbuilt, nothing trimmed; 141500 -> 141794 (30 Dec 26, chat 660): his D3601, named to him - the join of chat 639's D4744, D4745 and D4747 with chat 656's D4790-D4793.   // 139885 -> 141500 (29 Dec 26, chat 656): his D4790-D4793, unbuilt, nothing trimmed; 139691 -> 139885 (28 Dec 26, chat 621): his D3601, named to him - D4660 on two lines, my own wording tightened first; 139430 -> 139691 (27 Dec 26, chat 603): his D3601, named to him - D4622's line in "Not built yet"; 139400 -> 139430 (25 Dec 26, chat 570): his D3601, named to him - main's citations of D4491 and D4496 joined with this branch's lines, 139430 bytes; 138300 -> 139400 (24 Dec 26, chat 570): his D3601, named to him - D4510 and D4513, a line each, and D4511 on the line of D4435; 136300 -> 138300 (23 Dec 26, chat 561): his D3601, named to him - D4480 to D4483; 136250 -> 136300 (23 Dec 26, chat 556): his D3601, named to him; 136050 -> 136250 (23 Dec 26, chat 550): his D3601, named to him - D4439 on two lines; 135100 -> 136050 (23 Dec 26, chat 546): his D3601, named to him - D4432 to D4435; 134550 -> 135100 (23 Dec 26, chat 530): his D3601, named to him - main's line of D4422 joined; 135066 bytes. 132150 -> 134550 (23 Dec 26, chat 530): his D3601, named to him - D4414, D4415, D4417 and D4419 stated, D4416 cited. 130850 -> 132150 (23 Dec 26, chat 530): his D3601, D4410, D4411 and D4413; named to him. 130550 -> 130850 (22 Dec 26, chat 530): his D3601, D4338 and D4339; named to him. 129450 -> 130550 (21 Dec 26, chat 505): his D3601, named to him - D4278, D4279, D4330 and D4332 stated; 130492 bytes. 121825 -> 129450 (20 Dec 26, chat 496): his D3601, named to him - the bring-in of main joins both sides' lines; 129403 bytes. the one-line list at 0ce71adab Joined 29 Dec 26 with: 139885 -> 139917 (29 Dec 26, chat 657): his D3601, named to him - D4575 and D4576 from the database limits test's branch, my own wording tightened first; 139691 -> 139885
]
const RULING_CEILING = f => f === DECISIONS || f.startsWith(RULINGS_DIR + '/')

/* ---------- git plumbing ---------- */
/* ONE ANSWER PER QUESTION ([TURN-END-CHECK-SLOW], 24 Nov 26). This script only reads — it writes no file and runs no
   git command that changes anything — so a git question asked again in the same run has the same answer, and is asked
   once (the base's rulings files alone were read three times over). A failure is not kept: it is asked again. */
const gitAsked = new Map()
const tryGit = (...args) => {
  const k = args.join('\0')
  if (gitAsked.has(k)) return gitAsked.get(k)
  const answer = readGit(REPO, args, 64 << 20)
  if (answer !== null) gitAsked.set(k, answer)
  return answer
}
/* THE TREE AS IT STANDS, listed once ([TURN-END-CHECK-SLOW], 24 Nov 26). The homes check and the structure check each
   asked the DISK about every listed file (`existsSync`, twice over): with 83,660 files in the tree that was about 20 of
   the Stop hook's 36 seconds, against its 20-second limit — so from 19 Nov 26 the hook was cancelled at the end of
   nearly every turn and its warning never given. git already knows which tracked files are gone from the disk, in one
   call: `diff-files --diff-filter=D` (0.1 seconds here; `ls-files --deleted` gives the same list but asks the disk file
   by file, 8.7 seconds). What that call does NOT list is a file a lean working copy leaves off the disk
   (skip-worktree, "S" — his D2290): for those alone the folder is read, once a folder, and a folder that is not there
   holds nothing. Same answers as before, file for file — wherever git's word could differ from the disk's, the disk
   is still asked (the fresh reader's three cases, 24 Nov 26, the second reproduced as a missed failure):
   - a name git prints in quotes (a letter outside ASCII) never matched a real path — still asked, still no;
   - a name the folder's listing does not hold is still asked (a disk that ignores case);
   - a name git lists as gone is still asked (a file replaced by a folder of its name is "gone" to git, there to the disk);
   - a file git was told not to watch (assume-unchanged — a small letter in `ls-files -v`) is never listed as gone,
     so it is asked: unasked, a home deleted from the disk passed the homes check;
   - if git cannot say which files are gone at all, every file is asked, as before this change.
   Not covered: a file-system monitor (`core.fsmonitor`) giving git a stale answer — not set in this project. */
let treeListed = null
function treeNow() {
  if (treeListed) return treeListed
  const lines = (...a) => (tryGit(...a) || '').split('\n').filter(Boolean)
  const tracked = lines('ls-files'), others = lines('ls-files', '--others', '--exclude-standard')
  const goneSaid = tryGit('diff-files', '--name-only', '--diff-filter=D')
  const deleted = new Set((goneSaid || '').split('\n').filter(Boolean))
  const unwatched = new Set(lines('ls-files', '-v').filter(l => /^[a-z] /.test(l)).map(l => l.slice(2)))
  const skipped = new Set(lines('-c', 'core.quotepath=off', 'ls-files', '-t').filter(l => l.startsWith('S ')).map(l => l.slice(2)))
  const folders = new Map()
  const inItsFolder = f => {
    const cut = f.lastIndexOf('/'), d = cut < 0 ? '' : f.slice(0, cut)
    if (!folders.has(d)) {
      let names = 'ask'
      try { names = new Set(readdirSync(join(REPO, d))) } catch (e) { if (e && (e.code === 'ENOENT' || e.code === 'ENOTDIR')) names = null }
      folders.set(d, names)
    }
    const names = folders.get(d)
    if (names === null) return false
    return (names !== 'ask' && names.has(f.slice(cut + 1))) || existsSync(join(REPO, f))
  }
  const ask = f => existsSync(join(REPO, f))
  const onDisk = goneSaid === null ? ask
    : f => f.startsWith('"') || deleted.has(f) || unwatched.has(f) ? ask(f) : skipped.has(f) ? inItsFolder(f) : true
  return (treeListed = { tracked, others, skipped, onDisk })
}
const isCommit = ref => ref && tryGit('rev-parse', '--verify', '--quiet', `${ref}^{commit}`) !== null

/* The base is what the change is measured against — docsize-rulings.mjs findBase, shared with the recorder. */
const BASE = RL.findBase(tryGit, process.env.DOCSGUARD_BASE)
/* `main` as it stands here, and its commit being brought in right now, or null (docsize-rulings.mjs mergeOfMain) */
const mainNow = RL.mainTips(tryGit), mergeHead = RL.mergeOfMain(tryGit, mainNow)

// The inventory and the stale-lines check share one snapshot of each loaded page and full row.
const snapshot = new Map()
const readNow = f => {
  if (!snapshot.has(f)) snapshot.set(f, existsSync(join(REPO, f)) ? readFileSync(join(REPO, f), 'utf8') : '')
  return snapshot.get(f)
}
const readBase = f => (BASE && tryGit('show', `${BASE}:${f}`)) || ''
const splitLines = t => t.split('\n').map(l => l.replace(/\r$/, ''))

/* Every file that may hold a ruling row, now and at the base: the map, the archive, and each area file
   (tracked or not yet — a new area file counts the moment it exists). */
const areaFilesNow = () => [...new Set([...(tryGit('ls-files', '--', RULINGS_DIR) || '').split('\n'), ...(tryGit('ls-files', '--others', '--exclude-standard', '--', RULINGS_DIR) || '').split('\n')])]
  .filter(f => f.endsWith('.md') && existsSync(join(REPO, f))).sort()
const areaFilesBase = () => BASE ? (tryGit('ls-tree', '-r', '--name-only', BASE, '--', RULINGS_DIR) || '').split('\n').filter(f => f.endsWith('.md')) : []
const fullFilesNow = () => [...new Set([...(tryGit('ls-files', '--', FULL_DIR) || '').split('\n'), ...(tryGit('ls-files', '--others', '--exclude-standard', '--', FULL_DIR) || '').split('\n')])]
  .filter(f => f.endsWith('.md') && existsSync(join(REPO, f))).sort()
const fullFilesBase = () => BASE ? (tryGit('ls-tree', '-r', '--name-only', BASE, '--', FULL_DIR) || '').split('\n').filter(f => f.endsWith('.md')) : []
const rulingFiles = when => [DECISIONS, ...(when === 'base' ? [...areaFilesBase(), ...fullFilesBase()] : [...areaFilesNow(), ...fullFilesNow()]), RULINGS_ARCHIVE]
/* Lines outside code blocks: an example row inside a ``` block is not a ruling, and must neither stand in
   for a lost one nor be moved as one (Astra, 24 Sep 26). fenceStep is job 1's rule, hoisted. */
const unfenced = ls => { let fence = null; return ls.filter(l => { const was = fence; fence = fenceStep(fence, l); return !was && !fence }) }
/* { d: 'D12', file, line } for every `| D<n> |` row — read loosely (`|D12|`, `| D12  |`), so a row typed
   with odd spacing is still counted and protected, and then failed for its shape (Fable, 24 Sep 26) */
const ROW_ID = /^\|\s*(D\d+)\s*\|/
/* kind: 'short' (four `|` — an index line), 'full' (six — the ruling itself) or 'bad' (any other count, failed for it) */
const rulingRowsIn = (f, text) => unfenced(splitLines(text)).filter(l => ROW_ID.test(l)).map(line => ({ d: ROW_ID.exec(line)[1], file: f, line, kind: RL.kindOf(line) }))
const rulingRows = when => rulingFiles(when).flatMap(f => rulingRowsIn(f, when === 'base' ? readBase(f) : readNow(f)))
/* the rules files every chat loads — directly under .claude/rules/, with no `paths:` (doc-structure.md); a page's ruling
   may be stated in one of them instead of on its page (D1735, plan §2) */
const alwaysLoadedRules = () => [...new Set([...(tryGit('ls-files', '--', '.claude/rules') || '').split('\n'), ...(tryGit('ls-files', '--others', '--exclude-standard', '--', '.claude/rules') || '').split('\n')])]
  .filter(f => /^\.claude\/rules\/[^/]+\.md$/.test(f) && existsSync(join(REPO, f)) && !RL.isScoped(readNow(f)))
/* a ruling's IDENTITY is its full row (a malformed one still counts, so it is failed for its shape, never as lost) */
const identityRows = when => rulingRows(when).filter(r => r.kind !== 'short')
/* A row whose ruling cell OPENS with a replaced or spent mark belongs in the archive (DECISIONS.md, step 2). */
const MARKED = RL.MARKED /* one definition, shared with the converter (Fable's code read, D390) */
const rulingCell = line => (line.split('|').map(s => s.trim())[3] || '')
/* The map: DECISIONS.md's rows whose second cell is a backticked ruling file; the last cell lists its D-numbers. */
const MAP_ROW = /^\| ([^|]+?) \| `([^`]+)` \| ([^|]*?) \| ([^|]*?) \|\s*$/
const readMap = text => unfenced(splitLines(text)).map(l => MAP_ROW.exec(l)).filter(m => m && (m[2] === RULINGS_ARCHIVE || m[2].startsWith(RULINGS_DIR + '/')))
  .map(m => ({ area: m[1], file: m[2], ids: m[4].match(/D\d+/g) || [] }))
const MOVER_CMD = 'node raptor-port/scripts/backlog-archive.mjs --rulings'

/* Every path changed since the base: committed, staged, unstaged and untracked. */
function changedPaths() {
  if (!BASE) return []
  const out = new Set()
  for (const l of (tryGit('diff', '--name-only', BASE) || '').split('\n')) if (l) out.add(l)
  for (const l of (tryGit('ls-files', '--others', '--exclude-standard') || '').split('\n')) if (l) out.add(l)
  return [...out]
}
const touchesSrc = paths => paths.some(p => p.startsWith('raptor-port/src/'))

/* Declared exceptions: `Docs-guard-allow:` TRAILERS on the commits since the base, read by git's own
   trailer parser — so the line must sit in the message's final trailer block, and a body line that
   merely mentions the syntax grants nothing (Astra, 23 Sep 26) — plus the env. */
function allowances() {
  const tokens = new Set()
  const add = s => s.split(/[,\s]+/).map(t => t.trim()).filter(Boolean).forEach(t => tokens.add(t))
  if (process.env.DOCSGUARD_ALLOW) add(process.env.DOCSGUARD_ALLOW)
  if (BASE) add(tryGit('log', `${BASE}..HEAD`, '--format=%(trailers:key=Docs-guard-allow,valueonly)') || '')
  return tokens
}

/* ---------- job 1: the inventory ---------- */
const ID_RE = /^### \[([A-Z][A-Z0-9-]+)\]/
/* A code block's `# lines` are not headings. A block opens on 3+ backticks or tildes (up to three
   spaces in) and closes only on the SAME character, at least as long, with nothing after it — so a
   ```-example inside a ````-block, or a ~~~ block, cannot flip the state (Astra, 23 Sep 26).
   backlog-archive.mjs carries the same function; keep the two identical. */
function fenceStep(fence, line) {
  const f = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
  if (!f) return fence
  if (fence) return f[1][0] === fence.ch && f[1].length >= fence.len && !f[2].trim() ? null : fence
  return { ch: f[1][0], len: f[1].length }
}
/* An item runs from its heading to the next heading at EITHER level: `## Done` sits between two
   items, and a span to the next `### [` alone would swallow it (Fable F5). */
function blocks(text) {
  const ls = splitLines(text), out = []
  let cur = null, fence = null
  for (const l of ls) {
    const was = fence
    fence = fenceStep(fence, l)
    const m = was || fence ? null : ID_RE.exec(l)
    if (!was && !fence && (m || /^#{1,3} /.test(l))) { if (cur) out.push(cur); cur = m ? { id: m[1], lines: [l] } : null; continue }
    if (cur) cur.lines.push(l)
  }
  if (cur) out.push(cur)
  return out
}
const countIds = bs => bs.reduce((m, b) => m.set(b.id, (m.get(b.id) || 0) + 1), new Map())
const nonBlank = ls => ls.map(l => l.trimEnd()).filter(l => l.trim())
const multiset = ls => ls.reduce((m, l) => m.set(l, (m.get(l) || 0) + 1), new Map())
const LONG = 40 // a line this long repeating is a doubled body, not a coincidence
const short = s => (s.length > 90 ? s.slice(0, 87) + '...' : s)

function inventory(allow) {
  const fails = [], warns = []
  const now = { live: blocks(readNow(LIVE)), arch: blocks(readNow(ARCHIVE)) }
  const base = { live: blocks(readBase(LIVE)), arch: blocks(readBase(ARCHIVE)) }
  const nowIds = countIds([...now.live, ...now.arch]), baseIds = countIds([...base.live, ...base.arch])

  for (const id of baseIds.keys())
    if (!nowIds.has(id) && !allow.has(`[${id}]`)) fails.push(`[${id}] is GONE — it was at the base and is in neither ${LIVE} nor ${ARCHIVE}`)
  for (const [id, n] of nowIds)
    if (n > 1 && n > (baseIds.get(id) || 0) && !allow.has(`[${id}]`)) fails.push(`[${id}] now appears ${n} times (was ${baseIds.get(id) || 0}) — ids must be unique`)

  const archNow = multiset(nonBlank(splitLines(readNow(ARCHIVE))))
  if (!allow.has('archive-lines')) {
    const lost = []
    for (const [l, n] of multiset(nonBlank(splitLines(readBase(ARCHIVE))))) if ((archNow.get(l) || 0) < n) lost.push(l)
    if (lost.length) fails.push(`${ARCHIVE} is append-only, and ${lost.length} line(s) from the base are gone — first: "${short(lost[0].trim())}"`)
  }

  const liveNowIds = new Set(now.live.map(b => b.id))
  const left = base.live.filter(b => !liveNowIds.has(b.id))
  const liveCommits = BASE ? (tryGit('log', '--format=%H', `${BASE}..HEAD`, '--', LIVE) || '').split('\n').filter(Boolean) : []
  /* Compare what arrived with the item's LAST committed text in the live file, not its text at the
     base: closing an item with a status line and then moving it is normal, and the edit before the
     move is an ordinary visible diff. The move itself is what must be exact. */
  const lastLive = id => {
    const found = src => blocks(src).find(b => b.id === id)
    const head = found(tryGit('show', `HEAD:${LIVE}`) || '')
    if (head) return head
    for (const c of liveCommits) {
      const b = found(tryGit('show', `${c}~1:${LIVE}`) || '')
      if (b) return b
    }
    return null
  }
  /* Every item that was live at the base OR in any commit since (one added on the branch and archived
     later is still a move — Astra) and is now archived instead is compared line for line, counting
     repeats, with ITS OWN archived block — never with the archive as a whole, where a missing line
     that happens to exist in some other archived item would hide the cut (Astra). */
  const everLive = new Map(base.live.map(b => [b.id, b]))
  for (const c of liveCommits) for (const b of blocks(tryGit('show', `${c}:${LIVE}`) || '')) if (!everLive.has(b.id)) everLive.set(b.id, b)
  /* [DOCSGUARD-MERGE] (fixed 24 Sep 26, Astra's red team of the spring clean): an item already in the archive
     AT THE BASE was moved — and checked — on the base's own history. A branch that merged `main` in (D78) still
     carries its own pre-merge commits, whose older live copy of that item is not a second move; comparing the
     two failed a clean merge ("left OUTSTANDING.md but N lines did not arrive"). */
  const archivedAtBase = new Set(base.arch.map(a => a.id))
  for (const [id, b0] of everLive) {
    if (liveNowIds.has(id) || !now.arch.some(a => a.id === id) || archivedAtBase.has(id) || allow.has(`[${id}]`)) continue
    const b = lastLive(id) || b0
    const arrived = multiset(nonBlank(now.arch.filter(a => a.id === id).flatMap(a => a.lines)))
    const missing = [...multiset(nonBlank(b.lines))].filter(([l, n]) => (arrived.get(l) || 0) < n).map(([l]) => l)
    if (missing.length) fails.push(`[${id}] left ${LIVE} but ${missing.length} of its ${nonBlank(b.lines).length} distinct lines did not all arrive in its archived block — truncated on the way? first: "${short(missing[0].trim())}"`)
  }

  if (!allow.has('duplicate-lines')) for (const f of [LIVE, ARCHIVE]) {
    const was = multiset(nonBlank(splitLines(readBase(f))).filter(l => l.trim().length >= LONG))
    for (const [l, n] of multiset(nonBlank(splitLines(readNow(f))).filter(l => l.trim().length >= LONG)))
      if (n > 1 && n > (was.get(l) || 0)) fails.push(`${f}: a line now appears ${n} times (was ${was.get(l) || 0}) — a doubled body? "${short(l.trim())}"`)
  }

  /* A live item losing most of its body is usually a legitimate rewrite, so it is only reported. */
  /* keyed by id AND its occurrence, so the second of two same-id headings is compared to its twin */
  const keyed = bs => { const seen = new Map(); return bs.map(b => { const k = (seen.get(b.id) || 0) + 1; seen.set(b.id, k); return [`${b.id}#${k}`, b] }) }
  const baseLive = new Map(keyed(base.live).map(([k, b]) => [k, nonBlank(b.lines).length]))
  for (const [k, b] of keyed(now.live)) {
    const was = baseLive.get(k), n = nonBlank(b.lines).length
    if (was >= 6 && n < was / 2) warns.push(`[${b.id}] shrank from ${was} to ${n} lines — check nothing was cut by accident`)
  }

  const baseLiveIds = new Set(base.live.map(b => b.id))
  const added = [...liveNowIds].filter(id => !baseLiveIds.has(id)).length
  const allInArchive = left.every(b => now.arch.some(a => a.id === b.id))
  const dNow = identityRows('now').map(r => +r.d.slice(1))
  const dBase = new Set(identityRows('base').map(r => +r.d.slice(1)))
  const dNew = dNow.filter(n => !dBase.has(n)).sort((a, b) => a - b)
  const dRange = dNow.length ? `D${Math.min(...dNow)}–D${Math.max(...dNow)}` : 'none'
  const docsLine = `Docs: OUTSTANDING ${liveNowIds.size} items (+${added} −${left.length}${left.length ? (allInArchive ? `, −${left.length} all in ARCHIVE` : ', NOT all in ARCHIVE') : ''})` +
    ` · DECISIONS ${dRange}${dNew.length ? ` (new: ${dNew.map(n => 'D' + n).join(', ')})` : ''}`
  return { fails, warns, docsLine, live: liveNowIds, archived: new Set(now.arch.map(b => b.id)), baseArchived: archivedAtBase }
}

/* ---------- job 1b: the homes of the rulings (F6) ---------- */
/* D29's row claimed two homes that did not carry it — the "comment that vouches", committed by the
   entry written to stop exactly that. So every `| D<n> |` row's last cell is read: each backticked
   thing that looks like a file must exist, and a row ADDED in this change must have every file it
   names touched by this change too (a home you did not write is not a home) — and every Markdown
   home it names must mention its number ([RULING-HOMES-AUDIT], 28 Sep 26). Paths after "on
   build:" name a future home and are only checked for existence. Memory entries have no path and
   are not checked. `Docs-guard-allow: homes` for a deliberate exception. */
const PATHLIKE = /\/|\.(md|mjs|cjs|js|ts|tsx|sh|json|ya?ml|html|css)$/
function homes(paths, allow) {
  const fails = []
  if (allow.has('homes')) return { fails, ok: true }
  /* only files that exist NOW — `git ls-files` still lists a tracked file this change deleted (Astra) — counting as
     existing a file a lean working copy leaves off the disk: his D2290 keeps the walk pictures out of helpers' copies,
     git marks each "S" (skip-worktree), and two rulings (D340, D1575) name a home in that folder. Without this, every
     helper's copy failed the check while the main folder passed (found 22 Nov 26, [HELPER-COPIES-NO-PICTURES]). */
  const { tracked, others, skipped, onDisk } = treeNow()
  const present = f => existsSync(join(REPO, f)) || skipped.has(f)
  const all = [...tracked, ...others].filter(f => skipped.has(f) || onDisk(f))
  const changed = new Set(paths)
  /* the same token is named by many rows, and a file's name is looked up by its last part — never by reading the whole
     list again for each row ([TURN-END-CHECK-SLOW]); a folder token still reads the list, once */
  const byLastPart = new Map()
  for (const f of all) { const k = f.slice(f.lastIndexOf('/') + 1); if (!byLastPart.has(k)) byLastPart.set(k, []); byLastPart.get(k).push(f) }
  const resolved = new Map()
  const resolve = tok => { if (!resolved.has(tok)) resolved.set(tok, resolveOnce(tok)); return resolved.get(tok) }
  const resolveOnce = tok => {
    /* `…/x`, a bare `x.ts` and a folder `…/briefs/` are all shorthand the rows really use */
    const tail = tok.replace(/^(…|\.\.\.)\//, '').replace(/^(\.\.?\/)+/, '')
    const bySuffix = () => tail.endsWith('/') ? all.filter(f => ('/' + f).includes('/' + tail))
      : (byLastPart.get(tail.slice(tail.lastIndexOf('/') + 1)) || []).filter(f => f === tail || f.endsWith('/' + tail))
    if (tail !== tok.replace(/^(\.\.?\/)+/, '') || !tail.includes('/')) return bySuffix()
    for (const pre of ['', 'raptor-port/', 'raptor-port/src/', 'raptor-port/docs/', 'raptor-port/docs/superpowers/'])
      if (present(pre + tail)) return [pre + tail]
    return bySuffix()
  }
  const baseRows = new Set(identityRows('base').map(r => r.d))
  /* a short line's last cell is its rule, not a home — only the full rows name homes (D390) */
  for (const { line } of identityRows('now')) {
    const m = ROW_ID.exec(line)
    const cells = line.split(' | '), home = cells[cells.length - 1]
    const isNew = !baseRows.has(m[1]), future = home.search(/on build:/i)
    for (const tm of home.matchAll(/`([^`]+)`/g)) {
      const tok = tm[1].trim()
      if (!PATHLIKE.test(tok) || /[{}*<>\s]/.test(tok)) continue
      const hit = resolve(tok)
      if (!hit.length) { fails.push(`${m[1]} names \`${tok}\` as a home, and no such file exists`); continue }
      if (isNew && (future < 0 || tm.index < future) && !hit.some(h => changed.has(h)))
        fails.push(`${m[1]} is new and names \`${tok}\` as a home, but this change does not touch that file — write the ruling there too`)
      /* ...and a document home must SAY its number ([RULING-HOMES-AUDIT], 28 Sep 26): touching a file is not carrying the
         ruling. The audit found rows whose homes had been written without the number — one whose home had never been
         written at all (D21's "corrected" sentence, still stale four days on) — and could check them only by reading. A
         home that names the D-number makes the next audit a search. Markdown homes only (a code comment may cite it, but
         is not required to); the frozen archives are exempt, being append-only; "on build:" homes are future. */
      else if (isNew && (future < 0 || tm.index < future) && tok.endsWith('.md') && !hit.every(isFrozen) && !hit.filter(h => !isFrozen(h)).some(h => citesRuling(readNow(h), m[1])))
        fails.push(`${m[1]} is new and names \`${tok}\` as a home, but that file never mentions ${m[1]} — ${hit.includes(RL.GENERAL_PAGE) && citesRuling(readNow(RL.WHEN_NEEDED), m[1]) ? `it is in ${RL.WHEN_NEEDED} — name that file as its home instead, in the last cell of its full row (D4500)` : 'write the number beside the ruling there, so a later check can find it'}`)
    }
  }
  return { fails, ok: !fails.length }
}
/* the archives are append-only or frozen (D29, HANDOFF-ARCHIVE, docs/archive/): a ruling is never written into them */
const isFrozen = f => [ARCHIVE, RULINGS_ARCHIVE, 'HANDOFF-ARCHIVE.md'].includes(f) || f.startsWith('raptor-port/docs/archive/')
/* does this text mention ruling D<n> — alone ("D21", never inside "D210") or inside a range ("D5–D13", "D338-D340")? */
function citesRuling(text, d) {
  const n = +d.slice(1)
  if (new RegExp('(^|[^A-Za-z0-9])D' + n + '(?![0-9])').test(text)) return true
  for (const r of text.matchAll(/(?:^|[^A-Za-z0-9])D(\d+)\s*[–-]\s*D?(\d+)(?![0-9])/g)) if (+r[1] <= n && n <= +r[2]) return true
  return false
}

/* ---------- job 1c: the rulings themselves and the rule registers (F7) ---------- */
/* The rulings files are the only home of some rulings (D29 rule 2), and rows MOVE between them — to
   an area, to the archive — the same kind of move that destroyed two backlog items. So a D-number at
   the base must still be there, in some rulings file, and none may newly appear twice. Numbers may SKIP:
   parallel branches hold ranges and the later one renumbers its own (D78), so a gap is legal —
   a loss is not. And rulecheck.mjs carries a hand-copied map of ruling ids: a register row
   deleted by accident made nothing red, so every id in that map must still head an entry in a
   behaviour register. `Docs-guard-allow: D<n>` for a deliberate removal. */
const RULECHECK = 'raptor-port/scripts/rulecheck.mjs'
const REGISTERS = 'raptor-port/docs/superpowers/specs'
function rulings(allow) {
  const fails = []
  const allNow = rulingRows('now')
  const rowsNow = allNow.filter(r => r.kind !== 'short')
  const dNow = rowsNow.map(r => r.d)
  const dBase = identityRows('base').map(r => r.d)
  const cNow = multiset(dNow), cBase = multiset(dBase)
  /* Every number the rulings held at the base OR in any commit since — a ruling filed on a branch and
     dropped by a later commit (a bad merge of a branch still in the one-file shape) is a loss too, the
     same way the backlog check reads every commit (Fable, 24 Sep 26). A D78 renumbering declares
     `Docs-guard-allow: D<old>`. Since D390 a ruling's number lives in its FULL row, wherever it sits — the
     full-text folder joins every read, so a row moved into it is a move, never a loss. */
  const ever = new Set(dBase)
  const since = BASE ? (tryGit('log', '--format=%H', `${BASE}..HEAD`, '--', DECISIONS, RULINGS_ARCHIVE, RULINGS_DIR, FULL_DIR) || '').split('\n').filter(Boolean) : []
  /* Each DIFFERENT old version is read once, found by its id, and only its rulings' numbers are kept (23 Dec 26). It read
     every file again at every commit and kept each text: on a branch of 2,400 commits that was 9 minutes and more than
     the 4 GB Node may hold, so the check died with no record lost. One id is one text, so no number is missed; a read
     that fails is not marked as done, and the next commit holding that version asks again. */
  const versionsRead = new Set()
  for (const c of since)
    for (const l of (tryGit('ls-tree', '-r', c, '--', DECISIONS, RULINGS_ARCHIVE, RULINGS_DIR, FULL_DIR) || '').split('\n')) {
      const [, id, f] = /^\d+ blob (\w+)\t(.+\.md)$/.exec(l) || []
      if (!id || versionsRead.has(id)) continue
      const text = readGit(REPO, ['cat-file', 'blob', id], 64 << 20) // not through tryGit, which would keep the text
      if (text === null) continue
      versionsRead.add(id)
      for (const r of rulingRowsIn(f, text)) if (r.kind !== 'short') ever.add(r.d)
    }
  for (const d of ever) if (!cNow.has(d) && !allow.has(d)) fails.push(`${d} is GONE from the rulings (${DECISIONS}, ${RULINGS_DIR}/, ${FULL_DIR}/, ${RULINGS_ARCHIVE}) — a ruling number is never lost${cBase.has(d) ? '' : ' (it was added in a commit since the base)'}`)
  for (const [d, n] of cNow) if (n > 1 && n > (cBase.get(d) || 0) && !allow.has(d)) fails.push(`${d} now appears ${n} times across the rulings files — a row is MOVED, never copied; and a clash with a parallel branch renumbers that branch's own row (D78)`)

  /* THE STRUCTURE KEEPS ITSELF (D137, D390). A ruling lives in its AREA, never in the map file; a row marked replaced
     or spent does not stay live; the archive holds only marked rows; the map agrees with the files; and every live
     full row has exactly one short line in the area file of the same name, and every short line one full row. */
  const areas = new Set(areaFilesNow()), fulls = new Set(fullFilesNow())
  /* the areas already converted to a page (D1735) — keyed by stem, the name an area file shares with its full-text file */
  const pageOf = new Map([...areas].filter(f => RL.isPage(readNow(f))).map(f => [RL.stem(f), f]))
  const isPageFile = f => pageOf.get(RL.stem(f)) === f
  for (const r of allNow) {
    /* the shape every tool here reads: `| D<n> | <d> Mon yy | …` — six `|` for a full row, four for a short line */
    if (!/^\| D\d+ \| \d{1,2} [A-Z][a-z]{2} \d{2} \| /.test(r.line)) fails.push(`${r.d}'s row in ${r.file} is not in the shape "| ${r.d} | <date, e.g. 24 Sep 26> | …" — fix its spacing and date cell`)
    if (r.kind === 'bad') { fails.push(`${r.d}'s row in ${r.file} has ${RL.pipes(r.line)} column dividers — a full row has 6 ("| D<n> | date | his words | meaning | home |"), a short line 4 ("| D<n> | date | the rule |"); a "|" inside a cell is written "\\|"`); continue }
    if (r.kind === 'short') {
      if (!areas.has(r.file)) fails.push(`${r.d}'s short line is in ${r.file} — a short line lives only in an area file under ${RULINGS_DIR}/`)
      continue
    }
    const by = RL.REPLACED_BY.exec(rulingCell(r.line))
    if (by && !dNow.includes(by[1])) fails.push(`${r.d} is marked replaced by ${by[1]}, and no such ruling exists`)
    if (r.file === DECISIONS) fails.push(`${r.d} is written in ${DECISIONS} — a ruling lives in its area's file under ${RULINGS_DIR}/ (the map in ${DECISIONS} names them); move the row there, then run: ${MOVER_CMD}`)
    else if ((areas.has(r.file) || fulls.has(r.file)) && MARKED.test(rulingCell(r.line))) fails.push(`${r.d} is marked replaced/spent but is still in ${r.file} — move it to the archive: ${MOVER_CMD}`)
    else if (r.file === RULINGS_ARCHIVE && !MARKED.test(rulingCell(r.line))) fails.push(`${r.d} is in ${RULINGS_ARCHIVE} without its mark — an archived row opens its ruling cell with **REPLACED BY D<n>** or **SPENT <date>** (${DECISIONS}, step 2)`)
    else if (isPageFile(r.file)) fails.push(`${r.d}'s full row is in ${r.file}, a page — a page holds no rows: state the rule on the page, citing [${r.d}], then run ${MOVER_CMD}, which moves the row whole to ${FULL_DIR}/${RL.stem(r.file)} (${DECISIONS}, the steps for a converted area)`)
    else if (areas.has(r.file)) {
      /* a full row still in an area file: a new ruling not yet converted — say what the converter will do with it */
      const why = RL.headingProblem(r.d, RL.headingOf(RL.cellsOf(r.line)))
      fails.push(`${r.d}'s full row is still in ${r.file} — ${why ? `the converter will refuse it: ${why}` : `move it to ${FULL_DIR}/ and leave its short line: ${MOVER_CMD}`}`)
    }
  }
  /* the index: a short line per live full row, the same area, the same date, within the cap, and a change tail naming
     exactly the rulings its full row's marks name (Fable and Astra's red team: both directions) */
  const fullLive = new Map(rowsNow.filter(r => fulls.has(r.file)).map(r => [r.d, r]))
  const shorts = allNow.filter(r => r.kind === 'short' && areas.has(r.file))
  const shortCount = multiset(shorts.map(r => r.d))
  for (const [d, n] of shortCount) if (n > 1) fails.push(`${d} has ${n} short lines — one ruling, one line`)
  for (const s of shorts) {
    const f = fullLive.get(s.d), p = RL.parseShort(s.line)
    if (!f) { if (!rowsNow.some(r => r.d === s.d && areas.has(r.file))) fails.push(`${s.d}'s short line (${s.file}) has no full row in ${FULL_DIR}/ — a ruling's full row is never lost; restore it, or retire the ruling (${DECISIONS}, step 2)`); continue }
    if (RL.stem(f.file) !== RL.stem(s.file)) fails.push(`${s.d}'s short line is in ${s.file} but its full row in ${f.file} — the full row follows its short line: ${MOVER_CMD}`)
    const cells = RL.cellsOf(f.line)
    if (p.date !== cells[1]) fails.push(`${s.d}'s short line says ${p.date}, its full row ${cells[1]} — the date is the full row's`)
    const bad = RL.shortTextProblem(s.d, p.text)
    if (bad) fails.push(`${bad} (${s.file})`)
    const marks = RL.marksOf(cells), missing = [...marks].filter(x => !p.tail.has(x)), extra = [...p.tail].filter(x => !marks.has(x))
    if (missing.length || extra.length) fails.push(`${s.d}'s short line ${missing.length ? `does not name ${missing.join(', ')}, which ${missing.length > 1 ? 'change' : 'changes'} it` : ''}${missing.length && extra.length ? ', and ' : ''}${extra.length ? `names ${extra.join(', ')}, which its full row carries no mark for` : ''} — write the mark in the full row (${DECISIONS} step 2), then: ${MOVER_CMD}`)
  }
  for (const [d, f] of fullLive) if (!shortCount.has(d) && !pageOf.has(RL.stem(f.file))) fails.push(`${d}'s full row (${f.file}) has no short line — every live ruling loads as one line: ${MOVER_CMD}`)
  /* every area file carries a byte tripwire (Astra's red team: an unregistered file could grow unseen) */
  const tripwired = new Set(RULING_BYTES.map(r => r[0]))
  for (const f of areas) if (!tripwired.has(f)) fails.push(`${f} has no byte tripwire in ${SELF}'s RULING_BYTES — add its row, with the reason, in a docs-only commit`)
  /* the back-mark check (Fable's red team): a NEW row that names an older one beside a change verb ("narrows D293") while
     the older row's marks do not name it — the older row must say so in its own words (DECISIONS.md step 2) */
  const liveCells = new Map(rowsNow.filter(r => fulls.has(r.file) || areas.has(r.file)).map(r => [r.d, RL.cellsOf(r.line)]))
  for (const bm of RL.backMarks(liveCells)) if (!cBase.has(bm.later) && !allow.has(bm.later)) fails.push(`${bm.later} is new and changes ${bm.older}, but ${bm.older}'s full row carries no mark naming ${bm.later} — write one in it ("**— NARROWED <date> BY ${bm.later}: …**"), then: ${MOVER_CMD}`)
  if (areas.size || readMap(readNow(DECISIONS)).length) {
    const map = readMap(readNow(DECISIONS))
    const byFile = new Map()
    for (const m of map) {
      if (byFile.has(m.file)) fails.push(`the map in ${DECISIONS} lists \`${m.file}\` twice`)
      const twice = m.ids.filter((d, i) => m.ids.indexOf(d) !== i)
      if (twice.length) fails.push(`the map in ${DECISIONS} lists ${[...new Set(twice)].join(', ')} twice under \`${m.file}\` — run: ${MOVER_CMD}`)
      byFile.set(m.file, new Set(m.ids))
      if (!existsSync(join(REPO, m.file))) fails.push(`the map in ${DECISIONS} names \`${m.file}\`, and no such file exists`)
    }
    for (const f of [...areas, RULINGS_ARCHIVE]) if (!byFile.has(f) && existsSync(join(REPO, f))) fails.push(`\`${f}\` holds rulings but is not in the map in ${DECISIONS} — add its row, then run: ${MOVER_CMD}`)
    /* a converted area's row in the map lists the rulings of its full-text file, since its page holds no rows (D1735 —
       the fresh Opus reader of the plan, H3: read from the page, the map would empty silently) */
    const mapFileOf = rf => rf.startsWith(FULL_DIR + '/') && pageOf.has(RL.stem(rf)) ? pageOf.get(RL.stem(rf)) : rf
    const stale = []
    for (const r of allNow) { const mf = mapFileOf(r.file); if (r.file !== DECISIONS && byFile.has(mf) && !byFile.get(mf).has(r.d)) stale.push(`${r.d} (in ${r.file.split('/').pop()})`) }
    for (const [f, ids] of byFile) for (const d of ids) if (!allNow.some(r => r.d === d && mapFileOf(r.file) === f)) stale.push(`${d} (listed under ${f.split('/').pop()}, not in it)`)
    if (stale.length) fails.push(`the map in ${DECISIONS} does not match the files — ${stale.slice(0, 6).join(', ')}${stale.length > 6 ? ` and ${stale.length - 6} more` : ''}; run: ${MOVER_CMD}`)
  }

  /* THE PAGES (owner, D1735, 7 Nov 26 — the rules diet, plan raptor-port/docs/superpowers/plans/2026-11-07-rules-diet-plan.md
     §2, §5). For each area converted to a page: its shape (docsize-rulings.mjs pageShapeProblems); every live ruling of
     the area STATED — its number cited on a statement of its own page or, a general ruling, of an always-loaded rules file
     or of a section of the when-needed guide the general page's list says when to open (his D4500, 23 Dec 26)
     (D136 as D1735 narrows it: no longer a line of its own, but never out of what loads; anywhere else a citation only
     points — the step-1 reader's F1); every statement, wherever it stands, that cites a ruling of a converted area also
     cites each live ruling that ruling's full row marks as changing it, another area's included (F2)
     (a narrowing is cited on the line it narrows — the plan's readers, H1b and Astra's finding 2); and no citation of a
     ruling archived as replaced (D201: the line is rewritten in the same change), nor of a number that is no ruling. One
     kind of live ruling is NOT owed a statement (his D3241, D3243, 4 Dec 26): a look-only design choice, its row's last
     cell opening "Look only: [ITEM]" — owed instead its job's backlog item naming it, then a test naming it. Nor a ruling
     held under D3380 (his D3380, D3393): its register entry's mark "Held under D3380: D<n>" stands for it while every test
     the entry cites carries its number and "ask him before changing". The
     check sees citations, not meaning: whether a line says what its rulings say is the fresh reader's, from the
     conversion's account. The always-loaded rules files join the last two checks once the general page converts. */
  if (pageOf.size) {
    /* what the pages owe is read in docsize-rulings.mjs pageDebts — one reading, shared with the recorder, which prints
       each debt as the edit to make (part 2 of the diet's step 1) */
    const archived = new Map(rowsNow.filter(r => r.file === RULINGS_ARCHIVE).map(r => [r.d, RL.cellsOf(r.line)]))
    const live = new Map([...fullLive].map(([d, r]) => [d, { line: r.line, area: RL.stem(r.file) }]))
    /* the guide opened when needed states general rulings too, in a section the page's list says when to open (his D4500) */
    const sources = RL.debtSources({ pages: [...pageOf.values()].map(f => ({ f, text: readNow(f) })), rules: alwaysLoadedRules().map(f => ({ f, text: readNow(f) })),
      guide: readNow(RL.WHEN_NEEDED), bases: RL.guideBases(tryGit, [BASE, mergeHead]) })
    /* a rule taken off the general page and left to words the guide already had: named for a reader, never failed */
    const left = RL.leftToGuide(sources, live)
    if (left.length) console.log(`  note: ${RL.leftNote(left)}`)
    for (const [, f] of pageOf) for (const p of RL.pageShapeProblems(readNow(f))) fails.push(`${f}, a page: ${p}`)
    /* D1941's trial: a ruling named on a trial page's "Built, held by tests" line is taken only when a test names it —
       the one finder, shared with rulecheck.mjs (docsize-rulings.mjs testNamer) */
    /* a look-only design choice (his D3241, D3243 — docsize-rulings.mjs LOOK_ONLY): homed in its job's backlog item while
       that is in the backlog, then held by a test that names it — the check moves, it does not go */
    const backlogItems = RL.itemTexts(readNow(LIVE))
    /* a ruling held under D3380 (his D3380, D3393 — held-by-tests.mjs heldUnder): its register entry's mark, and what its
       cited tests carry, stand for a page line */
    const heldMarks = heldUnder({ registerPath: join(ROOT, 'docs/held-by-tests.md'), root: ROOT }).marks
    for (const x of RL.pageDebts(sources, live, archived, RL.testNamer(ROOT), id => backlogItems.get(id), id => heldMarks.get(id))) fails.push(
      x.kind === 'held' ? `${x.d} is marked "Held under D3380" (${x.at}), but ${x.problems.join('; ')} — every test its entry cites must carry ${x.d} and the words "ask him before changing" in its title, or in a comment inside it or just above it; a test elsewhere naming it does not count (D3380, D3393): add them to the test, or state the rule on its page again and take the mark off`
      : x.kind === 'look' ? (x.why === 'item'
        ? `${x.d} is a look-only choice homed in [${x.item}], and that item never names ${x.d} — write the choice, with its number, in the item in ${LIVE} (and in its plan), where the chat that builds it will read it (D3241); or state the rule on its page and take "Look only" off its row`
        : `${x.d} is a look-only choice of [${x.item}], which is not in ${LIVE}, and no test names ${x.d} — a build is finished only when a test holds each such choice and names its ruling (D3243): name ${x.d} in the test that holds it, or state the rule on its page and take "Look only" off its row`)
      : x.kind === 'built' ? (x.why === 'area'
        ? `${x.f} line ${x.line} names ${x.d} on its "Built, held by tests" line, but ${x.d} is a ruling of another area — that line takes only this page's own rulings (D1941): point to it under "## From other areas" instead`
        : `${x.f} line ${x.line} names ${x.d} on its "Built, held by tests" line, but no test names ${x.d} — a built ruling leaves the page only when a test that pins it names it (D1941): name it in that test, or state the rule on the page again and take ${x.d} off the line`)
      : x.kind === 'mark' ? `${x.f} line ${x.line} states ${x.d} but does not cite ${x.missing.join(', ')}, which ${x.missing.length > 1 ? 'change' : 'changes'} it (the mark in ${x.d}'s full row) — write the line as it stands since then and cite [${[x.d, ...x.missing].join(', ')}] on it`
      : x.kind === 'stale' ? `${x.f} line ${x.line} cites ${x.d}, which ${x.by} replaced (${RULINGS_ARCHIVE}) — rewrite the line as it stands now and cite the ruling that holds it (D201)`
      : x.kind === 'none' ? `${x.f} line ${x.line} cites ${x.d}, which is no ruling — not in ${FULL_DIR}/ nor ${RULINGS_ARCHIVE}`
      : `${x.d} is a live ruling of ${pageOf.get(x.area)}, a page, and no statement states it${x.at ? ` — it is cited only at ${x.at}, ${x.why === 'elsewhere' ? 'a page or file that may only point to it' : x.why === 'unopened' ? `in the guide's head or in a section no line of ${RL.GENERAL_PAGE}'s list says when to open, which no chat is told to open` : 'which is a list or too short to state anything'}` : ''}: state the rule on its own page — a general ruling may be stated in an always-loaded rules file instead, or, where it matters only at one moment, in a section of ${RL.WHEN_NEEDED} the page's list says when to open (D4500) — and cite [${x.d}] after it (at least four words, two for each ruling cited); or, if it is spent or replaced, mark its full row and archive it (${DECISIONS}, step 2)`)
  }

  const src = readNow(RULECHECK)
  const start = src.indexOf('const RULES = {')
  if (start >= 0) {
    const body = src.slice(start, src.indexOf('\n}\n', start))
    const ids = [...body.matchAll(/^\s+([A-Z]+\d+[a-z]?):/gm)].map(m => m[1])
    /* the registers, plus the clash-check spec the one-absence register names as its own source
       for B1–B9 and H1–H6 (B9 and H5 are written only there) */
    const listed = [...(tryGit('ls-files', REGISTERS) || '').split('\n'), ...(tryGit('ls-files', '--others', '--exclude-standard', '--', REGISTERS) || '').split('\n')] // a new, untracked register counts (Astra)
    const regs = [...new Set(listed)].filter(f => /behaviour-register\.md$|arch-stack-4-clash-check\.md$/.test(f))
    /* an entry is a line that STARTS one — a heading, a bold bullet, a table row, or `B9.` — and
       carries the id near its start, so `- **H4 / Q13**` heads both */
    const leads = regs.flatMap(f => splitLines(readNow(f))).filter(l => /^(#{2,4} |- \*\*|\| |\*\*|[A-Z]+\d+[a-z]?\. )/.test(l)).map(l => l.slice(0, 48))
    for (const id of ids) {
      const re = new RegExp(`(^|[^A-Za-z0-9])${id}(?![A-Za-z0-9])`)
      if (!leads.some(l => re.test(l))) fails.push(`${id} is in ${RULECHECK}'s map but heads no entry in any behaviour register — was its row deleted?`)
    }
  }
  return fails
}

/* ---------- job 1d: misfiling — where a document sits (owner, D140, 24 Sep 26) ----------
   "Teach it such that new info going into the repo will follow this structure automatically." These are not
   SIZE checks (a size never blocks a turn — D29 rule 3, the Stop hook's own promise); they catch a document put
   where the structure has no place for it, so they run with the inventory, at the end of every turn. Only what
   is NEW since the base is judged, so an older file on a parallel branch never fails someone else's change.
   Where each kind of fact belongs: `.claude/rules/doc-structure.md`. */
/* The Markdown files the repo root may hold. A tool that truly needs another one at the root is added here, with
   its reason, in a docs-only commit. HANDOFF-NEXT.md is the three-line signpost his opening line still reads. */
const ROOT_ALLOW = ['README.md', 'HANDOFF.md', 'HANDOFF-NEXT.md', 'HANDOFF-ARCHIVE.md', 'OUTSTANDING.md', 'OUTSTANDING-ARCHIVE.md',
  'DECISIONS.md', 'DECISIONS-ARCHIVE.md', 'CLAUDE.md', 'AGENTS.md']
const HANDOFF = 'HANDOFF.md', NOW_MARK = /^<!-- now:(\S+) -->\s*$/, NOW_END = /^<!-- \/now -->\s*$/
/* HANDOFF.md's SHAPE ([HANDOFF-SHAPE-GUARD], found 25 Sep 26). One span replace ate everything from a ## Now block's
   last lines to the gate counts — the block's <!-- /now -->, the whole ## Next, in order and the ## Gate baseline
   heading — and this gate passed it, three commits running, into main (PR #437): nothing here read HANDOFF.md's
   shape. So: its three headings each once, in order; every block opened by <!-- now:… --> closed by <!-- /now -->
   before the next block or ## heading (a block's own ### title is inside it); every block inside ## Now; no end
   marker with nothing open. Returns the problems as sentences, so the caller can tell a new one from one the base
   already had. */
const HANDOFF_HEADS = ['## Now', '## Next, in order', '## Gate baseline']
function handoffShape(text, sections) {
  if (!text) return []
  const probs = [], raw = splitLines(text)
  let fence = null, start = 0
  // Keep the offsets so a rewritten section includes any fenced examples inside it.
  const ls = raw.map(l => { const was = fence; fence = fenceStep(fence, l); return was || fence ? '' : l })
  const at = HANDOFF_HEADS.map(h => ls.flatMap((l, i) => l.trimEnd() === h ? [i] : []))
  HANDOFF_HEADS.forEach((h, k) => { if (at[k].length !== 1) probs.push(`the heading "${h}" appears ${at[k].length} times — it must appear exactly once`) })
  const once = at.every(a => a.length === 1)
  if (once && !(at[0][0] < at[1][0] && at[1][0] < at[2][0])) probs.push(`its headings are out of order — "${HANDOFF_HEADS.join('", then "')}"`)
  let open = null
  ls.forEach((l, i) => {
    const m = NOW_MARK.exec(l)
    if (m || /^## /.test(l)) {
      if (open) probs.push(`the ## Now block for ${open} has no <!-- /now --> before the next ${m ? `block (${m[1]})` : `heading "${l.trim()}"`}`)
      open = m ? m[1] : null
      start = i + 1
      if (m && at[0].length === 1 && at[1].length === 1 && !(i > at[0][0] && i < at[1][0])) probs.push(`the block for ${m[1]} sits outside ## Now`)
    } else if (NOW_END.test(l)) {
      if (!open) probs.push('a <!-- /now --> closes no block — a block\'s opening <!-- now:<branch> --> line is missing')
      else sections?.set(open, raw.slice(start, i).join('\n'))
      open = null
    }
  })
  if (open) probs.push(`the ## Now block for ${open} has no <!-- /now --> before the end of the file`)
  return probs
}
/* THE PROJECT GUIDE AND ITS FULL TEXT (D391, 28 Sep 26 — the slim-down's guide step, plan §2.6). Most rules in
   raptor-port/CLAUDE.md are ONE line, a short form ending ` · full text: docs/guide-full.md §<heading>`; the text under
   that ### heading in guide-full.md is what stood in the guide, moved whole by `backlog-archive.mjs --move`. A pointer
   to a heading that is not there sends a chat to nothing, and a heading no pointer names is a rule no chat will find
   (Astra's manifest idea, in its lighter form). So: every short form names an existing ### heading; every ### heading is
   named by exactly one short form; every ## there is a section of the guide; a short form states its rule in at most
   GUIDE_SHORT_MAX characters, the cap of a ruling's short line — so the guide cannot grow back one long line at a time
   (crossing it means: move the detail to the full text, never trim the rule's meaning). A line naming the file with a §
   anywhere but at its end is a pointer typed wrong, and fails. Neither file there: nothing to check. */
const GUIDE = 'raptor-port/CLAUDE.md', GUIDE_FULL = 'raptor-port/docs/guide-full.md', GUIDE_SHORT_MAX = 350
const GUIDE_POINTER = / · full text: docs\/guide-full\.md §(.+)$/
function guidePairing() {
  const fails = [], g = readNow(GUIDE), full = readNow(GUIDE_FULL)
  const gl = unfenced(splitLines(g)), pointers = []
  let gSec = null
  for (const l of gl) {
    if (/^## /.test(l)) gSec = l.trim()
    const m = GUIDE_POINTER.exec(l.trimEnd())
    if (m) pointers.push({ name: m[1].trim(), short: l.slice(0, m.index), sec: gSec })
    else if (l.includes('guide-full.md §')) fails.push(`${GUIDE} has a line naming ${GUIDE_FULL} with a § that is not typed as a short form's ending — it must END exactly " · full text: docs/guide-full.md §<heading>" (a space, a middle dot, a space): ${l.slice(0, 80)}…`)
  }
  if (!full) {
    if (pointers.length) fails.push(`${GUIDE} has ${pointers.length} short form(s) pointing into ${GUIDE_FULL}, which is GONE — restore it from the base; it holds the guide's full text`)
    return fails
  }
  const fl = unfenced(splitLines(full))
  const h3 = fl.filter(l => /^### /.test(l)).map(l => l.slice(4).trim())
  /* the ## a full text sits under must be the section its short form sits in (Fable, 28 Sep 26): "above" and "below"
     inside a moved block are read by that section */
  const secOf = new Map()
  { let s = null; for (const l of fl) { if (/^## /.test(l)) s = l.trim(); else if (/^### /.test(l) && !secOf.has(l.slice(4).trim())) secOf.set(l.slice(4).trim(), s) } }
  const guideH2 = new Set(gl.filter(l => /^## /.test(l)).map(l => l.trim()))
  for (const h of fl.filter(l => /^## /.test(l)).map(l => l.trim())) if (!guideH2.has(h)) fails.push(`${GUIDE_FULL} has the section "${h}", which is not a section of ${GUIDE} — its ## headings mirror the guide's, so a moved block is found under the section it came from`)
  const named = new Map()
  for (const p of pointers) named.set(p.name, (named.get(p.name) || 0) + 1)
  for (const h of new Set(h3)) {
    if (h3.filter(x => x === h).length > 1) fails.push(`${GUIDE_FULL} has the heading "### ${h}" more than once — each full text has its own heading`)
    const n = named.get(h) || 0
    if (n !== 1) fails.push(`${GUIDE_FULL} §${h} is named by ${n} short forms in ${GUIDE} — it must be named by exactly one${n ? '' : ' (a full text no short form points to is a rule no chat will find: restore its short form, or move the text back)'}`)
  }
  for (const p of pointers) {
    if (!h3.includes(p.name)) fails.push(`${GUIDE} has a short form pointing to "${GUIDE_FULL} §${p.name}", and there is no such ### heading there — a pointer to nothing`)
    else if (secOf.get(p.name) !== p.sec) fails.push(`${GUIDE_FULL} §${p.name} sits under "${secOf.get(p.name) || 'no ## section'}", but its short form sits in the guide's "${p.sec || 'no ## section'}" — file the full text under the section its short form is in`)
    const n = [...p.short.replace(/^(- |> )/, '')].length
    if (n > GUIDE_SHORT_MAX) fails.push(`${GUIDE}: the short form for §${p.name} is ${n} characters — at most ${GUIDE_SHORT_MAX}: move its detail into the full text, keep the rule (D141 — never cut the rule's meaning to fit)`)
  }
  return fails
}
/* THE DESIGN CHECKER'S SETTINGS, TWO COPIES THAT MUST AGREE ([CI-SMOKE-TIMEOUT], chat 19, 8 Nov 26). The design skill's
   hook reads `.impeccable/config.json` from the chat's CURRENT folder, never a folder above it — so a chat whose shell has
   moved into raptor-port/ read no settings at all: every skip was lost (the engine, the tests) and the side stripes he
   ruled to keep (D1025, D729) were flagged for removal (measured: silent from the top folder, flagged from raptor-port/).
   So raptor-port/.impeccable/config.json is a byte-for-byte copy of the top one, its globs written to match from either
   folder. This check lives here because the Docs guard runs on every pull request; the gates skip `.impeccable/**`. */
const DESIGN_CFG = '.impeccable/config.json', DESIGN_CFG_COPY = 'raptor-port/.impeccable/config.json'
function designCheckerCopies() {
  const a = readNow(DESIGN_CFG), b = readNow(DESIGN_CFG_COPY)
  if (!a && !b) return []
  if (a !== b) return [`${DESIGN_CFG_COPY} must be the same as ${DESIGN_CFG}, byte for byte — the design checker reads the copy in whichever folder the chat is in; copy the changed one over the other`]
  return []
}
/* THE SKILL LOG'S NOTE NUMBERS ([MERGE-ONCE-RECORDS] part 1, 8 Nov 26 — his go, D1930). Each chat numbers its next note
   past the highest it can see, so two branches routinely give two different notes the same number; on 8 Nov 26 the chat
   renumbered by hand in 30 of the log's 34 clashes, and a merge that ends WITHOUT a clash (or a hand merge that forgot)
   would have put both numbers on main with nothing going red — nothing here read the log. So: every `### Observation N:`
   number heads exactly one entry in the log, and no number in the log also heads an entry in the archive folder (a note
   archived on one branch and written anew under its number on another). The archive's own older history is not judged:
   an archived number is never reused, but what was filed there before this check is the store as it stands (D56). A
   heading is read by the one shared definition (docsize-rulings.mjs observationHeads — outside code blocks, Astra 5 of the
   code read): the merge step (records-merge.mjs) cuts entries and finds the next number the same way. */
const SKILL_LOG = '.claude/skill-observations/log.md', SKILL_ARCHIVE = '.claude/skill-observations/archive'
/* Astra 4 of the code read (8 Nov 26): each number is counted across the log AND every archive file together — inside one
   archive, across two, and after both notes of a doubling left the log — and fails when it heads more entries now than it
   did at the base. The base is the gate's own BASE (findBase: the pull request's base commit in CI, DOCSGUARD_BASE;
   locally the fork point from origin/main, else main), read from git the way the backlog's checks read theirs, so a
   doubling already filed before this check is the store as it stands (D56) and only a new one fails. */
function skillLogNumbers() {
  const filesNow = () => [SKILL_LOG, ...[...new Set([...(tryGit('ls-files', '--', SKILL_ARCHIVE) || '').split('\n'), ...(tryGit('ls-files', '--others', '--exclude-standard', '--', SKILL_ARCHIVE) || '').split('\n')])].filter(a => a.endsWith('.md') && existsSync(join(REPO, a))).sort()]
  const filesBase = () => BASE ? [SKILL_LOG, ...(tryGit('ls-tree', '-r', '--name-only', BASE, '--', SKILL_ARCHIVE) || '').split('\n').filter(a => a.endsWith('.md'))] : []
  /* number → { total, by: Map(file → count) } */
  const tallyOf = (files, read) => {
    const t = new Map()
    for (const f of files) for (const { n } of RL.observationHeads(read(f))) {
      if (!t.has(n)) t.set(n, { total: 0, by: new Map() })
      const e = t.get(n); e.total++; e.by.set(f, (e.by.get(f) || 0) + 1)
    }
    return t
  }
  const now = tallyOf(filesNow(), readNow), base = tallyOf(filesBase(), readBase)
  const fails = []
  for (const [n, e] of now) {
    if (e.total < 2 || e.total <= (base.get(n)?.total || 0)) continue
    const where = [...e.by].map(([f, k]) => `${k} in ${f}`).join(', ')
    fails.push(`${SKILL_LOG}: Observation ${n} heads ${e.total} entries — ${where}; each note has its own number, and an archived number is never used again: renumber the one your branch added past the highest on every branch (the skill notes' short form, step 1), and its citations in your own lines`)
  }
  /* round 3 (Opus re-read 3, 8 Nov 26): a code block that never closes would hide every later note heading — the shared
     definition now reads its opener as text, and the gate names it, in the log and each archive file. Only a NEW one
     fails: a file holding more such openers now than at the base, the way the numbers above compare (D56) */
  const unclosed = (text) => RL.unclosedFences((text || '').split('\n'))
  const baseFiles = new Set(filesBase())
  for (const f of filesNow()) {
    const at = unclosed(readNow(f)), was = baseFiles.has(f) ? unclosed(readBase(f)).length : 0
    if (at.length > was) fails.push(`${f}: a code block opened at line ${at.map(i => i + 1).join(', line ')} never closes — close it with the same fence (three or more of the same backtick or tilde), or a later note heading may be read as part of it`)
  }
  return fails
}
/* EVERY APP FILE ON THE FILE MAP (chat 334, 10 Dec 26; reworked by chat 335 the same day, after Astra's and a fresh
   Opus's reads). The rule was always "a new, renamed or deleted file → the file map, in the same change"
   (doc-structure.md), kept by hand; on 10 Dec 26 27 files under raptor-port/src were found named nowhere in
   docs/file-map.md, some there since September. So: a code file under raptor-port/src that is not a test has a ROW.
   - Only the table rows under "## File map" count — never the dated notes above it or prose beside a table: chat 334's
     first version read the whole map, so a note alone passed, and five files passed on another file's name (A1).
   - Each path is read from its own table's folder, the one its "### `raptor-port/src/<folder>/`" heading names: `../`
     leaves that folder; a path starting `src/` or `raptor-port/` is read from the project instead (the Tooling table
     writes them so). A table under any other heading is read from raptor-port/.
   - A bare name (no folder in it) names a file directly in its table's folder, or in a folder the row's first cell
     names (`| \`engine/\` | … \`codes.ts\` … |`) — never a file of the same name somewhere deeper.
   - A pattern needs a folder and a `*` in its last part only (`ui/scheduler/*.css`), read from its table's folder like
     a path, and covers that one folder: `*.ts` alone would cover everything, so it covers nothing.
   - A test is a file whose own name holds `.test.` or `.spec.` (a test helper `x.test.helpers.ts` too — A5).
   - The list of files is git's, read with -z, so a name outside plain letters is not printed in quotes and skipped (A4).
     Untracked files count (this runs at the end of every turn, before anything is committed); a file gone from the disk
     does not.
   - "## Rows owed": the files that had no row when this check came in, one `raptor-port/src/…` path a line, each waiting
     for its row ([FILE-MAP-ROWS-OWED]). The list only shrinks: a path the base's list lacks fails (unless the base had no
     list at all), and a path whose file is gone, or that has its row now, must leave it. */
const FILE_MAP = 'raptor-port/docs/file-map.md'
const MAP_CODE = /\.(ts|tsx|js|jsx|mjs|cjs|css)$/
const isMapTest = f => /\.(test|spec)\./.test(f.slice(f.lastIndexOf('/') + 1))
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/* the map's table rows, read as paths: { named: Set of paths, covers: [RegExp] } — or null with no "## File map" */
function fileMapRows(map) {
  const lines = map.split('\n').map(l => l.replace(/\r$/, ''))
  const start = lines.findIndex(l => /^## File map\s*$/.test(l))
  if (start < 0) return null
  const named = new Set(), covers = []
  let folder = 'raptor-port/'
  /* one way to read a written path, for a file, a pattern and a folder alike (Astra's re-read 1, chat 335): from the
     project when it starts `raptor-port/` or `src/`, else from the table's folder; spaces inside a name are kept (2) */
  const resolve = t => posix.normalize(t.startsWith('raptor-port/') ? t : t.startsWith('src/') ? 'raptor-port/' + t : folder + t)
  for (const l of lines.slice(start + 1)) {
    if (/^## /.test(l)) break
    if (/^### /.test(l)) { const h = /^### `(raptor-port\/[^`]*\/)`/.exec(l); folder = h ? h[1] : 'raptor-port/'; continue }
    if (!l.startsWith('|')) continue
    const rowDirs = [...(l.split('|')[1] || '').matchAll(/`([^`*]+\/)`/g)].map(m => resolve(m[1]))
    for (const [, t] of l.matchAll(/`([^`]+)`/g)) {
      if (t.includes('*')) {
        /* a pattern: a folder, and a * in its last part only — judged as written, before ../ is folded away, so
           `ui/*\/../*.ts` is no pattern at all (Astra's re-read 3) */
        const cut = t.lastIndexOf('/')
        if (cut < 0 || t.slice(0, cut).includes('*')) continue
        const p = resolve(t)
        if (!p.startsWith('../')) covers.push(new RegExp('^' + p.split('*').map(reEsc).join('[^/]*') + '$'))
        continue
      }
      for (const p of t.includes('/') ? [resolve(t)] : [resolve(t), ...rowDirs.map(d => posix.normalize(d + '/' + t))]) if (!p.startsWith('../')) named.add(p)
    }
  }
  return { named, covers }
}
/* the "## Rows owed" list: the paths of its "- `…`" lines, or null with no such heading */
function rowsOwed(map) {
  const lines = map.split('\n').map(l => l.replace(/\r$/, ''))
  const start = lines.findIndex(l => /^## Rows owed\b/.test(l))
  if (start < 0) return null
  const owed = []
  for (const l of lines.slice(start + 1)) {
    if (/^#{1,2} /.test(l)) break
    const m = /^- `([^`]+)`/.exec(l)
    if (m) owed.push(m[1])
  }
  return owed
}
function fileMapGaps() {
  const z = (...a) => (tryGit(...a) || '').split('\0').filter(Boolean)
  const code = [...new Set([...z('ls-files', '-z', '--', 'raptor-port/src'), ...z('ls-files', '-z', '--others', '--exclude-standard', '--', 'raptor-port/src')])]
    .filter(f => MAP_CODE.test(f) && !isMapTest(f) && existsSync(join(REPO, f)))
  const map = readNow(FILE_MAP)
  if (!code.length) return []
  if (!map) return [`${FILE_MAP} is gone — it is the map of every source file (doc-structure.md); restore it from the base (git show <base>:${FILE_MAP})`]
  const rows = fileMapRows(map)
  if (!rows) return [`${FILE_MAP} has no "## File map" heading — the tables of every source file sit under it, and only their rows count; put it back above the first "### \`raptor-port/src/…/\`" table`]
  const hasRow = f => rows.named.has(f) || rows.covers.some(p => p.test(f))
  const fails = [], owed = rowsOwed(map) || [], owedAtBase = rowsOwed(readBase(FILE_MAP))
  const onDisk = new Set(code)
  /* the heading never leaves once it is there: with it gone at the base, the next branch could start a fresh list
     (Astra's re-read, chat 335) — so it stays, with no line under it once every file has its row */
  if (owedAtBase && !rowsOwed(map)) fails.push(`${FILE_MAP} lost its "## Rows owed" heading — keep it (with no line under it once every file has its row): without it at the base, the next branch could start a new list ([FILE-MAP-ROWS-OWED])`)
  const added = owedAtBase ? owed.filter(f => !owedAtBase.includes(f)) : []
  if (added.length) fails.push(`${FILE_MAP} "## Rows owed" gained ${added.join(', ')} — that list only shrinks ([FILE-MAP-ROWS-OWED]): give the file its row in its folder's table instead, saying what it does`)
  const gone = owed.filter(f => !onDisk.has(f) && !added.includes(f))
  if (gone.length) fails.push(`${FILE_MAP} "## Rows owed" lists ${gone.join(', ')}, which is gone (or is a test) — take its line out of the list`)
  const done = owed.filter(f => onDisk.has(f) && hasRow(f))
  if (done.length) fails.push(`${FILE_MAP} "## Rows owed" lists ${done.join(', ')}, which has its row now — take its line out of the list`)
  const gaps = code.filter(f => !hasRow(f) && !owed.includes(f))
  if (gaps.length) fails.push(`${gaps.length} code file(s) under raptor-port/src with no row in ${FILE_MAP}: ${gaps.slice(0, 30).join(', ')}${gaps.length > 30 ? ` … and ${gaps.length - 30} more` : ''} — add a row for each to its folder's table under "## File map", its path written from that table's folder (\`../\` to leave it), saying what it does; a dated note above the tables does not count (doc-structure.md: a new, renamed or deleted file → the file map, in the same change)`)
  return fails
}

/* THE LIST OF WHAT NOBODY CAN DO TODAY ([ASK-GATE], his D4568, D4573 — 25 Dec 26). Every helper is handed it and a fault that
   needs one of its lines is filed, not mended: a line that has quietly come true would shelve real faults. So each line
   names a test that fails when it does (read as the register's rows are) and the open item it ends with. An item that
   stands only on another branch says "(on `<branch>`)", and loses those words once this folder's backlog holds it. */
function todayListGaps() {
  const md = readNow(TODAY), fails = []
  if (!md) return readBase(TODAY) ? [`${TODAY} is gone — every helper is handed it and every question is held against it; restore it from the base (git show <base>:${TODAY})`] : []
  const list = readList(md), lines = [...list.cannot, ...list.ruled], bad = why => fails.push(`${TODAY}: ${why}`)
  if (!lines.length) bad('no line of it could be read — its two parts are tables under "## Part 1" and "## Part 2", each name in backticks')
  for (const why of list.bad) bad(why)   // a line it cannot read, a name twice, a cell too few, a table outside its three
  const open = new Set([...readNow(LIVE).matchAll(/^### \[([A-Z0-9-]+)\](?!.*— (?:DONE|CLOSED)\b)/gm)].map(m => m[1]))
  for (const x of lines) {
    if (!list.tests.some(t => t.name === x.name)) bad(`\`${x.name}\` has no test — a line is written only with a test that fails when the thing becomes possible, or is built`)
    const ends = [...x.ends.matchAll(/\[([A-Z0-9-]+)\]([^[]*)/g)]
    if (!ends.length) bad(`\`${x.name}\` names no item in its last cell — say which open item ends it`)
    for (const [, id, rest] of ends) {
      const away = /\(on `[^`]+`\)/.test(rest)
      if (away && open.has(id)) bad(`\`${x.name}\`: take the "(on …)" mark off [${id}] — this folder's backlog holds it now`)
      if (!away && !open.has(id)) bad(`\`${x.name}\` ends with [${id}], which is no open item of ${LIVE} — if the step is done the line and its test go; if the item stands on another branch, say "(on \`<branch>\`)"`)
    }
  }
  for (const t of list.tests) if (!lines.some(x => x.name === t.name)) bad(`\`${t.name}\` is no line of the list — its row under "The test that holds each line" goes with it`)
  if (!readNow('raptor-port/CLAUDE.md').includes('cannot-happen-today.md')) bad('no row in raptor-port/CLAUDE.md §Where things live — without it no chat knows the list is there')
  return [...fails, ...checkRegister({ registerPath: join(REPO, TODAY), root: ROOT }).map(f => f.replace(/; supply proved cover[\s\S]*$/, "; give the line a test that holds it, or take the line off if the thing can now be met or is built"))]
}

function structure() {
  /* the register of rules held by tests (his D3306, D3307): a test title it names, gone or skipped, holds nothing */
  const fails = [...guidePairing(), ...designCheckerCopies(), ...skillLogNumbers(),
    ...checkRegister({ registerPath: join(ROOT, 'docs/held-by-tests.md'), root: ROOT })], warns = []
  const tree = treeNow()
  const listed = [...new Set([...tree.tracked, ...tree.others])].filter(tree.onDisk)
  fails.push(...fileMapGaps(), ...todayListGaps())
  const atBase = new Set(BASE ? (tryGit('ls-tree', '-r', '--name-only', BASE) || '').split('\n').filter(Boolean) : [])
  const isNew = f => BASE && !atBase.has(f)
  const md = listed.filter(f => f.endsWith('.md'))
  for (const f of md.filter(isNew)) {
    if (!f.includes('/') && !ROOT_ALLOW.includes(f)) fails.push(`${f} is a new Markdown file at the repo root, which every chat sees — put it in its home (.claude/rules/doc-structure.md: a design or brief under raptor-port/docs/superpowers/, a handoff in HANDOFF.md ## Now, a finished document in raptor-port/docs/archive/); if a tool truly needs it at the root, add it to ROOT_ALLOW in ${SELF} with the reason`)
    else if (f.includes('/') && !/^(raptor-port|\.claude|\.github)\//.test(f)) fails.push(`${f} is a new document outside the one docs tree — documents live under raptor-port/docs/ (.claude/rules/doc-structure.md)`)
    /* a new top-level reference doc must be on the map, or no session will know to read it */
    const ref = /^raptor-port\/docs\/([^/]+\.md)$/.exec(f)
    if (ref && !readNow('raptor-port/CLAUDE.md').includes(ref[1]) && !readNow('raptor-port/docs/file-map.md').includes(ref[1])) fails.push(`${f} is a new reference doc that no map names — add it to raptor-port/CLAUDE.md §Where things live (or file it under raptor-port/docs/superpowers/ if it serves one task)`)
  }
  /* an always-loaded rules file is read by EVERY chat: it must be registered, with its ceiling */
  const registered = new Set(FILES.map(r => r[0]))
  for (const f of md.filter(f => f.startsWith('.claude/rules/') && isNew(f))) {
    const head = readNow(f).replace(/\r/g, '')
    const scoped = head.startsWith('---\n') && /^paths:/m.test(head.slice(4, head.indexOf('\n---', 4) + 1))
    if (!scoped && !registered.has(f)) fails.push(`${f} loads in EVERY chat (no paths:) but is not registered in ${SELF}'s FILES — register it with a ceiling (tier 0), or give it paths: so it loads only with its area`)
  }
  /* every rules file, new or old, has a frontmatter its readers can read ([DOCSIZE-PATHS-OPEN], 8 Nov 26): one left open,
     or a paths: list that is no list, passed this gate as a file with no paths: — a page's area checks skipped */
  for (const f of md.filter(f => f.startsWith('.claude/rules/'))) for (const p of RL.frontmatterProblems(readNow(f))) fails.push(`${f} ${p}`)
  /* the seam files (D1735; plan §2): each registered, loading inside its area and on its seam, its area file no longer on
     the seam, and each with a byte tripwire */
  fails.push(...RL.seamProblems(md, readNow))
  /* every browser test loads a rulings page (D1973): the scheduler's page lists its tests one by one */
  fails.push(...RL.testPageProblems(listed, readNow))
  for (const f of md.filter(f => f.startsWith(RL.SEAM_DIR + '/'))) if (!RULING_BYTES.some(r => r[0] === f)) fails.push(`${f} has no byte tripwire in ${SELF}'s RULING_BYTES — add its row, with the reason, in a docs-only commit`)
  /* HANDOFF.md ## Now: one block per branch, and a merged branch's block is stale */
  const seen = new Map()
  for (const l of unfenced(splitLines(readNow(HANDOFF)))) { const m = NOW_MARK.exec(l); if (m) seen.set(m[1], (seen.get(m[1]) || 0) + 1) }
  for (const [b, n] of seen) if (n > 1) fails.push(`${HANDOFF} has ${n} ## Now blocks for ${b} — one block per branch; a chat rewrites only its own (.claude/skills/session-handoff/SKILL.md)`)
  /* its shape: a problem the base did not have fails; one the base already had is only reported, so a branch that
     never touched HANDOFF.md is not failed for someone else's damage (the rest of this job judges only what is new).
     In CI the base is main's tip, not the fork point (Fable, 28 Sep 26): a branch forked before a fix on main merges
     main in first (D78), as it must anyway. */
  const sections = new Map(), before = new Map()
  const hNow = readNow(HANDOFF), hBase = readBase(HANDOFF), shapeBase = new Set(handoffShape(hBase, before))
  if (hBase && !hNow) fails.push(`${HANDOFF} is GONE — it was at the base; it is the one handoff every chat reads first`)
  for (const p of handoffShape(hNow, sections)) {
    if (shapeBase.has(p)) warns.push(`${HANDOFF}: ${p} (already so at the base)`)
    else fails.push(`${HANDOFF} has lost its shape: ${p} — an edit that spanned too much may have eaten the lines between; restore them from the base (git show <base>:${HANDOFF}), never "fix" the check`)
  }
  return { fails, warns, sections, before, md }
}

/* ---------- job 2: the ceilings ---------- */
const lines = t => { let n = 0; for (let i = 0; i < t.length; i++) if (t.charCodeAt(i) === 10) n++; return n }
const ROW_RE = /^\s*\['([^']+)',\s*(\d+),\s*(\d+)(?:,\s*(\d+))?\],?/gm
const rowsOf = src => new Map([...src.matchAll(ROW_RE)].map(m => [m[1], +m[3]]))
const sameRows = (a, b) => a.size === b.size && [...a].every(([f, c]) => b.get(f) === c)

/* every figure this check holds a file to: this file's rows, and the general page's and its guide's (D4502). A merge is
   judged by this file's rows alone: two jobs' held rows both gone in a join make a figure that is neither side's and is
   right, and what a join raises there is judged beside main's figures by roomProblems (the last fresh read, 24 Dec 26) */
const rowsAt = ref => rowsOf(tryGit('show', `${ref}:${SELF}`) || ''), figuresOf = (rows, room) => new Map([...rows, ...RL.roomFigures(room)]), figuresAt = ref => figuresOf(rowsAt(ref), tryGit('show', `${ref}:${RL.ROOM_FILE}`) || '')

/* A ceiling may move only in a commit that touches no src — checked commit by commit, and for
   the uncommitted change as a whole.
   A MERGE is judged apart ([DOCSIZE-MERGE-CEILING], 21 Oct 26): compared with its first parent, a merge of main that
   carried main's own docs-only ceiling move beside main's code read as "a ceiling moved with code" (29 Sep 26). So the
   ordinary commits are walked without the merges (each move judged in the commit that made it — --full-history, so
   neither side of a merge is pruned from the walk), and a merge fails only for a ceiling it set ITSELF — a row whose
   value is neither parent's (written while resolving it) — when it brings code. */
function ceilingMovedWithCode(paths) {
  const bad = []
  if (BASE) {
    const commits = (tryGit('log', '--full-history', '--no-merges', '--format=%H', `${BASE}..HEAD`, '--', SELF, RL.ROOM_FILE) || '').split('\n').filter(Boolean)
    for (const c of commits) {
      const files = (tryGit('show', '--name-only', '--format=', c) || '').split('\n')
      if (!touchesSrc(files)) continue
      if (!sameRows(figuresAt(`${c}~1`), figuresAt(c))) bad.push(`commit ${c.slice(0, 8)}`)
    }
    for (const l of (tryGit('log', '--merges', '--format=%H %P', `${BASE}..HEAD`) || '').split('\n').filter(Boolean)) {
      const [c, ...parents] = l.split(' ')
      const after = rowsAt(c)
      const sides = parents.map(rowsAt)
      const keys = new Set([...after.keys(), ...sides.flatMap(s => [...s.keys()])])
      if (![...keys].some(f => !sides.some(s => s.get(f) === after.get(f)))) continue
      if (touchesSrc((tryGit('diff', '--name-only', parents[0], c) || '').split('\n'))) bad.push(`merge ${c.slice(0, 8)}`)
    }
  }
  const dirty = (tryGit('status', '--porcelain') || '').split('\n').map(l => l.slice(3).trim()).filter(Boolean)
  if ((dirty.includes(SELF) || dirty.includes(RL.ROOM_FILE)) && touchesSrc(dirty)) {
    const head = figuresAt('HEAD'), now = figuresOf(rowsOf(readNow(SELF)), readNow(RL.ROOM_FILE))
    /* a merge still being made is judged as a committed one (the reader of [DOCSIZE-MERGE-CEILING], 21 Oct 26): a
       ceiling the other side brought is not a move; only a value neither side has is */
    if (isCommit('MERGE_HEAD')) {
      const own = rowsOf(readNow(SELF)), sides = [rowsAt('HEAD'), rowsAt('MERGE_HEAD')]
      const keys = new Set([...own.keys(), ...sides.flatMap(s => [...s.keys()])])
      if ([...keys].some(f => !sides.some(s => s.get(f) === own.get(f)))) bad.push('the merge in progress')
    } else if (!sameRows(head, now)) bad.push('the uncommitted change')
  }
  return bad
}

/* What a file really costs a chat, in tokens — calibrated on measured loads, not on its letters ([CONTEXT-START-SIZE],
   D969, 17 Oct 26). The same 40 rulings took 8,400 tokens in capitals and 4,600 in ordinary letters, and the measured loads
   of the area files fit about 2.74 characters a token for ordinary text and 1.17 capital LETTERS a token (the old
   bytes / 3.7 under-read the scheduler's rulings by half). An estimate for the table, never a gate. */
export const estTokens = text => { const caps = (text.match(/[A-Z]/g) || []).length; return Math.round((text.length - caps) / 2.74 + caps / 1.17) }
/* --reads: what a chat reads, measured (D1735 — the rules diet's plan §1, §5). Here, after estTokens, which it is handed:
   docsize-reads.mjs cannot import this file, which runs the gate as it loads. A report, never a gate (D141). */
if (process.argv.includes('--reads')) {
  const { printReads } = await import('./docsize-reads.mjs')
  printReads(REPO, estTokens, process.argv.includes('--verbose'))
  process.exit(0)
}
/* A short line written in capitals (D970: written in ordinary letters, capitals only where a name or a short form has
   them) — two letters in five of its rule text capitals, at least 20 letters to judge by, or three capital words to open it. */
export const capsHeavy = line => RL.capsText(RL.parseShort(line).text || '')

function ceilings(codeChange) {
  const fails = [], deferred = [], caps = [], changedIds = []
  let tier0 = 0
  const pad = (s, n) => String(s).padEnd(n)
  console.log(`  ${pad('file', 38)} ${pad('tier', 5)} ${pad('lines', 7)} ceiling`)
  for (const [f, tier, ceiling] of FILES) {
    if (!existsSync(join(REPO, f))) { console.log(`  ${pad(f, 38)} MISSING`); continue }
    const n = lines(readNow(f))
    if (tier === 0) tier0 += n
    let note = ''
    if (n > ceiling) {
      if (codeChange) { deferred.push(n - ceiling); note = `   OVER by ${n - ceiling} — code change: do NOT trim here (D29); deferred to its own pass` }
      else { fails.push(`${f} is ${n - ceiling} line(s) over its ceiling of ${ceiling}${RULING_CEILING(f) ? ' — a rulings file is NEVER trimmed (D136): archive what is replaced or spent, then RAISE this ceiling with its reason' : ' — a TRIPWIRE, not a target (D141): move what does not belong here to its home (.claude/rules/doc-structure.md), or raise the ceiling with its reason if it does'}`); note = `   *** OVER CEILING by ${n - ceiling} ***` }
    }
    console.log(`  ${pad(f, 38)} ${pad(tier, 5)} ${pad(n, 7)} ${ceiling}${note}`)
  }
  console.log(`\n  tier 0, always loaded: ${tier0} lines (no target — D141)`)
  /* the area rulings files, in UTF-8 bytes of the whole file (D390) — the same tripwire rules as the lines above */
  console.log(`\n  ${pad('rulings file (loaded)', 44)} ${pad('tier', 5)} ${pad('bytes', 8)} ${pad('~tokens', 8)} ${pad('changed', 8)} tripwire`)
  let rTier0 = 0, rTok0 = 0
  /* D1932: a converted page's ceiling is a hard limit — checked against PAGE_LIMITS, and the ruling cited for any raise */
  const liveNow = new Set(rulingRows('now').map(r => r.d))
  for (const [f, tier, tripwire] of RULING_BYTES) {
    const ceiling = tripwire ?? (room.now ? RL.pageRoom(room.now) : 0)   // the general page's: its room (D4502), judged below
    if (!existsSync(join(REPO, f))) { if (!f.startsWith(RL.SEAM_DIR + '/')) console.log(`  ${pad(f, 44)} MISSING`); continue }
    const text = readNow(f), n = Buffer.byteLength(text, 'utf8'), tok = estTokens(text)
    if (tier === 0) { rTier0 += n; rTok0 += tok }
    const page = f.startsWith(RULINGS_DIR + '/') && RL.isPage(text), hard = PAGE_LIMITS.find(r => r[0] === f)
    if (page && f !== RL.GENERAL_PAGE) {
      if (!hard) fails.push(`${f} is a converted page with no row in ${SELF}'s PAGE_LIMITS — a page's tripwire is a hard limit (D1932): add its row (the size of the list it replaced, and D1932) in a docs-only commit`)
      else {
        const [, set, limit, by] = hard
        if (ceiling !== limit) fails.push(`${f}'s tripwire in RULING_BYTES is ${ceiling} but its hard limit in PAGE_LIMITS is ${limit} — the two must agree (D1932)`)
        if (limit > set && (by === 'D1932' || !/^D\d+$/.test(by) || !liveNow.has(by))) fails.push(`${f}'s hard limit was raised from ${set} to ${limit} without a ruling of his cited beside it — a converted page's limit is raised only under a live ruling of his (D1932; his standing word D3601): cite it in PAGE_LIMITS, or put the limit back and tighten the page's wording (no rule dropped)`)
      }
      if (n > ceiling) { fails.push(`${f} is ${n - ceiling} bytes over its HARD LIMIT of ${ceiling} — a converted page's limit is a hard limit (D1932): tighten its wording (one-line bullets, merged repeats, pointers for other areas' rulings), never dropping a rule, a condition, an exception or a citation; or, when a line needs the room, raise it without asking him, citing D3601 in PAGE_LIMITS and naming the raise in the closing report (D3601)`); console.log(`  ${pad(f, 44)} ${pad(tier, 5)} ${pad(n, 8)} ${pad('~' + tok, 8)} ${pad(0, 8)} ${ceiling}   *** OVER THE HARD LIMIT by ${n - ceiling} bytes ***`); continue }
    }
    /* the short lines a later ruling changed — read each against it at the next tidy: one it restates in full leaves (D971) */
    const shorts = splitLines(text).filter(l => ROW_ID.test(l) && RL.kindOf(l) === 'short')
    const changedL = shorts.filter(l => / — changed by D\d/.test(l)), changed = changedL.length
    if (changed) changedIds.push(`${f.split('/').pop()}: ${changedL.map(RL.idOf).join(' ')}`)
    /* D970: a NEW short line written mostly in capitals fails; lines already on the base are not this check's to judge */
    const baseIds = new Set(rulingRowsIn(f, readBase(f)).map(r => r.d))
    for (const l of shorts) if (!baseIds.has(RL.idOf(l)) && capsHeavy(l)) caps.push(`${f}: ${RL.idOf(l)}'s short line is written mostly in capitals — write the rule, and the bold sentence of its full row, in ordinary letters, capitals only where a name or a short form such as OIL has them (D970)`)
    let note = ''
    if (f === RL.GENERAL_PAGE) { if (n > ceiling) note = '   *** TOO FULL, see below ***' }
    else if (n > ceiling) {
      if (codeChange) { deferred.push(n - ceiling); note = `   OVER by ${n - ceiling} bytes — code change: deferred (D29)` }
      else { fails.push(`${f} is ${n - ceiling} bytes over its tripwire of ${ceiling} — a rulings file is NEVER trimmed (D136): split the area (a new area file, paths, map row and full-text file: backlog-archive.mjs --rulings --move-rows), archive what is replaced, restated in full (D971) or spent, or raise the tripwire with its reason (D390)`); note = `   *** OVER by ${n - ceiling} bytes ***` }
    }
    console.log(`  ${pad(f, 44)} ${pad(tier, 5)} ${pad(n, 8)} ${pad('~' + tok, 8)} ${pad(changed, 8)} ${ceiling}${note}`)
  }
  console.log(`  ("changed": short lines a later ruling changed — read each against it at the next tidy; one it restates in full leaves, D971)`)
  for (const c of changedIds) console.log(`    ${c}`)
  console.log(`\n  always-loaded rulings: ${rTier0} bytes (~${rTok0} tokens); the full text, searched: ${fullFilesNow().reduce((a, f) => a + Buffer.byteLength(readNow(f), 'utf8'), 0)} bytes`)
  return { fails, deferred, caps }
}

/* ---------- --moves: did every line that left a document arrive somewhere? (D138, 24 Sep 26) ----------
   A move is exact only if the text it took out of one file is found, the same number of times, in the
   files it went to. This compares, across every Markdown file the change touches (committed, staged,
   unstaged and new), each non-blank line REMOVED against the lines ADDED, and lists what left and did not
   arrive anywhere. That list is exactly the set a meaning check must read by eye: a rewrite, a pointer
   edit, or a real loss. A REPORT, never a failure — a deliberate rewrite is legitimate (D138 sends it to
   two reviewers instead). */
if (process.argv.includes('--moves')) {
  const removed = new Map(), added = new Map(), byFile = new Map()
  const bump = (m, l) => m.set(l, (m.get(l) || 0) + 1)
  let file = null
  const diff = BASE ? (tryGit('diff', '-U0', '--no-color', '--no-renames', BASE, '--', '*.md') || '') : ''
  for (const raw of diff.split('\n')) {
    if (raw.startsWith('+++ ') || raw.startsWith('--- ')) { if (raw.startsWith('--- ')) file = raw.slice(6); continue }
    if (raw.startsWith('diff --git')) { file = raw.split(' b/')[1]; continue }
    const l = raw.slice(1).replace(/\r$/, '').trimEnd()
    if (!l.trim()) continue
    if (raw[0] === '-') { bump(removed, l); if (!byFile.has(l)) byFile.set(l, file) }
    else if (raw[0] === '+') bump(added, l)
  }
  for (const f of (tryGit('ls-files', '--others', '--exclude-standard', '--', '*.md') || '').split('\n').filter(Boolean))
    for (const l of splitLines(readNow(f))) if (l.trim()) bump(added, l.trimEnd())
  const lost = [...removed].filter(([l, n]) => (added.get(l) || 0) < n)
  const fresh = [...added].filter(([l, n]) => (removed.get(l) || 0) < n)
  const perFile = new Map()
  for (const [l, n] of lost) { const f = byFile.get(l) || '?'; perFile.set(f, [...(perFile.get(f) || []), [l, n - (added.get(l) || 0)]]) }
  const total = [...removed.values()].reduce((a, b) => a + b, 0)
  console.log(`--moves, against ${BASE ? BASE.slice(0, 8) : 'NOTHING'}: ${total} non-blank line(s) left a Markdown file; ${lost.reduce((a, [, n]) => a + n, 0)} did not arrive anywhere (a rewrite, a pointer edit — or a loss):`)
  for (const [f, ls] of perFile) {
    console.log(`\n  ${f} — ${ls.length}`)
    for (const [l, n] of ls) console.log(`    ${n > 1 ? `(x${n}) ` : ''}${l.length > 150 ? l.slice(0, 147) + '...' : l}`)
  }
  /* and the other half: lines that ARRIVED without having left anywhere — new text, a rewrite, a pointer */
  console.log(`\n--moves: ${fresh.reduce((a, [l, n]) => a + n - (removed.get(l) || 0), 0)} non-blank line(s) are NEW — written, not moved (the rewrites and pointers a meaning check reads):`)
  if (process.argv.includes('--verbose')) for (const [l, n] of fresh) console.log(`    ${l.length > 150 ? l.slice(0, 147) + '...' : l}`)
  else console.log('    (add --verbose to list them)')
  process.exit(0)
}

/* ---------- --marks: what the meaning read works from (D138, D390) — reports, never failures ----------
   The back-mark report: a row naming an older one beside a change verb where the older row's marks do not name it
   (only a row NEW since the base fails, in the rulings check). The drift report: a short line changed since the base
   while its full row did not, and a full row whose heading changed while its short line did not. The extract list:
   which short lines are their row's heading word for word, and which were written by hand. */
if (process.argv.includes('--marks')) {
  const rows = identityRows('now').filter(r => r.file.startsWith(FULL_DIR + '/'))
  const cells = new Map(rows.map(r => [r.d, RL.cellsOf(r.line)]))
  const bms = RL.backMarks(cells)
  console.log(`back-marks — a later row changes an older one that carries no mark naming it: ${bms.length}`)
  for (const b of bms) console.log(`  ${b.older} ← ${b.later}`)
  const shortNow = new Map(rulingRows('now').filter(r => r.kind === 'short').map(r => [r.d, r.line]))
  const shortBase = new Map(rulingRows('base').filter(r => r.kind === 'short').map(r => [r.d, r.line]))
  const fullBase = new Map(identityRows('base').map(r => [r.d, r.line]))
  const drift = []
  for (const [d, line] of shortNow) {
    const fb = fullBase.get(d), fn = rows.find(r => r.d === d)?.line
    if (shortBase.has(d) && shortBase.get(d) !== line && fb === fn) drift.push(`${d}: its short line changed, its full row did not`)
    if (fb && fn && fb !== fn && RL.headingOf(RL.cellsOf(fb)) !== RL.headingOf(RL.cellsOf(fn)) && shortBase.get(d) === line) drift.push(`${d}: its full row's heading changed, its short line did not`)
  }
  console.log(`\ndrift since the base: ${drift.length}`); for (const x of drift) console.log('  ' + x)
  const extract = [], written = []
  for (const [d, line] of shortNow) { const c = cells.get(d); if (!c) continue; (RL.parseShort(line).text === RL.headingOf(c) ? extract : written).push(d) }
  console.log(`\nshort lines that are their row's heading word for word: ${extract.length} — ${extract.join(', ')}`)
  console.log(`\nshort lines written by hand: ${written.length} — ${written.join(', ')}`)
  process.exit(0)
}

/* WALK PICTURES STAY OUT OF THE PROJECT (his D3374, [WALK-PICS-TO-D], 7 Dec 26). A walk still takes its pictures, but
   they stay in the chat's folder on D (`D:/raptor-work/<chat>/walks/`); the project keeps the approved drawings, the
   drawing check's record folders and, per job, the few pictures that decided something, beside the evidence sheet
   (`raptor-port/docs/handpass/kept/`). `.gitignore` leaves new walk pictures out, so this fails only a picture forced in
   (`git add -f`) — the backstop the talon plan's step 0.4 asks for: one walk committed puts the gigabytes back.
   The change dates itself: a commit counts only if its own `.gitignore` carries the walk-pictures line, so a branch's
   commits from before this change (the multi-squadron batch's walks) pass, and a commit made after it — on any branch
   that has brought it in by a merge — does not (a rebase re-makes old commits under the rule, and they then fail).
   Every commit since the base is read, not only the tip: a picture committed and then taken out again still carries its
   bytes to GitHub (Astra's read, 7 Dec 26). New CONTENT counts — a new picture, or an old tracked one re-drawn (a tracked
   file is never hidden by `.gitignore`; Opus's read) — and a merge counts only what matches none of its parents, so a
   picture an older branch brings in by merge passes, committed or still staged. With no base (no `main` here at all)
   only what is staged is read; GitHub's run always has one. */
const WALK_DIR = 'raptor-port/docs/img/handpass/'
const WALK_RULE = 'raptor-port/docs/img/handpass/**/*.png' // the .gitignore line that marks the change
const isWalkPic = p => p.startsWith(WALK_DIR) && /\.(png|jpe?g|webp|gif|mp4|webm)$/i.test(p) && !/\/(drawcheck|drawcheck-records)\//.test(p)
const ignoresWalkPics = text => splitLines(text || '').some(l => l.trim() === WALK_RULE)
function walkPictures() {
  /* the self-test's way to make one git read fail (DOCSGUARD_FAIL_GIT, a piece of its command line): a read that fails
     must stop the check, never pass a picture — Astra's re-reads twice found one that passed */
  const failing = process.env.DOCSGUARD_FAIL_GIT
  const wgit = (...args) => failing && args.join(' ').includes(failing) ? null : tryGit(...args)
  const need = (...args) => { const out = wgit(...args); if (out === null) throw new Error(`git ${args.slice(0, 2).join(' ')} failed`); return out }
  const z = s => s.split('\0').filter(Boolean)
  /* the walk pictures whose content differs from each of `against` — what matches any one of them is inherited, not new */
  const newAgainst = (against, target) => {
    const sets = against.map(a => new Set(z(need('diff', ...target(a), '--name-only', '-z', '--no-renames', '--diff-filter=AMT', '--', WALK_DIR)).filter(isWalkPic)))
    return sets.length ? [...sets[0]].filter(p => sets.every(s => s.has(p))) : []
  }
  /* whether `rev` (a commit, or ':' for what is staged) carries the rule. Only a .gitignore git says is ABSENT means
     "no rule"; a read that fails stops the check (Astra's re-read: a failed read passed a picture as "no rule") */
  /* read once per distinct .gitignore, by its id — asking per commit doubled the turn-end check on a long branch (Opus's
     third read: 300 walk commits, 8 s became 15 s); a .gitignore left in a merge conflict is named, since "run again"
     cannot help it */
  const ruledCache = new Map(), ruledBlob = new Map()
  const ruledAt = rev => {
    if (!ruledCache.has(rev)) {
      const entry = rev === ':' ? need('ls-files', '--stage', '-z', '--', '.gitignore') : need('ls-tree', '-z', rev, '--', '.gitignore')
      if (rev === ':' && / [123]\t/.test(entry)) throw new Error('.gitignore has a merge conflict — settle it, keeping the walk-pictures block whole, then run again')
      const id = entry ? entry.split(/\s+/)[rev === ':' ? 1 : 2] : null
      if (id && !ruledBlob.has(id)) ruledBlob.set(id, ignoresWalkPics(need('cat-file', 'blob', id)))
      ruledCache.set(rev, id ? ruledBlob.get(id) : false)
    }
    return ruledCache.get(rev)
  }
  /* bytes the base's history already holds are not new: an old picture moved, or put back after a delete (Fable's read;
     the whole history, not the base's tree alone — Astra's third read: one deleted on main, then restored, failed).
     Asked only once a picture is found. */
  let baseBlobs = null
  const atBase = id => {
    if (!BASE) return false
    // List file ids straight from the trees. Checking each file's availability cost up to 50 seconds.
    // Git marks a filtered id with ~ and a missing one with ?. Both count.
    baseBlobs ??= new Set(splitLines(need('rev-list', '--objects', '--no-object-names', '--missing=print',
      '--filter=blob:none', '--filter-print-omitted', BASE, '--', WALK_DIR))
      .filter(Boolean).map(line => line.replace(/^[~?]/, '')))
    return baseBlobs.has(id)
  }
  try {
    // the marker line tidied away (it looks like a copy of the any-case line below it) would switch the check off
    if (BASE && ruledAt(BASE) && !ruledAt(':')) return [`the walk-pictures line left .gitignore — put back exactly: ${WALK_RULE} (his D3374; this check finds the change by it)`]
    const head = need('rev-parse', 'HEAD').trim()
    const bad = new Map() // picture -> where it came in
    if (BASE && BASE !== head) {
      /* a commit made after the rule reached the base's own line is under it even on a branch that never brought `main`
         in — that branch's guides still say "commit the pictures" (Fable's read: such a walk passed GitHub's run) */
      /* the rule's time read from the first of the base, origin/main and main that carries it: a local run's base is the
         branch's old fork point, without the rule (Opus's third read: such a walk passed until GitHub's run) */
      const ruleRef = [BASE, ...['origin/main', 'main'].map(r => wgit('rev-parse', '--verify', '--quiet', `${r}^{commit}`)?.trim())].find(r => r && ruledAt(r))
      const since = ruleRef ? Number(splitLines(need('log', '--first-parent', '-m', '--format=%ct', `-S${WALK_RULE}`, ruleRef, '--', '.gitignore')).filter(Boolean).pop() ?? Infinity) : Infinity
      for (const line of splitLines(need('rev-list', '--full-history', '--timestamp', head, `^${BASE}`, '--', WALK_DIR)).filter(Boolean)) {
        const [when, c] = line.split(' ')
        if (!ruledAt(c) && !(Number(when) > since)) continue
        const parents = need('show', '-s', '--no-renames', '--format=%P', c).trim().split(/\s+/).filter(Boolean)
        const fresh = parents.length ? newAgainst(parents, p => [p, c])
          : z(need('diff-tree', '-r', '--root', '--name-only', '-z', '--no-renames', '--diff-filter=AMT', c, '--', WALK_DIR)).filter(isWalkPic)
        for (const p of fresh) if (!bad.has(p) && !atBase(need('rev-parse', `${c}:${p}`).trim())) bad.set(p, `commit ${c.slice(0, 9)}`)
      }
    }
    // staged and not yet committed, read against HEAD and any merge under way, under the STAGED .gitignore
    if (ruledAt(':')) {
      const mergeFile = need('rev-parse', '--path-format=absolute', '--git-path', 'MERGE_HEAD').trim()
      const tips = [head, ...(existsSync(mergeFile) ? splitLines(readFileSync(mergeFile, 'utf8')).map(s => s.trim()).filter(Boolean) : [])]
      for (const p of newAgainst(tips, t => ['--cached', t])) if (!bad.has(p) && !atBase(need('rev-parse', `:${p}`).trim())) bad.set(p, 'staged')
    }
    if (!bad.size) return []
    const list = [...bad].slice(0, 5).map(([p, w]) => `${p} (${w})`).join(', ')
    return [`${bad.size} walk picture(s) saved into the project after his D3374: ${list}${bad.size > 5 ? ` … and ${bad.size - 5} more` : ''}. ` +
      `A walk's pictures stay in D:/raptor-work/<chat>/walks/; the few that decided something are copied to raptor-port/docs/handpass/kept/<date>-<job>/. ` +
      `Staged only: a new one comes out with git rm --cached -- <file> (it stays on disk); a re-drawn old one — first copy the new picture to the walk's folder on D — goes back with git restore --source=HEAD --staged --worktree -- <file>. ` +
      `Committed, not pushed: take it out of those commits (git reset --soft to before them, then commit again without it). ` +
      `Pushed: a new branch from main carrying the work without those commits, and a new pull request — raptor-port/docs/walk-scripts.md §5.`]
  } catch (e) {
    return [`the walk-picture check could not finish (${e.message}) — run npm run docsize again; it never passes a change it could not read`]
  }
}

/* ---------- run ---------- */
const allow = allowances()
const paths = changedPaths()
const codeChange = touchesSrc(paths)
console.log(`docsize — measured against ${BASE ? BASE.slice(0, 8) : 'NOTHING (no git base found)'}${codeChange ? ' · this change touches raptor-port/src' : ' · docs-only change'}\n`)
if (allow.size) console.log(`  declared exceptions: ${[...allow].join(', ')}\n`)

const inv = inventory(allow)
const hm = homes(paths, allow)
const st = structure()
/* The readings (his D2567, D2610 — readings.mjs): a tag with no open mark, and a comment this branch adds that speaks
   of a reading untagged. Run with the inventory, so the Stop hook and GitHub's run both enforce it. */
const rd = readingsCheck({ repo: REPO, base: BASE })
/* The when-needed sort ([RULES-SECTION-SORT], chat 347, 11 Dec 26 — docsize-rulings.mjs sortProblems): a ruling new on
   the general page that belongs to a section of the when-needed guide and is stated nowhere there. A clue from the
   page's layout or the rulings' records fails; a clue from words alone is a note. Run with the inventory, so the Stop
   hook catches it as the ruling is recorded, not at the next bring-in of `main`. Without a base it reads nothing: every
   ruling would look new. */
const sortPage = readNow(RL.GENERAL_PAGE), sortBase = readBase(RL.GENERAL_PAGE), sortGuide = readNow(RL.WHEN_NEEDED)
/* an unreadable base page would make every ruling on it look new (Fable's review 5): skipped, and said */
const sortSkip = !BASE ? 'no git base' : sortPage && !sortBase ? `the general rulings page could not be read at the base ${BASE.slice(0, 8)}` : null
if (sortSkip && sortPage) console.log(`  note: the when-needed sort did not run — ${sortSkip}`)
/* every full row, the archived ones too: a replaced ruling's mark ties its replacement to the replaced one's section
   (Astra 1); and the guide at the base, where a replaced ruling may still be stated */
/* while `main` is being brought in (MERGE_HEAD), the base is still the old fork point: what the merge brings — its page
   lines, its rulings, its every-chat declarations — is not this branch's new work, and counts as old (the Opus read's
   F1: a ruling `main` added had failed every turn of an open merge) */
const merging = tryGit('rev-parse', '--verify', '--quiet', 'MERGE_HEAD') !== null
const atMerge = f => mergeHead ? (tryGit('show', `${mergeHead}:${f}`) || '') : ''
// Only trace incoming archives for a named, newly archived job. An uncertain origin can only warn.
function incomingArchives() {
  if (!BASE || tryGit('show', `${BASE}:${ARCHIVE}`) === null) return null
  // GitHub tests a pull request with the branch as the second parent of a temporary merge.
  const branchTip = process.env.GITHUB_EVENT_NAME === 'pull_request' && isCommit('HEAD^2') ? 'HEAD^2' : 'HEAD'
  const history = tryGit('log', '--first-parent', '--merges', '--format=%P', `${BASE}..${branchTip}`)
  if (history === null) return null
  const parents = new Set(splitLines(history).flatMap(row => row.split(' ').slice(1)))
  if (branchTip !== 'HEAD') parents.add('HEAD^1')
  const file = tryGit('rev-parse', '--path-format=absolute', '--git-path', 'MERGE_HEAD')?.trim()
  if (!file) return null
  try {
    if (existsSync(file)) for (const tip of splitLines(readFileSync(file, 'utf8'))) if (tip) parents.add(tip)
  } catch { return null }
  const incoming = new Set()
  for (const tip of parents) {
    const text = tryGit('show', `${tip}:${ARCHIVE}`)
    if (text === null) return null
    for (const { id } of blocks(text)) incoming.add(id)
  }
  return incoming
}

/* D4233. Check loaded rules and merged handoff sections on every inventory run. */
function staleLines() {
  const pages = new Map(st.md.filter(f => f === GUIDE || f.startsWith('.claude/rules/')).map(f => [f, readNow(f)]))
  const rows = identityRows('now').filter(r => r.file.startsWith(FULL_DIR + '/')).map(r => r.line)
  const rules = checkRules({ ...inv, pages, rows, priority: unfenced(splitLines(readNow(LIVE))) })
  const incoming = rules.lines.some(l => l.candidates.length) ? incomingArchives() : null

  // Same merged remote tips as the old note, one git query for the lot. A local main can
  // support a note only. An unchanged checkout behind the merge commit is not ahead of it.
  const remote = tryGit('rev-parse', '--verify', '--quiet', 'origin/main^{commit}')?.trim()
  const main = remote || mainNow[0]
  const merged = new Set()
  if (main && st.sections.size) {
    const refs = tryGit('for-each-ref', '--merged=' + main, '--format=%(objectname) %(refname:strip=3)', 'refs/remotes/origin')
    for (const row of splitLines(refs || '')) {
      const [tip, branch] = row.split(' ')
      if (branch && tip !== main) merged.add(branch)
    }
  }
  // A push can move our remote tip. Compare the block itself with main as it stands today.
  const current = tryGit('branch', '--show-current')?.trim()
  const onMain = new Map()
  let moved = false
  if (remote && current && current !== 'main' && st.sections.has(current)) {
    moved = !!tryGit('rev-list', '--first-parent', '--no-merges', '--max-count=1', `${main}..HEAD`) ||
      (!merging && !!tryGit('diff', '--name-only', 'HEAD'))
    if (moved) handoffShape(tryGit('show', `${main}:${HANDOFF}`), onMain)
  }
  return staleReport(rules, { incoming, sections: st.sections, before: st.before, merged, current, moved, onMain })
}
const stale = staleLines()
const mergeRows = mergeHead ? [DECISIONS, RULINGS_ARCHIVE, ...(tryGit('ls-tree', '-r', '--name-only', mergeHead, '--', RULINGS_DIR, FULL_DIR) || '').split('\n').filter(f => f.endsWith('.md'))].flatMap(f => rulingRowsIn(f, atMerge(f)).map(r => r.d)) : []
const mergeAllowed = mergeHead && BASE ? RL.everyChatAllowed(new Set((tryGit('log', `${BASE}..${mergeHead}`, '--format=%(trailers:key=Docs-guard-allow,valueonly)') || '').split(/[,\s]+/).filter(Boolean))) : new Set()
const sorted = sortSkip ? [] : RL.sortProblems({ pageNow: sortPage, pageBase: sortBase + '\n\n' + atMerge(RL.GENERAL_PAGE), guideNow: sortGuide,
  guideBase: (readBase(RL.WHEN_NEEDED) || sortGuide) + '\n\n' + atMerge(RL.WHEN_NEEDED),
  rows: new Map(identityRows('now').filter(r => r.kind === 'full').map(r => [r.d, RL.cellsOf(r.line)])),
  allowed: new Set([...RL.everyChatAllowed(allow), ...mergeAllowed]), oldRulings: new Set([...identityRows('base').map(r => r.d), ...mergeRows]) })
const pointerFails = sortPage ? RL.pointerProblems(sortPage, sortGuide) : []
for (const p of sorted.filter(p => !p.strong)) console.log(`  note: ${RL.sortMessage(p)}`)
/* each ruling this branch declared to bind every chat, named with its line — the escape is seen, never silent */
for (const d of RL.everyChatAllowed(allow)) console.log(`  declared every-chat: ${d} — ${splitLines(sortPage).map((l, i) => RL.citesIn(l).all.has(d) ? `page line ${i + 1}` : null).filter(Boolean).join(', ') || 'not on the page'}`)
/* the room left on each rulings page under its hard limit (D1932), on every run, so a raise is seen coming; and, where
   `main` has moved on since this branch left it, the room once it comes in (Fable's review 6) */
const mainTip = ['origin/main', 'main'].map(r => tryGit('rev-parse', '--verify', '--quiet', `${r}^{commit}`)?.trim()).find(Boolean)
const hasMain = !!mainTip && tryGit('merge-base', '--is-ancestor', mainTip, 'HEAD') !== null
const grewOnMain = f => mainTip && BASE && mainTip !== BASE ? RL.mainGrowth({ mainBytes: Buffer.byteLength(tryGit('show', `${mainTip}:${f}`) || '', 'utf8'), baseBytes: Buffer.byteLength(readBase(f), 'utf8'), merging, hasMain }) : 0
/* the general page and the sections of its guide (his D4502): too full fails at the turn's end too, so the chat whose
   change filled one hears it while the change is in hand, and nobody has to remember. Beside `main`'s figures while
   `main` is being brought in: what `main` raised is not this branch's. */
const room = { now: RL.roomOf(readNow(RL.ROOM_FILE)), was: RL.roomOf(mergeHead ? atMerge(RL.ROOM_FILE) : readBase(RL.ROOM_FILE)) }
const roomSaid = sortPage && sortGuide ? RL.roomProblems({ room: room.now, was: room.was, page: sortPage, guide: sortGuide }) : { fails: [], notes: [] }
/* no commit given and no `main` here (a shallow copy): the base is this copy's own last commit, so a raise it made is
   never seen — said, and failed where GitHub runs it (the fresh Opus read, 24 Dec 26) */
if (sortPage && !(mergeHead || RL.baseKnown(tryGit, process.env.DOCSGUARD_BASE))) {
  const said = `${RL.ROOM_FILE} was not compared with \`main\`'s — no usable base was given and there is no \`main\` in this copy, so a figure already raised would not be seen (D4502): fetch \`main\`, or give DOCSGUARD_BASE`
  if (process.env.DOCSGUARD_STRICT === '1') roomSaid.fails.push(said); else roomSaid.notes.push(said)
}
for (const n of roomSaid.notes) console.log(`  *** ${n} ***`)
if (room.now && sortPage) console.log(RL.roomTable(room.now, sortPage, sortGuide))
console.log('  room left on the rulings pages (hard limits, D1932):')
for (const [f, , limit] of PAGE_LIMITS) if (existsSync(join(REPO, f))) console.log(RL.roomLine(f, Buffer.byteLength(readNow(f), 'utf8'), limit, grewOnMain(f)))
let failures = [...inv.fails.map(f => `inventory: ${f}`), ...hm.fails.map(f => `homes: ${f}`), ...rulings(allow).map(f => `rulings: ${f}`), ...sorted.filter(p => p.strong).map(p => `rulings: ${RL.sortMessage(p)}`), ...pointerFails.map(f => `rulings: ${f}`), ...roomSaid.fails.map(f => `room: ${f}`), ...st.fails.map(f => `structure: ${f}`), ...rd.fails.map(f => `readings: ${f}`), ...walkPictures().map(f => `pictures: ${f}`)]
for (const w of [...inv.warns, ...st.warns, ...stale.warns]) console.log(`  note: ${w}`)
/* the look-only choices this change keeps off the pages (D3241, D3243), named for whoever reads the change: the check
   cannot tell a look from a rule, so the sorting is read by a person */
{ const was = new Set(identityRows('base').filter(r => RL.lookItemOf(RL.cellsOf(r.line))).map(r => r.d))
  const now = identityRows('now').map(r => [r.d, RL.lookItemOf(RL.cellsOf(r.line))]).filter(([d, it]) => it && !was.has(d))
  if (now.length) console.log(`  note: look-only choices kept off the pages by this change: ${now.map(([d, it]) => `${d} ([${it}])`).join(', ')} — each must be only how one screen looks: a size, a place, a word, a count; who may do what, what is saved or recorded and how a screen behaves is a rule and goes on its page, and one in doubt too (D3243)`) }

let docsizeLine = null
if (!INVENTORY_ONLY) {
  const c = ceilings(codeChange)
  for (const f of c.fails) failures.push(`ceiling: ${f}`)
  for (const f of c.caps) failures.push(`rulings: ${f}`)
  for (const where of ceilingMovedWithCode(paths)) failures.push(`ceiling: a ceiling in ${SELF} or ${RL.ROOM_FILE} changed in ${where}, which also touches raptor-port/src — move it in a docs-only commit`)
  docsizeLine = c.fails.length ? `docsize: OVER by ${c.fails.length} file(s) — FAIL` : c.deferred.length ? `docsize: OVER by ${c.deferred.reduce((a, b) => a + b, 0)}, deferred (D29)` : 'docsize: OK'
}

console.log(`\n${inv.docsLine} · homes ${hm.ok ? 'OK' : 'FAIL'}`)
console.log(rd.line)
if (docsizeLine) console.log(docsizeLine)

const onlyStale = failures.length === 0
failures.push(...stale.fails.map(f => `stale: ${f}${onlyStale ? ' Nothing was lost.' : ''}`))
if (failures.length) {
  console.error(`\nFAIL — ${failures.length} problem(s):`)
  for (const f of failures) console.error(`  - ${f}`)
  if (onlyStale) process.exit(1)
  console.error('\nIf a record was lost, restore it from the base (git show <base>:OUTSTANDING.md) — never "fix" the check.')
  console.error('If the change is deliberate, say so in the commit: Docs-guard-allow: [ITEM-ID] | archive-lines | duplicate-lines | homes | every-chat:D<n> (a ruling that binds every chat, on the general page).')
  console.error(`A rulings map out of step, or a replaced/spent ruling still live: ${MOVER_CMD} fixes both.`)
  console.error('A file over its ceiling on a docs-only change: this change is the trim pass. Raising a ceiling is a')
  console.error('deliberate edit here, with its reason in the commit, in a commit that touches no raptor-port/src.')
  console.error(`The general rulings page and its guide: make the room first; their figures stand in ${RL.ROOM_FILE} (D4502).`)
  process.exit(1)
}
if (INVENTORY_ONLY && process.argv.includes('--stop'))
  console.log(`stale-notes ${stale.fingerprint} ${stale.summary}`)
console.log(INVENTORY_ONLY ? '\ninventory OK — every record accounted for.' : '\ndocsize OK — every record accounted for.')
