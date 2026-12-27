// What the plan check's two test files share ([PLAN-GATE], his D4643): the rulings that three wrong answers of 27 Dec 26 went against, a plan
// that names some of them, and a checker at work in the pretend PC of world.mjs.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import * as P from '../plan-gate-lib.mjs'
import * as S from '../ask-gate-store.mjs'
import { handed, run } from '../plan-gate.mjs'
import { world, SESSION } from './world.mjs'

const row = (id, meaning, his = '*"yes to all"*') => `| ${id} | 26 Dec 26 | ${his} | ${meaning} | a page |`
export const ROWS = {
  D4590: row('D4590', '**Changes can be undone on one squadron at a time. A real new change on a squadron ends Redo there, for every kind of change.** Narrows D4248.'),
  D4248: row('D4248', '**— NARROWED 26 Dec 26 BY D4590: an ended change is no longer one the grey arrow points to.** **For steps elsewhere the grey arrow names the last squadron he changed: “Pick 149 to redo what you undid there.”, with “Nothing to redo.” when none is left.**'),
  D3413: row('D3413', '**— NARROWED BY D3442: the seventeen readings.** **"Discard what you typed?" also asks at an Undo or Redo that would close the form; the Input window asks at one change.**'),
  D3442: row('D3442', '**Discard at an Undo closes only what that Undo would close; search boxes never count.**'),
}
export const PLAN = ['# Walk order W1', '', 'You are one walker of a live walk. All is demo data.', '', '## The world', 'PICK 149: the picker at the top left, then 149.', '',
  '## Your scenarios', '', '**11. A new change ends Redo there** · Saber', '- Presses: PICK 149, a note, Undo it. PICK 142, a note, Undo, another note. REST on Redo.', '- EXPECTED (D4590): grey, "Nothing to redo."', '',
  '**15. Typed words in the way** · Saber', '- Presses: "+ Input", a remark. Press Undo.', '- EXPECTED: the question stands (D3413).', ''].join('\n')

/** The pretend PC with those rulings in it, and a plan's folder. */
export function planWorld() {
  const w = world()
  w.put(`${w.app}/.claude/decisions-full/undo.md`, Object.values(ROWS).join('\n') + '\n')
  w.put(`${w.app}/.claude/rules/decisions/undo.md`, '# Undo\n\n## Redo\n- A new change on a squadron ends what could be redone on that one squadron, and nowhere else [D4590].\n')
  w.file = (name, text) => w.put(`${w.dir}/orders/${name}`, text)
  w.plans = () => S.store(w.where).plans()
  /** What the chat says to him, `ago` minutes since, as its log keeps it. */
  w.chat = (text, ago) => w.log({ type: 'assistant', message: { id: `m${text.length}-${w.now}`, role: 'assistant', content: [{ type: 'text', text }] } }, ago)
  return w
}
/** The pretend project as a real one, on a branch of its own: `main` as origin has it holds five lines in each of three files, and the
 *  count's own script, four days since. `save(files)` commits them, `on(branch, from)` changes the branch. */
export const PERMS = 'raptor-port/src/state/perms.ts', many = (n, x = 'x') => Array.from({ length: n }, (_, i) => `${x}${i}`).join('\n') + '\n'
export function projectOf(w, branch = 'claude/rights') {
  const git = (...a) => execFileSync('git', ['-C', w.app, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_COMMITTER_DATE: `${Math.round(w.now / 1000) - 4 * 86400} +0000` } }).trim()
  const save = (files) => { for (const [p, t] of Object.entries(files)) { w.put(`${w.app}/${p}`, t); git('add', '-f', p) } git('commit', '-qm', 'x', '--allow-empty'); return git('rev-parse', 'HEAD') }
  git('init', '-q', '-b', 'main'); git('add', '-f', '.'); save({ [PERMS]: many(5, 'old'), 'raptor-port/src/state/store.ts': many(5, 'old'), 'raptor-port/src/leavewar/state/store.ts': many(5, 'old'), 'raptor-port/scripts/plan-gate-count.mjs': 'the step\n' })
  const live = () => git('update-ref', 'refs/remotes/origin/main', 'main')
  live(); git('checkout', '-qb', branch)
  return { git, save, live, on: (b, from) => git('checkout', '-q', ...(from ? ['-b', b, from] : [b])) }
}
export const go = async (w, ...argv) => { const r = await run(argv, w.where); assert.equal(r.code, 0, r.out); return r.out }
export const startOf = (out) => [...out.matchAll(/"(You check an order[^"]*)"/g)].map((m) => m[1]), orderFile = (start) => /file (\S+): read/.exec(start)[1]
/** A checker at work: its log opens with its first instruction, then holds what it read, as the Read tool hands a file over; or it reads on. */
export const works = (w, id, start, { shows = ['first', 'last'], wrote = [], type = 'general-purpose', session = SESSION } = {}) => {
  const p = `${w.projects}/p/${session}/subagents/agent-${id}.jsonl`, all = P.checkerOf(start) ? readFileSync(orderFile(start), 'utf8').split('\n') : []
  const pages = [...(shows.includes('first') ? [all.slice(0, 5)] : []), ...(shows.includes('last') ? [all.slice(-5)] : [])]
  const lines = [{ type: 'user', message: { role: 'user', content: start } }, ...pages.map((ls, i) => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: `r${i}`, content: ls.map((l, n) => `${n + 1}\t${l}`).join('\n') }] } })),
    ...wrote.map((file_path) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', id: 'w', name: 'Edit', input: { file_path } }] } }))]
  mkdirSync(dirname(p), { recursive: true }); writeFileSync(p.replace('.jsonl', '.meta.json'), JSON.stringify({ agentType: type })); appendFileSync(p, lines.map((l) => JSON.stringify(l) + '\n').join(''))
}
/** Its report, seen by no guard: its log ends with those words, as its last ones, or as a hand-back by the tool (`tool`, that call's id). */
let turns = 0
export const ends = (w, id, lines, { tool = null, session = SESSION } = {}) => {
  const content = tool ? [{ type: 'tool_use', id: tool, name: 'SubagentHandback', input: { message: lines.join('\n') } }] : [{ type: 'text', text: lines.join('\n') }]
  appendFileSync(`${w.projects}/p/${session}/subagents/agent-${id}.jsonl`, JSON.stringify({ type: 'assistant', agentId: id, message: { id: `msg-${turns++}`, role: 'assistant', content, stop_reason: tool ? 'tool_use' : 'end_turn' } }) + '\n')
}
/** Its report as the app makes it: the call stands in its own log, where it has one, and the guard hears that very call. */
export const back = (w, id, ...lines) => { const tool = `toolu_${turns++}`; if (existsSync(`${w.projects}/p/${SESSION}/subagents/agent-${id}.jsonl`)) ends(w, id, lines, { tool }); return handed(w.input('SubagentHandback', { message: lines.join('\n') }, { agent_id: id, tool_use_id: tool }), w.where) }
/** A whole report on the plan of these tests: what each part owes, by the order itself. */
const WORDS = { D4590: 'AGREES D4590 "A real new change on a squadron ends Redo there": step 1', D4248: 'APART D4248: it speaks of steps on the other squadron', D3413: 'AGREES D3413 "the Input window asks at one change": step 1', D3442: 'APART D3442: no search box stands open here' }
export const linesFor = (w, mark) => Object.entries(w.plans().findLast((l) => l.order === mark && l.owed).owed).flatMap(([u, ds]) => ds.map((d) => `${u} ${WORDS[d]}`))
export const clears = (w, id, start, ...more) => { const mark = P.checkerOf(start), o = w.plans().findLast((l) => l.order === mark && l.owed); works(w, id, start); return back(w, id, ...linesFor(w, mark), ...more, ...o.files.map((f) => `CLEARS ${f.v}`), 'FINDS: none') }
