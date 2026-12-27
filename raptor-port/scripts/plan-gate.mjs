#!/usr/bin/env node
// THE PLAN GATE'S COMMANDS — [PLAN-GATE], his D4642. No walker starts on an order until a fresh helper that did not write it has cleared
// that very version against his rulings. A chat writes each walker's order as one file and has it checked here; the
// checker's report is read as it is handed back (`handed`, called by the guard .claude/hooks/plan-gate.mjs, which keeps the doors).
// The design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md.
//   node raptor-port/scripts/plan-gate.mjs <command>
//     check <file>...    a walk's files, in one call: saves each version, writes the checker's order (as few as hold them) and gives its start line
//     state <file>...    where the file's version stands and which walkers started on it; once cleared, the words that start one: here, in
//                        Claude's cloud, or Astra
//     build <plan>       a cleared, committed build plan leaves its slip in .claude/plan-clearances, for the files its line "Files it changes:" names:
//                        committed with the work, it lets their lines go live
//     risky [<base> <head>]  the lines of code this branch brings, and what of them no cleared plan covers: the number GitHub counts
//     his-word           after "start it unchecked" from him, on what `risky` showed him was open: writes his slip
//     score [--days 14]  what was checked, held, started, refused and let by, and what it cost
// Exit 0 done, 2 refused, 1 its own failure. The rules: plan-gate-lib.mjs; the disk: ask-gate-store.mjs (~/.claude/ask-gate, moved by
// ASK_GATE_HOME: plans-<month>.jsonl and plan-orders/). Tests: plan-gate.test.mjs.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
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
/** A file and its version. The saved copy is what a walker reads: it is left as it is while it holds these words, and written again if not. Its
 *  first line names the build it is for, the branch of this folder: cleared for `main` is not cleared for the multi-squadron build, whose app
 *  and rulings are others. Outside a project of git's there is no build to name. */
function fileOf(w, path) {
  const full = resolve(w.cwd, path), raw = S.readText(full) ?? refuse(`no such file, or it cannot be read: ${full}`), says = P.buildOf(raw), build = w.branch()
  if (says && build && says !== build) refuse(`${full} names the build ${says} on its first line, and this folder is on ${build}. Check it from a folder of ${says}, or take that line out to have it checked for ${build}`)
  const text = build && !says ? `Build: ${build}\n${raw}` : raw, parts = P.partsOf(text), v = P.versionOf(text)
  if (!parts.length) refuse(`nothing stands in it: ${full}`)
  const copy = `${w.s.home}/${FOLDER}/${v}.md`.replace(/\\/g, '/'), was = S.readText(copy)
  if (was === null || P.versionOf(was) !== v) w.s.put(`${FOLDER}/${v}.md`, text)
  return { name: basename(full), full, file: S.pathKey(full), raw, text, build, parts, v, copy }
}
/** Where all that a helper said of a version is kept, or null when it has been cleaned away. */
const reportOf = (w, l) => { const n = `${l.mark}-said-${short(l.agent)}.md`; return w.s.names(FOLDER).includes(n) ? `${w.s.home}/${FOLDER}/${n}`.replace(/\\/g, '/') : null }
const objection = (w, l, n = 600) => { const at = reportOf(w, l); return `"${cut(l.why || 'it gave no reason', n)}"${at ? ` (its whole report: ${at})` : ''}` }
/** A version in words, each line of them; `state`, what `standsOf` gives. */
export function told(w, f, state) {
  const head = `${f.name}: ${f.v}, `
  if (state.cleared) return [`${head}CLEARED by helper ${state.by.map(short).join(' and ')}.`]
  return [
    `${head}${state.standing.length ? `HELD by helper ${[...new Set(state.standing.map((l) => short(l.agent)))].join(' and ')}.` : 'NOT CHECKED.'}`,
    ...state.standing.map((l) => `  Helper ${short(l.agent)}: ${objection(w, l)}`),
    ...(state.standing.length ? ['  Mend the file and check it again: only what changed is looked at. Where the helper is mistaken, or asked for a press, tell that same helper why, or what you saw, with the picture: no other can take it back, and it sends its whole report again.'] : []),
    ...state.uncounted.map((l) => `  The CLEARS of helper ${short(l.agent)} does not count: ${l.no}.`),
  ]
}

/* ---------- the slips ---------- */
const PLANS = 'raptor-port/docs/superpowers/plans', plainly = (branch) => branch.replace(/[^\w.]+/g, '-')
const known = (lines, s) => lines.some((l) => l.slip === s.name && l.mark === s.mark)
/** The slips this PC's store never wrote: GitHub takes them, for it cannot know, so it is said here. */
const strangers = (slips, lines) => slips.filter((s) => !s.no && !known(lines, s)).map((s) => `NOT CHECKED: the slip ${s.name} was not written by this PC's plan check, so nobody here can say that a helper cleared its plan. Say so in your report.`)
const onMain = (w, path) => C.gitAt(w.root)('log', '-1', '--format=%H', 'origin/main', '--', path).trim() !== ''
/** A slip written into the project, under the next name that neither this folder nor `main` ever held: one spent stays spent. */
function leave(w, name, slip, kept) {
  const spent = (p) => existsSync(`${w.root}/${p}`) || onMain(w, p), text = JSON.stringify(slip, null, 1) + '\n'
  let n = 1
  while (spent(`${C.SLIPS}/${name}-${n}.json`)) n++
  const path = `${C.SLIPS}/${name}-${n}.json`
  mkdirSync(`${w.root}/${C.SLIPS}`, { recursive: true }); writeFileSync(`${w.root}/${path}`, text)
  w.s.plan([{ slip: basename(path), mark: P.versionOf(text), branch: slip.branch, session: w.session, ...kept }])
  return path
}

/* ---------- the commands ---------- */
const COMMANDS = {
  check(w, { words: paths }) {
    if (!paths.length) refuse('check <file>... : each walker\'s order, or the plan of a build')
    const out = [], todo = [], its = new Map()
    for (const f of paths.map((p) => fileOf(w, p))) {
      const lines = w.s.plans()
      // seen anew each time it takes another's place in that file: what a later version is compared with is the newest before it
      if (lines.findLast((l) => l.seen && l.file === f.file)?.seen !== f.v) w.s.plan([{ seen: f.v, raw: P.versionOf(f.raw), build: f.build, line: w.onLine(), name: f.name, file: f.file, copy: f.copy, session: w.session, parts: f.parts.map((p) => [p.mark, p.title]) }])
      if (!its.has(f.v)) its.set(f.v, f)
    }
    const lines = w.s.plans(), r = w.placed(), live = [...r.units.filter((u) => u.kind === 'ruling'), ...r.revived], rowsOf = (d) => live.filter((u) => u.id === d)
    // an archived row counts here too: it alone may say which ruling took its place
    const rows = [...live, ...Object.entries(r.deadRows).flatMap(([id, bodies]) => bodies.map((body) => ({ id, body })))], ids = new Set(live.map((u) => u.id)), has = (d) => ids.has(d), ties = P.tiesOf(rows), changed = P.changersOf(rows)
    for (const f of its.values()) {
      const state = P.standsOf(lines, f.v), base = P.baseOf(lines, f.v, f.file, f.build), since = base && P.changedSince(base.parts, f.parts, base.held)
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
    const write = (files) => P.checkOrder({ files: placed(files), script: S.SCRIPT, rule: (d) => S.rulingLine(r, d).slice(d.length + 1), where: (d) => S.whereOf(r, d), mean: (d) => rowsOf(d).map((u, _, all) => [all.length > 1 && S.standsOn(u) ? `${S.standsOn(u)}.` : '', P.meaning(u.body)].filter(Boolean).join('\n')).join('\n=== another ruling of the same number, or another version\n'), by: (d) => [...(changed.get(d) ?? [])].filter(has), dead: (d) => r.deadRows[d]?.[0] ?? null })
    const orders = P.shareOut(todo, (files) => write(files).text.length <= P.ROOM)
    for (const files of orders) {
      const o = write(files), path = w.s.put(`${FOLDER}/${o.mark}.md`, o.text), owed = Object.values(o.owed).flat().length
      if (!lines.some((l) => l.files && l.order === o.mark)) w.s.plan([{ order: o.mark, session: w.session, owed: o.owed, files: placed(files).map((f) => ({ v: f.v, first: f.first, of: f.of, given: f.parts.map((p) => p.i), skip: f.skip })) }])
      out.push('', `To check ${files.map((f) => `${f.name} (${f.parts.length === f.of ? 'whole' : `${f.parts.length} of its ${f.of} parts`})`).join(', ')}: ${o.text.length.toLocaleString('en')} letters, ${owed} lines owed. The first words of a fresh helper's prompt (Agent, Opus, thinking level high; never the one that wrote the file), or of its next message to the one that checked it before:`, `  "${P.startChecker(path)}"`)
    }
    return [...out, '', ...(orders.length ? ['Nothing may stand before those words, or its CLEARS does not count; a plan\'s second reader has your own brief behind them. Its report is read as it comes in. Then: state <file>.'] : []), r.about].join('\n')
  },
  state(w, { words }) {
    if (!words.length) refuse('state <file>...')
    const lines = w.s.plans()
    return words.map((p) => fileOf(w, p)).flatMap((f) => {
      const state = P.standsOf(lines, f.v), others = [...new Set(lines.filter((l) => l.seen && l.file === f.file && l.seen !== f.v).map((l) => l.seen))], before = others.findLast((v) => P.standsOf(lines, v).cleared)
      const starts = lines.filter((l) => l.started && [f.v, ...others].includes(l.started)).map((l) => `  Started ${new Date(l.at).toISOString().slice(0, 16)}Z: walker ${l.walker ?? '?'} (${l.door})${l.started === f.v ? '' : `, on ${l.started}`}: ${startedHow(l)}.`)
      if (!state.cleared) return [
        ...told(w, f, state), ...(before ? [`  An earlier version of this file, ${before}, was cleared: this text is another.`] : []),
        lines.some((l) => l.seen === f.v) ? `  Not gone through yet by a helper that counts: ${state.unread.length ? cut(state.unread.map((i) => f.parts[i].title).join('; '), 400) : 'nothing'}.` : '  Nobody was asked yet: check <file>.', ...starts,
      ]
      const name = f.name.replace(/\.\w+$/, '').replace(/[^\w.-]+/g, '-').slice(0, 40), at = pushedAt(w.root, f.text) ?? pushedAt(w.root, f.raw)
      return [
        ...told(w, f, state), 'Each of these is the walker\'s whole instruction. Its name may be another. What differs from run to run rides in it, no space in any: "... do it. Run facts: port=4610, folder=D:/x. Thinking level high."',
        '  A helper on this PC (Agent, start_session):', `    ${P.startWalker(name, { copy: f.copy })}`,
        ...(at ? ['  A task in Claude\'s cloud (RemoteTrigger):', `    ${P.startWalker(name, at)}`] : ['  A task in Claude\'s cloud: this text stands on no pushed commit. Commit the file to a spare branch, push that (git push origin HEAD:refs/heads/claude/cloud-walk-<chat>-orders) and run state again.']),
        '  Astra:', `    codex exec <its options> - < "${f.copy}"`, ...starts,
      ]
    }).join('\n')
  },
  build(w, { words }) {
    if (words.length !== 1) refuse('build <plan>')
    const branch = w.branch() ?? refuse('no branch here: a slip belongs to one'), f = fileOf(w, words[0]), rel = f.full.replace(/\\/g, '/').slice(w.root.length + 1), line = P.filesLine(f.raw)
    if (!f.file.startsWith(`${S.pathKey(`${w.root}/${PLANS}`)}/`)) refuse(`a build plan stands in ${PLANS}, where GitHub can read it: ${f.full} does not`)
    if (P.looksAWalker(f.raw)) refuse(`${f.name} is a walk order: it is cleared for its walkers, and covers no build`)
    if (!line) refuse(`${f.name} has no line "Files it changes: <paths>": only that line names what its clearance covers. Write it, and have that version checked`)
    const there = committed(w.root, 'HEAD', rel).text
    if (there === null || P.versionOf(there) !== P.versionOf(f.raw)) refuse(`${f.name} is not committed as it stands: GitHub looks for the very text that was cleared. Commit it first`)
    // cleared for another branch it holds here too, where both are of the same app: a plan may be built over several pull requests
    const lines = w.s.plans(), its = [f.v, ...lines.filter((l) => l.seen && l.raw === P.versionOf(f.raw) && l.line === w.onLine()).map((l) => l.seen)], v = its.find((x) => P.standsOf(lines, x).cleared)
    if (!v) { const said = told(w, f, P.standsOf(lines, f.v)); refuse([`only a cleared plan leaves a slip. ${said[0]}`, ...said.slice(1), '  check <plan> says who may clear it.'].join('\n')) }
    const { files, unclear } = P.filesNamed(line, codeFiles(w.root)), odd = unclear.length ? [`These cover nothing: ${unclear.join(', ')}. Each is a folder, a name without its ending, a bare name of more than one file, or no file of code. Name every file by its path, and have that version checked.`] : []
    if (!files.length) refuse([`the line "Files it changes:" of ${f.name} names no file of code by its path, so there is nothing to cover.`, ...odd].join(' '))
    const about = [...files.map((x) => `  ${x}`), ...odd, P.holdLine(rel)], stands = lines.filter((l) => l.slip && l.version === v).map((l) => `${C.SLIPS}/${l.slip}`).find((p) => existsSync(`${w.root}/${p}`) && !onMain(w, p))
    if (stands) return [`Its slip stands already in this folder, and is not spent: ${stands}. Is it committed? It is for`, ...about].join('\n')
    const seen = lines.findLast((l) => l.seen === v), path = leave(w, `${v}-${plainly(branch)}`, { plan: rel, version: v, build: seen.build ?? null, files, branch, by: P.standsOf(lines, v).by[0], at: w.now }, { version: v, files })
    return [`${f.name}, ${v}, is cleared: its slip is ${path}. Commit it now, by itself, so that the count sees which code came after it. These files' lines on this branch go live under it:`, ...about].join('\n')
  },
  risky(w, { words }) {
    if (![0, 2].includes(words.length)) refuse('risky [<base> <head>]')
    const [base, head] = words.length ? words : ['origin/main', 'HEAD'], here = !words.length, r = C.count(w.root, base, head, { own: here }), lines = w.s.plans(), branch = w.branch()
    // what he is asked about, should he be asked: his word answers this very line
    if (here && r.open > P.SMALL && w.session) w.s.plan([{ refused: `risky ${branch}`, door: 'risky', branch, head: C.gitAt(w.root)('rev-parse', 'HEAD').trim(), lines: r.open, session: w.session }])
    return [C.counted(r), ...strangers([...r.plans, ...r.his], lines), ...r.plans.filter((s) => s.lines).map((s) => P.holdLine(s.plan)), ...(r.open > P.SMALL ? [P.toldOf(r)] : [])].join('\n')
  },
  'his-word'(w) {
    if (!w.session) refuse('this shell does not say which chat it belongs to (CLAUDE_CODE_SESSION_ID), so his words cannot be looked for')
    const branch = w.branch() ?? refuse('no branch here: a slip belongs to one'), lines = w.s.plans(), his = P.wordFor(S.his(S.chatLog({ projects: w.projects, session: w.session })), lines, `risky ${branch}`, w.session, w.now)
    if (!his) refuse(`no message of his in this chat, in the last day, says "${P.HIS_WORDS}" and nothing else after a refusal kept for ${branch}. Run plan-gate.mjs risky first, tell him what it says, and wait for his own typed words`)
    if (lines.some((l) => l.slip && l.word === his.at)) refuse('that message of his is used: it was for what the branch held then. What came later needs a cleared plan, or another word of his')
    const path = leave(w, `his-word-${plainly(branch)}`, { word: P.HIS_WORDS, branch, holds: his.line.head, lines: his.line.lines, at: his.at }, { word: his.at })
    return `Written: ${path}, for the ${his.line.lines} lines this branch held when \`risky\` showed them. Commit it and push: GitHub then lets them through, and prints NOT CHECKED, ON HIS WORD. So does your report. Lines of code committed since are not covered.`
  },
  score(w, { o }) {
    const days = +(o.days ?? 14), lines = w.s.plans().filter((l) => l.at >= w.now - days * DAY), of = (k) => lines.filter((l) => l[k]), n = (xs) => new Set(xs).size, name = new Map(w.s.plans().filter((l) => l.seen).map((l) => [l.seen, l.name]))
    const holds = of('says').filter((l) => l.says === 'HOLDS'), starts = of('started'), runs = [...new Map(of('says').filter((l) => l.order).map((l) => [`${l.agent} ${l.order}`, l])).values()].map((l) => costOf(w, l)).filter(Boolean)
    const mid = (xs) => [...xs].sort((a, z) => a - z)[xs.length >> 1] ?? 0, k = (x) => Math.round(x / 1000).toLocaleString('en'), by = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return [...m].map(([x, c]) => `${x} ${c}`).join(', ') || 'none' }
    const refused = of('refused').filter((l) => l.door !== 'risky'), slips = of('slip'), here = (() => { try { return strangers(C.slipsOf(C.gitAt(w.root), 'origin/main', 'HEAD'), w.s.plans()) } catch { return [] } })()   // no branch of the project here
    return [
      `THE PLAN GATE, the last ${days} days, ${n(starts.map((l) => l.session))} jobs with a walk`,
      `Checks: ${of('order').filter((l) => l.files).length} orders written for ${n(of('seen').map((l) => l.seen))} versions of ${n(of('seen').map((l) => l.file))} files; cleared ${n(of('says').filter((l) => P.standsOf(w.s.plans(), l.v).cleared).map((l) => l.v))} versions, held ${n(holds.map((l) => l.v))}; reports sent back ${of('back').length}`,
      `Checkers' runs: ${runs.length}, ${k(runs.reduce((a, r) => a + r.fresh, 0))} thousand tokens (what was read again from the cache not counted), half of them over ${k(mid(runs.map((r) => r.fresh)))} thousand and ${mid(runs.map((r) => r.minutes)).toFixed(1)} minutes`,
      `Walkers started: ${by(starts.map((l) => l.how))}. Starts refused: ${n(refused.map((l) => l.refused))} orders, ${refused.length} times (${by(refused.map((l) => l.door))})`,
      `Builds: ${slips.filter((l) => !l.word).length} slips of cleared plans, ${slips.filter((l) => l.word).length} on his word; ${n([...of('told'), ...of('refused').filter((l) => l.door === 'risky')].map((l) => l.branch))} branches told of over ${P.SMALL} uncovered lines of code`, ...here,
      `Said to be no walk: ${of('notwalk').length}. Broke inside: ${of('broke').length}`,
      ...(holds.length ? ['Held, and why:', ...holds.slice(-20).map((l) => `  ${name.get(l.v) ?? l.v}: ${cut(l.why, 240)}`)] : []), ...of('notwalk').slice(-10).map((l) => `  No walk (${l.door}): ${l.notwalk}`), ...of('broke').slice(-5).map((l) => `  Broke: ${l.broke}`),
    ].join('\n')
  },
}
export const startedHow = (l) => l.how === 'cleared' ? `cleared by helper ${(l.by ?? []).map(short).join(' and ')}` : l.how === 'his word' ? 'NOT CHECKED, on his own word' : 'NOT CHECKED, the plan check broke'
/** What a checker's run took, by its own log; null where that is gone. */
function costOf(w, { agent, session }) {
  try {
    const use = new Map(), at = []
    for (const l of S.linesOf(`${S.chatLog({ projects: w.projects, session }).replace(/\.jsonl$/, '')}/subagents/agent-${agent}.jsonl`)) { let j; try { j = JSON.parse(l) } catch { continue } if (j.timestamp) at.push(Date.parse(j.timestamp)); const u = j.message?.usage; if (u) use.set(j.message.id, (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.output_tokens ?? 0)) }
    return use.size ? { fresh: [...use.values()].reduce((a, x) => a + x, 0), minutes: (Math.max(...at) - Math.min(...at)) / 60e3 } : null
  } catch { return null }
}

/* ---------- what stands in the project ---------- */
const git = (root, args, opts = {}) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true, timeout: 10e3, ...opts })
/** A file of a commit, by this PC's own copy of the project, never the network: { text, pushed }; `text` null where commit or file is not there. */
export function committed(root, commit, path) {
  let text = null
  try { text = git(root, ['show', `${commit}:${path}`]) } catch { return { text, pushed: false } }
  try { return { text, pushed: git(root, ['for-each-ref', '--contains', commit, '--count=1', 'refs/remotes/origin']).trim() !== '' } } catch { return { text, pushed: false } }
}
/** Where this very text stands on a pushed branch, the newest 60 looked at: { commit, path }, or null. */
function pushedAt(root, text) {
  try {
    const ids = [text, text.replace(/\r\n/g, '\n')].map((t) => { const b = Buffer.from(t); return createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex') })
    if (!git(root, ['cat-file', '--batch-check'], { input: ids.join('\n') + '\n' }).split('\n').some((l) => / blob /.test(l))) return null
    for (const commit of git(root, ['for-each-ref', '--sort=-committerdate', '--count=60', '--format=%(objectname)', 'refs/remotes/origin']).trim().split('\n').filter(Boolean)) {
      const l = git(root, ['ls-tree', '-r', commit]).split('\n').find((x) => ids.some((id) => x.includes(id)) && !/["\s]/.test(x.split('\t')[1]))
      if (l) return { commit, path: l.split('\t')[1] }
    }
  } catch { /* no project here, or no branches */ }
  return null
}
/** Every file of code there is in this copy of the project. */
function codeFiles(root) {
  const deep = (d) => { try { return readdirSync(`${root}/${d}`, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? (f.name === 'node_modules' ? [] : deep(`${d}/${f.name}`)) : [`${d}/${f.name}`]) } catch { return [] } }
  return C.PLACES.flatMap(deep).filter(P.isCode)
}
/** The rulings, each with where it stands. A list an older copy of the page check wrote does not say: it is read anew first, some seconds. */
function placed({ s, root, now, refresh }) {
  const r = S.rulings({ s, root, now })
  if (!r.saved || r.saved.where || refresh === false) return r
  try { S.refresh(s, root, now) } catch { return r }
  return S.rulings({ s, root, now })
}
const once = (f) => { let v; return () => (v ??= [f()])[0] }
/** One command: { code, out }. */
export async function run(argv, where = S.realWhere()) {
  try {
    const [name, ...rest] = argv, i = rest.indexOf('--days'), o = i < 0 ? {} : { days: rest.splice(i, 2)[1] }, command = Object.hasOwn(COMMANDS, name ?? '') ? COMMANDS[name] : refuse(`commands: ${Object.keys(COMMANDS).join(', ')} (see the head of raptor-port/scripts/plan-gate.mjs)`)
    const { now, cwd, session } = where, root = S.rootOf(cwd) ?? S.rootOf(resolve(S.SCRIPT, '..')), s = S.store(where)
    return { code: 0, out: await command({ branch: once(() => S.branchOf(root)), onLine: once(() => { try { return C.onLine(root, 'origin/main', 'HEAD') } catch { return false } }), cwd, session, now, projects: where.projects, root, s, placed: () => placed({ s, root, now, refresh: where.refresh }) }, { words: rest, o }) }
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
      const r = S.rulings({ s, root: S.rootOf(input.cwd) ?? S.rootOf(resolve(S.SCRIPT, '..')), now: where.now }), stated = (d) => [...r.rows(d), ...r.revived.filter((u) => u.id === d).map((u) => u.body), ...r.units.filter((u) => u.kind === 'page' && (u.body.match(/\bD\d+\b/g) ?? []).includes(d)).map((u) => u.body)]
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
