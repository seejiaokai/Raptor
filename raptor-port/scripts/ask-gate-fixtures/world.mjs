// A pretend PC for the ask gate's tests ([ASK-GATE], his D4568, D4570): a project folder, the gate's store, a chat's log and
// its helpers' logs, all in one throwaway folder. Nothing here reads or writes the real ones.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, appendFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
export const fixture = (name) => readFileSync(join(HERE, name), 'utf8').replace(/\r\n/g, '\n')
export const NOW = Date.parse('2026-12-25T08:00:00Z'), MIN = 60e3, SESSION = 'sess-594'

export function world() {
  const dir = mkdtempSync(join(tmpdir(), 'askgate-')).replace(/\\/g, '/')
  const put = (p, t) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, t); return p }
  const w = { dir, app: `${dir}/app`, home: `${dir}/store`, projects: `${dir}/projects`, now: NOW, put }
  put(`${w.app}/raptor-port/docs/cannot-happen-today.md`, fixture('list.md'))
  put(`${w.app}/.claude/decisions-full/here.md`, '| D9001 | 25 Dec 26 | *"put the kettle on before the brief"* | **A row this folder alone holds, not committed yet: the kettle goes on before every brief.** | a page |\n')
  put(`${w.app}/.claude/rules/decisions/here.md`, '# Here\n\n## The kettle\n- The kettle goes on before every brief [D9001].\n- Once the kettle is built, build the teapot [D9001].\n')
  put(`${w.app}/OUTSTANDING.md`, '# Outstanding\n\n**His order, as it stands:**\n- **First:** the checker.\n- **Then:** the multi-squadron build.\n\n**Schedule**\n- a line of the list\n\n### [KETTLE-JOB] The kettle and its brief — OPEN\n\nPut the kettle on.\n')
  put(`${w.home}/list-app.json`, JSON.stringify({ at: NOW - MIN, branches: 925, dead: ['D4343'], units: JSON.parse(fixture('list.json')) }))
  const log = `${w.projects}/p/${SESSION}.jsonl`
  put(log, '')
  const stamp = (ago) => new Date(w.now - ago * MIN).toISOString()
  /** a line of the chat's log; his own typed line unless told otherwise */
  w.log = (entry, ago = 5) => appendFileSync(log, JSON.stringify({ timestamp: stamp(ago), sessionId: SESSION, ...entry }) + '\n')
  w.he = (text, ago) => w.log({ type: 'user', origin: { kind: 'human' }, message: { role: 'user', content: text } }, ago)
  w.uses = (name, input, ago) => w.log({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name, input }] } }, ago)
  /** a helper of this chat: its own log, with its first message and, once given, its report */
  w.helper = (id, first, { type = 'general-purpose', report, session = SESSION } = {}) => {
    const p = `${w.projects}/p/${session}/subagents/agent-${id}`
    put(`${p}.meta.json`, JSON.stringify({ agentType: type }))
    put(`${p}.jsonl`, JSON.stringify({ type: 'user', timestamp: stamp(4), message: { role: 'user', content: first } }) + '\n')
    if (report) w.back(id, report)
  }
  w.back = (id, message) => appendFileSync(`${w.projects}/p/${SESSION}/subagents/agent-${id}.jsonl`, JSON.stringify({ type: 'assistant', timestamp: stamp(1), message: { content: [{ type: 'tool_use', name: 'SubagentHandback', input: { message } }] } }) + '\n')
  w.where = { home: w.home, projects: w.projects, get now() { return w.now }, session: SESSION, cwd: w.app, wait: 0, refresh: false }
  w.input = (tool_name, tool_input, more = {}) => ({ hook_event_name: 'PreToolUse', session_id: SESSION, transcript_path: log, cwd: w.app, tool_name, tool_input, ...more })
  w.lanes = () => { try { return readFileSync(`${w.home}/log.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) } catch { return [] } }
  w.end = () => rmSync(dir, { recursive: true, force: true })
  return w
}
