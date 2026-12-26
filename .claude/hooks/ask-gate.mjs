#!/usr/bin/env node
// PreToolUse and SubagentStart hook — [ASK-GATE], his D4568 (25 Dec 26: "I want u to create maybe something like a checker or a
// test, so that this is never missed out ever again") and D4573 (the good parts first, without a judge). That day seven things
// reached him that he had already settled, or that nobody can meet in the app today, with the rule "look it up first" loaded in
// every chat. So the guard stops the main chat, and its refusal carries what it should have looked up:
//  1. A QUESTION TO HIM on a page, a card or in the next-step box, once: his nearest rulings, his order of work, what nobody can
//     do today (R1). "Merge live?", handing off and "have you done it?" pass, and so do answers that point at a page's own.
//  2. AN ORDER TO DRAW for him, with the same look (R6).
//     These two, and a page with a picture, go through only with a LIST of the rulings shown, each marked follows, differs or does
//     not touch this (R7), a page's signed for that very version; a piece of a page never does (R8): his D4594, 26 Dec 26.
//  3. A HELPER'S REPORT without the form that says who can meet each fault today, once (R4). Only its shape is read.
//  4. AN ORDER THAT CARRIES ON a find so sorted as "not today" or "ruled, not built", until it says what it does about it (R5).
// The box that passes hands the chat such finds just before its closing message, and every helper starts with the list of
// what nobody can do today. A question typed in a reply is not stopped: it is counted (`ask-gate.mjs score`).
// It reminds, it does not decide: a chat may send a box again unread, or fill a list in wrongly. Only the main chat is held, a helper by its report
// alone. ANY ERROR, missing file or time-out lets the call through, logged `open`: it must never be what stops work. It never
// builds the list of rulings, it starts that behind itself, and it never asks the network.
// The rules: raptor-port/scripts/ask-gate-lib.mjs; its store (~/.claude/ask-gate) and the logs: ask-gate-store.mjs there. The
// design, with what it does not catch: raptor-port/docs/superpowers/plans/2026-12-25-ask-gate-design.md, the list's 2026-12-26-ask-gate-list-design.md.
// Tests: `node --test .claude/hooks/ask-gate.test.mjs`.
import { createHash } from 'node:crypto'
import { closeSync, openSync, readFileSync, readSync, realpathSync, statSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
// by this file's own place: the hook runs from the main folder, whatever folder the chat works in
import * as L from '../../raptor-port/scripts/ask-gate-lib.mjs'
import * as S from '../../raptor-port/scripts/ask-gate-store.mjs'

const BOX = 'mcp__ccd_turn__wrap_up', PAGES = 'mcp__claude-artifacts__'
const DOORS = new Set([BOX, 'AskUserQuestion', 'SendUserFile', PAGES + 'publish_files', PAGES + 'publish_version', PAGES + 'edit_version', 'Agent', 'SendMessage', 'SubagentHandback'])
const deny = (why) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: why } })
const tell = (event, words) => ({ hookSpecificOutput: { hookEventName: event, additionalContext: words } })
/** A mark of a file's bytes, read in pieces, whatever its size. */
const markOf = (p) => { try { const f = openSync(p, 'r'), h = createHash('sha256'), b = Buffer.alloc(1 << 22); try { for (let n; (n = readSync(f, b, 0, b.length, null)) > 0;) h.update(b.subarray(0, n)) } finally { closeSync(f) } return h.digest('hex') } catch { return 'unread' } }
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
    S.refreshBehind(s, root, where.now, where.refresh, 3 * S.STALE)
    if (event === 'SubagentStart') return tell('SubagentStart', L.startWords(S.todayList(root)))
    const w = { input, session, root, s, now: where.now, refresh: where.refresh, hold: where.hold, given: input.tool_input ?? {}, log: S.chatLog({ projects: where.projects, session, transcript: input.transcript_path }), looked: s.looked(session) }
    const { deny: no, context, ...said } = tool === 'SubagentHandback' ? report(w) : tool === 'Agent' || tool === 'SendMessage' ? order(w, tool) : tool === BOX ? box(w) : tool === 'AskUserQuestion' ? asking(w, L.cardParts(w.given)) : page(w, tool)
    // a log that cannot be written changes no answer
    try { s.log({ session, door: where.hold ? 'hold' : tool, ...said }) } catch { /* unseen by `score` */ }
    return no ? deny(no) : context ? tell('PreToolUse', context) : null
  } catch (e) {
    try { s.log({ session, door: tool ?? event, lane: 'open', why: String(e?.message ?? e).slice(0, 200) }) } catch { /* not even that */ }
    return null
  }
}

/* ---------- the look, once ---------- */
/** His rulings nearest these words, his order of work, the helpers' lines, his last words. */
function look(w, texts, more = {}) {
  S.refreshBehind(w.s, w.root, w.now, w.refresh)
  return S.near({ ...w, r: S.rulings(w), list: S.todayList(w.root), texts, ...more })
}
/** The parts that do not go through yet (`goes`), and `noteLook`, called last of all, just before the refusal: a look that never
 *  reached the chat must not count, and one that cannot be noted must not refuse. */
function fresh(w, kind, parts) {
  const left = L.unseen(parts, w.looked, kind, w.now)
  return { left, noteLook: () => w.s.note(w.session, left.map((p) => ({ kind, ...L.noted(p) }))) }
}

/* ---------- 1. a question to him ---------- */
const searches = (parts) => { const all = new Set(parts.flatMap((p) => p.search)); return all.size ? [...all] : parts.map((p) => p.text) }
/** Which way these parts go: { lane } when nothing stops them, or the refusal. */
function asking(w, parts) {
  if (!parts.length) return { lane: 'free' }
  const up = w.looked.some((l) => l.kind === 'page' && w.now - l.at < L.DAY)
  const way = (p) => L.pointer(p.ask, up, p.buttons) ? 'pointer' : L.quick(p.ask, p.buttons) ? 'quick' : null
  const { left, noteLook } = fresh(w, 'ask', parts.filter((p) => !way(p)))
  if (!left.length) return { lane: parts.every(way) ? way(parts[0]) : 'looked' }
  const why = L.R1({ parts: left.map((p) => p.ask), near: look(w, searches(left)), script: S.SCRIPT })
  noteLook()
  return { lane: 'refused', rule: 'R1', deny: why }
}
function box(w) {
  const r = asking(w, L.boxParts(w.given))
  return r.deny ? r : { ...r, context: L.boxContext({ finds: w.s.finds(w.session, w.now - L.DAY / 2), list: S.todayList(w.root) }) }
}
const PAGE = /\.(?:html?|md)$/i, SEEN = /\.(?:png|jpe?g|gif|webp|avif|svg|css|m?js)$/i
/** Pages, whole: one that asks him something or holds a picture goes through only with its list, and the list decides alone, whatever
 *  was sent before: nothing kept in the store lets a page by. */
function page(w, tool) {
  const g = w.given, whole = tool === PAGES + 'publish_version', at = (p) => resolve(w.input.cwd ?? '.', String(p))   // a path may be given from the chat's own folder
  if (tool === PAGES + 'edit_version') return { lane: 'refused', rule: 'R8', deny: L.R8(true) }
  // a file is a page by its own name or by the one it is sent under
  const sent = whole ? [] : (g.files ?? []).map((f) => ({ path: f?.path ?? f, as: String(f?.as ?? f?.path ?? f) })).filter((f) => typeof f.path === 'string'), is = (f) => PAGE.test(f.path) || PAGE.test(f.as), others = sent.filter((f) => !is(f))
  const files = whole ? [g.content] : sent.filter(is).map((f) => small(64e6)(at(f.path))), full = files.filter(Boolean), pages = full.map(L.uncommented), asks = pages.filter(L.pageAsks).flatMap((raw) => L.pageParts(raw))
  if (!pages.some(L.needsList)) {
    // mere notes beside a changed picture are not the page it stands on
    if (tool === PAGES + 'publish_files' && g.slug && !sent.some((f) => /\.html?$/i.test(f.as) || /\.html?$/i.test(f.path)) && [...others.flatMap((f) => [f.path, f.as]), ...(g.remove ?? [])].some((p) => SEEN.test(p))) return { lane: 'refused', rule: 'R8', deny: L.R8(false) }
    const r = asking(w, [...asks, ...L.editParts(g.caption)])
    // a page nobody could read is not one that asked nothing
    return r.lane === 'free' && files.some((raw) => raw === null) ? { lane: 'open' } : r
  }
  const parts = asks.filter((p) => !L.quick(p.ask)), known = parts.length ? parts : [L.sheetPart(pages)]
  // looked up by its questions, and once more by all its words: a picture's ruling is seldom in the question
  const near = look(w, [...(parts.length ? searches(parts) : []), L.plain(pages.join('\n<p>'))], { least: 16, most: 30 })
  const lack = L.lacksOf(near.ids, L.listOf(full, true), L.wordsIn(pages, true), L.versionOf(pages, others.map((f) => `${basename(f.as)} ${markOf(at(f.path))}`)))
  // `hold` may be run by the page's reviewer, whose shell carries the chat's own number: what it showed lets no box of the chat by
  const told = ['ask', 'hold'].some((kind) => !L.unseen(known, w.looked, kind, w.now).length)
  // for its boxes, and for how much is said the next time: a store that cannot be written holds nothing up
  try { w.s.note(w.session, [...known.map((p) => ({ kind: w.hold ? 'hold' : 'ask', ...L.noted(p) })), ...(lack || w.hold || !parts.length ? [] : [{ kind: 'page' }])]) } catch { /* said whole again */ }
  // a caption that asks is a question of its own, stopped once
  if (!lack) { const r = asking(w, L.editParts(g.caption)); return r.deny ? r : { lane: 'looked' } }
  return { lane: 'refused', rule: told ? 'R7' : 'R1', deny: told ? L.R7(near, lack, true, S.SCRIPT) : L.R1({ parts: parts.map((p) => p.ask), near, script: S.SCRIPT, list: L.listWords(lack, true, S.SCRIPT) }) }
}

/* ---------- 2 and 4. an order to a helper ---------- */
function order(w, tool) {
  const message = tool === 'SendMessage', prompt = String((message ? w.given.message : w.given.prompt) ?? ''), to = message ? String(w.given.to ?? '') : null
  const read = small(200 * 1024), named = L.findsNamed(prompt, { to, reports: w.s.reports(), files: L.reach(prompt, read) })
  let typed, unread = false
  const his = () => { typed ??= S.his(w.log)?.map((h) => h.text) ?? null; if (typed === null) unread = true; return typed }
  // his quoted words in the rows of the rulings an answer names or rests on, never in any row there is
  const said = (words, ids) => L.heSaid(words, his, ids.length ? S.rulings(w).units.filter((u) => u.kind === 'ruling' && ids.includes(u.id)).map((u) => u.body.split(' | ')[2] ?? '') : [])
  const left = L.unanswered(prompt, named.finds, S.todayList(w.root), said), answers = L.saysIn(prompt), says = []
  if (left.length) says.push(L.R5(left, answers.filter((a) => !a.names.length).map((a) => a.line)))
  // its list is taken out before anything else is read: twelve lines of it above "Draw …" hid the order itself
  const first = L.orderFile(prompt), text = first ? read(first) : null, file = text === null ? null : L.offList(text), ask = L.offList(prompt), title = message ? '' : String(w.given.description ?? '')
  let seen = false, rule = null
  if (L.drawing(ask, file, message, title)) {
    const part = L.orderPart(ask, file, title), its = L.listFiles(prompt), brief = L.briefFile(prompt), own = L.saysItself(ask) ? null : text ?? (brief && !its.includes(brief) ? read(brief) : null), said = [title, prompt, own ?? ''], all = [...said, ...its.map(read).filter(Boolean)]
    const near = look(w, [part.text], { named: L.namedIn(said.join('\n')) }), lack = L.lacksOf(near.ids, L.listOf(all), L.wordsIn(said))
    if (lack) {
      const told = !L.unseen([part], w.looked, 'draw', w.now).length, room = L.ROOM - says.join('').length
      rule = told ? 'R7' : 'R6'; says.push(told ? L.R7(near, lack, false, S.SCRIPT, room) : L.R6(near, S.SCRIPT, room, L.listWords(lack, false, S.SCRIPT)))
      try { w.s.note(w.session, [{ kind: 'draw', ...L.noted(part) }]) } catch { /* said whole again */ }
    } else seen = true
  }
  const about = { ...(named.known ? { named: true } : {}), ...(unread ? { unread } : {}) }
  if (!says.length) return { ...about, lane: seen ? 'looked' : 'free' }
  return { ...about, lane: 'refused', rule: [left.length ? 'R5' : null, rule].filter(Boolean).join(' and '), deny: says.join('\n\n') }
}

/* ---------- 3. a helper's report ---------- */
function report(w) {
  const id = String(w.input.agent_id ?? '').replace(/^agent-/, ''), at = w.now
  if (!id) return { lane: 'open' }
  const list = S.todayList(w.root), r = L.readReport(String(w.given.message ?? ''), list), sent = w.s.read(`handback/${id}.json`, { refused: 0 }).refused
  if (r.problems.length && !sent) {
    w.s.write(`handback/${id}.json`, { refused: 1, at })
    return { lane: 'refused', rule: 'R4', deny: L.R4({ problems: r.problems, list }) }
  }
  const line = (f) => ({ at, agent: id, ...f }), none = r.finds.length ? [] : [line(r.problems.length ? { n: '?', state: 'UNSORTED', line: '' } : { state: 'NONE', line: '' })]
  w.s.append(`finds/${w.session}.jsonl`, [...r.finds.map(line), ...none, ...r.decide.map((d) => line({ state: 'HIS TO DECIDE', line: d }))])
  if (sent) w.s.write(`handback/${id}.json`, { refused: 0, at })
  return { lane: sent && r.problems.length ? 'unsorted' : 'free' }
}

// Run by the app, not brought in by `check`, which has the same name: the whole path is compared, links followed, and on Windows
// whatever its letter case. Anything unreadable goes through.
const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  try { const out = await answer(JSON.parse(readFileSync(0, 'utf8'))); if (out) process.stdout.write(JSON.stringify(out)) } catch { /* unreadable input goes through */ }
}
