#!/usr/bin/env node
// THE PLAN GATE'S COUNT — [PLAN-GATE], his D4642: no large change of code goes live until its plan is cleared, or he types "start it
// unchecked". How many lines of code a branch brings, less what a cleared plan covers, is counted here and nowhere else: `plan-gate.mjs risky` tells
// a chat, and the last step of docs-guard (this file, run by itself) refuses, by the same number. It needs git and the project's own files, never
// this PC's store: a cleared plan leaves a slip in the project (SLIPS), and GitHub reads that. A slip can be written by hand: this holds back
// forgetting, not forging. What counts as code: plan-gate-lib.mjs. The design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md, §6 and §7.
// Tests: plan-gate-count.test.mjs.
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HIS_WORDS, SMALL, buildOf, isCode, planLine, toldOf, versionOf } from './plan-gate-lib.mjs'

/** Where all code stands that counts, so that nothing else is compared. */
export const PLACES = ['raptor-port/src', 'raptor-port/scripts', '.claude', '.github']
/** The slips cleared plans leave, and his word's. */
export const SLIPS = '.claude/plan-clearances'
/** The first commit of the multi-squadron build: a branch that holds it, while `main` does not, is of that line. */
export const LINE = 'dfd2685b39c131c62d3f0a7ede95b30b3f7d5e0d'
/** This file on `main`: the check was switched on by the commit that brought it there. */
const STEP = 'raptor-port/scripts/plan-gate-count.mjs', DAYS = 3 * 86400

/** The one way git is asked: { status, out, err }. `plan-gate-ahead.mjs` answers the same questions from what it got together. */
const now = (root, args) => { const r = spawnSync('git', ['-C', root, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }); return { status: r.error ? -1 : r.status, out: r.stdout ?? '', err: r.stderr || String(r.error?.message ?? '') } }
export const asked = { now, which: (base, head) => ['rev-parse', `${base}^{commit}`, `${head}^{commit}`] }
export const gitAt = (root, ask = (args) => now(root, args)) => {
  const g = (...args) => { const r = ask(args); if (r.status !== 0) throw new Error(r.err || `git ${args[0]} ended with ${r.status}`); return r.out }
  g.holds = (ref, commit) => ask(['merge-base', '--is-ancestor', commit, ref]).status === 0
  return g
}
const onIts = (g, main, ref, line) => g.holds(ref, line) && !g.holds(main, line)
export const onLine = (root, main, ref, line = LINE) => onIts(gitAt(root), main, ref, line)
/** `git … --raw --numstat -z` read: [{ names, lines, id }], the old name before the new one where a file was moved, `id` its text's number at the head,
 *  if it was asked; `lines`, the larger of added and taken away. */
function numstat(text) {
  const t = text.split('\0'), out = [], ids = new Map()
  for (let i = 0; i < t.length; i++) {
    const raw = /^\n*:\d+ \d+ \w+ (\w+) ([A-Z])\d*$/.exec(t[i]), m = raw ? null : /^\n*(\d+|-)\t(\d+|-)\t([\s\S]*)$/.exec(t[i])
    if (raw) { if (/[RC]/.test(raw[2])) i++; ids.set(t[++i], raw[1]) }
    if (m) out.push({ names: m[3] ? [m[3]] : [t[++i], t[++i]], lines: Math.max(+m[1] || 0, +m[2] || 0) })
  }
  return out.map((x) => ids.has(x.names.at(-1)) ? { ...x, id: ids.get(x.names.at(-1)) } : x)
}
const rows = (text) => text.split('\n').filter(Boolean)
/** What stands under a path in a commit: [[path, its text's number]]. */
const treeOf = (g, commit, path) => rows(g('ls-tree', '-r', commit, '--', path)).flatMap((l) => { const m = /^\d+ blob (\w+)\t(.*)$/.exec(l); return m ? [[m[2], m[1]]] : [] })
const FORM = ['--numstat', '-z', '-M', '-w'], RAW = ['--raw', '--no-abbrev', '--no-renames']
const whole = (main, tip) => ['diff', '--raw', '--no-abbrev', ...FORM, `${main}...${tip}`, '--', ...PLACES]
/** What every count asks first, whatever the branch. */
export const FIRST = (main, tip) => [['merge-base', '--is-ancestor', LINE, tip], whole(main, tip), ['ls-tree', '-r', tip, '--', `${SLIPS}/`]]
/** The texts a comparison will read, fetched in one go where this copy left them out: one by one, each is a call to GitHub. */
const idsIn = (raw) => [...new Set([...raw.matchAll(/^:\d+ \d+ (\w+) (\w+) /gm)].flatMap((m) => [m[1], m[2]]).filter((id) => !/^0+$/.test(id)))]

/** Since when `main` holds this check, in seconds, or null. The commit that first brought it: taken away and put back, it is no younger. */
export const switchedOn = (root, main, g = gitAt(root)) => { const t = rows(g('log', '--first-parent', '-m', '--diff-filter=A', '--format=%ct', main, '--', STEP)).at(-1); return t ? +t : null }

/** The slips this branch brings: { name, mark, plan, files, no }, or { name, mark, his }. One that `main` ever held is spent. */
export function slipsOf(g, main, tip) {
  const its = treeOf(g, tip, `${SLIPS}/`).filter(([p]) => p.endsWith('.json')), ADDED = ['--diff-filter=A', '--no-renames', '--name-only']
  if (!its.length) return []
  const spent = new Set(rows(g('log', '--first-parent', '-m', ...ADDED, '--format=', main, '--', `${SLIPS}/`))), came = new Map()
  // the newest first, so that the oldest is what stays
  let c; for (const l of rows(g('log', '--full-history', ...ADDED, '--format=%x01%H', `${main}..${tip}`, '--', `${SLIPS}/`))) if (l[0] === '\x01') c = l.slice(1); else came.set(l, c)
  return its.filter(([p]) => !spent.has(p)).map(([path, id]) => {
    const at = { path, name: basename(path), at: came.get(path), lines: 0, early: 0, no: null, changed: false }
    let s = null
    const text = g('cat-file', 'blob', id)
    at.mark = versionOf(text)
    try { s = JSON.parse(text) } catch { /* said below */ }
    if (s?.word === HIS_WORDS) return { ...at, his: true, holds: String(s.holds ?? '') }
    if (!s || !/^V-[0-9a-f]{8}$/.test(s.version) || typeof s.plan !== 'string' || !Array.isArray(s.files)) return { ...at, plan: s?.plan ?? '?', files: [], no: 'it cannot be read' }
    return { ...at, plan: s.plan, version: s.version, build: s.build, files: s.files, by: s.by }
  })
}
/** Does the plan stand, in this pull request or on `main`, with the very text that was cleared? Its `Build:` line, which the program put before
 *  it, is put back first. */
function plans(g, main, tip, slips, fetch) {
  for (const s of slips.filter((x) => !x.his && !x.no)) {
    const is = (text) => versionOf(buildOf(text) || !s.build ? text : `Build: ${s.build}\n${text}`) === s.version, here = (() => { try { return treeOf(g, tip, s.plan).find(([p]) => p === s.plan)?.[1] } catch { return null } })()   // a path that leads out of the project
    if (here && is(g('cat-file', 'blob', here))) continue
    s.changed = true
    const raw = g('log', '--full-history', '-m', '--raw', '--no-abbrev', '--no-renames', '--format=', tip, main, '--', s.plan), ids = idsIn(raw)
    fetch?.(ids)
    if (!ids.some((id) => is(g('cat-file', 'blob', id)))) s.no = 'the plan it names stands in no commit of this branch, nor on main, with the text that was cleared'
  }
}
/** Which commits each slip speaks for. A plan's: those of the line it was put on, before it and after it, on the multi-squadron line only after it.
 *  A branch joined later is another line, first parent by first parent. His word: all the branch held when it was refused. */
function reach(g, main, tip, slips, line) {
  const parents = new Map(rows(g('rev-list', '--parents', `${main}..${tip}`)).map((l) => { const [c, ...ps] = l.split(' '); return [c, ps] })), ups = new Map()
  const up = (c) => { if (!ups.has(c)) { const s = new Set(); for (let x = c; parents.has(x) && !s.has(x); x = parents.get(x)[0]) s.add(x); ups.set(c, s) } return ups.get(c) }
  const under = (from) => { const s = new Set(), todo = [...from]; while (todo.length) { const c = todo.pop(); if (!parents.has(c) || s.has(c)) continue; s.add(c); todo.push(...parents.get(c)) } return s }
  for (const s of slips) {
    if (s.his) {
      // after a rebase the commit he was asked about is gone: what stood before the slip stands for it
      const all = under(parents.has(s.holds) ? [s.holds] : parents.get(s.at) ?? [])
      s.for = (c) => all.has(c)
    } else {
      // what came in the slip's own commit was written by then, for all that can be seen here
      const by = up(s.at), before = line && onIts(g, main, s.at, line) ? new Set() : by
      s.for = (c) => before.has(c) || up(c).has(s.at); s.by_then = (c) => by.has(c)
    }
  }
}
/** The code `tip` brings to `main`: { files: [{ file, lines, left }], total, open, plans, his, back, line, since }. `lines`, what
 *  the branch changes in it; `left`, what of it no cleared plan covers; `open`, all of that; `back`, files put back as `main` once had them.
 *  `own`: on the multi-squadron line, whose whole difference is years of nobody's one plan, the sum of its own commits since the check was
 *  switched on. `brief`: a small sum is enough, whatever slips there are. `fetch(ids)` brings texts this copy lacks. `ask`: who answers for git. */
export function count(root, base, head, { line = LINE, own = false, brief = false, fetch = null, ask } = {}) {
  const g = gitAt(root, ask), [main, tip] = rows(g(...asked.which(base, head))), onIt = onIts(g, main, tip, line), alone = own && onIt
  const since = alone ? switchedOn(root, main, g) : null, range = `${main}..${tip}`
  const commits = () => {
    const span = ['--no-merges', ...(alone ? [`--since=${since}`] : []), range, '--', ...PLACES]
    if (fetch) fetch(idsIn(g('log', '--format=', ...RAW, ...span)))
    return g('log', '--format=%x01%H', ...FORM, ...span).split('\x01').slice(1).map((t) => ({ c: t.slice(0, 40), its: numstat(t.slice(40)).filter((x) => x.names.some(isCode)) }))
  }
  let done = null, all
  if (alone) {
    const by = new Map()
    done = since === null ? [] : commits()
    for (const { its } of done) for (const x of its) { const k = x.names.at(-1), was = by.get(k); by.set(k, { names: [...new Set([...(was?.names ?? []), ...x.names])], lines: (was?.lines ?? 0) + x.lines }) }
    all = [...by.values()].map((x) => ({ ...x, file: x.names.at(-1) }))
  } else {
    if (fetch) fetch(idsIn(g('diff', ...RAW, `${main}...${tip}`, '--', ...PLACES)))
    all = numstat(g(...whole(main, tip))).filter((x) => x.lines && x.names.some(isCode)).map((x) => ({ ...x, file: x.names.at(-1) }))
  }
  const sum = (xs, k) => xs.reduce((a, x) => a + x[k], 0), files = all.map((x) => ({ ...x, left: x.lines })).sort((a, z) => z.lines - a.lines)
  const out = { files, total: sum(files, 'lines'), plans: [], his: [], back: [], line: onIt, since }
  if (brief && out.total <= SMALL) return { ...out, open: out.total }
  const slips = slipsOf(g, main, tip)
  if (slips.length) {
    plans(g, main, tip, slips, fetch)
    if (out.total > SMALL) {
      const good = slips.filter((s) => !s.no)
      reach(g, main, tip, good, onIt ? line : null)
      done ??= commits()
      for (const f of files) {
        const its = good.filter((s) => s.his || f.names.some((n) => s.files.includes(n))), wrote = its.length ? done.flatMap(({ c, its: xs }) => xs.filter((x) => x.names.some((n) => f.names.includes(n))).map((x) => ({ c, lines: x.lines }))) : []
        if (!its.length) continue
        f.left = Math.min(f.lines, sum(wrote.filter(({ c }) => !its.some((s) => s.for(c))), 'lines'))
        // told of the first that speaks for them, a plan before his word
        let rest = f.lines - f.left
        for (const s of its.sort((a, z) => !!a.his - !!z.his)) { const n = Math.min(rest, sum(wrote.filter(({ c }) => s.for(c)), 'lines')); s.lines += n; s.early += Math.min(n, sum(wrote.filter(({ c }) => s.by_then?.(c)), 'lines')); rest -= n }
      }
    }
    out.plans = slips.filter((s) => !s.his); out.his = slips.filter((s) => s.his)
  }
  if (sum(files, 'left') > SMALL && !alone) {
    // put back as `main` once had it, a file is as it was looked at then; asked last, for `main` is long
    const open = files.filter((f) => f.left), had = new Map(), all = open.flatMap((f) => f.names), names = all.length > 200 ? PLACES : all   // Windows takes no longer a command
    for (const l of rows(g('log', '--first-parent', '-m', ...RAW, '--format=', main, '--', ...names))) { const m = /^:\d+ \d+ (\w+) (\w+) \w+\t(.*)$/.exec(l); if (m) had.set(m[3], [...(had.get(m[3]) ?? []), m[1], m[2]]) }
    for (const f of open) if (!/^0*$/.test(f.id ?? '') && f.names.some((n) => had.get(n)?.includes(f.id))) { f.left = 0; f.back = true; out.back.push(f.file) }
  }
  return { ...out, open: sum(files, 'left') }
}
/** The count in words: what is open, by file, then every plan with its files and lines, for later work in a listed file passes under it. */
export function counted(r) {
  const open = r.files.filter((f) => f.left), n = (x) => `${x.toLocaleString('en')} lines`
  return [
    `The plan check: this branch brings ${n(r.total)} of code${r.line && r.since ? ' (its own commits since the check was switched on: it is of the multi-squadron line)' : ''}, ${r.open === r.total ? 'all' : r.open.toLocaleString('en')} of them under no cleared plan. Up to ${SMALL} are a small fix.`,
    ...open.slice(0, 25).map((f) => `  ${f.left} in ${f.file}`), ...(open.length > 25 ? [`  and ${open.length - 25} files more`] : []),
    ...r.plans.map((s) => s.no ? `  The slip ${s.name} covers nothing: ${s.no}.` : `  Cleared: ${r.total > SMALL ? planLine(s) : `${s.plan} (${s.version}): not needed.`}`),
    ...r.his.map((s) => `  NOT CHECKED, ON HIS WORD (${s.name}): ${n(s.lines)}.`), ...(r.back.length ? [`  Not counted, put back as main once had it: ${r.back.join(', ')}.`] : []),
  ].join('\n')
}

/* ---------- the step of docs-guard ---------- */
/** On GitHub's trial merge of a pull request: { code, out }. Red past 40 uncovered lines, and red where it breaks: a quiet pass is what he was
 *  promised would not happen, and the step comes from the pull request's own files, so a mend can be pushed. For three days after it came to
 *  `main` it only says what it would do. */
export function docsGuard({ root, now, draft = false, line = LINE, fetch }) {
  let on = null, known = false
  const wait = () => known && (on === null || now / 1000 < on + DAYS), until = () => on === null ? 'The check is not on main yet: it only counts, and refuses nothing.' : `It only counts until ${new Date((on + DAYS) * 1000).toISOString().slice(0, 16)}Z: from then on this is refused.`
  try {
    on = switchedOn(root, 'HEAD^1'); known = true
    const r = count(root, 'HEAD^1', 'HEAD^2', { line, fetch }), said = counted(r)
    if (r.open <= SMALL) return { code: 0, out: said }
    if (draft && r.line) return { code: 0, out: `${said}\nThis is a draft of the multi-squadron line: nothing is refused until it is made ready to go live.` }
    const told = `${toldOf(r, 'Nothing is lost.')}\nIf he wants it live as it is: plan-gate.mjs risky here, then only a message of his own that says "${HIS_WORDS}", and nothing else; plan-gate.mjs his-word then writes his slip. Commit it and push.`
    return { code: wait() ? 0 : 1, out: `${said}\n${told}${wait() ? `\n${until()}` : ''}` }
  } catch (e) { return { code: wait() ? 0 : 1, out: `PLAN GATE (D4642): the plan check broke; nothing is lost. Mend it in this pull request, the step runs from its own files: ${String(e?.stderr || e?.message || e).trim().slice(0, 600)}${wait() ? `\n${until()}` : ''}` } }
}

const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  const { bring, partial } = await import('./docsize-history.mjs'), r = docsGuard({ root: process.cwd(), now: Date.now(), draft: process.env.PULL_IS_DRAFT === 'true', fetch: partial() ? bring : undefined })
  process.stdout.write(r.out + '\n')
  process.exitCode = r.code
}
