#!/usr/bin/env node
// The rules loader — his D3942 (12 Dec 26, [ASTRA-RULES-LOADER]): every work order for Astra carries the rules pages
// for the parts of the app the job touches, with the general how-we-work page and, for screen work, the design rules.
//
// Codex loads none of `.claude/rules/` by itself. Claude loads a rules file when a file it opens matches that rules
// file's own `paths:` list; this script makes the same match for the files a job will touch and writes every matching
// page, whole and unaltered, into the work order — the general page first.
//
// Usage, in Git Bash (from the repo root or raptor-port/):
//   node raptor-port/scripts/astra-rules.mjs <file|folder>...                 list the pages and why each matched
//   node raptor-port/scripts/astra-rules.mjs --order <order.md> --out <full.md> <file|folder>...
//                                                                             write the order with its rules section
//   options: --screen        the design rules whatever the files — give it for every screen job
//            --diff <base>   add the files changed since the branch left <base> (both ends of a move, staged, unstaged
//                            and new files)
//            --item <ID>     add that backlog item's section from OUTSTANDING.md and its look-only rows (D3241, D3243);
//                            repeatable
//            --root <dir>    the repository to read (tests only; the default is the repo this script sits in)
//   Then start Astra with the whole order on its input — never as an argument (a long order passes Windows' limit),
//   and only if the order was written:
//     node raptor-port/scripts/astra-rules.mjs --order "<order.md>" --out "<full.md>" <files> && \
//     codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s workspace-write -C "<the job's working folder>" \
//       --json -o "<report>" - < "<full.md>" > "<log>" 2>&1
// After the build, `--diff <base>` run in Astra's working folder lists the pages for what Astra really changed.
// Dependency-free on purpose: the Docs guard runs its tests with no packages installed, and a lean copy has none.
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, realpathSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, relative, resolve, sep, dirname, basename, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LOOK_ONLY, cellsOf, isRow } from './docsize-rulings.mjs'

export const GENERAL = '.claude/rules/decisions/how-we-work.md'
// The design rules (D3942 "for screen work"): the two rules files Claude loads for screen work.
export const DESIGN = ['.claude/rules/decisions/design.md', '.claude/rules/ui-design.md']
export const DESIGN_GUIDE = 'raptor-port/docs/design-practices.md'
// An AREA page is one that says what a part of the app must do: the area rulings and the seams. The general page, the
// design rules and the build policy match far wider (raptor-executor.md all of src/ and scripts/), so a file only they
// match is a file no area page covers — the chat must search the rulings for it by subject.
export const NOT_AREA = new Set([GENERAL, ...DESIGN, '.claude/rules/raptor-executor.md'])
export const isAreaPage = p => (p.startsWith('.claude/rules/decisions/') || p.startsWith('.claude/rules/seams/')) && !NOT_AREA.has(p)
export const HEADING = '## The rules for this job — put here by the rules loader (his D3942)'
export const BEGIN = '<<<<<<<<<< BEGIN RULES PAGE '
export const END = '>>>>>>>>>> END RULES PAGE '

/** A `paths:` glob as a regular expression over repo-relative paths with forward slashes. Throws on syntax it does not
 *  know, so a future pattern is never silently mismatched. `*` and `?` stay inside one folder name. */
export function globToRegExp(glob) {
  if (/[{}[\]!()|+@]/.test(glob)) throw new Error(`astra-rules: unsupported glob syntax in "${glob}" — teach globToRegExp it first`)
  let re = ''
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]
    if (c === '*' && glob[i + 1] === '*') {
      const atStart = i === 0 || glob[i - 1] === '/'
      // "**/" — any number of folders, none included
      if (atStart && glob[i + 2] === '/') { re += '(?:[^/]*/)*'; i += 2; continue }
      // a trailing "/**" — anything below the folder. picomatch also counts the bare folder name when the folder is
      // plain ("src/**" ~ "src") but not when it holds a star; a folder never reaches here — expand() lists its files.
      if (atStart && i + 2 === glob.length) { re += '.*'; i += 1; continue }
      // "**" inside a name acts as "*"
      re += '[^/]*'; i += 1; continue
    }
    if (c === '*') re += '[^/]*'
    else if (c === '?') re += '[^/]'
    else re += c.replace(/[.^$\\]/g, '\\$&')
  }
  return new RegExp('^' + re + '$')
}

/** One list item's value: quotes taken off, a comment cut only outside quotes. */
function itemValue(raw) {
  const q = raw[0]
  if (q === '"' || q === "'") {
    const close = raw.indexOf(q, 1)
    if (close < 0) throw new Error(`astra-rules: unclosed quote under "paths:": ${raw}`)
    const rest = raw.slice(close + 1).trim()
    if (rest && !rest.startsWith('#')) throw new Error(`astra-rules: unreadable item under "paths:": ${raw}`)
    return raw.slice(1, close)
  }
  return raw.replace(/\s+#.*$/, '')
}

/** The `paths:` list of a rules file's front matter, or null when it has none (an always-loaded file). Anything it
 *  cannot read — an inline list, an unclosed front matter, a "paths:" with no items — is refused, never read as
 *  "always loaded". */
export function frontPaths(text) {
  const t = text.replace(/^﻿/, '').replace(/\r\n/g, '\n')
  if (!t.startsWith('---\n')) return null
  const end = t.indexOf('\n---', 3)
  if (end < 0) throw new Error('astra-rules: front matter never closed')
  const out = []
  let inPaths = false, sawPaths = false
  for (const line of t.slice(4, end).split('\n')) {
    if (/^paths:/.test(line)) {
      if (line.replace(/^paths:/, '').trim()) throw new Error('astra-rules: only a block list under "paths:" is read')
      inPaths = sawPaths = true
      continue
    }
    if (!line.trim() || /^\s*#/.test(line)) continue
    const item = line.match(/^\s*-\s+(.+?)\s*$/)
    if (inPaths && item) { out.push(itemValue(item[1])); continue }
    if (/^\S/.test(line)) { inPaths = false; continue }
    if (inPaths) throw new Error(`astra-rules: unreadable line under "paths:": ${line}`)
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

/** Every rules file under .claude/rules/, with its paths (null = always loaded). */
export function readRules(root) {
  const base = join(root, '.claude', 'rules')
  const out = []
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const full = join(dir, e.name)
      if (e.isDirectory()) walk(full)
      else if (e.name.endsWith('.md')) {
        const path = relative(root, full).split(sep).join('/')
        const text = readFileSync(full, 'utf8')
        let paths
        try { paths = frontPaths(text) } catch (err) { throw new Error(`${err.message} — in ${path}`) }
        out.push({ path, text, paths })
      }
    }
  }
  walk(base)
  return out
}

/** Which pages a job's files bring in, and why. The general page always comes first; `screen` adds the design rules
 *  whatever the files. `uncovered`: the files no area page covers. */
export function pagesFor(files, rules, { screen = false } = {}) {
  const byPath = new Map(rules.map(r => [r.path, r]))
  if (!byPath.has(GENERAL)) throw new Error(`astra-rules: the general page ${GENERAL} is missing`)
  if (screen) for (const d of DESIGN) if (!byPath.has(d)) throw new Error(`astra-rules: the design rules file ${d} is missing`)
  const pages = [{ path: GENERAL, why: ['always (D3942)'] }]
  const covered = new Set()
  for (const r of rules) {
    if (!r.paths || r.path === GENERAL) continue
    const why = []
    for (const pat of r.paths) {
      const rx = globToRegExp(pat)
      for (const f of files) if (rx.test(f)) { why.push(`${f} ← ${pat}`); if (isAreaPage(r.path)) covered.add(f) }
    }
    if (!why.length && screen && DESIGN.includes(r.path)) why.push('added for screen work (--screen)')
    if (why.length) pages.push({ path: r.path, why })
  }
  return { pages, uncovered: files.filter(f => !covered.has(f)) }
}

/** The always-loaded rules files the order does not carry, because AGENTS.md has Astra read them at start — and those
 *  it must carry, because AGENTS.md does not name them. */
export function unscopedSplit(rules, agentsText) {
  const named = [], carried = []
  for (const r of rules) if (!r.paths && r.path !== GENERAL) (agentsText.includes('`' + r.path + '`') ? named : carried).push(r)
  return { named: named.map(r => r.path), carried }
}

/** A backlog item's section from OUTSTANDING.md and the full rows whose last cell opens "Look only: [ID]" — read as
 *  the document check reads them (docsize-rulings.mjs). */
export function itemText(root, id) {
  const backlog = readFileSync(join(root, 'OUTSTANDING.md'), 'utf8').replace(/\r\n/g, '\n')
  const head = `### [${id}]`
  const at = backlog.indexOf('\n' + head)
  if (at < 0) throw new Error(`astra-rules: no item ${head} in OUTSTANDING.md`)
  const rest = backlog.slice(at + 1)
  const next = rest.slice(head.length).search(/\n#{1,3} /)
  const section = next < 0 ? rest : rest.slice(0, head.length + next)
  const rowsDir = join(root, '.claude', 'decisions-full')
  const rows = []
  if (existsSync(rowsDir)) {
    for (const f of readdirSync(rowsDir).filter(n => n.endsWith('.md')).sort()) {
      for (const line of readFileSync(join(rowsDir, f), 'utf8').replace(/\r\n/g, '\n').split('\n')) {
        if (!isRow(line)) continue
        const m = LOOK_ONLY.exec(cellsOf(line).at(-1) || '')
        if (m && m[1] === id) rows.push(line)
      }
    }
  }
  return { section: section.trimEnd(), rows }
}

const git = (root, args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 30 })
const zsplit = s => s.split('\0').filter(Boolean)

/** A folder becomes the files under it that git tracks or would track; a file (or one still to be made) stays. A folder
 *  with none keeps its own path, which a "folder/**" pattern still matches. */
function expand(root, p) {
  const full = join(root, p)
  if (existsSync(full) && statSync(full).isDirectory()) {
    const files = zsplit(git(root, ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', p || '.']))
    return files.length ? files : [p]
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

/** The rules section appended to a work order. Each page goes in exactly as it is on disk; only the marker lines and a
 *  line break before an END marker (when a page has no final one) are the loader's. */
export function rulesSection({ files, pages, uncovered, named, carried, items, read }) {
  const L = []
  const screenOnly = pages.filter(p => p.why.length === 1 && p.why[0].startsWith('added for screen work')).map(p => p.path)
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
  if (named.length) L.push(`Not carried here, because AGENTS.md has you read them at the start: ${list(named)}.`, '')
  const screen = pages.some(p => DESIGN.includes(p.path))
  if (screen) L.push(`Screen work: also the design guide \`${DESIGN_GUIDE}\`, by the section your task needs — never whole.`, '')
  if (uncovered.length) L.push(`No area page covers ${list(uncovered)}: the Claude chat searches the rulings for them by subject.`, '')
  const all = [...pages, ...carried.map(r => ({ path: r.path, why: ['always loaded for Claude, and AGENTS.md does not name it'] }))]
  L.push('The pages, in order:')
  all.forEach((p, i) => L.push(`${i + 1}. \`${p.path}\` — ${p.why.slice(0, 3).join('; ')}${p.why.length > 3 ? `; and ${p.why.length - 3} more` : ''}`))
  for (const it of items) {
    L.push('', `### The job's backlog item and its look-only rows (D3241, D3243)`, '', it.section, '')
    if (it.rows.length) L.push('Its look-only rows, from `.claude/decisions-full/`:', '', ...it.rows)
    else L.push('No full row names it as look-only.')
  }
  let out = L.join('\n') + '\n'
  for (const p of all) {
    const body = read(p.path)
    out += `\n${BEGIN}${p.path}\n${body}${body.endsWith('\n') ? '' : '\n'}${END}${p.path}\n`
  }
  return out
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
      if (v === undefined || v.startsWith('--')) throw new Error(`astra-rules: ${a} needs a value`)
      i++
      return v
    }
    if (a === '--order') args.order = val()
    else if (a === '--out') args.out = val()
    else if (a === '--diff') args.diff = val()
    else if (a === '--item') args.items.push(val())
    else if (a === '--root') args.root = val()
    else if (a === '--screen') args.screen = true
    else if (a === '--help' || a === '-h') args.help = true
    else if (a.startsWith('--')) throw new Error(`astra-rules: unknown option ${a}`)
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
  const root = args.root ? resolve(cwd, args.root) : repoRoot()
  const files0 = []
  for (const f of args.files) {
    const p = repoPath(f, root, cwd)
    if (p === null) throw new Error(`astra-rules: outside the repo: ${f}`)
    files0.push(p)
  }
  if (args.diff) files0.push(...changedSince(root, args.diff))
  const files = [...new Set(files0.flatMap(f => expand(root, f)).filter(Boolean))].sort()
  if (!files.length) throw new Error('astra-rules: name the files the job will touch (or --diff <base>)')
  const rules = readRules(root)
  const { pages, uncovered } = pagesFor(files, rules, { screen: args.screen })
  const { named, carried } = unscopedSplit(rules, existsSync(join(root, 'AGENTS.md')) ? readFileSync(join(root, 'AGENTS.md'), 'utf8') : '')
  const items = [...new Set(args.items)].map(id => itemText(root, id))
  const read = (p) => readFileSync(join(root, p), 'utf8')
  const size = [...pages, ...carried].reduce((n, p) => n + Buffer.byteLength(read(p.path)), 0)
  console.log(`${files.length} file(s); ${pages.length + carried.length} rules page(s), ${Math.round(size / 1024)} KB:`)
  for (const p of pages) console.log(`  ${p.path}\n      ${p.why.slice(0, 4).join('\n      ')}${p.why.length > 4 ? `\n      … and ${p.why.length - 4} more` : ''}`)
  for (const r of carried) console.log(`  ${r.path}\n      always loaded for Claude, and AGENTS.md does not name it`)
  if (uncovered.length) console.log(`No area page covers: ${uncovered.join(', ')} — search the rulings for them by subject.`)
  if (args.order) {
    const orderPath = resolve(cwd, args.order), outPath = resolve(cwd, args.out)
    if (onDisk(orderPath).toLowerCase() === onDisk(outPath).toLowerCase()) throw new Error('astra-rules: --out must be a new file, not the order itself')
    const order = readFileSync(orderPath, 'utf8')
    if (order.includes(HEADING) || order.includes(BEGIN) || order.includes(END)) throw new Error('astra-rules: the order already carries a rules section, or part of one — give the order as you wrote it')
    const text = order + (order.endsWith('\n') ? '' : '\n') + rulesSection({ files, pages, uncovered, named, carried, items, read })
    writeFileSync(outPath, text)
    console.log(`Wrote ${args.out} (${Math.round(Buffer.byteLength(text) / 1024)} KB). Give it to Astra on its input: codex exec … - < "${args.out}"`)
  }
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (e) { console.error(e.message); process.exitCode = 2 }
}
