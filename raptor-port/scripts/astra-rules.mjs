#!/usr/bin/env node
// The rules loader — his D3942 (12 Dec 26, [ASTRA-RULES-LOADER]): every work order for Astra carries the rules pages
// for the parts of the app the job touches, with the general how-we-work page and, for screen work, the design rules.
//
// Codex loads none of `.claude/rules/` by itself. Claude loads a rules file when a file it opens matches that rules
// file's own `paths:` list; this script makes the same match for the files a job will touch and writes every matching
// page, whole, into the work order — the general page first. Nothing is summarised: each page goes in byte for byte.
//
// Usage (from the repo root or raptor-port/):
//   node raptor-port/scripts/astra-rules.mjs <file|folder>...                 list the pages and why each matched
//   node raptor-port/scripts/astra-rules.mjs --order <order.md> --out <full.md> <file|folder>...
//                                                                             write the order with its rules section
//   options: --screen        the design rules even if no file listed matches them (a screen job named only by docs)
//            --diff <base>   add the files changed since <base> (committed, staged, unstaged and new) to the list
//            --item <ID>     add that backlog item's section from OUTSTANDING.md and its look-only rows (D3241, D3243);
//                            repeatable
//   Then start Astra with the whole order on its input — never as an argument (a long order passes Windows' limit):
//     codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s workspace-write -C <the job's working folder> \
//       --json -o <report> - \
//       < <full.md> > <log> 2>&1
// Dependency-free on purpose: the Docs guard runs its tests with no packages installed, and a lean copy has none.
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, relative, resolve, sep, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const GENERAL = '.claude/rules/decisions/how-we-work.md'
// The design rules (D3942 "for screen work"): the two rules files Claude loads for screen work.
export const DESIGN = ['.claude/rules/decisions/design.md', '.claude/rules/ui-design.md']
export const DESIGN_GUIDE = 'raptor-port/docs/design-practices.md'
export const BEGIN = '<<<<<<<<<< BEGIN RULES PAGE '
export const END = '>>>>>>>>>> END RULES PAGE '

/** A `paths:` glob as a regular expression over repo-relative paths with forward slashes. Throws on syntax it does not
 *  know, so a future pattern is never silently mismatched. `**` between slashes is any number of folders (none too);
 *  a trailing `/**` is anything below; `*` and `?` stay inside one folder name. */
export function globToRegExp(glob) {
  if (/[{}[\]!]/.test(glob)) throw new Error(`astra-rules: unsupported glob syntax in "${glob}" — teach globToRegExp it first`)
  let re = ''
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]
    if (c === '*' && glob[i + 1] === '*') {
      const atStart = i === 0 || glob[i - 1] === '/'
      if (atStart && glob[i + 2] === '/') { re += '(?:[^/]*/)*'; i += 2; continue }
      // a trailing "/**" is anything below the folder. picomatch also counts the bare folder name when the folder is
      // plain ("src/**" ~ "src") but not when it holds a star; a folder never reaches here — expand() lists its files.
      if (atStart && i + 2 === glob.length) { re += '.*'; i += 1; continue }
      re += '[^/]*'; i += 1; continue
    }
    if (c === '*') re += '[^/]*'
    else if (c === '?') re += '[^/]'
    else re += c.replace(/[.+^$()|\\]/g, '\\$&')
  }
  return new RegExp('^' + re + '$')
}

/** The `paths:` list of a rules file's front matter, or null when it has none (an always-loaded file). */
export function frontPaths(text) {
  const t = text.replace(/^﻿/, '').replace(/\r\n/g, '\n')
  if (!t.startsWith('---\n')) return null
  const end = t.indexOf('\n---', 3)
  if (end < 0) return null
  const out = []
  let inPaths = false
  for (const line of t.slice(4, end).split('\n')) {
    if (/^paths:/.test(line)) {
      if (line.replace(/^paths:/, '').trim()) throw new Error('astra-rules: only a block list under "paths:" is read')
      inPaths = true
      continue
    }
    if (!line.trim() || /^\s*#/.test(line)) continue
    if (/^\S/.test(line)) { inPaths = false; continue }
    if (!inPaths) continue
    const m = line.match(/^\s+-\s+(.+?)\s*$/)
    if (!m) throw new Error(`astra-rules: unreadable line under "paths:": ${line}`)
    out.push(m[1].replace(/\s+#.*$/, '').replace(/^(['"])(.*)\1$/, '$2'))
  }
  return out.length ? out : null
}

/** A path as the rules lists write them: repo-relative, forward slashes, no leading "./". */
export function normalisePath(p, root) {
  let s = String(p).trim()
  if (!s) return ''
  if (/^[A-Za-z]:[\\/]/.test(s) || s.startsWith('/') || s.startsWith('\\')) s = relative(root, resolve(s))
  s = s.split(sep).join('/').replace(/\\/g, '/').replace(/^(\.\/)+/, '')
  return s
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
        const path = normalisePath(relative(root, full), root)
        const text = readFileSync(full, 'utf8')
        out.push({ path, text, paths: frontPaths(text) })
      }
    }
  }
  walk(base)
  return out
}

/** Which pages a job's files bring in, and why. The general page always comes first; a page matched by no file is
 *  left out; `screen` adds the design rules whatever the files. */
export function pagesFor(files, rules, { screen = false } = {}) {
  const byPath = new Map(rules.map(r => [r.path, r]))
  if (!byPath.has(GENERAL)) throw new Error(`astra-rules: the general page ${GENERAL} is missing`)
  const pages = [{ path: GENERAL, why: ['always (D3942)'] }]
  const covered = new Set()
  for (const r of rules) {
    if (!r.paths || r.path === GENERAL) continue
    const why = []
    for (const pat of r.paths) {
      const rx = globToRegExp(pat)
      for (const f of files) if (rx.test(f)) { why.push(`${f} ← ${pat}`); covered.add(f) }
    }
    if (!why.length && screen && DESIGN.includes(r.path)) why.push('screen work (--screen)')
    if (why.length) pages.push({ path: r.path, why })
  }
  if (screen) for (const d of DESIGN) if (!byPath.has(d)) throw new Error(`astra-rules: the design rules file ${d} is missing`)
  return { pages, uncovered: files.filter(f => !covered.has(f)) }
}

/** The always-loaded rules files the order does not carry: AGENTS.md has Astra read them at start. */
export function unscopedOthers(rules) {
  return rules.filter(r => !r.paths && r.path !== GENERAL).map(r => r.path)
}

/** A backlog item's section from OUTSTANDING.md and the full rows whose last cell opens "Look only: [ID]". */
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
        if (line.startsWith('| D') && line.includes(`Look only: [${id}]`)) rows.push(line)
      }
    }
  }
  return { section: section.trimEnd(), rows }
}

/** Expand a folder to the files git knows under it; a file (or a file still to be made) stays as it is. */
function expand(root, p) {
  const full = join(root, p)
  if (existsSync(full) && statSync(full).isDirectory()) {
    const out = execFileSync('git', ['-C', root, 'ls-files', '--', p], { encoding: 'utf8' })
    return out.split('\n').filter(Boolean)
  }
  return [p]
}

function changedSince(root, base) {
  const run = (args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).split('\n').filter(Boolean)
  return [...run(['diff', '--name-only', base]), ...run(['ls-files', '--others', '--exclude-standard'])]
}

/** The rules section appended to a work order. */
export function rulesSection({ files, pages, uncovered, others, items, read }) {
  const L = []
  const screen = pages.some(p => DESIGN.includes(p.path))
  L.push('', '---', '', '## The rules for this job — put here by the rules loader (his D3942)', '')
  L.push(`The files this job will touch: ${files.map(f => '`' + f + '`').join(', ')}.`, '')
  L.push(`Below, whole, are the ${pages.length} rules pages Claude itself loads for those files, the general how-we-work`
    + ' page first. Read every one before you plan or change anything. A ruling on a page is one line or one statement;'
    + " before acting on its detail, open its full row: `grep -h '^| D149 |' .claude/decisions-full/*.md`. Where this"
    + ' order and a page seem to disagree, say so in your report — never choose silently.', '')
  L.push(`Not carried here, because AGENTS.md has you read them at the start: ${others.map(o => '`' + o + '`').join(', ')}.`, '')
  if (screen) L.push(`Screen work: also the design guide \`${DESIGN_GUIDE}\`, by the section your task needs — never whole.`, '')
  if (uncovered.length) L.push(`Files no area page covers (the Claude chat searched the rulings for them by subject): ${uncovered.map(f => '`' + f + '`').join(', ')}.`, '')
  L.push('The pages, in order:')
  pages.forEach((p, i) => L.push(`${i + 1}. \`${p.path}\` — ${p.why.slice(0, 3).join('; ')}${p.why.length > 3 ? `; and ${p.why.length - 3} more` : ''}`))
  for (const it of items) {
    L.push('', `### The job's backlog item and its look-only rows (D3241, D3243)`, '', it.section, '')
    if (it.rows.length) L.push('Its look-only rows, from `.claude/decisions-full/`:', '', ...it.rows)
    else L.push('No full row names it as look-only.')
  }
  for (const p of pages) {
    L.push('', `${BEGIN}${p.path}`, read(p.path).replace(/\r\n/g, '\n').trimEnd(), `${END}${p.path}`)
  }
  return L.join('\n') + '\n'
}

function repoRoot() {
  const here = dirname(fileURLToPath(import.meta.url))
  return execFileSync('git', ['-C', here, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
}

function main(argv) {
  const root = repoRoot()
  const args = { files: [], items: [], screen: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const val = () => { if (i + 1 >= argv.length) throw new Error(`astra-rules: ${a} needs a value`); return argv[++i] }
    if (a === '--order') args.order = val()
    else if (a === '--out') args.out = val()
    else if (a === '--diff') args.diff = val()
    else if (a === '--item') args.items.push(val())
    else if (a === '--screen') args.screen = true
    else if (a === '--help' || a === '-h') { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1).filter((l, i, a) => a.slice(0, i + 1).every(x => x.startsWith('//'))).join('\n')); return 0 }
    else if (a.startsWith('--')) throw new Error(`astra-rules: unknown option ${a}`)
    else args.files.push(a)
  }
  if (Boolean(args.order) !== Boolean(args.out)) throw new Error('astra-rules: --order and --out go together')
  const cwd = process.cwd()
  let files = args.files.map(f => normalisePath(resolve(cwd, f), root))
  if (args.diff) files.push(...changedSince(root, args.diff))
  files = [...new Set(files.flatMap(f => expand(root, f)).filter(Boolean))].sort()
  if (!files.length) throw new Error('astra-rules: name the files the job will touch (or --diff <base>)')
  const outside = files.filter(f => f.startsWith('../'))
  if (outside.length) throw new Error(`astra-rules: outside the repo: ${outside.join(', ')}`)
  const rules = readRules(root)
  const { pages, uncovered } = pagesFor(files, rules, { screen: args.screen })
  const items = args.items.map(id => itemText(root, id))
  const read = (p) => readFileSync(join(root, p), 'utf8')
  const size = pages.reduce((n, p) => n + Buffer.byteLength(read(p.path)), 0)
  console.log(`${files.length} file(s); ${pages.length} rules page(s), ${Math.round(size / 1024)} KB:`)
  for (const p of pages) console.log(`  ${p.path}\n      ${p.why.slice(0, 4).join('\n      ')}${p.why.length > 4 ? `\n      … and ${p.why.length - 4} more` : ''}`)
  if (uncovered.length) console.log(`No area page covers: ${uncovered.join(', ')} — search the rulings for them by subject.`)
  if (args.order) {
    const order = readFileSync(resolve(cwd, args.order), 'utf8').replace(/\r\n/g, '\n').trimEnd()
    if (order.includes(BEGIN)) throw new Error('astra-rules: the order already carries a rules section — give the order as you wrote it')
    const text = order + '\n' + rulesSection({ files, pages, uncovered, others: unscopedOthers(rules), items, read })
    writeFileSync(resolve(cwd, args.out), text)
    console.log(`Wrote ${args.out} (${Math.round(Buffer.byteLength(text) / 1024)} KB). Give it to Astra on its input: codex exec … - < ${args.out}`)
  }
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (e) { console.error(e.message); process.exitCode = 2 }
}
