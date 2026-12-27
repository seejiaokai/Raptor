#!/usr/bin/env node
// THE PLAN GATE'S COMMANDS — [PLAN-GATE], his D4643. No walker starts on an order until a fresh helper that did not write it has cleared
// that very version against his rulings. A chat writes each walker's order as one file and has it checked here; the
// checker's report is read as it is handed back (`handed`, called by the guard .claude/hooks/plan-gate.mjs, which keeps the doors); one that no guard heard holds (`record`), for no log ever clears.
// The design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md.
//   node raptor-port/scripts/plan-gate.mjs <command>
//     check <file>...    a walk's files, in one call: saves each version, writes the checker's order (as few as hold them) and gives its start line
//     state <file>...    where the file's version stands and which walkers started on it; once cleared, the words that start one: here, in
//                        Claude's cloud, or Astra
//     build <plan>       a cleared build plan is itself the slip: it is written into .claude/plan-clearances under who cleared it, and committed with
//                        the work it lets the files go live that its line "Files it changes:" names
//     risky [<base> <head>]  the lines of code this branch brings, and what of them no cleared plan covers: the number GitHub counts, and the line
//                        that puts them to him
//     his-word           after "start it unchecked" from him, in answer to that line: writes his slip
//     score [--days 14]  what was checked, held, started, refused and let by, and each "Not a walk" with its chat
// Exit 0 done, 2 refused, 1 its own failure. The rules: plan-gate-lib.mjs; the disk: ask-gate-store.mjs (~/.claude/ask-gate, moved by
// ASK_GATE_HOME: plans-<month>.jsonl and plan-orders/). Tests: plan-gate.test.mjs.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DAY, cut } from './ask-gate-lib.mjs'
import * as S from './ask-gate-store.mjs'
import * as P from './plan-gate-lib.mjs'
import * as C from './plan-gate-count.mjs'

class Refused extends Error {}
const refuse = (why) => { throw new Refused(why) }
const short = (agent) => String(agent).slice(0, 7)
const FOLDER = 'plan-orders'

/* ---------- what both commands need ---------- */
/** A file and its version, for the branch of this folder. The saved copy is what a walker reads: it is left as it is while it holds these words, and written
 *  again if not. */
function fileOf(w, path) {
  const full = resolve(w.cwd, path), raw = S.readText(full) ?? refuse(`no such file, or it cannot be read: ${full}`), build = w.branch(), { wrong, text: own, v } = P.onBranch(raw, build)
  if (wrong) refuse(`${wrong}. Go to a folder of that branch, or have the text checked here without its first line`)
  const text = P.copyOf(own, build), parts = P.partsOf(text)
  if (!parts.length) refuse(`nothing stands in it: ${full}`)
  const copy = `${w.s.home}/${FOLDER}/${v}.md`.replace(/\\/g, '/')
  if (P.readCopy(S.readText(copy))?.v !== v) w.s.put(`${FOLDER}/${v}.md`, text)
  return { name: basename(full), full, file: S.pathKey(full), raw, text, build, parts, v, copy }
}
/** Where all that a helper said of a version is kept, or null when it has been cleaned away. */
const reportOf = (w, l) => { const n = `${l.mark}-said-${short(l.agent)}.md`; return w.s.names(FOLDER).includes(n) ? `${w.s.home}/${FOLDER}/${n}`.replace(/\\/g, '/') : null }
const objection = (w, l, n = 600) => { const at = reportOf(w, l); return `"${cut(l.why || 'it gave no reason', n)}"${at ? ` (its whole report: ${at})` : ''}` }
/** A version in words, each line of them; `state`, what `standsOf` gives. */
export function told(w, f, state) {
  const head = `${f.name}: ${f.v}, `
  if (state.cleared) return [`${head}CLEARED by helper ${state.by.map(short).join(' and ')}.`]
  const barred = new Map(state.standing.filter((l) => l.never).map((l) => [l.agent, l.never]))
  return [
    `${head}NOT CHECKED${state.standing.length ? `, HELD by helper ${[...new Set(state.standing.map((l) => short(l.agent)))].join(' and ')}` : ''}.`,
    ...state.standing.map((l) => `  Helper ${short(l.agent)}: ${objection(w, l)}`),
    ...(state.standing.some((l) => !l.never && l.why !== UNHEARD) ? ['  Mend the file and check it again: only what changed is looked at. Where the helper is mistaken, or asked for a press, tell that same helper why, or what you saw, with the picture: no other can take it back, and it sends its whole report again.'] : []),
    ...[...barred].map(([a, no]) => `  Helper ${short(a)} was no checker of this file (${no}), so no word of its own can take that back: the way out is to change its text, if only by a word, and check it again.`),
    ...(state.ruled.length ? [`  A ruling beside a part has changed since it was cleared, so check hands that part out again: ${cut(state.ruled.map((x) => x.title).join('; '), 400)}.`] : []),
    ...state.uncounted.map((l) => `  The CLEARS of helper ${short(l.agent)} does not count: ${l.no}.`),
  ]
}

/** What a file is held against, as it is now: the list, its rows in force, their ties, the archived rows read too, for one alone may say what took its place; `marks(parts)`, what the rulings beside each part rule. */
function rulingsOf(r) {
  const live = [...r.units.filter((u) => u.kind === 'ruling'), ...r.revived], rowsOf = (d) => live.filter((u) => u.id === d)
  const rows = [...live, ...Object.entries(r.deadRows).flatMap(([id, bodies]) => bodies.map((body) => ({ id, body })))], ids = new Set(live.map((u) => u.id)), has = (d) => ids.has(d), ties = P.tiesOf(rows, has)
  return { r, rows, rowsOf, has, ties, marks: (parts) => parts.map((p) => P.ruledBy(P.beside(p, { ties, has, search: () => [] }), { bodies: (d) => rowsOf(d).map((u) => `${S.standsOn(u).startsWith('NOT') ? 'not here ' : ''}${P.meaning(u.body)}`), dead: (d) => r.deadRows[d] })) }
}
const UNHEARD = 'It was given this order, and no guard heard what it reported on it, if it did. Is it at work still, wait for it. If not, it may have objected: have it hand its whole report back, or, if it cannot, change the text by a word and check it again', LATE = 'The logs of the helpers on this PC could not all be looked at in 3 seconds, and one may hold a report nobody heard. Send the same start once more. If it is said again, save the file under another name and check that'
/** The record, and in it an objection for each report no guard heard. Of every helper and chat on this PC that began as a checker and was given an order for this file, in this version or another: it holds that
 *  version where no word of it on that was kept, or where its log holds a report that left no `heard` line. What it said there is not read: it may have objected, and only its own later word, heard, takes that back. */
function record(w, v) {
  const lines = w.s.plans(), at = lines.filter((l) => l.seen === v).map((l) => l.file), vs = new Set(lines.filter((l) => l.seen && at.includes(l.file)).map((l) => l.seen)), orders = lines.filter((l) => l.order && l.files?.some((f) => vs.has(f.v))), runs = w.runs ??= new Map(), all = [...lines]
  if (orders.length) for (const { log, id } of S.workersSince(w.where.projects, Math.min(...orders.map((o) => o.at)))) {
    if (Date.now() > w.until) return [...all, { says: 'HOLDS', v, agent: 'unknown', order: null, run: null, held: [], why: LATE }]   // a start waits no longer
    const agent = id ?? basename(log, '.jsonl'), key = `${log} ${id}`; if (!runs.has(key)) runs.set(key, S.helperRun(log, id, { started: P.checkerOf, seen: P.givenIn, only: true }))
    const run = runs.get(key), its = run ? orders.filter((o) => run.read.some((x) => x.startsWith(o.order))) : []
    if (!its.length) continue
    // where the app gave the guard no name of a call, the first reports without one are taken for those; what is unheard stands before that helper's next report that was heard, which may take it back
    const calls = lines.filter((l) => l.heard === agent).map((l) => l.call), known = new Set([...calls.filter(Boolean), ...run.hands.filter((x) => x && !calls.includes(x)).slice(0, calls.filter((x) => !x).length)])
    const unheard = run.hands.findLastIndex((x) => !known.has(x)), next = unheard < 0 ? -1 : all.findIndex((l) => l.heard === agent && l.call && l.call === run.hands[unheard + 1])
    all.splice(next < 0 ? all.length : next, 0, ...its.flatMap((o) => o.files.filter((f) => vs.has(f.v) && (unheard >= 0 || !lines.some((l) => l.says && l.agent === agent && l.v === f.v))).map((f) => ({ says: 'HOLDS', v: f.v, agent, order: o.order, run: null, held: [], why: UNHEARD }))))
  }
  return all
}
/** THE ONE PLACE that says where a version stands: `text`, its whole copy. By all that was reported (`lines`), and by his rulings as they are now, read only where nothing else stands against it, for that takes half a second. */
export function standsNow(w, v, text) {
  const lines = record(w, v), s = P.standsOf(lines, v)
  if (s.cleared || (!s.standing.length && s.ruled.length && s.ruled.length === s.left.length)) try { return { lines, ...P.standsOf(lines, v, ruledNow(w).marks(P.partsOf(text))) } } catch (e) { if (s.cleared) throw e }   // not cleared, and no list of rulings to say otherwise
  return { lines, ...s }
}
const ruledNow = (w) => w.ruled ??= rulingsOf(placed(w))

/** A walker's name, by its order's file. */
const nameOf = (f) => f.name.replace(/\.\w+$/, '').replace(/[^\w.-]+/g, '-').slice(0, 40)
/** Does `main` hold this file? */
const onMain = (w, path) => { try { C.gitAt(w.root)('cat-file', '-e', `origin/main:${path}`); return true } catch { return false } }
/** What stands on a plan's line "Files it changes:" and is no whole path, each with the paths that end so. */
function oddOf(w, f) {
  const odd = P.filesNamed(f.text)?.odd ?? []
  if (!odd.length) return
  const all = C.PLACES.flatMap(function deep(d) { try { return readdirSync(`${w.root}/${d}`, { withFileTypes: true }).flatMap((x) => x.isDirectory() ? (x.name === 'node_modules' ? [] : deep(`${d}/${x.name}`)) : [`${d}/${x.name}`]) } catch { return [d] } }).filter(P.isCode).sort()
  refuse([`the line "Files it changes:" of ${f.name} may hold whole paths from the project's root and nothing else, with commas between:`, ...odd.slice(0, 20).map((x) => { const fits = all.filter((p) => p.endsWith(`/${x.replace(/^\/+/, '')}`)); return `  ${x}: ${fits.length ? fits.slice(0, 6).join(', ') : 'no file of code ends so'}` })].join('\n'))
}

/* ---------- the commands ---------- */
const COMMANDS = {
  check(w, { words: paths }) {
    if (!paths.length) refuse('check <file>... : each walker\'s order, or the plan of a build')
    const out = [], todo = [], its = new Map(), files = paths.map((p) => fileOf(w, p)).map((x) => (oddOf(w, x), x)), { r, rows, rowsOf, has, ties, marks } = ruledNow(w), changed = P.changersOf(rows)
    for (const f of files) {
      const lines = w.s.plans(), rules = marks(f.parts), last = lines.findLast((l) => l.seen && l.file === f.file)
      f.parts = f.parts.map((p, i) => ({ ...p, rules: rules[i] })); f.rules = rules
      // seen anew each time it takes another's place in that file, or its rulings changed: what a later version is compared with is the newest before it
      if (last?.seen !== f.v || rules.some((x, i) => x !== last.parts[i][2])) w.s.plan([{ seen: f.v, build: f.build, name: f.name, file: f.file, copy: f.copy, session: w.session, parts: f.parts.map((p) => [p.mark, p.title, p.rules]) }])
      if (!its.has(f.v)) its.set(f.v, f)
    }
    for (const f of its.values()) {
      const state = standsNow(w, f.v, f.text), base = P.baseOf(state.lines, f.v, f.file, f.build), since = base && P.changedSince(base.parts, f.parts, base.held)
      out.push(...told(w, f, state))
      if (P.namesNone(f.text)) out.push(`  It calls itself the plan of a build and names no file of code, so its clearance will cover nothing. If it is one, write the line first, or that version is checked anew: "Files it changes:" and each file's whole path from the project's root.`)
      if (state.cleared) continue
      // only whole parts can be looked at: where nothing is new but what went or moved, the whole file is read
      const part = since?.look.length ? since : null, open = state.standing.length ? state.unread : state.left
      const all = f.parts.map((_, i) => ({ i, why: state.ruled.some((x) => x.i === i) ? P.RULED : null })), still = (xs) => xs.filter((x) => open.includes(x.i)), some = still(part?.look ?? all)
      // what is open here may stand cleared in the version it is compared with: then it is handed out all the same
      const look = some.length ? some : still(all)
      if (!look.length) continue
      const given = (l) => l.why !== UNHEARD, before = [...state.standing.filter(given).map((l) => `Helper ${short(l.agent)} holds this very version: ${objection(w, l)}`), ...state.earlier.filter(given).slice(-12).reverse().map((l) => `Helper ${short(l.agent)} held ${l.mark}: ${objection(w, l, 300)}`)]
      todo.push({
        v: f.v, name: f.name, copy: f.copy, of: f.parts.length, rules: f.rules, base: part && { v: base.v, copy: S.readText(base.copy) === null ? null : base.copy }, gone: part?.gone ?? [], moved: part?.moved ?? [], before,
        skip: part ? f.parts.flatMap((_, i) => part.look.some((x) => x.i === i) ? [] : [i]) : [], parts: look.map(({ i, why }) => ({ ...f.parts[i], i, why, beside: P.beside(f.parts[i], { ties, has, search: r.rulings }) })),
      })
    }
    // a part's number is its place in its file, behind the files before it in the same order
    const placed = (files) => { let first = 0; return files.map((f) => { const x = { ...f, first }; first += f.of; return x }) }
    const write = (files) => P.checkOrder({ files: placed(files), script: S.SCRIPT, rule: (d) => S.rulingLine(r, d).slice(d.length + 1), where: (d) => S.whereOf(r, d), mean: (d) => rowsOf(d).map((u, _, all) => [all.length > 1 && S.standsOn(u) ? `${S.standsOn(u)}.` : '', P.meaning(u.body)].filter(Boolean).join('\n')).join('\n=== another ruling of the same number, or another version\n'), by: (d) => [...(changed.get(d) ?? [])].filter(has), dead: (d) => r.deadRows[d]?.[0] ?? null })
    const orders = P.shareOut(todo, (files) => write(files).text.length <= P.ROOM)
    for (const files of orders) {
      const o = write(files), path = w.s.put(`${FOLDER}/${o.mark}.md`, o.text), owed = Object.values(o.owed).flat().length
      if (!w.s.plans().some((l) => l.order === o.mark && l.files?.[0].rules)) w.s.plan([{ order: o.mark, session: w.session, owed: o.owed, files: placed(files).map((f) => ({ v: f.v, first: f.first, of: f.of, given: f.parts.map((p) => p.i), skip: f.skip, rules: f.rules })) }])
      out.push('', `To check ${files.map((f) => `${f.name} (${f.parts.length === f.of ? 'whole' : `${f.parts.length} of its ${f.of} parts`})`).join(', ')}: ${o.text.length.toLocaleString('en')} letters, ${owed} lines owed. The first words of a fresh helper's prompt (Agent, Opus, thinking level high; never the one that wrote the file), or of its next message to the one that checked it before:`, `  "${P.startChecker(path)}"`)
    }
    return [...out, '', ...(orders.length ? ['Nothing may stand before those words, or its CLEARS does not count; a plan\'s second reader has your own brief behind them. Its report is read as it comes in. Then: state <file>.'] : []), r.about].join('\n')
  },
  state(w, { words }) {
    if (!words.length) refuse('state <file>...')
    return words.map((p) => fileOf(w, p)).flatMap((f) => {
      const state = standsNow(w, f.v, f.text), { lines } = state, others = [...new Set(lines.filter((l) => l.seen && l.file === f.file && l.seen !== f.v).map((l) => l.seen))], before = others.findLast((v) => P.standsOf(lines, v).cleared)
      const starts = lines.filter((l) => l.started && [f.v, ...others].includes(l.started)).map((l) => `  Started ${new Date(l.at).toISOString().slice(0, 16)}Z: walker ${l.walker ?? '?'} (${l.door})${l.started === f.v ? '' : `, on ${l.started}`}: ${startedHow(l)}.`)
      const name = nameOf(f), at = pushedAt(w, f.text) ?? pushedAt(w, f.raw)
      if (!state.cleared) return [
        ...told(w, f, state), ...(before ? [`  An earlier version of this file, ${before}, was cleared: this text is another.`] : []),
        lines.some((l) => l.seen === f.v) ? `  Not gone through yet by a helper that counts: ${state.unread.length ? cut(state.unread.map((i) => f.parts[i].title).join('; '), 400) : 'nothing'}.` : '  Nobody was asked yet: check <file>.',
        ...(P.filesNamed(f.text) || P.namesNone(f.text) ? [] : ['  If no helper can be had, send the walker\'s start all the same. It is refused, and the refusal holds the line to put to him:', `    ${P.startWalker(name, { copy: f.copy })}`, ...(at ? ['  or, for a task in Claude\'s cloud:', `    ${P.startWalker(name, at)}`] : [])]), ...starts,
      ]
      return [
        ...told(w, f, state), 'Each of these is the walker\'s whole instruction. Its name may be another. What differs from run to run rides in it, no space in any: "... do it. Run facts: port=4610, folder=D:/x. Thinking level high."',
        '  A helper on this PC (Agent; start_session with use_worktree false, for a folder of its own is on another branch):', `    ${P.startWalker(name, { copy: f.copy })}`,
        ...(at ? ['  A task in Claude\'s cloud (RemoteTrigger):', `    ${P.startWalker(name, at)}`] : ['  A task in Claude\'s cloud: this text stands on no pushed commit. Commit the file to a spare branch, push that (git push origin HEAD:refs/heads/claude/cloud-walk-<chat>-orders) and run state again.']),
        '  Astra. Nothing watches this start, so have the order cleared first, each version of it:', `    codex exec <its options> - < "${f.copy}"`, ...starts,
      ]
    }).join('\n')
  },
  build(w, { words }) {
    if (words.length !== 1) refuse('build <plan>')
    const f = fileOf(w, words[0]), named = P.filesNamed(f.text) ?? refuse(`${f.name} has no line "Files it changes: <each file's whole path>": only that line names what its clearance covers. Write it, and have that version checked`), state = standsNow(w, f.v, f.text)
    if (!state.cleared) { const [head, ...more] = told(w, f, state); refuse([`only a cleared plan leaves a slip. ${head}`, ...more, '  check <plan> says who may clear it.'].join('\n')) }
    if (!named.files.length) refuse(`the line "Files it changes:" of ${f.name} names no file of code, so there is nothing to cover`)
    const at = (n) => `${C.SLIPS}/${f.v}${n > 1 ? `-${n}` : ''}.md`, new_ = named.files.filter((x) => !existsSync(`${w.root}/${x}`))
    let n = 1
    while (onMain(w, at(n))) n++   // one that main holds is spent
    const about = [...named.files.map((x) => `  ${x}`), ...(new_.length ? [`  not there yet: ${new_.join(', ')}`] : []), P.holdLine(at(n))]
    // by the word it is cleared by now, and the lines that stood when that came in: the one behind the last at which it was not cleared
    const there = S.readText(`${w.root}/${at(n)}`), { lines } = state, rules = ruledNow(w).marks(f.parts), its = lines.flatMap((l, i) => l.torn || (l.says && l.v === f.v) ? [i] : [])
    const { agent: by, wrote = null } = lines[its[its.findLastIndex((i) => !P.standsOf(lines.slice(0, i + 1), f.v, rules).cleared) + 1]], slip = P.slipOf({ copy: f.text, v: f.v, by, wrote })
    if (there !== null && P.even(there) === P.even(slip)) return [`Its slip stands already in this folder, and is not spent: ${at(n)}. Is it committed? It is for`, ...about].join('\n')
    w.put(at(n), slip); w.s.plan([{ slip: at(n), version: f.v, session: w.session }])
    return [`${f.name}, ${f.v}, was ${P.when(wrote)}: its slip is ${at(n)}, the plan as it was cleared.${there === null ? '' : ` What stood there ${P.readSlip(there).v ? 'gave another clearance' : 'covered nothing, its text being another'}, so it is written again.`} The slip is public, the whole plan in it. Commit it. The working plan may go on changing. All that this branch writes in these files goes live under it:`, ...about].join('\n')
  },
  risky(w, { words }) {
    if (![0, 2].includes(words.length)) refuse('risky [<base> <head>]')
    const [base, head] = words.length ? words : ['origin/main', 'HEAD'], r = C.count(w.root, base, head), out = [C.counted(r)]
    for (const s of r.slips.filter((x) => x.v)) {
      const state = w.s.plans().some((l) => l.seen === s.v) ? standsNow(w, s.v, s.text) : null
      if (state && !state.cleared) out.push(`NOT CHECKED since its slip, which GitHub cannot know. ${told(w, { name: s.path, v: s.v }, state).join('\n')}`)
      if (s.lines) out.push(P.holdLine(s.path))
    }
    if (r.open <= P.SMALL) return out.join('\n')
    if (words.length || !w.session) return [...out, P.toldOf(r)].join('\n')
    const ask = P.askBuild(r.open, w.branch(), w.now)
    w.s.plan([{ ask, for: C.gitAt(w.root)('rev-parse', 'HEAD').trim(), door: 'risky', branch: w.branch(), lines: r.open, files: r.files.filter((f) => f.left).map((f) => `${f.id} ${f.file}`), session: w.session }])
    return [...out, P.toldOf(r), ...P.askHim([ask]), 'Then: plan-gate.mjs his-word.'].join('\n')
  },
  'his-word'(w) {
    if (!w.session) refuse('this shell does not say which chat it belongs to (CLAUDE_CODE_SESSION_ID), so his words cannot be looked for')
    const branch = w.branch(), its = P.letBy(S.answered(S.chatLog({ projects: w.where.projects, session: w.session })), w.s.plans(), w.session, w.now).findLast(({ line }) => line.door === 'risky' && line.branch === branch)
    if (!its) refuse(`no message of his in this chat, in the last day, says "${P.HIS_WORDS}" and nothing else right behind one of yours that held the line for ${branch}. Run plan-gate.mjs risky, put the line it prints to him word for word, and wait for his own typed words`)
    const { ask, for: commit, lines, files } = its.line, path = `${C.SLIPS}/his-word-${commit.slice(0, 10)}.md`
    w.put(path, P.wordSlip({ commit, lines, files, ask })); w.s.plan([{ slip: path, word: its.at, session: w.session }])
    return `Written: ${path}, for the ${lines.toLocaleString('en')} lines he was asked about. Commit it and push: GitHub then lets them through, and prints NOT CHECKED, ON HIS WORD. So does your report. It covers these files as they stood when he was asked: one that is changed since counts whole, and he is asked again.`
  },
  score(w, { o }) {
    const days = +(o.days ?? 14), lines = w.s.plans().filter((l) => l.at >= w.now - days * DAY), of = (k) => lines.filter((l) => l[k]), n = (xs) => new Set(xs).size, name = new Map(w.s.plans().filter((l) => l.seen).map((l) => [l.seen, l.name]))
    const holds = of('says').filter((l) => l.says === 'HOLDS'), starts = of('started'), by = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return [...m].map(([x, c]) => `${x} ${c}`).join(', ') || 'none' }, refused = of('refused'), slips = of('slip')
    const all = w.s.plans(), cleared = [...new Set(of('says').map((l) => l.v))].filter((v) => P.standsOf(all, v).cleared).length
    return [
      `THE PLAN GATE, the last ${days} days, ${n(starts.map((l) => l.session))} jobs with a walk`,
      `Checks: ${of('order').filter((l) => l.files).length} orders written for ${n(of('seen').map((l) => l.seen))} versions of ${n(of('seen').map((l) => l.file))} files; cleared ${cleared} versions, held ${n(holds.map((l) => l.v))}; reports sent back ${of('back').length}`,
      `Walkers started: ${by(starts.map((l) => l.how))}. Starts refused: ${n(refused.map((l) => l.refused))} orders, ${refused.length} times (${by(refused.map((l) => l.door))}); ${of('unsaid').length} that did not say what they were`,
      `Builds: ${slips.filter((l) => !l.word).length} slips of cleared plans, ${slips.filter((l) => l.word).length} on his word; ${n(of('told').map((l) => l.branch))} branches told of over ${P.SMALL} uncovered lines of code`,
      `Said to be no walk: ${of('notwalk').length}. Broke inside: ${of('broke').length}`,
      ...(holds.length ? ['Held, and why:', ...holds.slice(-20).map((l) => `  ${name.get(l.v) ?? l.v}: ${cut(l.why, 240)}`)] : []), ...of('notwalk').slice(-40).map((l) => `  No walk (${l.door}, chat ${String(l.session).slice(0, 8)}): ${l.notwalk}`), ...of('broke').slice(-5).map((l) => `  Broke: ${l.broke}`),
    ].join('\n')
  },
}
export const startedHow = (l) => l.how === 'cleared' ? `cleared by helper ${(l.by ?? []).map(short).join(' and ')}` : `NOT CHECKED, ${l.how === 'his word' ? 'on his own word' : 'the plan check broke'}`

/* ---------- what stands in the project ---------- */
const git = (root, args, opts = {}) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true, timeout: 10e3, ...opts })
/** A file of a commit, by this PC's own copy of the project, never the network: { text, pushed }; `text` null where commit or file is not there. */
export function committed(root, commit, path) {
  let text = null
  try { text = git(root, ['show', `${commit}:${path}`]) } catch { return { text, pushed: false } }
  try { return { text, pushed: git(root, ['for-each-ref', '--contains', commit, '--count=1', 'refs/remotes/origin']).trim() !== '' } } catch { return { text, pushed: false } }
}
/** Where this very text was pushed in the last 14 days, though its branch has moved on since: { commit, path }, or null. */
function pushedAt({ root, now }, text) {
  try {
    const ids = [text, text.replace(/\r\n/g, '\n')].map((t) => { const b = Buffer.from(t); return createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex') })
    const known = git(root, ['cat-file', '--batch-check'], { input: ids.join('\n') + '\n' }).split('\n').flatMap((l) => / blob /.test(l) ? [l.split(' ')[0]] : [])
    // the commit that took it away is among those that name it, and holds it no longer
    for (const id of new Set(known)) for (const commit of git(root, ['log', '--remotes=origin', `--since=@${Math.round(now / 1000) - 14 * 86400}`, '--format=%H', `--find-object=${id}`]).split('\n').filter(Boolean)) {
      const l = git(root, ['ls-tree', '-r', commit]).split('\n').find((x) => x.includes(id) && !/["\s]/.test(x.split('\t')[1]))
      if (l) return { commit, path: l.split('\t')[1] }
    }
  } catch { /* no project here, or no branches */ }
  return null
}
/** The rulings, each with where it stands. A list an older copy of the page check wrote does not say; it is read anew first, as it is where there is none
 *  yet, some seconds. Without one a ruling of another branch would be missing from the order with no word of it. */
function placed({ s, root, now, where: { refresh } }) {
  const r = S.rulings({ s, root, now })
  if (r.saved?.where || refresh === false) return r
  let why = 'another chat is at it'
  try { S.refresh(s, root, now) } catch (e) { why = String(e?.message ?? e).slice(0, 200) }
  const again = S.rulings({ s, root, now })
  return again.saved?.where ? again : refuse(`the list of every branch's rulings is not there, or does not say where each stands, and could not be made anew (${why}): a ruling would be missing from the order, or stand in it unmarked, and nobody would know. Run check again in a minute`)
}
const once = (f) => { let v; return () => (v ??= [f()])[0] }
/** One command: { code, out }. */
export async function run(argv, where = S.realWhere()) {
  try {
    const [name, ...rest] = argv, i = rest.indexOf('--days'), o = i < 0 ? {} : { days: rest.splice(i, 2)[1] }, command = Object.hasOwn(COMMANDS, name ?? '') ? COMMANDS[name] : refuse(`commands: ${Object.keys(COMMANDS).join(', ')} (see the head of raptor-port/scripts/plan-gate.mjs)`)
    const { now, cwd, session } = where, root = S.rootOf(cwd) ?? S.rootOf(resolve(S.SCRIPT, '..')), s = S.store(where)
    return { code: 0, out: await command({ branch: once(() => S.branchOf(root) ?? 'none'), put: (path, text) => { mkdirSync(`${root}/${C.SLIPS}`, { recursive: true }); writeFileSync(`${root}/${path}`, text) }, cwd, session, now, where, root, s }, { words: rest, o }) }
  } catch (e) { return e instanceof Refused ? { code: 2, out: `plan-gate: ${e.message}` } : { code: 1, out: `plan-gate failed: ${e.stack}` } }
}

/* ---------- a checker's report, as it is handed back ---------- */
/** How many lines of a build plan's files stand written as its CLEARS comes in; undefined for a walk's order, and where it cannot be counted: the helper stands in a folder of another branch, say. */
function writtenBy(s, v, cwd) {
  try {
    const copy = P.readCopy(S.readText(`${s.home}/${FOLDER}/${v}.md`)), root = S.rootOf(cwd), named = P.filesNamed(copy.text)
    return named?.files.length && copy.v === v && S.branchOf(root) === copy.branch ? C.writtenIn(root, 'origin/main', named.files) : undefined
  } catch { return undefined }
}
/** For the guard, at `SubagentHandback`: the words to send the report back with, once, or null when it goes through. It keeps what the helper
 *  said of each version; what that amounts to is worked out when it is asked. A report of anybody else is not looked at. Where its word cannot be kept,
 *  the report goes back once, to say so itself. Each report of a checker leaves a `heard` line with it, whatever it held. */
export function handed(input, where = S.realWhere()) {
  const s = S.store(where), id = String(input?.agent_id ?? '').replace(/^agent-/, ''), heard = { heard: id, call: input?.tool_use_id }
  if (!id) return null
  let run = null
  try {
    const text = String(input.tool_input?.message ?? ''), said = P.linesIn(text), log = S.chatLog({ projects: where.projects, session: input.session_id, transcript: input.transcript_path })
    run = log ? S.helperRun(log, id, { started: P.checkerOf, seen: P.edgesIn }) : null
    if (!run?.order && !said.words.length) return null
    const lines = s.plans(), orders = new Map(lines.filter((l) => l.order && l.files).map((l) => [l.order, l])), whole = P.wholeOf(run?.read ?? []).filter((o) => orders.has(o)), on = (o, v) => orders.get(o).files.some((f) => f.v === v)
    // the order this report does: of those it read whole, the last that holds a version it speaks of
    const order = orders.get(whole.findLast((o) => said.words.some(({ v }) => on(o, v))) ?? whole.at(-1)) ?? null
    if (order && !said.words.length && !said.lines.length && lines.some((l) => l.says && l.agent === id && l.order === order.order)) return s.plan([heard]), null   // it has said its word: this is about something else
    const elsewhere = said.words.filter((x) => !order?.files.some((f) => f.v === x.v) && lines.some((l) => l.seen === x.v)), words = [], problems = []
    if (order) {
      const r = S.rulings({ s, root: S.rootOf(input.cwd) ?? S.rootOf(resolve(S.SCRIPT, '..')), now: where.now }), given = S.readText(`${s.home}/${FOLDER}/${order.order}.md`)
      // what the order itself showed of a ruling counts, the text of its files left out, whatever became of its row since: a list an older program made meanwhile takes one replaced on another branch alone for an archived one
      const shown = (given ?? '').replace(/^<<< (U\d+) begins$[^]*?^>>> \1 ends$/gm, '').split(/\n(?=#{2,4} )/), stated = (d) => [...shown.filter((x) => x.startsWith(`#### ${d} (`)), ...r.rows(d), ...r.revived.filter((u) => u.id === d).map((u) => u.body), ...r.units.filter((u) => u.kind === 'page' && (u.body.match(/\bD\d+\b/g) ?? []).includes(d)).map((u) => u.body)]
      const j = P.judged({ said: { ...said, words: said.words.filter((x) => !elsewhere.includes(x)) }, order, stands: (d, quote) => P.quoteStands(stated(d), quote) })
      words.push(...j.words); problems.push(...j.problems)
      // what it cannot put right by itself: the file it was given to read is not the order that was written
      if (!P.orderIs(order.order, given)) for (const x of words) x.lacks.push('the order it read was changed since it was written, so the file is to be checked again')
    }
    // a checker that has not read the order of what it speaks of can still do so; nobody else is told what it cannot put right
    const unread = run?.order ? [...new Set(elsewhere.length ? elsewhere.map((x) => lines.findLast((l) => l.files?.some((f) => f.v === x.v))?.order) : order ? [] : [run.order])].filter((o) => orders.has(o)) : []
    for (const o of unread) problems.push(`Your own log does not show the first and the last line of the order: read it page by page to its end, do it, and report on it: ${s.home.replace(/\\/g, '/')}/${FOLDER}/${o}.md`)
    words.push(...elsewhere.map((x) => ({ v: x.v, says: x.says, why: x.why, held: [], lacks: x.no ? [x.no] : [] })))
    // all it said, for whoever reads the file next: kept behind its word, which stands without it
    const copy = () => { try { for (const { v } of words) s.add(`${FOLDER}/${v}-said-${short(id)}.md`, text.slice(0, 2e5)) } catch (e) { s.plan([{ broke: `a report's copy: ${String(e?.message ?? e).slice(0, 200)}`, agent: id }]) } }
    let was = { refused: 1 }
    try { was = s.handed(`${id}-plan`) } catch { /* not to be read: taken as it is, or it would be sent back for ever */ }
    const keep = (xs) => s.plan([...(run?.order ? [heard] : []), ...xs.map(({ lacks, ...x }) => ({ ...x, ...(x.says === 'CLEARS' ? { wrote: writtenBy(s, x.v, input.cwd) } : {}), agent: id, session: input.session_id, order: order?.files.some((f) => f.v === x.v) ? order.order : null, run: run && { order: run.order, fork: run.fork, wrote: [...run.wrote] }, ...(lacks.length ? { lacks } : {}) }))])
    if (problems.length && !was.refused) {
      // an objection holds at once, whatever else its report lacks: another helper may clear that version meanwhile
      keep(words.filter((x) => x.says === 'HOLDS')); copy()
      s.write(`handback/${id}-plan.json`, { refused: 1, at: where.now })
      s.plan([{ back: id, order: order?.order ?? null, lacks: problems.length }])
      return P.sendBack(problems)
    }
    keep(words); copy()
    if (was.refused) s.write(`handback/${id}-plan.json`, { refused: 0, at: where.now })
    return null
  } catch (e) {
    try { s.plan([{ broke: `SubagentHandback: ${String(e?.message ?? e).slice(0, 200)}`, agent: id }]) } catch { /* not even that */ }
    // a word that was given and stands nowhere must not be lost without a sound: an earlier clearance would stand. Nor a checker's report cut short of its word
    const text = String(input.tool_input?.message ?? ''), { words, lines } = P.linesIn(text)
    return (run?.order || words.length || lines.length) && !P.saysNotKept(text) ? P.NOT_KEPT : null
  }
}

const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  const r = await run(process.argv.slice(2))
  process.stdout.write(r.out + '\n')
  process.exitCode = r.code
}
