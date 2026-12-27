#!/usr/bin/env node
// PreToolUse hook — [PLAN-GATE], his D4642 (27 Dec 26). That day three correct behaviours came back to him as faults, because the
// walk's order expected something else and nobody but its writer had held it against his rulings. So:
//  1. EVERY START SAYS WHAT IT IS: a helper or a chat here, a task in Claude's cloud, Astra by `codex exec`. No walk: `Not a walk: <what it is>` on its
//     first line, kept with its chat. A walk: the program's one sentence alone, on a saved copy (or a pushed commit) of an order that a fresh helper
//     has CLEARED in that very version, for the branch this folder is on. Nothing is guessed from a start's own words.
//  2. A CHECKER'S REPORT is read as it is handed back, and sent back once with what it lacks.
//  3. A BRANCH THAT BRINGS OVER 40 LINES OF CODE under no cleared plan: its chat is told at its next commit, merge or push, once, and its helpers
//     once. Nothing is refused here: docs-guard on GitHub keeps such work out of main, and a command that saves is never refused at all.
// It stands against haste, not bad faith. ANY ERROR lets the call through, says NOT CHECKED to the caller and is kept: it must never be what
// stops all work, and never a quiet pass, for a walk with no *started* line in `state` is NOT CHECKED.
// The rules: raptor-port/scripts/plan-gate-lib.mjs, what counts as code among them; the commands and `handed`: plan-gate.mjs there. The
// design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md. Tests: node --test .claude/hooks/plan-gate.test.mjs
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SHELLS = /^(?:Bash|PowerShell)$/, HERE = /^(?:Agent|mcp__ccd_session__start_session|mcp__scheduled-tasks__create_scheduled_task)$/, CLOUD = /^mcp__claude-code-remote__create_(?:session|trigger)$/
const deny = (why) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: why } })
const tell = (words) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: words } })
const UNCHECKED = 'NOT CHECKED: the plan check broke at this start. The call went on all the same: say so in your report.'
/** Most calls are none of its business: they are let go before anything else of the program is loaded. */
const quiet = ({ tool_name: tool = '', tool_input: i } = {}) => SHELLS.test(tool) ? !/codex|\.sh\b|\.ps1\b/i.test(i?.command ?? '') : tool !== 'RemoteTrigger' && tool !== 'SubagentHandback' && !HERE.test(tool) && !CLOUD.test(tool)

const SAVES = /^(?:commit|cherry-pick|am|merge|push|revert)$/, NAMES_ONE = /\bgit\b[^]*\b(?:commit|cherry-pick|am|merge|push|revert)\b/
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
    return await start(w)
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
  const at = '../../raptor-port/scripts/', S = await import(`${at}ask-gate-store.mjs`), cwd = input.cwd ?? '.', s = S.store(given ?? S.realWhere()), out = []
  const { steps, gitOf } = await import('./push-guard.mjs'), here = S.rootOf(cwd)
  // the folder this is asked from may be the one the command itself went into: a step's own folder is looked for from there, then this one taken
  const roots = [...new Set(steps(input.tool_input.command, cwd, input.tool_name, { there: existsSync }).flatMap((step) => { const g = gitOf(step); return g && SAVES.test(g.word) ? [S.rootOf(g.cwd) ?? S.rootOf(step.stood) ?? here] : [] }).filter(Boolean))]
  for (const root of roots) {
    const its = { branch: S.branchOf(root), session: input.session_id, by: input.agent_id ? 'helper' : 'chat' }, was = (key) => s.plans().some((l) => l[key] && l.branch === its.branch && l.session === its.session && l.by === its.by)
    try {
      if (was('told')) continue
      const C = await import(`${at}plan-gate-count.mjs`), P = await import(`${at}plan-gate-lib.mjs`), r = C.count(root, 'origin/main', 'HEAD', { line: given?.line })
      if (r.open <= P.SMALL && !r.line) continue
      s.plan([{ told: r.open || true, ...its }]); out.push(r.line ? P.NOT_COUNTED : [P.toldOf(r), ...r.slips.filter((x) => x.v && x.lines).map((x) => `Cleared: ${P.planLine(x)}`)].join('\n'))
    } catch (e) {
      try { if (was('uncounted')) continue; s.plan([{ uncounted: true, broke: `${input.hook_event_name}: ${String(e?.message ?? e).slice(0, 200)}`, ...its }]) } catch { /* not even that */ }
      out.push(UNCOUNTED)
    }
  }
  return told(input, out)
}

/* ---------- a start ---------- */
const isAstra = ({ w }) => { const i = w.findIndex((x) => /(?:^|[\\/])codex(?:\.(?:exe|cmd|ps1|js))?$/i.test(x)); return i >= 0 && w.slice(i + 1).includes('exec') }
/** The script file a step runs, one level deep: { text, cwd, tool }; null where it runs none, or one that cannot be read. */
function scriptOf({ w, cwd }) {
  const i = w.findIndex((x) => !/^\w+=/.test(x)), own = w[i] ?? '', is = /\.(?:sh|ps1)$/i, at = is.test(own) ? own : /(?:^|[\\/])(?:bash|sh|powershell|pwsh)(?:\.exe)?$/i.test(own) ? w.slice(i + 1).find((x) => is.test(x)) : null
  try { const p = resolve(cwd ?? '.', at.replace(/^\/([a-z])\//i, '$1:/')); return statSync(p).size < 2e5 ? { text: readFileSync(p, 'utf8'), cwd, tool: /ps1$/i.test(p) ? 'PowerShell' : 'Bash' } : null } catch { return null }
}
/** What a command says of the Astra it starts: { notwalk, marks, saves }, `marks` the versions it names; null where it starts none. */
async function astraOf({ P, tool, given, cwd }) {
  const { steps, gitOf } = await import('./push-guard.mjs'), read = (text, at, by) => steps(text, at, by, { there: existsSync }), own = read(given.command, cwd, tool)
  const files = own.map(scriptOf).filter(Boolean), all = [...own, ...files.flatMap((f) => read(f.text, f.cwd, f.tool))]
  if (!all.some(isAstra)) return null
  const text = [given.command, ...files.map((f) => f.text)].join('\n')
  return { notwalk: P.notAWalk(text, true), marks: [...new Set(text.match(/\bV-[0-9a-f]{8}\b/g) ?? [])], saves: all.some((s) => SAVES.test(gitOf(s)?.word ?? '')) }
}
/** The words a call sets somebody to work with, or null where it sets nobody. */
function wordsOf({ P, tool, given }) {
  if (tool !== 'RemoteTrigger') return String(given.prompt ?? '').trim() ? given.prompt : null
  let body = given.body
  if (typeof body === 'string') try { body = JSON.parse(body) } catch { /* its words as they stand */ body = { content: body } }
  // a task switched off, or set to another time, gives its walker nothing new
  return given.action === 'create' ? P.cloudWords(body) : given.action === 'update' ? P.cloudWords(body) || null : null
}
/** Where an order stands that a walker is to start on: { v, walker, by }, with `no`, why it does not start; `open`, the line for him, where it is only not cleared, and `is`, what that line stands for: told of an order that
 *  nobody has checked, he has not let by the one a checker holds. */
function standing(w, v, name) {
  const lines = w.s.plans(), state = w.P.standsOf(lines, v), its = lines.findLast((l) => l.seen === v)?.name ?? `${name}`
  return { v, walker: name, by: state.by, ...(state.cleared ? {} : { no: 'Its order is not cleared', is: state.standing.length ? `${v} held` : v, open: w.P.askWalk(its, state.standing.length > 0, w.now), state: w.G.told(w, { name: `Its order (${name})`, v }, state) }) }
}
/** The same of a saved copy, by its mark: what stands in it now is what counts. */
function saved(w, v, name) {
  const { P, S } = w, at = `${w.s.home}/plan-orders/${v}.md`, text = S.readText(at), copy = P.readCopy(text), is = (no) => ({ v, walker: name, no })
  if (copy?.v !== v) return is(`The saved copy ${at} is ${text === null ? 'not there' : 'changed'}: state <file> writes it anew`)
  const { wrong } = P.onBranch(text, w.branch)
  return wrong ? is(wrong) : standing(w, v, name)
}
/** One start by the program's sentence. */
function walk(w, s) {
  const { P, S, G } = w, is = (no) => ({ v: null, walker: s.name, no }), cloud = w.tool === 'RemoteTrigger' || CLOUD.test(w.tool)
  if (s.wrong) return is(s.wrong)
  if (s.commit) {
    const got = G.committed(w.root, s.commit, s.path), here = `${s.commit.slice(0, 10)}:${s.path}`
    if (got.text === null) return is(`${here} is not there: this PC knows no such commit, or it holds no such file`)
    const { wrong, v } = P.onBranch(got.text, w.branch)
    return wrong ? is(wrong) : got.pushed ? standing(w, v, s.name) : is(`${here} stands on no pushed branch, so the cloud cannot fetch it: push it first`)
  }
  if (cloud) return is('Claude\'s cloud cannot read a file of this PC: state <file> prints the words for a cloud task')
  const v = /[\\/](V-[0-9a-f]{8})\.md$/.exec(s.copy)?.[1]
  return v && S.pathKey(s.copy) === S.pathKey(`${w.s.home}/plan-orders/${v}.md`) ? saved(w, v, s.name) : is(`It names ${s.copy}, which is no saved copy: that file may change under its walker. state <file> prints the words with the copy`)
}
async function start(w) {
  const { P, S, tool } = w, at = { door: tool, session: w.session, ...(w.input.agent_id ? { agent: w.input.agent_id } : {}) }
  w.branch = S.branchOf(w.root) ?? 'none'
  const shell = SHELLS.test(tool), astra = shell ? await astraOf(w) : null, text = shell ? null : wordsOf(w)
  if (shell ? !astra : text === null) return null
  if (text && (P.checkerOf(text) || (await import('../../raptor-port/scripts/ask-gate-lib.mjs')).reviewerOf(text))) return null
  const s = text === null ? null : P.walkerOf(text), notwalk = astra ? astra.notwalk : P.notAWalk(text)
  if (notwalk) { w.s.plan([{ notwalk, ...at }]); return null }
  const all = astra ? astra.marks.map((v) => saved(w, v, 'Astra')) : s ? [walk(w, s)] : []
  if (!all.length) {
    w.s.plan([{ unsaid: String(text ?? w.given.command).trim().slice(0, 80), ...at }])
    return astra?.saves ? tell(`${BESIDE} It does not say what it is: "# Not a walk: <what it is>" behind it, if it is none.`) : deny(P.UNSAID)
  }
  // his own typed words, read only when something is about to be refused, and only for what stands unchanged
  const bad = all.filter((x) => x.no), his = bad.some((x) => x.open) ? P.letBy(S.answered(S.chatLog({ projects: w.where.projects, session: w.session, transcript: w.input.transcript_path })), w.s.plans(), w.session, w.now) : []
  for (const x of bad) x.how = x.open && his.some(({ line }) => line.for === x.is) ? 'his word' : astra?.saves ? 'beside a save' : null
  const no = bad.filter((x) => !x.how)
  if (no.length) {
    w.s.plan(no.map((x) => ({ refused: x.v ?? 'no version', why: x.no.slice(0, 200), ...(x.open ? { ask: x.open, for: x.is } : {}), ...at })))
    return deny(P.notStarted(no[0].no, no.flatMap((x) => x.state ?? []), no.flatMap((x) => x.open ?? [])))
  }
  w.s.plan(all.map((x) => ({ started: x.v, walker: x.walker, how: x.how ?? 'cleared', ...(x.how ? {} : { by: x.by }), ...at })))
  return bad.some((x) => x.how === 'beside a save') ? tell(`${BESIDE} ${bad[0].no}.`) : bad.length ? tell('NOT CHECKED: this walk starts on his own word, its order not cleared. Say so in its `Walk:` line.') : null
}
const BESIDE = 'NOT CHECKED: this command saves, so it was not refused, and Astra started with it. Say so in your report.'

// Run by the app, not brought in by a test: the whole path is compared, links followed, and on Windows whatever its letter case.
const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  try { const out = await answer(JSON.parse(readFileSync(0, 'utf8'))); if (out) process.stdout.write(JSON.stringify(out)) } catch { /* unreadable input goes through */ }
}
