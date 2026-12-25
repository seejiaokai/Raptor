#!/usr/bin/env node
// The rules loader — his D3942 (12 Dec 26, [ASTRA-RULES-LOADER]): every work order for Astra carries the rules pages
// for the parts of the app the job touches, with the general how-we-work page and, for screen work, the design rules.
//
// Codex loads none of `.claude/rules/` by itself. Claude loads a rules file when a file it opens matches that rules
// file's own `paths:` list; this script makes the same match for the files a job will touch and writes every matching
// page, whole and unaltered, into the work order — the general page first.
//
// In Git Bash, at the root of the job's working folder (the steps: raptor-port/docs/codex-guide.md, "When you build"):
//   node raptor-port/scripts/astra-rules.mjs [--screen] <file|folder>...     1. list the pages, and the files no area
//                                                                                page covers (search the rulings for
//                                                                                those; put what you find in the order)
//   node raptor-port/scripts/astra-rules.mjs --order <order.md> --out <full.md> [--screen] [--item <ID>] <files>
//                                                                             2. write the order with its rules section
//   node raptor-port/scripts/astra-rules.mjs --against <full.md>              3. after the build: every file changed
//                                                                                since the order was made (committed or
//                                                                                not), page and uncovered file it lacked
//   options: --screen        the design rules whatever the files — give it for every screen job
//            --diff <base>   add the files changed since the branch left <base> (both ends of a move, staged, unstaged
//                            and new files); HEAD for what is not yet committed
//            --item <ID>     add that backlog item's section from OUTSTANDING.md and its look-only rows (D3241, D3243);
//                            repeatable
//            --against <full.md>  compare with an order the loader wrote, from the commit it was made at (its record
//                            line); exits 3 when anything is new
//            --root <dir>    the repository to read (tests only; the default is the repo this script sits in)
// Astra gets the order on its input, never as an argument (a long order passes Windows' limit). Exit 0: done; 2: refused
// (nothing written); 3: --against found something new.
// Dependency-free on purpose: the Docs guard runs its tests with no packages installed, and a lean copy has none.
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, realpathSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, relative, resolve, sep, dirname, basename, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cellsOf, rowsOf, lookItemOf, fencedFlags } from './docsize-rulings.mjs'
import { LIST_FILE, readList, startWords } from './ask-gate-lib.mjs'

export const GENERAL = '.claude/rules/decisions/how-we-work.md'
// The design rules (D3942 "for screen work"): the two rules files Claude loads for screen work.
export const DESIGN = ['.claude/rules/decisions/design.md', '.claude/rules/ui-design.md']
export const DESIGN_GUIDE = 'raptor-port/docs/design-practices.md'
// An AREA page is one that says what a part of the app must do: the area rulings and the seams. The general page and
// the design rules match far wider, so a file only they (or the build policy, raptor-executor.md) match is a file no
// area page covers — the chat must search the rulings for it by subject.
export const isAreaPage = p => (p.startsWith('.claude/rules/decisions/') || p.startsWith('.claude/rules/seams/')) && p !== GENERAL && !DESIGN.includes(p)
export const HEADING = '## The rules for this job — put here by the rules loader (his D3942)'
export const BEGIN = '<<<<<<<<<< BEGIN RULES PAGE '
export const END = '>>>>>>>>>> END RULES PAGE '
// Words that mark an order the loader already wrote, or part of one.
const STALE = ['## The rules for this job', 'BEGIN RULES PAGE ', 'END RULES PAGE ', '<!-- astra-rules record:']
// One named folder: raptor-port/src is about 1,700 files and makes an order of about 0.5 MB; raptor-port/docs, mostly
// walk pictures, is over 100,000 — refused, as is any order past the second limit.
export const MAX_FOLDER_FILES = 2000
export const MAX_ORDER_BYTES = 1.5 * 1024 * 1024

/** A file's text, refused unless it is valid UTF-8 (a UTF-16 order would be silently changed); a BOM is kept. */
export function readText(path) {
  let text
  try { text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(readFileSync(path)) } catch (e) {
    if (e instanceof TypeError) throw new Error(`astra-rules: ${path} is not UTF-8 text — save it as UTF-8 first`)
    throw e
  }
  // UTF-16 without its marker decodes as "valid" UTF-8 full of zero characters; no text file here holds one
  if (text.includes('\0')) throw new Error(`astra-rules: ${path} is not UTF-8 text — save it as UTF-8 first`)
  return text
}

/** A `paths:` glob as a regular expression over repo-relative paths with forward slashes. Throws on syntax it does not
 *  know, so a future pattern is never silently mismatched. `*` and `?` stay inside one folder name. */
export function globToRegExp(glob) {
  if (/[{}[\]!()|+@\\]/.test(glob)) throw new Error(`astra-rules: unsupported glob syntax in "${glob}" — teach globToRegExp it first`)
  let re = ''
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]
    if (c === '*' && glob[i + 1] === '*') {
      const atStart = i === 0 || glob[i - 1] === '/'
      // "**/" — any number of folders, none included
      if (atStart && glob[i + 2] === '/') { re += '(?:[^/]*/)*'; i += 2; continue }
      // a trailing "/**" — anything below the folder (an empty folder reaches here as "folder/", which matches)
      if (atStart && i + 2 === glob.length) { re += '.*'; i += 1; continue }
      // "**" inside a name acts as "*"
      re += '[^/]*'; i += 1; continue
    }
    if (c === '*') re += '[^/]*'
    else if (c === '?') re += '[^/]'
    else re += c.replace(/[.^$]/g, '\\$&')
  }
  return new RegExp('^' + re + '$')
}

/** One list item's value: quotes taken off, a comment cut only outside quotes; an empty item, a comment-only item or
 *  an escape inside quotes is refused. */
function itemValue(raw) {
  const q = raw[0]
  let v
  if (q === '"' || q === "'") {
    const close = raw.indexOf(q, 1)
    if (close < 0) throw new Error(`astra-rules: unclosed quote under "paths:": ${raw}`)
    const rest = raw.slice(close + 1).trim()
    if (rest && !rest.startsWith('#')) throw new Error(`astra-rules: unreadable item under "paths:": ${raw}`)
    v = raw.slice(1, close)
    if (v.includes('\\')) throw new Error(`astra-rules: an escape inside a quoted path is not read: ${raw}`)
  } else {
    if (raw.startsWith('#')) throw new Error(`astra-rules: an item that is only a comment under "paths:": ${raw}`)
    v = raw.replace(/\s+#.*$/, '')
  }
  if (!v.trim()) throw new Error(`astra-rules: an empty item under "paths:"`)
  return v
}

/** The `paths:` list of a rules file's front matter, or null when it has none (an always-loaded file). Anything it
 *  cannot read — another form of the key, an inline list, an unclosed front matter, a "paths:" with no items, a line
 *  it does not know — is refused, never read as "always loaded". */
export function frontPaths(text) {
  const t = text.replace(/^﻿/, '').replace(/\r\n/g, '\n')
  if (!t.startsWith('---\n')) return null
  const end = t.indexOf('\n---\n', 3)
  if (end < 0 && !t.endsWith('\n---')) throw new Error('astra-rules: front matter never closed')
  const out = []
  let inPaths = false, sawPaths = false, indent = null
  for (const line of t.slice(4, end < 0 ? t.length - 4 : end).split('\n')) {
    if (!line.trim() || /^\s*#/.test(line)) continue
    if (/^paths:\s*$/.test(line)) {
      if (sawPaths) throw new Error('astra-rules: a second "paths:" in one front matter')
      inPaths = sawPaths = true; indent = null; continue
    }
    if (/^paths:/.test(line)) throw new Error('astra-rules: only a block list under "paths:" is read')
    if (/^\s+["']?paths["']?\s*:/.test(line)) throw new Error(`astra-rules: only "paths:" at the line's start, with a block list under it, is read: ${line}`)
    const item = line.match(/^(\s*)-(?:\s+(.*?))?\s*$/)
    if (inPaths && item) {
      if (indent === null) indent = item[1].length
      else if (item[1].length !== indent) throw new Error(`astra-rules: an item indented unlike the first under "paths:": ${line}`)
      out.push(itemValue(item[2] || ''))
      continue
    }
    if (/^\s/.test(line)) {
      if (inPaths) throw new Error(`astra-rules: unreadable line under "paths:": ${line}`)
      continue   // the body of some other key
    }
    // a line at the left margin: only a plain key is read; anything else — a quoted or escaped key, "? key", a stray
    // word — is refused, so it can never end the paths list silently or hide a paths key
    if (!/^[A-Za-z_][A-Za-z0-9_-]*:(\s|$)/.test(line)) throw new Error(`astra-rules: a front-matter line it cannot read: ${line}`)
    inPaths = false
  }
  if (sawPaths && !out.length) throw new Error('astra-rules: "paths:" with no items')
  return out.length ? out : null
}

/** The path as it is spelled on disk, for the part of it that exists: Windows finds "oilconfirm.tsx" for OilConfirm.tsx,
 *  but the patterns are case-sensitive, so the spelling typed would lose the OIL page. A file still to be made keeps the
 *  name typed under its nearest existing folder's real spelling. */
export function onDisk(abs) {
  let head = abs
  const tail = []
  while (!existsSync(head)) {
    const up = dirname(head)
    if (up === head) return abs
    tail.unshift(basename(head))
    head = up
  }
  return join(realpathSync.native(head), ...tail)
}

/** A path as the rules lists write them: repo-relative, forward slashes. Null when it is outside the repo. */
export function repoPath(p, root, cwd = process.cwd()) {
  const rel = relative(onDisk(realpathSync.native(root)), onDisk(resolve(cwd, String(p).trim())))
  if (isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep)) return null
  return rel.split(sep).join('/')
}

/** Every rules file under .claude/rules/, with its text and paths (null = always loaded). */
export function readRules(root) {
  const base = join(root, '.claude', 'rules')
  const out = []
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const full = join(dir, e.name)
      if (e.isDirectory()) walk(full)
      else if (e.name.endsWith('.md')) {
        const path = relative(root, full).split(sep).join('/')
        const text = readText(full)
        let paths
        try { paths = frontPaths(text) } catch (err) { throw new Error(`${err.message} — in ${path}`) }
        out.push({ path, text, paths })
      }
    }
  }
  walk(base)
  return out
}

/** The rules files AGENTS.md has Codex read whole at every start: step 2 of its one "## Read first" section, outside
 *  any code block, and nothing else. A missing or doubled section gives none — every always-loaded page is carried. */
export function startupReads(agentsText) {
  const lines = agentsText.replace(/\r\n/g, '\n').split('\n')
  const fenced = fencedFlags(lines)
  const heads = lines.map((l, i) => (!fenced[i] && /^## Read first\b/.test(l) ? i : -1)).filter(i => i >= 0)
  if (heads.length !== 1) return []
  let stop = lines.findIndex((l, i) => i > heads[0] && !fenced[i] && /^#{1,2} /.test(l))
  if (stop < 0) stop = lines.length
  const section = lines.slice(heads[0] + 1, stop)
  const from = section.findIndex(l => /^2\. /.test(l))
  const to = section.findIndex((l, i) => i > from && /^3\. /.test(l))
  if (from < 0 || to < 0) return []
  return [...section.slice(from, to).join('\n').matchAll(/`(\.claude\/rules\/[^`]+\.md)`/g)].map(m => m[1])
}

/** The pages an order carries, in order, and the files no area page covers. The general page first; then every page
 *  whose paths match a file; `screen` adds the design rules whatever their paths; then every always-loaded rules file
 *  AGENTS.md's start-up list does not name. Each page once. */
export function pagesFor(files, rules, { screen = false, startup = null } = {}) {
  const byPath = new Map(rules.map(r => [r.path, r]))
  if (!byPath.has(GENERAL)) throw new Error(`astra-rules: the general page ${GENERAL} is missing`)
  if (screen) for (const d of DESIGN) if (!byPath.has(d)) throw new Error(`astra-rules: the design rules file ${d} is missing`)
  const pages = [{ path: GENERAL, why: ['always (D3942)'] }]
  const covered = new Set()
  for (const r of rules) {
    if (r.path === GENERAL) continue
    const why = []
    for (const pat of r.paths || []) {
      const rx = globToRegExp(pat)
      for (const f of files) if (rx.test(f)) { why.push(`${f} ← ${pat}`); if (isAreaPage(r.path)) covered.add(f) }
    }
    const forScreen = !why.length && screen && DESIGN.includes(r.path)
    if (forScreen) why.push('added for screen work (--screen)')
    if (why.length) pages.push({ path: r.path, why, forScreen })
  }
  const named = []
  if (startup) {
    for (const r of rules) {
      if (r.paths || r.path === GENERAL || pages.some(p => p.path === r.path)) continue
      if (startup.includes(r.path)) named.push(r.path)
      else pages.push({ path: r.path, why: ['always loaded for Claude, and AGENTS.md\'s start-up list does not name it'] })
    }
  }
  return { pages, named, uncovered: files.filter(f => !covered.has(f)) }
}

/** A backlog item's section from OUTSTANDING.md and the full rows whose last cell opens "Look only: [ID]" — the rows
 *  read by the document check's own readers (docsize-rulings.mjs), and an example inside a code block neither a heading
 *  nor a row. */
export function itemText(root, id) {
  const lines = readText(join(root, 'OUTSTANDING.md')).replace(/\r\n/g, '\n').split('\n')
  const fenced = fencedFlags(lines)
  const head = `### [${id}]`
  const start = lines.findIndex((l, i) => !fenced[i] && l.startsWith(head))
  if (start < 0) throw new Error(`astra-rules: no item ${head} in OUTSTANDING.md`)
  let stop = lines.findIndex((l, i) => i > start && !fenced[i] && /^#{1,3} /.test(l))
  if (stop < 0) stop = lines.length
  const rowsDir = join(root, '.claude', 'decisions-full')
  const rows = []
  if (existsSync(rowsDir)) {
    for (const f of readdirSync(rowsDir).filter(n => n.endsWith('.md')).sort()) {
      for (const r of rowsOf(readText(join(rowsDir, f)))) if (lookItemOf(cellsOf(r.line)) === id) rows.push(r.line)
    }
  }
  return { section: lines.slice(start, stop).join('\n').trimEnd(), rows }
}

const git = (root, args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 30 })
const zsplit = s => s.split('\0').filter(Boolean)

/** A folder becomes the files under it that git tracks or would track — refused past MAX_FOLDER_FILES, since an order
 *  naming thousands of files helps nobody; a folder with none becomes "folder/", which its "folder/**" patterns match.
 *  A file (or one still to be made) stays as it is. */
function expand(root, p) {
  const full = join(root, p)
  if (existsSync(full) && statSync(full).isDirectory()) {
    const files = zsplit(git(root, ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', p || '.']))
    if (files.length > MAX_FOLDER_FILES) throw new Error(`astra-rules: ${p || 'the repo root'} holds ${files.length} files — name narrower folders or the files themselves`)
    return files.length ? files : [p ? p + '/' : '']
  }
  return [p]
}

/** The files changed since the branch left <base>: committed, staged, unstaged and new, both ends of a move. */
function changedSince(root, base) {
  try { git(root, ['rev-parse', '--verify', '--quiet', base + '^{commit}']) } catch { throw new Error(`astra-rules: --diff ${base} is not a commit`) }
  const from = git(root, ['merge-base', base, 'HEAD']).trim()
  return [...zsplit(git(root, ['diff', '-z', '--no-renames', '--name-only', from])),
    ...zsplit(git(root, ['ls-files', '-z', '--others', '--exclude-standard']))]
}

const list = xs => xs.map(x => '`' + x + '`').join(', ')
// The order's own record, its last line: what it carries and the commit it was made at, as base64 JSON, so the check
// after the build reads exactly that — never the order's text, where a file name or a worked example could mislead it.
export const RECORD = '<!-- astra-rules record: '
const RECORD_LINE = /^<!-- astra-rules record: ([A-Za-z0-9+/=]+) -->$/

/** The rules section appended to a work order. Each page goes in exactly as it is on disk; only the marker lines and a
 *  line break before an END marker (when a page has no final one) are the loader's. */
export function rulesSection({ files, pages, uncovered, named, items, textOf, commit, today = null }) {
  const L = []
  const screenOnly = pages.filter(p => p.forScreen).map(p => p.path)
  L.push('', '---', '', HEADING, '')
  L.push(`The files this job will touch: ${list(files)}.`, '')
  L.push(`Below, whole, are ${pages.length} rules pages: the general how-we-work page first, then every page whose \`paths:\``
    + ' match those files — the ones Claude itself loads for them'
    + (screenOnly.length ? `; ${list(screenOnly)} added because this is screen work` : '') + '.'
    + ' Read every one before you plan or change anything. A ruling on a page is one line or one statement; before acting'
    + " on its detail, open its full row: `grep -h '^| D149 |' .claude/decisions-full/*.md`.", '')
  L.push('Where this order and a page disagree on something material, stop the affected work and report BLOCKED, naming'
    + ' the decision needed (`.claude/rules/raptor-executor.md`) — never choose silently.', '')
  L.push('Before you change a file not in the list above, run `node raptor-port/scripts/astra-rules.mjs <that file>` and'
    + ' read any page it names that is not below.', '')
  // AGENTS.md, which Astra reads first, still gives every build its own branch, a handoff block, a commit and a push;
  // for a Model B trial build the Codex guide's first bullet under "When you build" sets those aside ([ASTRA-BLIND-TEST]).
  L.push('Before you start, read `raptor-port/docs/codex-guide.md` §When you build: for a Model B trial build its first'
    + ' bullet sets aside parts of AGENTS.md (the branch, the handoff block, the commit and the push).', '')
  if (named.length) L.push(`Not carried here, because AGENTS.md has you read them at the start: ${list(named)}.`, '')
  if (pages.some(p => DESIGN.includes(p.path))) L.push(`Screen work: also the design guide \`${DESIGN_GUIDE}\`, by the section your task needs — never whole.`, '')
  if (uncovered.length) L.push(`No area page covers ${list(uncovered)}: the Claude chat searches the rulings for them by subject.`, '')
  L.push('The pages, in order:')
  pages.forEach((p, i) => L.push(`${i + 1}. \`${p.path}\` — ${p.why.slice(0, 3).join('; ')}${p.why.length > 3 ? `; and ${p.why.length - 3} more` : ''}`))
  for (const it of items) {
    L.push('', `### The job's backlog item and its look-only rows (D3241, D3243)`, '', it.section, '')
    if (it.rows.length) L.push('Its look-only rows, from `.claude/decisions-full/`:', '', ...it.rows)
    else L.push('No full row names it as look-only.')
  }
  // a Claude helper is handed these words by a hook as it starts ([ASK-GATE], his D4568, D4570); Codex has no such hook
  if (today) L.push('', '### What nobody can do today, and how your report ends (his D4568, D4570)', '', today)
  let out = L.join('\n') + '\n'
  for (const p of pages) {
    const body = textOf(p.path)
    out += `\n${BEGIN}${p.path}\n${body}${body.endsWith('\n') ? '' : '\n'}${END}${p.path}\n`
  }
  const record = { v: 1, commit, files, pages: pages.map(p => p.path), uncovered }
  return out + `\n${RECORD}${Buffer.from(JSON.stringify(record)).toString('base64')} -->\n`
}

/** What an order the loader wrote carries, from its record line alone — refused when the record is missing, doubled
 *  or not in its shape. */
export function orderCarries(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter(l => l.startsWith(RECORD))
  if (lines.length !== 1) throw new Error('astra-rules: --against: that order carries no single record from the loader — make it again with --order')
  const m = RECORD_LINE.exec(lines[0])
  let rec
  try { rec = m && JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')) } catch { rec = null }
  const strings = a => Array.isArray(a) && a.every(s => typeof s === 'string')
  if (!rec || rec.v !== 1 || !/^[0-9a-f]{40,64}$/.test(rec.commit || '') || !strings(rec.files) || !strings(rec.pages) || !strings(rec.uncovered)) {
    throw new Error('astra-rules: --against: the order\'s record is not in its shape — make it again with --order')
  }
  return rec
}

function repoRoot() {
  const here = dirname(fileURLToPath(import.meta.url))
  return git(here, ['rev-parse', '--show-toplevel']).trim()
}

function parseArgs(argv) {
  const args = { files: [], items: [], screen: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const val = () => {
      const v = argv[i + 1]
      if (v === undefined || !v.trim() || v.startsWith('-')) throw new Error(`astra-rules: ${a} needs a value`)
      i++
      return v
    }
    if (a === '--order') args.order = val()
    else if (a === '--out') args.out = val()
    else if (a === '--diff') args.diff = val()
    else if (a === '--item') args.items.push(val())
    else if (a === '--against') args.against = val()
    else if (a === '--root') args.root = val()
    else if (a === '--screen') args.screen = true
    else if (a === '--help' || a === '-h') {
      if (argv.length > 1) throw new Error('astra-rules: --help is asked alone; nothing was written')
      args.help = true
    } else if (a.startsWith('-')) throw new Error(`astra-rules: unknown option ${a}`)
    else if (!a.trim()) throw new Error('astra-rules: an empty file name')
    else args.files.push(a)
  }
  return args
}

function helpText() {
  const lines = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1)
  return lines.slice(0, lines.findIndex(l => !l.startsWith('//'))).join('\n')
}

export function main(argv, cwd = process.cwd()) {
  const args = parseArgs(argv)
  if (args.help) { console.log(helpText()); return 0 }
  if (Boolean(args.order) !== Boolean(args.out)) throw new Error('astra-rules: --order and --out go together')
  if (args.against && args.order) throw new Error('astra-rules: --against compares; it does not write an order')
  const root = args.root ? resolve(cwd, args.root) : repoRoot()
  const files0 = []
  for (const f of args.files) {
    const p = repoPath(f, root, cwd)
    if (p === null) throw new Error(`astra-rules: outside the repo: ${f}`)
    files0.push(p)
  }
  if (args.diff) files0.push(...changedSince(root, args.diff))
  // After the build: everything changed since the commit the order was made at — committed or not — so a build that
  // committed (AGENTS.md still says to) cannot slip past; the order's own file is left out before anything is matched.
  let had = null
  if (args.against) {
    had = orderCarries(readText(resolve(cwd, args.against)))
    files0.push(...changedSince(root, had.commit))
  }
  const self = args.against ? repoPath(args.against, root, cwd) : null
  const files = [...new Set(files0.flatMap(f => expand(root, f)))].filter(f => f !== self).sort()
  if (!files.length && !args.against) throw new Error('astra-rules: name the files the job will touch (or --diff <base>)')
  const items = [...new Set(args.items)].map(id => itemText(root, id))
  const rules = readRules(root)
  const agents = join(root, 'AGENTS.md')
  const { pages, named, uncovered } = pagesFor(files, rules, { screen: args.screen, startup: startupReads(existsSync(agents) ? readText(agents) : '') })
  const textOf = p => rules.find(r => r.path === p).text

  if (had) {
    const newFiles = files.filter(f => !had.files.includes(f))
    const newPages = pages.map(p => p.path).filter(p => !had.pages.includes(p))
    const newUncovered = uncovered.filter(f => !had.uncovered.includes(f))
    if (!newFiles.length && !newPages.length) { console.log(`Nothing new: all ${files.length} changed file(s) were in the order, and every page.`); return 0 }
    if (newFiles.length) console.log(`Files changed that the order did not list (${newFiles.length}) — search the rulings for each:\n  ${newFiles.join('\n  ')}`)
    if (newPages.length) console.log(`Pages they bring that the order lacked (${newPages.length}) — into the reader's brief and back to Astra:\n  ${newPages.join('\n  ')}`)
    if (newUncovered.length) console.log(`Of those files, no area page covers: ${newUncovered.join(', ')}`)
    return 3
  }

  const size = pages.reduce((n, p) => n + Buffer.byteLength(textOf(p.path)), 0)
  console.log(`${files.length} file(s); ${pages.length} rules page(s), ${Math.round(size / 1024)} KB:`)
  for (const p of pages) console.log(`  ${p.path}\n      ${p.why.slice(0, 4).join('\n      ')}${p.why.length > 4 ? `\n      … and ${p.why.length - 4} more` : ''}`)
  if (uncovered.length) console.log(`No area page covers: ${uncovered.join(', ')} — search the rulings for them by subject.`)
  if (args.order) {
    const orderPath = resolve(cwd, args.order), outPath = resolve(cwd, args.out)
    const fold = s => (process.platform === 'win32' || process.platform === 'darwin' ? s.toLowerCase() : s)
    if (fold(onDisk(orderPath)) === fold(onDisk(outPath))) throw new Error('astra-rules: --out must be a new file, not the order itself')
    const order = readText(orderPath)
    if (STALE.some(s => order.includes(s))) throw new Error('astra-rules: the order already carries a rules section, or part of one — give the order as you wrote it')
    const commit = git(root, ['rev-parse', 'HEAD']).trim()
    const listAt = join(root, LIST_FILE), today = existsSync(listAt) ? startWords(readList(readText(listAt))) : null
    const text = order + (order.endsWith('\n') ? '' : '\n') + rulesSection({ files, pages, uncovered, named, items, textOf, commit, today })
    if (Buffer.byteLength(text) > MAX_ORDER_BYTES) throw new Error(`astra-rules: the order would be ${Math.round(Buffer.byteLength(text) / 1024)} KB — too big for Astra to take in; name fewer files or shorten the order`)
    writeFileSync(outPath, text)
    console.log(`Wrote ${args.out} (${Math.round(Buffer.byteLength(text) / 1024)} KB). Give it to Astra on its input: codex exec … - < "${args.out}"`)
  }
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (e) { console.error(e.message); process.exitCode = 2 }
}
