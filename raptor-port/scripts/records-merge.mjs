#!/usr/bin/env node
/* SETTLE THE RECORDS AFTER A MERGE STOPS — [MERGE-ONCE-RECORDS] part 2 (his go, D1930, 8 Nov 26; the plan as red-teamed:
 * raptor-port/docs/superpowers/plans/2026-11-08-merge-once-records-plan.md §After the red team).
 *
 *   git merge --no-commit --no-ff origin/main      (stopped on clashes, or not — run this either way)
 *   node raptor-port/scripts/records-merge.mjs [--dry-run]
 *
 * On 8 Nov 26, 74 of 143 merges stopped on clashes, nearly all in the record files every chat writes at the same spot:
 * HANDOFF.md, the skill log, the file map. Each chat settled them by hand, often several times a day. This settles what a
 * rule can settle, the same way every time, and leaves the rest marked for the chat. What it never does, on purpose:
 *   - read a file from disk as its input: it reads git's three staged copies (base :1:, ours :2:, theirs :3:) of each path
 *     git still lists as unmerged, so a chat's edit in the working copy can never be built over;
 *   - touch a file the chat has already edited: a working copy that is no longer git's own conflicted output (git
 *     merge-file of the same three copies) is REFUSED by name. A working copy equal to what this step would write is a
 *     second run, and is left as it is — a second run on the same input changes nothing;
 *   - stage anything (`git add` stays the chat's) or run `git merge --abort`;
 *   - decide by branch name whose block is whose (Astra 1; Opus 1, 2): a chat removes merged blocks, writes into another
 *     chat's block, takes one over, or sits on a detached HEAD. Every record is merged three ways against the base;
 *   - undo good work because something is left (Astra 6; Opus 3, 7): what it settled stays settled, and what is left is
 *     written in git's own conflict marks for that record alone.
 *
 * THE RULE, for every record in every file it settles: compared with the base — the same on both sides, or changed on one
 * side only: that side; added on one side: kept; deleted on one side and untouched on the other: deleted. Changed on both
 * sides: the two changes are merged line by line, as git would merge them, and kept if that is clean — otherwise left,
 * with git's marks for that record. Added on both sides as different text, or deleted on one side and changed on the other:
 * left. Records keep the order of the side that changed the order (both reordered: the whole file is left); new ones go
 * where their side put them — at the same place, this branch's first (the skill log: main's first, see below).
 *
 * THE RECORDS, BY FILE:
 *   HANDOFF.md — the head, the ## Now heading's own lines, each <!-- now:… --> block by its marker (to the next marker or
 *     heading), ## Next, in order, ## Gate baseline, and every later section by its heading; markers inside a code block
 *     are text. The gate baseline changed on both sides is ALWAYS left, even where the lines merge: which count is newer,
 *     and where the other goes, is a judgement (D1733; Astra 7). A block given a new marker is one removed and one added.
 *   The skill log — the head, each `## <day>` heading, each `### Observation N:` entry (to the next heading of either
 *     kind). A note both sides added word for word stays once, as main's [RECORDS-MERGE-SAME-ADD]. "Word for word" is
 *     the heading from its colon on and every line after it, apart from the heading number and the line ends and
 *     blank lines that END the note — those say where the note stood (the file's last note ends without a blank
 *     line), not what it says (round 3; one definition, wordsOf, for this, for a pair under one number and for a
 *     second run knowing its own renumbering). For placing, this branch's copy stands as main's note, number and
 *     text, so this branch's own notes keep their side of it (round 2). Under a different day on each side it stands
 *     on main's day, and this branch's own notes stay on theirs ([RECORDS-MERGE-READS-443] 6). It is settled only
 *     where it cannot be wrong: the whole log is left when a note both sides added follows a different earlier record
 *     of one day on each side (round 3), when the two sides hold such notes in different orders, or when
 *     a match has several copies on either side. A number too large to count exactly leaves the log too.
 *     Two different entries with one number, added on both sides since the base: this branch's is renumbered past
 *     the highest number on this branch, main, the log's archive and every branch, local and remote (the skill notes' short form,
 *     step 1); only the heading changes — a citation is NEVER rewritten (round 3: which note it means cannot be known);
 *     each renumber or dropped copy is printed with both numbers and the title. Every line this branch added that
 *     cites the old number, in the log or any other file, is listed "look by hand: <file>:<line> cites Observation N"
 *     with the reason. Main's new notes are placed before this branch's at the same spot, so the numbers run upward
 *     (the agent's reading of the plan's "where their side put them" — Opus 9).
 *     Day headings (`## `) changed on either side since the base — added, removed, reworded or moved — leave the whole
 *     log (rounds 3 and 4 — which note goes under which day is never guessed).
 *   walk-ledger.md, file-map.md, OUTSTANDING-ARCHIVE.md, DECISIONS-ARCHIVE.md, OUTSTANDING.md — git's own clash regions,
 *     read three ways: a region where BOTH sides only inserted text at the same place (its base is empty) is settled as
 *     this branch's text, then main's (one blank line between where either is paragraph-shaped, not table rows) ONLY
 *     when the two share no line that is not blank, neither holds a line starting with `#` or a table's head, each is
 *     whole rows or no rows, and neither ended without a line end (round 3, the host's guardrails — whyNotJoin). Any
 *     other region, a day heading both opened among them, is left exactly as git marked it.
 *   In the log and HANDOFF.md alike, a new record goes after its predecessor as placed (a heading both sides opened
 *     included), never past the other side's next new heading (Astra 2, Opus 1–3 of the code read); both sides opening
 *     different new `## ` sections at one place keeps both in HANDOFF.md, this branch's first (round 3, Opus re-read 5).
 *   DECISIONS.md and the rulings files — not touched. `backlog-archive.mjs --rulings --merge` merges every ruling three
 *     ways from git's own copies and refuses to start while any other file is unmerged, so: this step first, then the chat
 *     stages what this step settled (`git add`), then that command, which this step prints when a rulings file is left.
 *     That mode starts DECISIONS-ARCHIVE.md again from git's copies too — what this step settled there is redone by it.
 *   Any other unmerged file (app code among them) — not touched, listed.
 *
 * THEN: if nothing is left unmerged (a merge that ended clean included — Astra 2, Opus 4: a clean merge can still hold a
 * doubled skill-note number), `npm run docsize` and `npm run rulecheck`. A failure counts only if it is new — the same
 * check on the commit being merged in (MERGE_HEAD — origin/main in the ordinary step) is run in a throwaway worktree, and
 * a failure line it also prints is not counted (Opus 7). A new failure puts every file this step settled back to git's
 * conflicted state (`git checkout -m -- <file>`, never an abort) and names it. With anything left, the checks are not run:
 * the chat runs them after its part.
 *
 * Exit: 0 — settled, checks green; 2 — work left for the chat (printed by file and record); 1 — a new check failure, a
 * refusal to start, or an error. --dry-run prints what it would do and writes nothing (and runs no check). --no-checks
 * settles and stops before the checks: only the replay (records-merge-replay.mjs) uses it, as it compares the files the
 * step settled with what the chat committed, and a check's put-back would hide them — a chat never passes it. */
import { readFileSync, writeFileSync, existsSync, renameSync, rmSync, mkdtempSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'
import { closedFencedFlags, unclosedFences, OBS_HEAD, observationHeads } from './docsize-rulings.mjs'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const args = process.argv.slice(2)
const DRY = args.includes('--dry-run'), NO_CHECKS = args.includes('--no-checks')

const die = msg => { console.error(`records-merge: ${msg}`); process.exit(1) }
const git = (...a) => execFileSync('git', a, { cwd: REPO, encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'ignore'] })
const tryGit = (...a) => { try { return git(...a) } catch { return null } }

const HANDOFF = 'HANDOFF.md', SKILL_LOG = '.claude/skill-observations/log.md', SKILL_ARCHIVE = '.claude/skill-observations/archive'
const INSERT_ONLY = ['raptor-port/docs/walk-ledger.md', 'raptor-port/docs/file-map.md', 'OUTSTANDING-ARCHIVE.md', 'DECISIONS-ARCHIVE.md', 'OUTSTANDING.md']
const isRulings = f => f === 'DECISIONS.md' || f.startsWith('.claude/rules/decisions/') || f.startsWith('.claude/decisions-full/')
const RULINGS_CMD = 'node raptor-port/scripts/backlog-archive.mjs --rulings --merge'
const TMP = '.records-merge-tmp'
/* a skill note's heading is OBS_HEAD, outside a code block — the one definition the document gate and the replay share
   (docsize-rulings.mjs, Astra 5 of the code read) */
const NOW_MARK = /^<!-- now:(\S+) -->\s*$/

/* ---------- git's staged copies, byte for byte ----------
   A blob is read as a Buffer and decoded only if it round-trips: a file this step cannot hold exactly is left to the
   chat, never rewritten (the skill log keeps one line ending in a carriage return — its bytes are kept as git gave them). */
const blob = spec => {
  let buf
  try { buf = execFileSync('git', ['cat-file', 'blob', spec], { cwd: REPO, maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'ignore'] }) } catch { return null }
  const s = buf.toString('utf8')
  if (!Buffer.from(s, 'utf8').equals(buf)) throw new Leave(`${spec} is not plain UTF-8 text`)
  return s
}
class Leave extends Error {}

/* the conflict style and the diff git's merge used: ort merges with the histogram diff, and its marks follow
   merge.conflictStyle — so `git merge-file` with both is git's own output for the same three copies */
const CONFIG_STYLE = (tryGit('config', '--get', 'merge.conflictStyle') || 'merge').trim()
let STYLE, STYLE_ARGS
const useStyle = s => { STYLE = s; STYLE_ARGS = s === 'diff3' ? ['--diff3'] : s === 'zdiff3' ? ['--zdiff3'] : [] }
useStyle(CONFIG_STYLE)
/* a merge typed with `git -c merge.conflictStyle=…` used a style the config does not hold: the config's is tried first,
   then git's other two, before a working copy is called edited (Opus 4 of the code read) */
const STYLES = [CONFIG_STYLE, ...['merge', 'diff3', 'zdiff3'].filter(s => s !== CONFIG_STYLE)]
const scratch = mkdtempSync(join(tmpdir(), 'records-merge-'))
process.on('exit', () => rmSync(scratch, { recursive: true, force: true }))
let scratchN = 0
function mergeFile(ours, base, theirs, labels, extra = []) {
  const p = ['o', 'b', 't'].map(x => join(scratch, `${scratchN}-${x}`)); scratchN++
  writeFileSync(p[0], ours); writeFileSync(p[1], base); writeFileSync(p[2], theirs)
  const r = spawnSync('git', ['merge-file', '-p', '--diff-algorithm=histogram', ...extra, '-L', labels[0], '-L', labels[1], '-L', labels[2], p[0], p[1], p[2]], { cwd: REPO, maxBuffer: 256 << 20 })
  if (r.status < 0 || r.status === null || r.status > 127) throw new Error(`git merge-file failed: ${r.stderr}`)
  return { text: r.stdout.toString('utf8'), clean: r.status === 0 }
}

/* the labels git wrote in this file's marks (they depend on how the merge was typed — `origin/main`, a renamed path's
   `HEAD:<path>`), reused for the marks this step writes so the file reads as git's; and the comparison that proves a
   working copy is still git's own output: line for line, a mark line compared by its mark alone, never by its label */
const labelsOf = text => {
  const pick = re => { const m = re.exec(text); return m ? m[1] : null }
  return [pick(/^<{7} (.*)$/m) || 'HEAD', pick(/^\|{7} (.*)$/m) || 'base', pick(/^>{7} (.*)$/m) || 'MERGE_HEAD']
}
const markless = t => t.split('\n').map(l => /^(<{7}|\|{7}|>{7})( |\r?$)/.test(l) ? l.slice(0, 7) : l).join('\n')
const sameConflict = (a, b) => a === b || markless(a) === markless(b)

/* lines with their endings kept, so a record is its exact bytes */
const linesOf = t => t.match(/[^\n]*\n|[^\n]+$/g) || []
const nl = t => (t && !t.endsWith('\n') ? t + '\n' : t)
/* what ends a line, for reading what the line is: the file's very last may end in a carriage return alone, and a heading
   there was not read as one ([RECORDS-MERGE-READS-443] 2) */
const LINE_END = /\r?\n$|\r$/

/* ---------- cutting a file into its records ---------- */
function cut(text, keyOf, fenced) {
  const recs = [], ls = linesOf(text), inF = fenced ? closedFencedFlags(ls) : ls.map(() => false) // a fence open at the end is text (round 3, Opus re-read 3)
  let cur = { key: 'head', text: '' }
  for (const [i, line] of ls.entries()) {
    const bare = line.replace(LINE_END, '')
    const k = !inF[i] ? keyOf(bare) : null
    if (k) { recs.push(cur); cur = { key: k, text: '' } }
    cur.text += line
  }
  recs.push(cur)
  const seen = new Set()
  for (const r of recs) { if (seen.has(r.key)) throw new Leave(`it holds ${describe(r.key)} twice on one side`); seen.add(r.key) }
  return recs
}
const handoffKey = l => { const m = NOW_MARK.exec(l); return m ? `now:${m[1]}` : /^## /.test(l) ? `sec:${l.trim()}` : null }
const notesKey = l => { const m = OBS_HEAD.exec(l); return m ? `obs:${m[1]}` : /^## /.test(l) ? `sec:${l.trim()}` : null }
const describe = k => k === 'head' ? 'the head of the file' : k.startsWith('now:') ? `the ## Now block for ${k.slice(4)}` : k.startsWith('obs:') ? `Observation ${k.slice(4)}` : `the section "${k.slice(4)}"`

/* ---------- the three-way merge of records ---------- */
function orderKeys(B, O, T, first, leaveNewHeadings) {
  const bk = B.map(r => r.key), ok = O.map(r => r.key), tk = T.map(r => r.key)
  const bs = new Set(bk), all = new Set(bk.filter(k => ok.includes(k) && tk.includes(k)))
  const seq = a => a.filter(k => all.has(k)).join('\0')
  const S = seq(ok) === seq(bk) ? tk : (seq(tk) === seq(bk) || seq(tk) === seq(ok)) ? ok : null
  if (!S) throw new Leave('both sides changed the order of its records')
  /* the base's records in the order of the side that changed it, a record that side deleted kept after its base
     predecessor (it may still be live on the other side) */
  const skel = S.filter(k => bs.has(k))
  bk.forEach((k, i) => { if (!skel.includes(k)) { const prev = bk.slice(0, i).reverse().find(p => skel.includes(p)); skel.splice(prev ? skel.indexOf(prev) + 1 : 0, 0, k) } })
  /* the first side's new records after their base predecessor; then each of the other side's new records after ITS
     predecessor as placed so far (a base record, or a new one either side added — a day heading both opened), past the
     first side's own new records there but never past one of their headings, so each entry stays under the heading it
     was written under (Astra 2 of the code read). Both sides opening different new headings at one base spot: in the
     skill log (leaveNewHeadings) which goes first, and which entries go under which, cannot be known — the file is
     left; in HANDOFF.md a section holds no other side's entries, so both are kept, the first side's first (round 3,
     Opus re-read 5 — the leave had left every chat's block). */
  const [A1, A2] = first === 'ours' ? [ok, tk] : [tk, ok]
  const isSec = k => k.startsWith('sec:')
  const baseBefore = (side, i) => side.slice(0, i).reverse().find(p => bs.has(p)) ?? '^'
  const groups = new Map()
  A1.forEach((k, i) => { if (!bs.has(k)) { const a = baseBefore(A1, i); groups.set(a, [...(groups.get(a) || []), k]) } })
  const list = [...(groups.get('^') || []), ...skel.flatMap(k => [k, ...(groups.get(k) || [])])]
  const inList = new Set(list), a2 = new Set(A2)
  const firstSecsAt = new Set(A1.flatMap((k, i) => !bs.has(k) && isSec(k) && !a2.has(k) ? [baseBefore(A1, i)] : []))
  A2.forEach((k, i) => {
    if (inList.has(k)) return
    if (leaveNewHeadings && isSec(k) && firstSecsAt.has(baseBefore(A2, i))) throw new Leave('both sides added new headings at one place — which goes first, and which entries go under which, is yours to judge')
    const anchor = A2.slice(0, i).reverse().find(p => inList.has(p))
    let pos = anchor === undefined ? 0 : list.indexOf(anchor) + 1
    while (pos < list.length && !bs.has(list[pos]) && !a2.has(list[pos]) && (isSec(k) || !isSec(list[pos]))) pos++
    list.splice(pos, 0, k); inList.add(k)
  })
  return list
}
function renderConflict(o, b, t, labels) {
  const mid = STYLE === 'merge' ? '' : `||||||| ${labels[1]}\n${nl(b || '')}`
  return `<<<<<<< ${labels[0]}\n${nl(o || '')}${mid}=======\n${nl(t || '')}>>>>>>> ${labels[2]}\n`
}
function mergeRecords(B, O, T, { labels, first, alwaysLeave = () => false, leaveNewHeadings = false }) {
  const mb = new Map(B.map(r => [r.key, r.text])), mo = new Map(O.map(r => [r.key, r.text])), mt = new Map(T.map(r => [r.key, r.text]))
  const out = [], left = [], settled = []
  for (const k of orderKeys(B, O, T, first, leaveNewHeadings)) {
    const b = mb.get(k), o = mo.get(k), t = mt.get(k)
    if (o === t) { if (o !== undefined) out.push(o); if (o !== b) settled.push(`${describe(k)}: the same change on both sides`); continue }
    if (o === b) { if (t !== undefined) out.push(t); settled.push(`${describe(k)}: ${t === undefined ? 'removed' : b === undefined ? 'added' : 'changed'} on main's side`); continue }
    if (t === b) { if (o !== undefined) out.push(o); settled.push(`${describe(k)}: ${o === undefined ? 'removed' : b === undefined ? 'added' : 'changed'} on this branch`); continue }
    const why = b === undefined ? 'added on both sides, differently' : o === undefined || t === undefined ? `removed on ${o === undefined ? 'this branch' : "main's side"} and changed on the other` : 'changed on both sides'
    if (b !== undefined && o !== undefined && t !== undefined && !alwaysLeave(k)) {
      const m = mergeFile(o, b, t, labels, STYLE_ARGS)
      if (m.clean) { out.push(m.text); settled.push(`${describe(k)}: changed on both sides, the lines merged cleanly`); continue }
      out.push(m.text); left.push(`${describe(k)} — ${why}`); continue
    }
    out.push(renderConflict(o, b, t, labels))
    left.push(`${describe(k)} — ${why}${alwaysLeave(k) ? ' (which count is newer, and where the other goes, is yours to judge — D1733)' : ''}`)
  }
  /* a record that was the LAST of its file on some side often ends with no blank line; set before another record here,
     it would run into the next heading (the replay's first finding, 8 Nov 26) — so it gets the one blank line every
     other record ends with; one that ended with no line ending at all gets its line ending first, or its last line and
     the next heading become one line (Astra 1 of the code read). The file's own last record keeps its ending as it is. */
  const lasts = new Set([B, O, T].map(s => s.length && s[s.length - 1].text))
  for (let i = 0; i < out.length - 1; i++) {
    const wasLast = lasts.has(out[i])
    if (out[i] && !out[i].endsWith('\n')) out[i] += '\n'
    if (wasLast && !/\n[ \t]*\r?\n$/.test(out[i]) && out[i + 1].trim()) out[i] += '\n'
  }
  return { text: out.join(''), left, settled }
}

/* ---------- the skill log's numbers ---------- */
/* read once a run (each conflict style tried settles the log again): the highest number on every branch, and the
   titles each number heads there */
let seen = null
const branchNumbers = refs => (seen ??= readHighest(refs))
const highestNumber = refs => branchNumbers(refs).max
function readHighest(refs) {
  /* the short form's grep finds every copy of the log and its archive that holds a heading, over the two sides of the
     merge and every branch, in batches (a long ref list overflows a Windows command line); each distinct copy is then
     read whole and its headings taken by the shared definition, so a heading inside a code block is not a number
     (Astra 5) */
  const specs = []
  for (let i = 0; i < refs.length; i += 60) {
    const r = spawnSync('git', ['grep', '-l', '-E', '^### Observation [0-9]+', ...refs.slice(i, i + 60), '--', SKILL_LOG, SKILL_ARCHIVE], { cwd: REPO, encoding: 'utf8', maxBuffer: 256 << 20 })
    specs.push(...(r.stdout || '').split('\n').filter(Boolean))
  }
  const titles = new Map()
  if (!specs.length) return { max: 0, titles }
  const ids = spawnSync('git', ['cat-file', '--batch-check=%(objectname)'], { cwd: REPO, input: specs.join('\n') + '\n', encoding: 'utf8', maxBuffer: 256 << 20 })
  const oids = [...new Set((ids.stdout || '').split('\n').filter(l => /^[0-9a-f]{40,64}$/.test(l)))]
  const all = spawnSync('git', ['cat-file', '--batch'], { cwd: REPO, input: oids.join('\n') + '\n', maxBuffer: 1 << 30 })
  const buf = all.stdout
  let max = 0, at = 0
  while (at < buf.length) {
    const eol = buf.indexOf(10, at), head = buf.subarray(at, eol).toString('utf8').split(' ')
    const size = +head[2]; if (!(size >= 0)) break
    for (const { n, title } of observationHeads(buf.subarray(eol + 1, eol + 1 + size).toString('utf8'))) { max = Math.max(max, +n); titles.set(n, (titles.get(n) || new Set()).add(title)) }
    at = eol + 1 + size + 1
  }
  return { max, titles }
}
const titleOf = text => OBS_HEAD.exec(text.split('\n', 1)[0].replace(/\r$/, ''))[2].trim()
/* ROUND 3 (readers C 2, D 1): what a note says is its heading from the colon on and every line after it, spaces and
   line endings kept — apart from the line ends and blank lines that END it. Those are its place, not its words: the
   live log's last note ends with one line end and no blank line, the same note with another written after it ends
   with a blank line, and the end of mergeRecords already sets them as the place needs. Matched on its exact bytes, a
   note that was the last of the file on one side was a different note from its own copy, and was kept twice */
const wordsOf = text => text.slice(text.indexOf(':')).replace(/(\r?\n)+$/, '')
/* Count even a same-number match before deciding whether a different-number match is unique. A pair under ONE
   number that differs only in how it ends is a copy too — it stands as main's, with nothing to report (round 3,
   reader C 2: it was renumbered against itself and kept twice). */
function sharedCopies(baseObs, O, T, ctx) {
  const additions = side => Map.groupBy(side.filter(r => r.key.startsWith('obs:') && !baseObs.has(r.key)), r => wordsOf(r.text))
  const main = additions(T), copies = new Map()
  for (const [text, ours] of additions(O)) {
    const theirs = main.get(text)
    if (!theirs) continue
    if (ours.length !== 1 || theirs.length !== 1) {
      const names = notes => notes.map(r => describe(r.key)).join(', ')
      throw new Leave(`the same note was added more than once — this branch has ${names(ours)} and main has ${names(theirs)}`)
    }
    const [copy] = ours, [original] = theirs
    copies.set(copy.key, original)
    if (copy.key !== original.key) ctx.changes.push({ from: copy.key.slice(4), to: original.key.slice(4), title: titleOf(copy.text), dropped: true })
  }
  return copies
}
/* ROUND 2 (reader B 4): the numbers are counted as plain numbers, and past 9007199254740991 adding one gives the same
   number again — two notes under one heading, one silently overwriting the other. So any number met or made that
   cannot be counted exactly leaves the whole log */
const countable = n => {
  const v = Number(n)
  if (!Number.isSafeInteger(v)) throw new Leave(`a note's number (${n}) is too large for this step to count past exactly — renumber this branch's clashing notes by hand`)
  return v
}
/* ROUND 2 (reader A 5, reader B 3): the notes in the working copy, each with its text apart from its heading number —
   cut at the next heading or conflict mark, so a note an earlier run renumbered is known by its whole text, never by
   its title alone (two renumbered notes may share a title).
   ROUND 3 (reader C 4): a conflict's dividing and closing marks are marks only inside a conflict, between its
   `<<<<<<<` and its `>>>>>>>` — a note's own line of seven `=` cut the note short here, so a second run did not
   know its own renumbering and refused its own file as edited */
const MARK_OPEN = /^<{7}( |$)/, MARK_CLOSE = /^>{7}( |$)/, MARK_INSIDE = /^(\|{7}|={7})( |$)/
function notesOnDisk(disk) {
  const ls = linesOf(disk || ''), fenced = closedFencedFlags(ls), out = []
  let cur = null, inConflict = false
  for (const [i, line] of ls.entries()) {
    const bare = line.replace(LINE_END, ''), m = !fenced[i] && OBS_HEAD.exec(bare)
    if (m) out.push(cur = { n: m[1], body: line.slice(line.indexOf(':')) })
    else if (!fenced[i] && MARK_OPEN.test(bare)) { cur = null; inConflict = true }
    else if (!fenced[i] && inConflict && MARK_CLOSE.test(bare)) { cur = null; inConflict = false }
    else if (!fenced[i] && (/^## /.test(bare) || (inConflict && MARK_INSIDE.test(bare)))) cur = null
    else if (cur) cur.body += line
  }
  return out
}
/* a note set before another gains its line ending and one blank line (the end of mergeRecords), and the file's last
   keeps its own ending — so two texts are one note whatever blank lines end them (wordsOf) */
const sameNote = (a, b) => wordsOf(a) === wordsOf(b)
function renumber(B, O, T, ctx) {
  const bk = new Set(B.map(r => r.key)), mt = new Map(T.map(r => [r.key, r.text]))
  const clash = O.filter(r => r.key.startsWith('obs:') && !bk.has(r.key) && mt.has(r.key) && mt.get(r.key) !== r.text)
  if (!clash.length) return O
  /* a number an earlier run of this step already gave the note — in the working copy, heading the note's own text
     word for word (round 2: by title alone, two renumbered notes sharing a title were each in doubt, and the step
     refused its own result as edited), and no number either side holds, nor any branch under another title — is kept,
     each number once, so a run after a fetch that brought a higher number writes the same file and is seen as that
     earlier run, not as a hand edit (Opus 5 of the code read). No match: a fresh number. Several matches are notes
     word for word the same (twins), each number handed out once, so the first still free is taken (round 3, reader
     C 3: two matches meant a fresh number, and the step refused its own result as edited) */
  const used = new Set([...O, ...T, ...B].filter(r => r.key.startsWith('obs:')).map(r => r.key.slice(4)))
  // A dropped number is still taken, even for a same-title heading in git's conflicted working copy.
  for (const change of ctx.changes) used.add(change.from)
  const onDisk = notesOnDisk(ctx.disk), elsewhere = branchNumbers(ctx.refs).titles
  const map = new Map()
  for (const r of clash) {
    const title = titleOf(r.text)
    const kept = onDisk.find(h => sameNote(h.body, r.text) && !used.has(h.n) && ![...map.values()].includes(h.n) && [...(elsewhere.get(h.n) || [])].every(x => x === title))
    if (kept) map.set(r.key.slice(4), kept.n)
  }
  let next = Math.max(countable(highestNumber(ctx.refs)), ...[...used].map(countable), ...[...map.values()].map(countable)) + 1
  for (const r of clash) if (!map.has(r.key.slice(4))) map.set(r.key.slice(4), String(countable(next++)))
  return O.map(r => {
    const from = r.key.slice(4)
    if (!r.key.startsWith('obs:') || !map.has(from)) return r
    const to = map.get(from)
    ctx.changes.push({ from, to, title: titleOf(r.text) })
    return { key: `obs:${to}`, text: r.text.replace(/^### Observation \d+:/, `### Observation ${to}:`) }
  })
}

/* Round 3: never rewrite a citation, even inside the note itself. Read this branch BEFORE dropping copies:
   a citation in a shared note survives in main's copy. Find new notes by their final heading so an identical
   line elsewhere in the log cannot take their place in the report. */
const citation = r => r.dropped
  ? `cites Observation ${r.from} (this branch's copy of main's Observation ${r.to} was dropped here)`
  : `cites Observation ${r.from} (renumbered here to ${r.to})`
/* git's own line ranges, whatever a person's git settings say: diff.interHunkContext joins two changes with the unchanged
   lines between them, and those then read as this branch's ([RECORDS-MERGE-READS-443] 4) */
const RANGES = ['--no-color', '-U0', '--no-ext-diff', '--inter-hunk-context=0']
const rangesOf = diff => [...diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)].map(([, a, b = '1', c, d = '1']) => ({ old: +a, gone: +b, at: +c, came: +d }))
/* A line added to an existing note may repeat an old line verbatim. Use git's line ranges in the staged copy
   for those edits. A newly added note is this branch's throughout, even if git aligned part of it with the base. */
function addedLogLines() {
  const added = new Set()
  for (const { at, came } of rangesOf(git('diff', ...RANGES, `:1:${SKILL_LOG}`, `:2:${SKILL_LOG}`, '--'))) {
    for (let i = 0; i < came; i++) added.add(at + i)
  }
  return added
}
/* Where a line of this branch's copy of a file stands in the working copy ([RECORDS-MERGE-READS-443] 1): the lines main put
   above it move it, and an older line may hold the same words, so it is followed by git's line ranges, never looked up by
   its words. A line the merge took out of its place is sought only among the lines that are new there. 0: it is gone. */
function followed(file) {
  const ranges = rangesOf(tryGit('diff', ...RANGES, '--diff-algorithm=histogram', head, '--', `:(literal)${file}`) || '')
  return (line, isIt) => {
    let shift = 0
    for (const { old, gone, came } of ranges) {
      const first = gone ? old : old + 1 // a range that only adds names the line before it
      if (line < first) break
      if (line < first + gone) {
        for (const r of ranges) for (let n = r.at; n < r.at + r.came; n++) if (isIt(n)) return n
        return 0
      }
      shift += came - gone
    }
    return isIt(line + shift) ? line + shift : 0
  }
}
function logCitations(B, O, merged, ctx) {
  if (!ctx.changes.length) return
  const changes = new Map(ctx.changes.map(r => [r.from, r]))
  const base = new Map(B.map(r => [r.key, r.text]))
  const heads = new Map(observationHeads(merged).map(h => [h.n, h.line]))
  const lines = merged.split('\n').map(l => l.replace(/\r$/, '')), taken = new Set()
  let offset = 0, added
  for (const r of O) {
    const ls = linesOf(r.text), first = offset
    offset += ls.length
    if (base.get(r.key) === r.text) continue
    const n = r.key.startsWith('obs:') ? r.key.slice(4) : null
    const start = n ? heads.get(changes.get(n)?.to ?? n) : undefined
    const fenced = closedFencedFlags(ls)
    for (const [i, l] of ls.entries()) {
      if (fenced[i]) continue
      const body = n && i === 0 ? l.slice(l.indexOf(':')) : l
      const cited = new Set([...body.matchAll(/\bObservation (\d+)/g)].map(m => m[1]).filter(k => changes.has(k)))
      if (!cited.size) continue
      if (base.get(r.key)) {
        added ??= addedLogLines()
        if (!added.has(first + i + 1)) continue
      }
      const line = l.replace(/\r?\n$/, '')
      const expected = (start ?? first) + i
      const at = !base.has(r.key) || (lines[expected] === line && !taken.has(expected))
        ? expected : lines.findIndex((x, j) => x === line && !taken.has(j))
      taken.add(at)
      const where = at >= 0 ? at + 1 : `${first + i + 1} (this branch's copy)`
      for (const k of cited) ctx.unsure.push(`${SKILL_LOG}:${where} ${citation(changes.get(k))}`)
    }
  }
}

/* ---------- the insertion-only files: git's own clash regions, read three ways ---------- */
const MK = 23 // a marker longer than any line these files hold, so the regions can be read back without doubt
function settleInsertions(o, b, t, labels) {
  const m = mergeFile(o, b, t, ['RM-OURS', 'RM-BASE', 'RM-THEIRS'], ['--diff3', `--marker-size=${MK}`])
  const L = linesOf(m.text), out = [], left = [], settled = []
  const is = (l, ch, lab) => l.replace(/\r?\n$/, '') === ch.repeat(MK) + (lab ? ' ' + lab : '')
  /* a side whose text did not end at a line end: git ends every line of a region, so its last line cannot be told
     apart there — a region at the very end of the file is then left */
  const ragged = (o && !o.endsWith('\n')) || (t && !t.endsWith('\n'))
  for (let i = 0; i < L.length; i++) {
    if (!is(L[i], '<', 'RM-OURS')) { out.push(L[i]); continue }
    const part = { o: [], b: [], t: [] }; let at = 'o'; i++
    for (; i < L.length && !is(L[i], '>', 'RM-THEIRS'); i++) {
      if (at === 'o' && is(L[i], '|', 'RM-BASE')) { at = 'b'; continue }
      if (at === 'b' && is(L[i], '=')) { at = 't'; continue }
      part[at].push(L[i])
    }
    const atEnd = i >= L.length - 1
    if (part.b.length === 0) {
      /* the line just above the region, as written so far (null at the start of the file) */
      const above = out.length ? out[out.length - 1].split('\n').filter((l, j, a) => j < a.length - 1 || l).pop() ?? '' : null
      /* ROUND 5 (Astra r4-1): a blank line inside a backlog item is not an entry boundary — an item holds several
         paragraphs — so a region under an [ID] item's heading continues that item and is never joined */
      const heading = out.flatMap(s => s.split('\n')).reverse().find(l => /^#{1,6} /.test(l)) ?? ''
      const why = /^#{2,} \[[A-Z0-9][A-Z0-9-]*\]/.test(heading)
        ? 'it is inside a backlog item, whose paragraphs may be two versions of one outcome'
        : whyNotJoin(part.o, part.t, ragged && atEnd, above)
      if (!why) { out.push(...joinInsertions(part.o, part.t)); settled.push(`text both sides inserted at one place (${part.o.length} line(s) of this branch's, then ${part.t.length} of main's)`); continue }
      left.push(`a place where both sides inserted text — ${why}; which goes where is yours to judge; near: ${([...part.o, ...part.t].find(l => l.trim()) || '').trim().slice(0, 80)}`)
      out.push(renderConflict(part.o.join(''), '', part.t.join(''), labels)); continue
    }
    left.push(`a place where ${part.o.length && part.t.length ? 'both sides changed the same lines' : 'one side changed lines the other removed'}, near: ${(part.b.find(l => l.trim()) || '').trim().slice(0, 80)}`)
    out.push(renderConflict(part.o.join(''), part.b.join(''), part.t.join(''), labels))
  }
  return { text: out.join(''), left, settled }
}
/* ROUND 3 (the host's decision after the narrow re-read, 8 Nov 26): the shared-start, shared-end and heading-seam joining
   of the earlier rounds fused two versions of one archived item, moved a last line from one entry to another and doubled
   a table head (Opus re-read 1, 2, 7) — a cascade, so it is gone. A region both sides only inserted into is settled ONLY
   when it cannot be wrong: the two texts share no line that is not blank, neither holds a line starting with `#` nor a
   table's separator line, each is whole table rows or holds no table row at all, and neither ended without a line end.
   Anything else is left exactly as git marked it — fewer settled, never silently wrong. */
const blank = l => !l.trim(), tableRow = l => /^\|/.test(l), listItem = l => /^([-*] |\d+\. )/.test(l), tableRule = l => /^\|[\s:|-]*-[\s:|-]*$/.test(l.trim())
function whyNotJoin(o, t, ragged, above) {
  if (ragged) return 'a side\'s text does not end at a line end'
  /* ROUND 4 (Astra r3-1, Opus r3-2): only at an entry boundary — the line just above blank, a table row or the start of
     the file — and neither side opening with an indented line; otherwise the region continues the entry above it (lines
     appended to an existing item's body, a sub-bullet, a note's follow-up line) and joining would fuse or move them */
  if (above !== null && !blank(above) && !tableRow(above)) return 'it is not at an entry\'s boundary (the line above it belongs to an entry), so the lines may continue that entry'
  for (const s of [o, t]) { const first = s.find(l => !blank(l)); if (first && /^\s/.test(first)) return 'a side opens with an indented line, which continues the entry above it' }
  const words = new Set(o.filter(l => !blank(l)).map(l => l.trim()))
  if (t.some(l => !blank(l) && words.has(l.trim()))) return 'both hold a same line, so they may be two versions of one entry'
  if ([...o, ...t].some(l => /^#/.test(l))) return 'a heading is among them'
  if ([...o, ...t].some(tableRule)) return 'a table\'s head is among them'
  for (const s of [o, t]) { const filled = s.filter(l => !blank(l)); if (filled.some(tableRow) && !filled.every(tableRow)) return 'table rows and other text are mixed' }
  /* ROUND 4 (Opus r3-3): list items join like table rows, so a side mixing them with other text is left */
  for (const s of [o, t]) { const filled = s.filter(l => !blank(l)); if (filled.some(listItem) && !filled.every(listItem)) return 'list items and other text are mixed' }
  return null
}
/* this branch's text, then main's; one blank line between them only where either side is paragraph-shaped (not table
   rows) and no blank line already parts them */
function joinInsertions(o, t) {
  if (!o.length || !t.length) return [...o, ...t]
  const all = (s, is) => s.filter(l => !blank(l)).every(is)
  /* table rows on both sides, or list items on both sides (round 4, Opus r3-3), run on with no blank line between */
  const apart = !(all(o, tableRow) && all(t, tableRow)) && !(all(o, listItem) && all(t, listItem)) && !blank(o[o.length - 1]) && !blank(t[0])
  return [...o, ...(apart ? ['\n'] : []), ...t]
}

/* ---------- one file ---------- */
function settle(f, st, labels, ctx) {
  const o = st[2], t = st[3], b = st[1] ?? ''
  if (f === HANDOFF) {
    const [B, O, T] = [b, o, t].map(x => cut(x, handoffKey, true))
    return mergeRecords(B, O, T, { labels, first: 'ours', alwaysLeave: k => k === 'sec:## Gate baseline' })
  }
  if (f === SKILL_LOG) {
    /* ROUND 4 (Astra r3-3): a code block that never closes is read as text in each input, but joined, a stray on each
       side closes the other's across real notes and hides them — so any such block, in the base or either side, leaves
       the whole log (the document check names it) */
    for (const [side, x] of [['the base', b], ['this branch', o], ["main's side", t]]) {
      /* ROUND 2 (reader A 3): the lines as the cutter reads them — split on the line feed alone, a line ending in a
         carriage return kept it, and a stray fence on such a line was not seen as one */
      const at = unclosedFences(linesOf(x))
      if (at.length) throw new Leave(`${side} holds a code block that never closes (its line ${at[0] + 1}) — joined with the other side, it could hide real notes; close it, then settle the log by hand`)
    }
    const [B, O0, T] = [b, o, t].map(x => cut(x, notesKey, true))
    /* ROUND 3, then ROUND 4 (Astra re-read 2; Astra r3-2, Opus r3-1): a note can move under the wrong day whenever a side
       changes the day headings — adds one, removes one (a skill review archiving a whole day), rewords or moves one; the
       count of headings missed a move and a removal. So each side's days, in order, each with the BASE notes under it
       that the side still holds, must be exactly the base's; any difference leaves the whole log */
    const baseObs = new Set(B.filter(r => r.key.startsWith('obs:')).map(r => r.key))
    const layout = (recs, keep) => { const out = [['(the head)', []]]; for (const r of recs) { if (r.key.startsWith('sec:')) out.push([r.key, []]); else if (baseObs.has(r.key) && keep.has(r.key)) out[out.length - 1][1].push(r.key) } return JSON.stringify(out) }
    for (const [side, S] of [['this branch', O0], ["main's side", T]]) {
      const held = new Set(S.map(r => r.key))
      if (layout(S, held) !== layout(B, held)) throw new Leave(`${side} changed the day headings (added, removed, reworded or moved one, or moved a note across one) — which note goes under which day is yours to judge`)
    }
    /* ROUND 2 (reader A 1): this branch's copy of a note main also added is not taken out — it stands in its place as
       main's note, key and text, so the records merge reads it as the same on both sides and places this branch's own
       notes on their side of it (taken out, a note between two shared notes lost its place) */
    const copies = sharedCopies(baseObs, O0, T, ctx)
    const own = renumber(B, O0.filter(r => !copies.has(r.key)), T, ctx)
    let nth = 0
    const O = O0.map(r => copies.get(r.key) ?? own[nth++])
    /* ROUND 2 (reader B 4): after the renumbering, no two of this branch's records may share a number */
    const keys = new Set()
    for (const r of O) { if (keys.has(r.key)) throw new Leave(`renumbering would give this branch ${describe(r.key)} twice — renumber its clashing notes by hand`); keys.add(r.key) }
    if (copies.size) {
      /* the notes new on both sides, in each side's order: where the two differ, which order is meant is not known */
      const tk = new Set(T.map(r => r.key)), both = S => S.filter(r => r.key.startsWith('obs:') && !baseObs.has(r.key) && keys.has(r.key) && tk.has(r.key)).map(r => r.key).join(' ')
      if (both(O) !== both(T)) throw new Leave('both sides hold the same new notes in different orders — which order is meant is yours to judge')
    }
    /* ROUND 3 (readers C 1, D 2): a note both sides added is placed where main put it, and this branch's own notes
       after it go with it — so where the two sides put it after a different earlier record, following it would move this
       branch's notes to a place nobody wrote them. Elsewhere in one day, which place is meant is not known: the whole
       log is left. Under another DAY ([RECORDS-MERGE-READS-443] 6) it is main's note and stands on main's day, and
       nothing need follow it: this branch's copy is taken out, so its own notes are placed by their other neighbours
       and stay on the day they were written under (the days themselves are the same on both sides — above) */
    const inBase = new Set(B.map(r => r.key))
    const baseBefore = S => { const m = new Map(); let last; for (const r of S) { if (inBase.has(r.key)) last = r.key; else m.set(r.key, last) } return m }
    const daysOf = S => { const m = new Map(); let day = 'head'; for (const r of S) { if (r.key.startsWith('sec:')) day = r.key; m.set(r.key, day) } return m }
    const mainBefore = baseBefore(T), ourDay = daysOf(O), mainDay = daysOf(T), onMainsDay = new Set()
    for (const [k, at] of baseBefore(O)) {
      if (!k.startsWith('obs:') || !mainBefore.has(k) || mainBefore.get(k) === at) continue
      if (ourDay.get(k) === mainDay.get(k)) throw new Leave(`both sides added ${describe(k)}${copies.size ? ' (this branch perhaps under another number)' : ''} — after ${describe(at)} on this branch, after ${describe(mainBefore.get(k))} on main's side; where it and the notes around it go is yours to judge`)
      onMainsDay.add(k)
    }
    const res = mergeRecords(B, O.filter(r => !onMainsDay.has(r.key)), T, { labels, first: 'theirs', leaveNewHeadings: true })
    for (const k of onMainsDay) res.settled[res.settled.indexOf(`${describe(k)}: added on main's side`)] = `${describe(k)}: added on both sides under different days — kept once, where main has it, in ${describe(mainDay.get(k))} (this branch had it in ${describe(ourDay.get(k))})`
    logCitations(B, O0, res.text, ctx)
    return res
  }
  return settleInsertions(o, b, t, labels)
}

/* ---------- run ---------- */
const sh = (...a) => (tryGit(...a) || '').trim()
const mergeHead = sh('rev-parse', '-q', '--verify', 'MERGE_HEAD'), head = sh('rev-parse', 'HEAD')
if (!mergeHead) die('this runs during a `git merge` that has not been committed (there is no MERGE_HEAD). Start it with: git merge --no-commit --no-ff origin/main')
const mergeBase = sh('merge-base', head, mergeHead)

/* the unmerged paths and their stages — never the files on disk */
const stages = new Map()
for (const e of (tryGit('ls-files', '-u', '-z') || '').split('\0').filter(Boolean)) {
  const m = /^\d+ ([0-9a-f]+) ([123])\t(.*)$/s.exec(e); if (!m) continue
  if (!stages.has(m[3])) stages.set(m[3], {})
  stages.get(m[3])[m[2]] = m[1]
}
const RECORD = f => f === HANDOFF || f === SKILL_LOG || INSERT_ONLY.includes(f)
const stale = [...stages.keys()].filter(f => existsSync(join(REPO, f + TMP)))
if (stale.length) die(`a temporary copy from an interrupted run is still here (${stale.map(f => f + TMP).join(', ')}) — compare it with its file, keep what you need, delete it, then run this again.`)

/* every branch: the remote ones, and the local ones too — the other chats on this PC work in worktrees of this same
   repository, so their notes not yet pushed sit on local branches (Opus 6 of the code read) */
const remotes = (tryGit('for-each-ref', '--format=%(refname)', 'refs/heads', 'refs/remotes') || '').split('\n').filter(r => r && !r.endsWith('/HEAD'))
const ctx = { refs: [head, mergeHead, ...remotes], changes: [], unsure: [] }
const written = [], already = [], leftBy = new Map(), settledBy = new Map(), rulingsLeft = [], others = []
const plan = []
for (const [f, ids] of stages) {
  if (!RECORD(f)) { (isRulings(f) ? rulingsLeft : others).push(f); continue }
  if (!ids[2] || !ids[3]) { leftBy.set(f, [`removed on ${ids[2] ? "main's side" : 'this branch'} as a whole file — yours to settle`]); continue }
  try {
    const st = { 1: ids[1] ? blob(ids[1]) : null, 2: blob(ids[2]), 3: blob(ids[3]) }
    const disk = existsSync(join(REPO, f)) ? readFileSync(join(REPO, f), 'utf8') : null
    const labels = labelsOf(disk || '')
    /* this file's own number changes and citations, reported only once the file is written or found settled by an earlier
       run — a refused or left file reports none (the tidiness notes 2 of the code read) */
    let fctx, res, match = null
    for (const s of STYLES) {
      useStyle(s)
      fctx = { refs: ctx.refs, changes: [], unsure: [], disk }
      res = settle(f, st, labels, fctx)
      if (disk === res.text) { match = 'already'; break }
      if (disk !== null && sameConflict(disk, mergeFile(st[2], st[1] ?? '', st[3], labels, STYLE_ARGS).text)) { match = 'gits'; break }
    }
    useStyle(CONFIG_STYLE)
    const report = () => { ctx.changes.push(...fctx.changes); ctx.unsure.push(...fctx.unsure); if (res.settled.length) settledBy.set(f, res.settled) }
    if (match && res.left.length) leftBy.set(f, res.left)
    if (match === 'already') { if (res.settled.length) { already.push(f); report() } continue }
    if (!match) { leftBy.set(f, [`its working copy is not what git wrote when the merge stopped, in any of git's three conflict styles (merge.conflictStyle here: ${CONFIG_STYLE}) — edited since; left to you, untouched`]); continue }
    if (!res.settled.length) continue // nothing a rule could settle: git's own marks stay exactly as git wrote them
    plan.push({ f, text: res.text, before: disk }); report()
  } catch (e) {
    if (!(e instanceof Leave)) throw e
    leftBy.set(f, [`left whole — ${e.message}`])
  }
}

/* write: each file through a temporary copy and a rename; a failure part-way puts back every file already written */
if (!DRY) {
  try {
    for (const p of plan) { writeFileSync(join(REPO, p.f + TMP), p.text); renameSync(join(REPO, p.f + TMP), join(REPO, p.f)); written.push(p) }
  } catch (e) {
    for (const p of written) writeFileSync(join(REPO, p.f), p.before)
    for (const p of plan) rmSync(join(REPO, p.f + TMP), { force: true })
    die(`writing failed (${e.message}); every file it had written is back as git left it.`)
  }
}

/* ---------- the report ---------- */
const say = s => console.log(s)
say(`records-merge${DRY ? ' (dry run — nothing written)' : ''}: ${stages.size} unmerged path(s)`)
for (const p of plan) say(`  ${DRY ? 'would settle' : 'settled'}: ${p.f}${leftBy.has(p.f) ? ' (in part)' : ''}`)
for (const f of already) say(`  already settled by an earlier run, unchanged: ${f}`)
for (const [f, s] of settledBy) for (const x of s) say(`    ${f} — ${x}`)
for (const r of ctx.changes) {
  if (r.dropped) say(`  kept once in ${SKILL_LOG}: this branch's Observation ${r.from} "${r.title}" is main's Observation ${r.to}, word for word`)
  else say(`  renumbered in ${SKILL_LOG}: Observation ${r.from} → ${r.to} "${r.title}" (main has its own ${r.from})`)
}
for (const u of ctx.unsure) say(`    look by hand: ${u}`)
if (ctx.changes.length && mergeBase) {
  /* the citations outside the log are this branch's to look at: its new lines that still name the old number, each at
     its line in the working copy (or, where the merge moved it out of sight, in this branch's own copy) */
  const diff = tryGit('-c', 'core.quotePath=false', 'diff', ...RANGES, '--default-prefix', mergeBase, head, '--', '.', `:(exclude)${SKILL_LOG}`) || ''
  let file = null, at = 0, lines = [], taken = new Set(), follow
  for (const l of diff.split('\n')) {
    if (l.startsWith('diff --git ')) { file = null; continue }
    if (!file && l.startsWith('+++ b/')) { file = l.slice(6).replace(/\t$/, ''); taken = new Set(); follow = null; try { lines = readFileSync(join(REPO, file), 'utf8').split('\n').map(x => x.replace(/\r$/, '')) } catch { lines = [] } continue }
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(l); if (h) { at = +h[1]; continue }
    if (!file || !l.startsWith('+')) continue
    const text = l.slice(1).replace(/\r$/, '')
    for (const r of ctx.changes) if (new RegExp(`\\bObservation ${r.from}(?!\\d)`).test(text)) {
      const now = (follow ??= followed(file))(at, n => lines[n - 1] === text && !taken.has(`${n}:${r.from}`))
      if (now) taken.add(`${now}:${r.from}`)
      say(`    look by hand: ${file}:${now || `${at} (this branch's copy)`} ${citation(r)}`)
    }
    at++
  }
}
const leftCount = [...leftBy.values()].reduce((a, b) => a + b.length, 0)
for (const [f, s] of leftBy) { say(`  LEFT for you in ${f}:`); for (const x of s) say(`    - ${x}`) }
for (const f of others) say(`  not a record file — yours to settle: ${f}`)
if (rulingsLeft.length) {
  say(`  rulings files, not touched here: ${rulingsLeft.join(', ')}`)
  const staged = [...plan.map(p => p.f), ...already].filter(f => !leftBy.has(f))
  say(`\nNext: settle what is left above, stage every settled file${staged.length ? ` (git add ${staged.join(' ')})` : ''}, then run:\n  ${RULINGS_CMD}`)
}

const pending = leftCount + others.length + rulingsLeft.length
if (pending) { say(`\n${pending} thing(s) left for you — the checks are not run until they are settled (run npm run docsize and npm run rulecheck after your part).`); process.exit(2) }
if (DRY || NO_CHECKS) { say(`\n${DRY ? 'dry run' : '--no-checks'} — the checks are not run.`); process.exit(0) }

/* ---------- the checks, and only a NEW failure counts ---------- */
const CHECKS = ['docsize', 'rulecheck']
const runCheck = (dir, name) => { const r = spawnSync('npm', ['run', '--silent', name], { cwd: join(dir, 'raptor-port'), encoding: 'utf8', shell: true, maxBuffer: 256 << 20 }); return { ok: r.status === 0, err: (r.stderr || '').split('\n').map(l => l.trim()).filter(Boolean) } }
const ours = new Map(CHECKS.map(c => [c, runCheck(REPO, c)]))
const red = CHECKS.filter(c => !ours.get(c).ok)
if (!red.length) { say(`\nnpm run docsize and npm run rulecheck: green. Stage the settled files and commit the merge.`); process.exit(0) }
const wt = join(scratch, 'theirs')
let fresh = []
try {
  execFileSync('git', ['worktree', 'add', '--detach', '-f', wt, mergeHead], { cwd: REPO, stdio: 'ignore' })
  for (const c of red) {
    const th = runCheck(wt, c), mine = ours.get(c).err
    const seen = new Set(th.err)
    const newLines = th.ok ? mine : mine.filter(l => !seen.has(l))
    if (newLines.length || th.ok) fresh.push({ c, lines: newLines.length ? newLines : ['(it fails here and passes on the commit being merged in)'] })
    else say(`\nnpm run ${c} is red, and red the same way on the commit being merged in — not counted (fix it on its own).`)
  }
} finally { spawnSync('git', ['worktree', 'remove', '--force', wt], { cwd: REPO }); spawnSync('git', ['worktree', 'prune'], { cwd: REPO }) }
if (!fresh.length) { say('\nNo new failure. Stage the settled files and commit the merge.'); process.exit(0) }
for (const { c, lines } of fresh) { console.error(`\nnpm run ${c} — a NEW failure:`); for (const l of lines) console.error(`  ${l}`) }
const back = [...plan.map(p => p.f), ...already]
for (const f of back) spawnSync('git', ['checkout', '-m', '--', f], { cwd: REPO })
console.error(back.length ? `\nEvery file this step settled is back to git's conflicted state: ${back.join(', ')} — settle them by hand.` : '\nThis step settled nothing; the failure came with the merge.')
process.exit(1)
