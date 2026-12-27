#!/usr/bin/env node
// THE PLAN GATE'S COMMANDS — [PLAN-GATE], his D4640. No walker starts on an order, and no risky build on a plan, until a fresh helper that did
// not write it has cleared that very version against his rulings. A chat writes each walker's order as one file and has it checked here; the
// checker's report is read as it is handed back (`handed`, called by the guard).
// The design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md.
//   node raptor-port/scripts/plan-gate.mjs <command>
//     check <file>...    a walk's files, in one call: saves each version, writes the checker's order (as few as hold them) and gives its start line
//     state <file>...    where the file's version stands; once cleared, the words that start its walker
// Exit 0 done, 2 refused, 1 its own failure. The rules: plan-gate-lib.mjs; the disk: ask-gate-store.mjs (~/.claude/ask-gate, moved by
// ASK_GATE_HOME: plans-<month>.jsonl and plan-orders/). Tests: plan-gate.test.mjs.
import { realpathSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cut } from './ask-gate-lib.mjs'
import * as S from './ask-gate-store.mjs'
import * as P from './plan-gate-lib.mjs'

class Refused extends Error {}
const refuse = (why) => { throw new Refused(why) }
const short = (agent) => String(agent).slice(0, 7)
const FOLDER = 'plan-orders'

/* ---------- what both commands need ---------- */
/** A file and its version. The saved copy is what a walker reads: it is left as it is while it holds these words, and written again if not. */
function fileOf(w, path) {
  const full = resolve(w.cwd, path), text = S.readText(full) ?? refuse(`no such file, or it cannot be read: ${full}`), parts = P.partsOf(text), v = P.versionOf(text)
  if (!parts.length) refuse(`nothing stands in it: ${full}`)
  const copy = `${w.s.home}/${FOLDER}/${v}.md`.replace(/\\/g, '/'), was = S.readText(copy)
  if (was === null || P.versionOf(was) !== v) w.s.put(`${FOLDER}/${v}.md`, text)
  return { name: basename(full), file: S.pathKey(full), text, parts, v, copy }
}
/** Where all that a helper said of a version is kept, or null when it has been cleaned away. */
const reportOf = (w, l) => { const n = `${l.mark}-said-${short(l.agent)}.md`; return w.s.names(FOLDER).includes(n) ? `${w.s.home}/${FOLDER}/${n}`.replace(/\\/g, '/') : null }
const objection = (w, l, n = 600) => { const at = reportOf(w, l); return `"${cut(l.why || 'it gave no reason', n)}"${at ? ` (its whole report: ${at})` : ''}` }
/** A version in words, each line of them; `state`, what `standsOf` gives. */
function told(w, f, state) {
  const head = `${f.name}: ${f.v}, `
  if (state.cleared) return [`${head}CLEARED by helper ${state.by.map(short).join(' and ')}.`]
  return [
    `${head}${state.standing.length ? `HELD by helper ${[...new Set(state.standing.map((l) => short(l.agent)))].join(' and ')}.` : 'NOT CHECKED.'}`,
    ...state.standing.map((l) => `  Helper ${short(l.agent)}: ${objection(w, l)}`),
    ...(state.standing.length ? ['  Mend the file and check it again: only what changed is looked at. Where the helper is mistaken, or asked for a press, tell that same helper why, or what you saw, with the picture: no other can take it back, and it sends its whole report again.'] : []),
    ...state.uncounted.map((l) => `  The CLEARS of helper ${short(l.agent)} does not count: ${l.no}.`),
  ]
}

/* ---------- the commands ---------- */
const COMMANDS = {
  check(w, paths) {
    if (!paths.length) refuse('check <file>... : each walker\'s order, or the plan of a risky build')
    const out = [], todo = [], its = new Map()
    for (const f of paths.map((p) => fileOf(w, p))) {
      const lines = w.s.plans()
      // seen anew each time it takes another's place in that file: what a later version is compared with is the newest before it
      if (lines.findLast((l) => l.seen && l.file === f.file)?.seen !== f.v) w.s.plan([{ seen: f.v, file: f.file, copy: f.copy, session: w.session, parts: f.parts.map((p) => [p.mark, p.title]) }])
      if (!its.has(f.v)) its.set(f.v, f)
    }
    const lines = w.s.plans(), r = w.rulings(), live = r.units.filter((u) => u.kind === 'ruling')
    // an archived row counts here too: it alone may say which ruling took its place
    const rows = [...live, ...Object.entries(r.deadRows).flatMap(([id, bodies]) => bodies.map((body) => ({ id, body })))], ids = new Set(live.map((u) => u.id)), has = (d) => ids.has(d), ties = P.tiesOf(rows), changed = P.changersOf(rows)
    for (const f of its.values()) {
      const state = P.standsOf(lines, f.v), base = P.baseOf(lines, f.v, f.file), since = base && P.changedSince(base.parts, f.parts, base.held)
      out.push(...told(w, f, state))
      if (state.cleared) continue
      // only whole parts can be looked at: where nothing is new but what went or moved, the whole file is read
      const part = since?.look.length ? since : null, open = state.standing.length ? state.unread : state.left
      const look = (part?.look ?? f.parts.map((_, i) => ({ i, why: null }))).filter((x) => open.includes(x.i))
      if (!look.length) continue
      const before = [...state.standing.map((l) => `Helper ${short(l.agent)} holds this very version: ${objection(w, l)}`), ...state.earlier.slice(-12).reverse().map((l) => `Helper ${short(l.agent)} held ${l.mark}: ${objection(w, l, 300)}`)]
      todo.push({
        v: f.v, name: f.name, copy: f.copy, of: f.parts.length, base: part && { v: base.v, copy: S.readText(base.copy) === null ? null : base.copy }, gone: part?.gone ?? [], moved: part?.moved ?? [], before,
        skip: part ? f.parts.flatMap((_, i) => part.look.some((x) => x.i === i) ? [] : [i]) : [], parts: look.map(({ i, why }) => ({ ...f.parts[i], i, why, beside: P.beside(f.parts[i], { ties, has, search: r.rulings }) })),
      })
    }
    // a part's number is its place in its file, behind the files before it in the same order
    const placed = (files) => { let first = 0; return files.map((f) => { const x = { ...f, first }; first += f.of; return x }) }
    const write = (files) => P.checkOrder({ files: placed(files), script: S.SCRIPT, rule: (d) => S.rulingLine(r, d).slice(d.length + 1), mean: (d) => r.rows(d).map(P.meaning).join('\n=== another ruling of the same number, or another version\n'), by: (d) => [...(changed.get(d) ?? [])].filter(has), dead: (d) => r.deadRows[d]?.[0] ?? null })
    const orders = P.shareOut(todo, (files) => write(files).text.length <= P.ROOM)
    for (const files of orders) {
      const o = write(files), path = w.s.put(`${FOLDER}/${o.mark}.md`, o.text), owed = Object.values(o.owed).flat().length
      if (!lines.some((l) => l.files && l.order === o.mark)) w.s.plan([{ order: o.mark, session: w.session, owed: o.owed, files: placed(files).map((f) => ({ v: f.v, first: f.first, of: f.of, given: f.parts.map((p) => p.i), skip: f.skip })) }])
      out.push('', `To check ${files.map((f) => `${f.name} (${f.parts.length === f.of ? 'whole' : `${f.parts.length} of its ${f.of} parts`})`).join(', ')}: ${o.text.length.toLocaleString('en')} letters, ${owed} lines owed. The first words of a fresh helper's prompt (Agent, Opus, thinking level high; never the one that wrote the file), or of its next message to the one that checked it before:`, `  "${P.startChecker(path)}"`)
    }
    return [...out, '', ...(orders.length ? ['Nothing may stand before those words, or its CLEARS does not count; a plan\'s second reader has your own brief behind them. Its report is read as it comes in. Then: state <file>.'] : []), r.about].join('\n')
  },
  state(w, paths) {
    if (!paths.length) refuse('state <file>...')
    const lines = w.s.plans()
    return paths.map((p) => fileOf(w, p)).flatMap((f) => {
      const state = P.standsOf(lines, f.v), before = lines.findLast((l) => l.seen && l.file === f.file && l.seen !== f.v && P.standsOf(lines, l.seen).cleared)
      if (state.cleared) return [...told(w, f, state), 'The walker\'s whole instruction, its name put in, and what differs from run to run as name=value (none: leave that sentence out):', `  "${P.startWalker(f.copy)}"`]
      return [
        ...told(w, f, state), ...(before ? [`  An earlier version of this file, ${before.seen}, was cleared: this text is another.`] : []),
        lines.some((l) => l.seen === f.v) ? `  Not gone through yet by a helper that counts: ${state.unread.length ? cut(state.unread.map((i) => f.parts[i].title).join('; '), 400) : 'nothing'}.` : '  Nobody was asked yet: check <file>.',
      ]
    }).join('\n')
  },
}
/** One command: { code, out }. */
export async function run(argv, where = S.realWhere()) {
  try {
    const [name, ...paths] = argv, command = Object.hasOwn(COMMANDS, name ?? '') ? COMMANDS[name] : refuse(`commands: ${Object.keys(COMMANDS).join(', ')} (see the head of raptor-port/scripts/plan-gate.mjs)`)
    const { now, cwd, session } = where, root = S.rootOf(cwd) ?? S.rootOf(resolve(S.SCRIPT, '..')), s = S.store(where)
    return { code: 0, out: await command({ cwd, session, s, rulings: () => S.rulings({ s, root, now }) }, paths) }
  } catch (e) { return e instanceof Refused ? { code: 2, out: `plan-gate: ${e.message}` } : { code: 1, out: `plan-gate failed: ${e.stack}` } }
}

/* ---------- a checker's report, as it is handed back ---------- */
/** For the guard, at `SubagentHandback`: the words to send the report back with, once, or null when it goes through. It keeps what the helper
 *  said of each version; what that amounts to is worked out when it is asked. A report of anybody else is not looked at. Where it breaks the
 *  report goes through and nothing is kept, so its files stay unchecked. */
export function handed(input, where = S.realWhere()) {
  const s = S.store(where), id = String(input?.agent_id ?? '').replace(/^agent-/, '')
  if (!id) return null
  try {
    const text = String(input.tool_input?.message ?? ''), said = P.linesIn(text), log = S.chatLog({ projects: where.projects, session: input.session_id, transcript: input.transcript_path })
    const run = log ? S.helperRun(log, id, { started: P.checkerOf, seen: P.edgesIn }) : null
    if (!run?.order && !said.words.length) return null
    const lines = s.plans(), orders = new Map(lines.filter((l) => l.order && l.files).map((l) => [l.order, l])), whole = P.wholeOf(run?.read ?? []).filter((o) => orders.has(o)), on = (o, v) => orders.get(o).files.some((f) => f.v === v)
    // the order this report does: of those it read whole, the last that holds a version it speaks of
    const order = orders.get(whole.findLast((o) => said.words.some(({ v }) => on(o, v))) ?? whole.at(-1)) ?? null
    if (order && !said.words.length && !said.lines.length && lines.some((l) => l.says && l.agent === id && l.order === order.order)) return null   // it has said its word: this is about something else
    const elsewhere = said.words.filter((x) => !order?.files.some((f) => f.v === x.v) && lines.some((l) => l.seen === x.v)), words = [], problems = []
    if (order) {
      const r = S.rulings({ s, root: S.rootOf(input.cwd) ?? S.rootOf(resolve(S.SCRIPT, '..')), now: where.now }), stated = (d) => [...r.rows(d), ...r.units.filter((u) => u.kind === 'page' && (u.body.match(/\bD\d+\b/g) ?? []).includes(d)).map((u) => u.body)]
      const j = P.judged({ said: { ...said, words: said.words.filter((x) => !elsewhere.includes(x)) }, order, stands: (d, quote) => P.quoteStands(stated(d), quote) })
      words.push(...j.words); problems.push(...j.problems)
    }
    // a checker that has not read the order of what it speaks of can still do so; nobody else is told what it cannot put right
    const unread = run?.order ? [...new Set(elsewhere.length ? elsewhere.map((x) => lines.findLast((l) => l.files?.some((f) => f.v === x.v))?.order) : order ? [] : [run.order])].filter((o) => orders.has(o)) : []
    for (const o of unread) problems.push(`Your own log does not show the first and the last line of the order: read it page by page to its end, do it, and report on it: ${s.home.replace(/\\/g, '/')}/${FOLDER}/${o}.md`)
    words.push(...elsewhere.map((x) => ({ v: x.v, says: x.says, why: x.why, held: [], lacks: x.no ? [x.no] : [] })))
    let was = { refused: 1 }
    try { was = s.handed(`${id}-plan`) } catch { /* not to be read: taken as it is, or it would be sent back for ever */ }
    const keep = (xs) => s.plan(xs.map(({ lacks, ...x }) => ({ ...x, agent: id, session: input.session_id, order: order?.files.some((f) => f.v === x.v) ? order.order : null, run: run && { order: run.order, fork: run.fork, wrote: [...run.wrote] }, ...(lacks.length ? { lacks } : {}) })))
    for (const { v } of words) s.add(`${FOLDER}/${v}-said-${short(id)}.md`, text.slice(0, 2e5))
    if (problems.length && !was.refused) {
      // an objection holds at once, whatever else its report lacks: another helper may clear that version meanwhile
      keep(words.filter((x) => x.says === 'HOLDS'))
      s.write(`handback/${id}-plan.json`, { refused: 1, at: where.now })
      s.plan([{ back: id, order: order?.order ?? null, lacks: problems.length }])
      return P.sendBack(problems)
    }
    keep(words)
    if (was.refused) s.write(`handback/${id}-plan.json`, { refused: 0, at: where.now })
    return null
  } catch (e) {
    try { s.plan([{ broke: `SubagentHandback: ${String(e?.message ?? e).slice(0, 200)}`, agent: id }]) } catch { /* not even that */ }
    return null
  }
}

const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  const r = await run(process.argv.slice(2))
  process.stdout.write(r.out + '\n')
  process.exitCode = r.code
}
