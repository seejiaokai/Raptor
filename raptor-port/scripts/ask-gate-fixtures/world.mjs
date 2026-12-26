// A pretend PC for the ask gate's tests ([ASK-GATE], his D4568, D4573): a project folder, the gate's store, a chat's log and
// its helpers' logs, all in one throwaway folder. Nothing here reads or writes the real ones.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, appendFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { askHelper } from '../ask-gate-lib.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const fixture = (name) => readFileSync(join(HERE, name), 'utf8').replace(/\r\n/g, '\n')
export const NOW = Date.parse('2026-12-25T08:00:00Z'), MIN = 60e3, SESSION = 'sess-594'

/** `more`: a further file of rulings, for the tests of one job. */
export function world({ more } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'askgate-')).replace(/\\/g, '/')
  const put = (p, t) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, t); return p }
  const w = { dir, app: `${dir}/app`, home: `${dir}/store`, projects: `${dir}/projects`, now: NOW, put }
  put(`${w.app}/raptor-port/docs/cannot-happen-today.md`, fixture('list.md'))
  put(`${w.app}/.claude/decisions-full/here.md`, '| D9001 | 25 Dec 26 | *"put the kettle on before the brief"* | **A row this folder alone holds, not committed yet: the kettle goes on before every brief.** | a page |\n')
  put(`${w.app}/.claude/rules/decisions/here.md`, '# Here\n\n## The kettle\n- The kettle goes on before every brief [D9001].\n- Once the kettle is built, build the teapot [D9001].\n')
  put(`${w.app}/OUTSTANDING.md`, '# Outstanding\n\n**His order, as it stands:**\n- **First:** the checker.\n- **Then:** the multi-squadron build.\n\n**Schedule**\n- a line of the list\n\n### [KETTLE-JOB] The kettle and its brief — OPEN\n\nPut the kettle on.\n')
  // D4343 stands in some branch's archive with his same words: not in force
  const units = [...JSON.parse(fixture('list.json')), ...(more ? JSON.parse(fixture(more)) : [])], gone = units.filter((u) => u.kind === 'ruling' && u.id === 'D4343').map((u) => u.body.replace('| **', '| **— REPLACED.** **'))
  put(`${w.home}/list-app.json`, JSON.stringify({ at: NOW - MIN, branches: 194, deadRows: { D4343: gone }, units }))
  const log = `${w.projects}/p/${SESSION}.jsonl`
  put(log, '')
  const stamp = (ago) => new Date(w.now - ago * MIN).toISOString()
  /** a line of the chat's log; his own typed line unless told otherwise */
  w.log = (entry, ago = 5) => appendFileSync(log, JSON.stringify({ timestamp: stamp(ago), sessionId: SESSION, ...entry }) + '\n')
  w.he = (text, ago) => w.log({ type: 'user', origin: { kind: 'human' }, message: { role: 'user', content: text } }, ago)
  w.where = { home: w.home, projects: w.projects, get now() { return w.now }, session: SESSION, cwd: w.app, refresh: false }
  w.input = (tool_name, tool_input, more = {}) => ({ hook_event_name: 'PreToolUse', session_id: SESSION, transcript_path: log, cwd: w.app, tool_name, tool_input, ...more })
  /** A helper set to work now: its log opens with its first instruction, or takes one message more from its chat; `order`, the mark of the
   *  checker's order that names, or `words`, all of it; `read`, the marks of the orders it then opens, that one unless told otherwise, as
   *  the Read tool hands a file over; `wrote`, files it writes with the file tools; `type`, its kind. */
  w.helper = (id, { wrote = [], session = SESSION, order = null, words = null, read = order ? [order] : [], type = 'general-purpose' } = {}) => {
    const p = `${w.projects}/p/${session}/subagents/agent-${id}.jsonl`, on = existsSync(p), at = new Date(w.now).toISOString()
    mkdirSync(dirname(p), { recursive: true })
    const lines = [{ type: 'user', ...(on ? { isMeta: true, origin: { kind: 'coordinator' } } : {}), message: { role: 'user', content: on ? 'The coordinator sent a message while you were working: go on.' : words ?? (order ? askHelper(`${w.home}/orders/${order}.md`) : 'Your order: draw the page.') } }, ...(on ? [] : [{ type: 'user', isMeta: true, message: { role: 'user', content: '<system-reminder>Your final report is delivered through SubagentHandback</system-reminder>' } }]),
      ...read.map((m, i) => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: `r${i}`, content: `     1\t# Check one page before he sees it (version ${m})\n     2\t\n     3\tHe is the owner` }] } })),
      ...wrote.map((file_path, i) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', id: `t${i}`, name: 'Write', input: { file_path, content: 'x' } }] } }))]
    if (!on) writeFileSync(p.replace('.jsonl', '.meta.json'), JSON.stringify({ agentType: type, description: 'a helper' }))
    appendFileSync(p, lines.map((l) => JSON.stringify({ timestamp: at, isSidechain: true, agentId: id, ...l }) + '\n').join(''))
  }
  /** Its report, handed back by the door the guard reads: what the guard refuses it for, or null. `FINDS: none` is added. */
  w.back = async (answer, id, message) => (await answer(w.input('SubagentHandback', { message: `${message}\nFINDS: none` }, { agent_id: id, agent_type: 'general-purpose' }), w.where))?.hookSpecificOutput?.permissionDecisionReason ?? null
  /** For the tests of what comes before it: a page stopped only for want of a second helper (D4599) is cleared by a fresh one, as a chat
   *  would have it done, and sent again. `send` gives what the hook answers. The clearance's own tests: ask-gate-clear.test.mjs. */
  let fresh = 0
  w.cleared = async (answer, send) => {
    const o = await send(), why = o?.hookSpecificOutput?.permissionDecisionReason ?? '', mark = /not sent yet\. Its list is whole; no second helper[\s\S]*`CLEARS (P-[0-9a-f]{8})`/.exec(why)?.[1]
    if (!mark) return o
    const id = `afe${String(fresh++).padStart(14, '0')}`, ids = readFileSync(`${w.home}/orders/${mark}.md`, 'utf8').match(/\bD\d+\b/g) ?? []
    w.now += 1; w.helper(id, { order: mark }); const no = await w.back(answer, id, `${[...new Set(ids)].join(', ')}: each held against the page, each mark true\nCLEARS ${mark}`)
    if (no) throw new Error(`the helper's report was refused: ${no}`)
    return send()
  }
  w.lanes = () => { try { return readdirSync(w.home).filter((n) => /^log-/.test(n)).flatMap((n) => readFileSync(`${w.home}/${n}`, 'utf8').trim().split('\n').map((l) => JSON.parse(l))) } catch { return [] } }
  w.end = () => rmSync(dir, { recursive: true, force: true })
  return w
}
