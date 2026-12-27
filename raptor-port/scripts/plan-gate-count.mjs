#!/usr/bin/env node
// THE PLAN GATE'S COUNT — [PLAN-GATE], his D4642: no large change of code goes live until its plan is cleared, or he types "start it
// unchecked". How many lines of code a branch brings, less what a cleared plan covers, is counted here and nowhere else: `plan-gate.mjs risky` tells
// a chat, and the last step of docs-guard (this file, run by itself) refuses, by the same number. It reads what stands in the pull request, never which
// commit wrote it: a rebase, a merge and a rename each made lines pass unseen while it did. It needs git and the project's own files, not this PC's
// store: a cleared plan is itself the slip (SLIPS), and its own mark says whether that text is the one that was cleared. One can be written by hand:
// this holds back forgetting, not forging. The rules: plan-gate-lib.mjs. The design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md, §8.
// Tests: plan-gate-count.test.mjs.
import { spawnSync } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HIS_WORDS, NOT_COUNTED, SMALL, isCode, planLine, readSlip, toldOf } from './plan-gate-lib.mjs'

/** Where all code stands that counts, so that nothing else is compared. */
export const PLACES = ['raptor-port/src', 'raptor-port/scripts', '.claude', '.github']
/** The slips cleared plans leave, and his word's. */
export const SLIPS = '.claude/plan-clearances'
/** The first commit of the multi-squadron build: a branch that holds it, while `main` does not, is of that build. */
export const LINE = 'dfd2685b39c131c62d3f0a7ede95b30b3f7d5e0d'
/** This file on `main`: the check was switched on by the commit that brought it there. */
const STEP = 'raptor-port/scripts/plan-gate-count.mjs', DAYS = 3 * 86400

export function gitAt(root) {
  const run = (args) => spawnSync('git', ['-C', root, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
  const g = (...args) => { const r = run(args); if (r.error || r.status !== 0) throw new Error(r.stderr || String(r.error?.message ?? `git ${args[0]} ended with ${r.status}`)); return r.stdout }
  g.holds = (ref, commit) => run(['merge-base', '--is-ancestor', commit, ref]).status === 0
  return g
}
const rows = (text) => text.split('\n').filter(Boolean)
// a file moved is one taken away and one that came: no name in between is looked for, and none can hide a line
const DIFF = ['diff', '-w', '--no-renames', '--no-ext-diff', '--no-color']
/** Each file of code that differs, with the larger of its lines added and taken away. */
const numbers = (g, ...range) => g(...DIFF, '--numstat', '-z', ...range, '--', ...PLACES).split('\0').flatMap((x) => { const m = /^(\d+|-)\t(\d+|-)\t([^]*)$/.exec(x); return m && isCode(m[3]) ? [{ file: m[3], lines: Math.max(+m[1] || 0, +m[2] || 0) }] : [] }).filter((f) => f.lines)
/** The numbers of all the texts a comparison will read: where this copy left them out, they are fetched together. One by one, each is a call to GitHub. */
const texts = (g, range) => [...new Set([...g('diff', '--raw', '--no-abbrev', '--no-renames', range, '--', ...PLACES).matchAll(/^:\d+ \d+ (\w+) (\w+) /gm)].flatMap((m) => [m[1], m[2]]).filter((id) => !/^0+$/.test(id)))]
/** Every line added ("+…") or taken away ("-…"), white space aside, by file. */
function linesOf(g, range) {
  const by = new Map()
  let its = null, head = false
  for (const l of g(...DIFF, '-U0', '--src-prefix=a/', '--dst-prefix=b/', range, '--', ...PLACES).split('\n')) {
    if (l.startsWith('diff --git ')) { its = []; head = true; by.set(l.slice(-(l.length - 'diff --git a/'.length - ' b/'.length) / 2), its) } else if (l.startsWith('@@')) head = false
    else if (!head && /^[+-]/.test(l)) its.push(l.replace(/\s+/g, ''))
  }
  return by
}
/** The slips this pull request adds: one that `main` holds already is spent. */
const slipsOf = (g, main, tip) => rows(g('diff', '--name-only', '--no-renames', '--diff-filter=A', `${main}...${tip}`, '--', `${SLIPS}/`)).map((path) => {
  const s = { path, lines: 0, no: null, ...readSlip(g('show', `${tip}:${path}`)) }
  return s.commit && !g.holds(tip, s.commit) ? { ...s, no: 'the commit he was asked about is no longer in this branch, which was rebased or amended since: ask him again' } : s
})

/** Since when `main` holds this check, in seconds, or null. The commit that first brought it: taken away and put back, it is no younger. */
const switchedOn = (g, main) => { const t = rows(g('log', '--first-parent', '-m', '--diff-filter=A', '--format=%ct', main, '--', STEP)).at(-1); return t ? +t : null }

/** The code `tip` brings to `main`: { files: [{ file, lines, left }], total, open, slips }, or { line: true } on the multi-squadron build. `lines`, what the
 *  branch changes in it; `left`, what of it neither a cleared plan nor his word covers; `open`, all of that. A plan covers the files it names, whoever
 *  wrote in them. His word covers lines like those he was asked about, each once. `fetch(ids)` brings texts this copy lacks. */
export function count(root, base, head, { line = LINE, fetch = null } = {}) {
  const g = gitAt(root), [main, tip] = rows(g('rev-parse', `${base}^{commit}`, `${head}^{commit}`)), range = `${main}...${tip}`, sum = (k) => files.reduce((a, f) => a + f[k], 0)
  if (g.holds(tip, line) && !g.holds(main, line)) return { line: true, files: [], total: 0, open: 0, slips: [] }
  fetch?.(texts(g, range))
  const files = numbers(g, range).map((f) => ({ ...f, left: f.lines })).sort((a, z) => z.lines - a.lines), total = sum('lines')
  if (total <= SMALL) return { files, total, open: total, slips: [] }
  const slips = slipsOf(g, main, tip), good = slips.filter((s) => !s.no), his = good.filter((s) => s.commit)
  for (const f of files) { const s = good.find((x) => x.v && x.files.includes(f.file)); if (s) { s.lines += f.left; f.left = 0 } }
  if (his.length && sum('left')) {
    const now = linesOf(g, range), known = new Map()
    for (const s of his) {
      const asked = `${main}...${s.commit}`, its = new Map()
      fetch?.(texts(g, asked))
      for (const [file, ls] of linesOf(g, asked)) if (s.files.includes(file)) for (const l of ls) its.set(l, (its.get(l) ?? 0) + 1)
      for (const [l, n] of its) known.set(l, Math.max(n, known.get(l) ?? 0))
    }
    for (const f of files.filter((x) => x.left)) {
      const more = { '+': 0, '-': 0 }
      for (const l of now.get(f.file) ?? []) { const n = known.get(l) ?? 0; if (n) known.set(l, n - 1); else more[l[0]]++ }
      const left = Math.min(f.left, Math.max(more['+'], more['-'])); his.at(-1).lines += f.left - left; f.left = left
    }
  }
  return { files, total, open: sum('left'), slips }
}
/** How many lines of these files stand written in this folder that `base` has not, those not committed yet and those git does not know yet among them. */
export function writtenIn(root, base, files) {
  const g = gitAt(root), its = numbers(g, g('merge-base', base, 'HEAD').trim()).filter((f) => files.includes(f.file)), fresh = rows(g('ls-files', '--others', '--', ...files))
  return its.reduce((a, f) => a + f.lines, 0) + fresh.reduce((a, f) => a + rows(readFileSync(`${root}/${f}`, 'utf8')).length, 0)
}
/** The count in words: what is open, by file, then every plan with its files and lines, for all that is written in a listed file passes under it. */
export function counted(r) {
  if (r.line) return NOT_COUNTED
  const open = r.files.filter((f) => f.left), n = (x) => `${x.toLocaleString('en')} lines`
  return [
    `The plan check: this branch brings ${n(r.total)} of code, ${r.open === r.total ? 'all' : r.open.toLocaleString('en')} of them under no cleared plan. Up to ${SMALL} are a small fix.`,
    ...open.slice(0, 25).map((f) => `  ${f.left} in ${f.file}`), ...(open.length > 25 ? [`  and ${open.length - 25} files more`] : []),
    ...r.slips.map((s) => s.no ? `  The slip ${s.path} covers nothing: ${s.no}.` : s.commit ? `  NOT CHECKED, ON HIS WORD (${s.path}): ${n(s.lines)}.` : `  Cleared: ${planLine(s)}`),
  ].join('\n')
}

/* ---------- the step of docs-guard ---------- */
/** On GitHub's trial merge of a pull request: { code, out }. Red past 40 uncovered lines, but for three days after it came to `main`, when it only says
 *  what it would do. Red where it breaks, from its first day: a quiet pass is what he was promised would not happen, and the step comes from the pull
 *  request's own files, so a mend can be pushed. */
export function docsGuard({ root, now, line = LINE, fetch }) {
  try {
    const r = count(root, 'HEAD^1', 'HEAD^2', { line, fetch }), said = counted(r)
    if (r.open <= SMALL) return { code: 0, out: said }
    const on = switchedOn(gitAt(root), 'HEAD^1'), wait = on === null || now / 1000 < on + DAYS
    const until = on === null ? 'The check is not on main yet: it only counts, and refuses nothing.' : `It only counts until ${new Date((on + DAYS) * 1000).toISOString().slice(0, 16)}Z: from then on this is refused.`
    return { code: wait ? 0 : 1, out: [said, toldOf(r, 'Nothing is lost.'), `If he wants it live as it is: plan-gate.mjs risky here prints the line to put to him. Once he has answered it with "${HIS_WORDS}", and nothing else, plan-gate.mjs his-word writes his slip. Commit it and push.`, ...(wait ? [until] : [])].join('\n') }
  } catch (e) { return { code: 1, out: `PLAN GATE (D4642): the plan check broke; nothing is lost. Run it again, or mend it in this pull request, for the step runs from its own files: ${String(e?.message ?? e).trim().slice(0, 600)}` } }
}

const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  const { bring, partial } = await import('./docsize-history.mjs'), r = docsGuard({ root: process.cwd(), now: Date.now(), fetch: partial() ? bring : undefined })
  process.stdout.write(r.out + '\n')
  process.exitCode = r.code
}
