#!/usr/bin/env node
// PreToolUse and SubagentStart hook — [ASK-GATE], his D4568 (25 Dec 26: "I want u to create maybe something like a checker or a
// test, so that this is never missed out ever again") and D4570 (the small start). That day seven things reached him that he had
// already settled, or that nobody can meet in the app today, with the rule "look it up first" loaded in every chat. So the
// guard refuses, and its refusal carries what he should have been shown:
//  1. A QUESTION TO HIM on a page, a card or in the next-step box, until a fresh judge has said that only he can answer it
//     (R1, R2; R3 an edit to a page's question). "Merge live?", handing off and "have you done it?" pass, and so do answers
//     that point at a page judged today.
//  2. AN ORDER TO DRAW for him, once: his nearest rulings and his order of work first (R6).
//  3. A HELPER'S REPORT without the form that says who can meet each fault today, once (R4). Only its shape is read.
//  4. AN ORDER THAT CARRIES ON a find so sorted as "not today" or "ruled, not built", until it says what it does about it (R5).
// The box that passes hands the chat such finds just before its closing message, and every helper starts with the list of
// what nobody can do today. A question typed in a reply is not stopped: it is counted (`ask-gate.mjs score`).
// Only the main chat is held, a helper by its report alone. ANY ERROR, missing file or time-out lets the call through, logged
// `open`: it must never be what stops work. It never fetches or builds the list of rulings, it starts that behind itself.
// The rules: raptor-port/scripts/ask-gate-lib.mjs; its store (~/.claude/ask-gate) and the logs: ask-gate-store.mjs there. The
// design, with what it does not catch: raptor-port/docs/superpowers/plans/2026-12-25-ask-gate-design.md.
// Tests: `node --test .claude/hooks/ask-gate.test.mjs`.
import { readFileSync, statSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
// by this file's own place: the hook runs from the main folder, whatever folder the chat works in
import * as L from '../../raptor-port/scripts/ask-gate-lib.mjs'
import * as S from '../../raptor-port/scripts/ask-gate-store.mjs'

const BOX = 'mcp__ccd_turn__wrap_up', PAGES = 'mcp__claude-artifacts__'
const DOORS = new Set([BOX, 'AskUserQuestion', 'SendUserFile', PAGES + 'publish_files', PAGES + 'publish_version', PAGES + 'edit_version', 'Agent', 'SendMessage', 'SubagentHandback'])
const deny = (why) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: why } })
const tell = (event, words) => ({ hookSpecificOutput: { hookEventName: event, additionalContext: words } })
const small = (max) => (p) => { try { return statSync(p).size <= max ? S.readText(p) : null } catch { return null } }

/** What the guard says to one call: the hook's output, or null for a call that goes through untouched. */
export async function answer(input, where = S.realWhere()) {
  const event = input?.hook_event_name, tool = input?.tool_name, session = input?.session_id
  if (event !== 'SubagentStart' && !DOORS.has(tool)) return null
  // a helper's own questions and orders are its chat's to answer for: only its report is read
  if (event !== 'SubagentStart' && input.agent_id && tool !== 'SubagentHandback') return null
  const s = S.store(where)
  try {
    const root = S.rootOf(input.cwd) ?? S.rootOf(process.env.CLAUDE_PROJECT_DIR) ?? S.rootOf(fileURLToPath(import.meta.url))
    const w = { ...where, input, session, root, s, given: input.tool_input ?? {}, log: S.chatLog({ projects: where.projects, session, transcript: input.transcript_path }), chat: s.chat(session) }
    if (event === 'SubagentStart') return tell('SubagentStart', L.startWords(S.todayList(root)))
    const r = tool === 'SubagentHandback' ? report(w) : tool === 'Agent' || tool === 'SendMessage' ? order(w, tool) : tool === BOX ? box(w) : tool === 'AskUserQuestion' ? card(w) : page(w, tool)
    s.log({ session, door: tool, lane: r.lane, ...(r.case ? { case: r.case } : {}), ...(r.rule ? { rule: r.rule } : {}), ...(r.named ? { named: r.named } : {}) })
    return r.deny ? deny(r.deny) : r.context ? tell('PreToolUse', r.context) : null
  } catch (e) {
    try { s.log({ session, door: tool ?? event, lane: 'open', why: String(e?.message ?? e).slice(0, 200) }) } catch { /* not even that */ }
    return null
  }
}

/* ---------- 1. a question to him ---------- */
/** The look: his rulings nearest these words, his order of work, the helpers' lines, his last words. */
function look(w, words) {
  S.refreshBehind(w.s, w.root, w.now, w.where?.refresh ?? w.refresh)
  return S.near({ ...w, r: S.rulings({ s: w.s, root: w.root, now: w.now }), list: S.todayList(w.root), words })
}
const passed = (w, ask, more = {}) => { w.chat.passed = [...w.chat.passed.filter((p) => w.now - p.at < L.DAY), { at: w.now, ask, ...more }]; w.s.saveChat(w.session, w.chat) }
/** Which way these parts go: { lane, case } when nothing stops them, or a refusal. */
function lane(w, parts, tool) {
  if (!parts.length) return { lane: 'free' }
  const cases = w.s.cases(w.session)
  let by = null
  const how = parts.map((p) => {
    if (L.pointer(p.ask, w.chat.passed, w.now)) return 'pointer'
    if (L.quick(p.ask)) return 'quick'
    const r = L.sealOf(p, cases, w.now)
    if (r.case) by = r.case.id
    return r.ok ? 'sealed' : r.no ? { no: r.no, id: r.case.id } : null
  })
  const no = how.find((h) => h?.no)
  if (no) return { lane: 'refused', rule: 'R2', case: no.id, deny: L.R2(no) }
  const left = parts.filter((_, i) => !how[i])
  if (left.length) {
    // the same words refused again keep their number, so that a case made for them is found
    const id = S.hash(w.session + parts.map((p) => p.text).join('\n')).slice(0, 8)
    w.s.write(`refused/${id}.json`, { id, at: w.now, session: w.session, tool, input: w.given })
    return { lane: 'refused', rule: 'R1', deny: L.R1({ parts: left.map((p) => p.ask), near: look(w, left.map((p) => p.text).join('\n') + '\n' + (w.given.recap ?? '')), script: S.SCRIPT, id, made: w.s.freeId(id), order: `${w.s.home}/cases/${w.s.freeId(id)}.order.md` }) }
  }
  for (const p of parts) passed(w, p.ask)
  return { lane: how.includes('sealed') ? 'sealed' : how[0], case: by }
}
const card = (w) => lane(w, L.cardParts(w.given), 'AskUserQuestion')
function box(w) {
  const r = lane(w, L.boxParts(w.given), BOX)
  if (r.deny) return r
  const finds = w.s.finds(w.session, w.now - L.DAY / 2)
  return { ...r, context: L.boxContext({ finds, list: S.todayList(w.root), passed: w.chat.passed.filter((p) => w.now - p.at < L.DAY).map((p) => p.ask) }) }
}
function page(w, tool) {
  const g = w.given, at = (p) => resolve(w.input.cwd ?? '.', String(p))   // a path may be given from the chat's own folder
  if (tool === PAGES + 'edit_version') return (g.edits ?? []).some((e) => L.editAsks(e?.new_text)) ? { lane: 'refused', rule: 'R3', deny: L.R3 } : { lane: 'free' }
  const files = tool === PAGES + 'publish_files' ? (g.files ?? []).filter((f) => f?.as === 'index.html' && f.path).map((f) => ({ path: at(f.path), raw: S.readText(at(f.path)) }))
    : tool === 'SendUserFile' ? (g.files ?? []).map((f) => f?.path ?? f).filter((p) => /\.(?:html?|md)$/i.test(p)).map((p) => ({ path: at(p), raw: small(2e6)(at(p)) })) : [{ path: null, raw: g.content }]
  const asking = files.filter((f) => f.raw && L.pageAsks(f.raw))
  let last = { lane: 'free' }
  for (const f of asking) {
    const p = L.pageParts(f.raw), r = L.pageSealOf(p, w.s.cases(w.session), w.now), path = f.path ? String(f.path).replace(/\\/g, '/') : '<the page, saved as a file>'
    if (r.no) return { lane: 'refused', rule: 'R2', case: r.case.id, deny: L.R2({ no: r.no, id: r.case.id }) }
    if (!r.ok) return { lane: 'refused', rule: 'R1', deny: L.R1({ parts: p.parts.map((x) => x.head), near: look(w, p.parts.map((x) => x.text).join('\n')), script: S.SCRIPT, page: path }) }
    passed(w, `the page "${L.cut(p.zero[0] ?? p.parts[0].head, 80)}"`, { ns: p.parts.map((x) => x.n), case: r.case.id })
    last = { lane: 'sealed', case: r.case.id }
  }
  return last
}

/* ---------- 2 and 4. an order to a helper ---------- */
function order(w, tool) {
  const message = tool === 'SendMessage', prompt = String((message ? w.given.message : w.given.prompt) ?? ''), to = message ? String(w.given.to ?? '') : null
  const read = small(200 * 1024), files = L.reach(prompt, read), named = L.findsNamed(prompt, { to, reports: w.s.reports(), files })
  let words = null
  const his = () => (words ??= S.his(w.log).map((h) => h.text)), rows = () => S.rulings({ s: w.s, root: w.root, now: w.now }).units.filter((u) => u.kind === 'ruling').map((u) => u.body.split(' | ')[2] ?? '')
  const list = S.todayList(w.root), left = L.unanswered(prompt, named, list, his, rows), says = []
  if (left.length) says.push(L.R5(left))
  const first = L.namedFiles(prompt)[0]?.path, file = first ? read(first) : null
  const own = L.saysIn(prompt).some((x) => x.word === 'HIS WORD' && x.names.includes('draw') && L.heSaid(x.said, his, rows))
  let seen = false
  if (L.drawing(prompt, file, message) && !own) {
    const key = first ?? L.plain(prompt).slice(0, 200)
    seen = w.chat.looked.includes(key)
    if (!seen) {
      says.push(L.R6(look(w, L.orderWords(file ?? prompt))))
      w.chat.looked = [...w.chat.looked, key].slice(-50); w.s.saveChat(w.session, w.chat)
    }
  }
  const about = { named: named.length || files.some((f) => /\/(?!order|brief)[\w-]*\.md$/i.test(f.path) && w.s.reports().some((r) => r.finds.some((x) => x.line && L.plain(f.text).includes(L.plain(x.line))))) || undefined }
  if (says.length) return { ...about, lane: 'refused', rule: left.length ? (says.length > 1 ? 'R5 and R6' : 'R5') : 'R6', deny: says.join('\n\n') }
  return { ...about, lane: seen ? 'looked' : 'free' }
}

/* ---------- 3. a helper's report ---------- */
function report(w) {
  const id = String(w.input.agent_id ?? '').replace(/^agent-/, ''), message = String(w.given.message ?? '')
  if (!id) return { lane: 'open' }
  const first = L.firstMessage(S.readText(S.helperLog(w.log, id) ?? '') ?? '').replace(/\\/g, '/')
  const c = first && w.s.cases(w.session).find((x) => first.includes(x.order))
  // what the page said as its judge handed it back: a word changed after this is not what was judged
  if (c) w.s.saveCase({ ...c, handback: { at: w.now, agent: id, ...(c.page ? { textHash: S.textHash(S.readText(c.page) ?? '') } : {}) } })
  if (c && !c.review && first === L.START(c.order)) return { lane: 'free', case: c.id }
  const list = S.todayList(w.root), r = L.readReport(message, list), sent = w.s.read(`handback/${id}.json`, { refused: 0 }).refused
  if (r.problems.length && !sent) {
    w.s.write(`handback/${id}.json`, { refused: 1, at: w.now })
    return { lane: 'refused', rule: 'R4', deny: L.R4({ problems: r.problems, list }) }
  }
  const at = w.now, line = (f) => ({ at, agent: id, ...f })
  w.s.append(`finds/${w.session}.jsonl`, [...r.finds.map(line), ...(r.problems.length && !r.finds.length ? [line({ n: '?', state: 'UNSORTED', line: '' })] : []), ...r.decide.map((d) => line({ state: 'HIS TO DECIDE', line: d }))])
  if (sent) w.s.write(`handback/${id}.json`, { refused: 0, at })
  return { lane: sent && r.problems.length ? 'unsorted' : 'free' }
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  try { const out = await answer(JSON.parse(readFileSync(0, 'utf8'))); if (out) process.stdout.write(JSON.stringify(out)) } catch { /* unreadable input goes through */ }
}
