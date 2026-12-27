#!/usr/bin/env node
// PreToolUse hook — [PLAN-GATE], his D4642 (27 Dec 26). That day three correct behaviours came back to him as faults, because the
// walk's order expected something else and nobody but its writer had held it against his rulings. So:
//  1. A WALKER starts only with the program's one sentence, on a saved copy (or a pushed commit) of an order that a fresh helper has CLEARED
//     in that very version: a helper or a chat here, a task in Claude's cloud, where every task is a walk, and Astra by `codex exec`. A start
//     that forgot the sentence is known by its own first words. One wrongly taken says `Not a walk: <what it is>` in its first line.
//  2. A CHECKER'S REPORT is read as it is handed back, and sent back once with what it lacks.
//  3. A BRANCH THAT BRINGS OVER 40 LINES OF CODE under no cleared plan: its chat is told at its next commit, merge or push, once, and each helper of
//     its once. Nothing is refused here: docs-guard on GitHub keeps such work out of main.
// It stands against haste, not bad faith. ANY ERROR lets the call through, says NOT CHECKED to the caller and is kept: it must never be what
// stops all work, and never a quiet pass, for a walk with no *started* line in `state` is NOT CHECKED.
// The rules: raptor-port/scripts/plan-gate-lib.mjs, what counts as code among them; the commands and `handed`: plan-gate.mjs there. The
// design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md. Tests: node --test .claude/hooks/plan-gate.test.mjs
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SHELLS = /^(?:Bash|PowerShell)$/, HERE = /^(?:Agent|mcp__ccd_session__start_session)$/, CLOUD = /^mcp__claude-code-remote__create_(?:session|trigger)$/
const deny = (why) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: why } })
const tell = (words) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: words } })
const UNCHECKED = 'NOT CHECKED: the plan check broke at this start. The call went on all the same: say so in your report.'
/** Most calls are none of its business: they are let go before anything else of the program is loaded. */
const quiet = ({ tool_name: tool = '', tool_input: i } = {}) => SHELLS.test(tool) ? !/codex/.test(i?.command ?? '') : tool !== 'RemoteTrigger' && tool !== 'SubagentHandback' && !HERE.test(tool) && !CLOUD.test(tool)

const SAVES = /^(?:commit|cherry-pick|am|merge|push)$/, NAMES_ONE = /\bgit\b[^]*\b(?:commit|cherry-pick|am|merge|push)\b/
/** What the guard says to one call: the hook's output, or null for a call that goes through untouched. */
export async function answer(input, given) {
  if (/^PostToolUse/.test(input?.hook_event_name ?? '')) return SHELLS.test(input.tool_name) && NAMES_ONE.test(input.tool_input?.command ?? '') ? after(input, given).catch(() => told(input, [UNCOUNTED])) : null
  if (quiet(input)) return null
  const tool = input.tool_name
  let P, S, where
  try {
    const at = '../../raptor-port/scripts/', G = await import(`${at}plan-gate.mjs`)
    P = await import(`${at}plan-gate-lib.mjs`); S = await import(`${at}ask-gate-store.mjs`); where = given ?? S.realWhere()
    if (tool === 'SubagentHandback') { const why = G.handed(input, where); return why ? deny(why) : null }
    const w = { P, S, G, input, tool, given: input.tool_input ?? {}, session: input.session_id, now: where.now, where, s: S.store(where), cwd: input.cwd ?? '.' }
    w.root = S.rootOf(w.cwd) ?? S.rootOf(process.env.CLAUDE_PROJECT_DIR) ?? S.rootOf(fileURLToPath(import.meta.url))
    return start(w)
  } catch (e) {
    // kept if it can be, under the version it was to start, so that `state` shows it
    try {
      const v = /plan-orders[\\/](V-[0-9a-f]{8})\.md/.exec(JSON.stringify(input.tool_input))?.[1], at = { door: tool, session: input.session_id }
      S.store(where).plan([...(v ? [{ started: v, how: 'broke', walker: P.walkerOf(input.tool_input?.prompt)?.name, ...at }] : []), { broke: `${tool}: ${String(e?.message ?? e).slice(0, 200)}`, ...at }])
    } catch { /* not even that */ }
    return tell(UNCHECKED)
  }
}

/* ---------- what a branch brings, told after a command that saves ---------- */
const UNCOUNTED = 'NOT CHECKED: the plan check could not count the lines of code this branch brings. Nothing was refused or lost: run plan-gate.mjs risky, and say so in your report if it breaks too.'
const told = (input, words) => words.length ? { hookSpecificOutput: { hookEventName: input.hook_event_name, additionalContext: words.join('\n\n') } } : null
async function after(input, given) {
  const S = await import('../../raptor-port/scripts/ask-gate-store.mjs'), cwd = input.cwd ?? '.', s = S.store(given ?? S.realWhere()), out = []
  const of = (root) => ({ branch: S.branchOf(root), session: input.session_id, agent: input.agent_id ?? null }), was = (key, its) => s.plans().some((l) => l[key] && l.branch === its.branch && l.session === its.session && (l.agent ?? null) === its.agent)
  const ask = async (root) => {
    const { ahead } = await import('../../raptor-port/scripts/plan-gate-ahead.mjs'), name = `counted/${root.replace(/\W+/g, '-')}-${of(root).branch?.replace(/\W+/g, '-')}.json`
    return { name, git: await ahead(root, 'origin/main', 'HEAD', s.read(name)) }
  }
  // most saves are of the folder the chat stands in: git is asked about that one while the command is still being read
  const here = S.rootOf(cwd), early = here && !was('told', of(here)) ? ask(here) : null
  early?.catch(() => { /* said below, if it is this folder that was saved */ })
  const { steps, gitOf } = await import('./push-guard.mjs')
  // the folder this is asked from may be the one the command itself went into: a step's own folder is looked for from there, then this one taken
  const roots = [...new Set(steps(input.tool_input.command, cwd, input.tool_name, { there: existsSync }).flatMap((step) => { const g = gitOf(step); return g && SAVES.test(g.word) ? [S.rootOf(g.cwd) ?? S.rootOf(step.stood) ?? here] : [] }).filter(Boolean))]
  for (const root of roots) {
    const its = of(root)
    try {
      if (was('told', its)) continue
      const { name, git } = await (root === here && early ? early : ask(root)), C = await import('../../raptor-port/scripts/plan-gate-count.mjs'), P = await import('../../raptor-port/scripts/plan-gate-lib.mjs'), r = C.count(root, 'origin/main', 'HEAD', { own: true, brief: true, ask: git.ask })
      s.write(name, git.keep())
      if (r.open <= P.SMALL) continue
      s.plan([{ told: r.open, ...its }]); out.push([P.toldOf(r), ...r.plans.filter((x) => x.lines).map((x) => `Cleared: ${P.planLine(x)}`)].join('\n'))
    } catch (e) {
      try { if (was('uncounted', its)) continue; s.plan([{ uncounted: true, broke: `${input.hook_event_name}: ${String(e?.stderr || e?.message || e).slice(0, 200)}`, ...its }]) } catch { /* not even that */ }
      out.push(UNCOUNTED)
    }
  }
  // nothing is left running behind the answer
  await early?.catch(() => { /* it was not asked for */ })
  return told(input, out)
}

/* ---------- a walker's start ---------- */
const small = (w, p) => { try { return statSync(p).size < 2e6 ? w.S.readText(p) : null } catch { return null } }
/** The orders this call hands to somebody: { text, file, always }. `always`: a walk whatever it says. */
function ordersOf(w) {
  const { P, tool, given } = w
  if (HERE.test(tool) || CLOUD.test(tool)) return [{ text: String(given.prompt ?? ''), title: given.title ?? given.description }]
  if (tool === 'RemoteTrigger') {
    let body = given.body
    if (typeof body === 'string') try { body = JSON.parse(body) } catch { /* its words as they stand */ body = { content: body } }
    const text = P.cloudWords(body)
    // a task switched off, or set to another time, gives its walker nothing new
    return given.action === 'create' || (given.action === 'update' && text) ? [{ text, always: true }] : []
  }
  const got = P.handedIn(given.command, { cwd: w.S.rootOf(w.cwd) && w.cwd.replace(/\\/g, '/'), home: (process.env.USERPROFILE ?? process.env.HOME ?? '').replace(/\\/g, '/') })
  // a file that is not there yet, or named in a way this does not follow, leaves no *started* line: it is NOT CHECKED, not refused
  return got ? [...got.words.map((text) => ({ text })), ...got.files.flatMap((file) => { const text = small(w, file); return text === null ? [] : [{ text, file, always: /\/plan-orders\/V-[0-9a-f]{8}\.md$/.test(file) }] })] : []
}
/** One order: null where it is no walker's; { notwalk }; or { v, walker } with `no`, why it does not start. */
function judge(w, { text, title, file, always }) {
  const { P, S, G, tool } = w, cloud = tool === 'RemoteTrigger' || CLOUD.test(tool), own = P.seenAs(w.s.plans(), text), notwalk = P.notAWalk(text)
  if (notwalk) return { notwalk }
  if (P.checkerOf(text)) return null
  const s = P.walkerOf(text), at = (v, name) => { const state = P.standsOf(w.s.plans(), v); return { v, walker: name, by: state.by, ...(state.cleared ? {} : { no: 'Its order is not cleared', state: G.told(w, { name: `Its order (${name})`, v }, state) }) } }
  if (!s) {
    const named = !file && !always && !P.hasRole(text) ? P.firstFile(text) : null
    if (!always && !P.looksAWalker(text) && !(!P.hasRole(text) && P.namedWalker(title)) && !(named && P.looksAWalker(small(w, named)))) return null
    return file ? at(own, file.split('/').slice(-2).join('/')) : { v: own, no: tool === 'RemoteTrigger' ? 'A task in Claude\'s cloud is a walk, and this one does not start with the walker\'s sentence, or not with that alone' : 'It makes its helper a walker in words of its own' }
  }
  if (s.wrong) return { v: own, no: s.wrong }
  if (s.commit) {
    const got = G.committed(w.root, s.commit, s.path), here = `${s.commit.slice(0, 10)}:${s.path}`
    if (got.text === null) return { v: own, walker: s.name, no: `${here} is not there: this PC knows no such commit, or it holds no such file` }
    return got.pushed ? at(P.seenAs(w.s.plans(), got.text), s.name) : { v: own, walker: s.name, no: `${here} stands on no pushed branch, so the cloud cannot fetch it: push it first` }
  }
  if (cloud) return { v: own, walker: s.name, no: 'Claude\'s cloud cannot read a file of this PC: state <file> prints the words for a cloud task' }
  const v = /[\\/](V-[0-9a-f]{8})\.md$/.exec(s.copy)?.[1], kept = v && `${w.s.home}/plan-orders/${v}.md`
  if (!v || S.pathKey(s.copy) !== S.pathKey(kept)) return { v: own, walker: s.name, no: `It names ${s.copy}, which is no saved copy: that file may change under its walker. state <file> prints the words with the copy` }
  const text2 = S.readText(kept)
  if (text2 === null || P.versionOf(text2) !== v) return { v, walker: s.name, no: `The saved copy ${s.copy} is ${text2 === null ? 'not there' : 'changed'}: state <file> writes it anew` }
  return at(v, s.name)
}
/** His own typed words, read only when something is about to be refused. */
const hisWord = (w, lines, key) => w.P.letBy(w.S.his(w.S.chatLog({ projects: w.where.projects, session: w.session, transcript: w.input.transcript_path })), lines, key, w.session, w.now)
function start(w) {
  const all = ordersOf(w).map((o) => judge(w, o)).filter(Boolean), at = { door: w.tool, session: w.session, ...(w.input.agent_id ? { agent: w.input.agent_id } : {}) }
  if (!all.length) return null
  const lines = w.s.plans(), bad = all.filter((x) => x.no && !(x.his = hisWord(w, lines, x.v)))
  if (bad.length) {
    w.s.plan(bad.map((x) => ({ refused: x.v, why: x.no.slice(0, 200), ...at })))
    return deny(w.P.notStarted(bad[0].no, bad.flatMap((x) => x.state ?? [])))
  }
  w.s.plan(all.map((x) => x.notwalk ? { notwalk: x.notwalk, ...at } : { started: x.v, walker: x.walker, how: x.his ? 'his word' : 'cleared', ...(x.his ? {} : { by: x.by }), ...at }))
  return all.some((x) => x.his) ? tell('NOT CHECKED: this walk starts on his own word, its order not cleared. Say so in its `Walk:` line.') : null
}

// Run by the app, not brought in by a test: the whole path is compared, links followed, and on Windows whatever its letter case.
const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  try { const out = await answer(JSON.parse(readFileSync(0, 'utf8'))); if (out) process.stdout.write(JSON.stringify(out)) } catch { /* unreadable input goes through */ }
}
