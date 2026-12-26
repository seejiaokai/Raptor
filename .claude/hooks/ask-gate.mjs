#!/usr/bin/env node
// PreToolUse and SubagentStart hook — [ASK-GATE], his D4568 (25 Dec 26: "I want u to create maybe something like a checker or a
// test, so that this is never missed out ever again") and D4573 (the good parts first, without a judge). That day seven things
// reached him that he had already settled, or that nobody can meet in the app today, with the rule "look it up first" loaded in
// every chat. So the guard stops the main chat, and its refusal carries what it should have looked up:
//  1. A QUESTION TO HIM on a page, a card or in the next-step box, once: his nearest rulings, his order of work, what nobody can
//     do today (R1). "Merge live?", handing off and "have you done it?" pass, and so do answers that point at a page's own.
//  2. AN ORDER TO DRAW for him, with the same look (R6).
//     An order to draw, and every page, go through only with a LIST of the rulings shown, each marked follows, differs or does
//     not touch this (R7), a page's signed for that very version; a piece of a page never does (R8): his D4594, 26 Dec 26.
//     And a page goes only once a second helper, not its maker, has CLEARED that version, page, pictures and list (R9): his D4599.
//  3. A HELPER'S REPORT without the form that says who can meet each fault today, once (R4). Only its shape is read.
//  4. AN ORDER THAT CARRIES ON a find so sorted as "not today" or "ruled, not built", until it says what it does about it (R5).
// The box that passes hands the chat such finds just before its closing message, and every helper starts with the list of
// what nobody can do today. A question typed in a reply is not stopped: it is counted (`ask-gate.mjs score`).
// It reminds, it does not decide: a chat may send a box again unread, or fill a list in wrongly. Only the main chat is held, a helper by its report
// alone. ANY ERROR, missing file or time-out lets the call through, logged `open`: it must never be what stops work. It never
// builds the list of rulings, it starts that behind itself, and it never asks the network.
// The rules: raptor-port/scripts/ask-gate-lib.mjs; its store (~/.claude/ask-gate) and the logs: ask-gate-store.mjs there. The
// design, with what it does not catch: raptor-port/docs/superpowers/plans/2026-12-25-ask-gate-design.md, the list's 2026-12-26-ask-gate-list-design.md, the clearance's 2026-12-27-ask-gate-clearance-design.md.
// Tests: `node --test .claude/hooks/ask-gate.test.mjs`, which runs the list's and the clearance's beside it too.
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
    if (where.hold) where.hold.lane = said.lane
    try { s.log({ session, door: where.hold ? 'hold' : tool, ...said }) } catch { /* unseen by `score` */ }
    return no ? deny(no) : context ? tell('PreToolUse', context) : null
  } catch (e) {
    try { s.log({ session, door: tool ?? event, lane: 'open', why: String(e?.message ?? e).slice(0, 200) }) } catch { /* not even that */ }
    return null
  }
}

/* ---------- the look, once ---------- */
/** The rulings, read once a call. */
const rulings = (w) => w.r ??= S.rulings(w)
/** His rulings nearest these words, his order of work, the helpers' lines, his last words. */
function look(w, texts, more = {}) {
  S.refreshBehind(w.s, w.root, w.now, w.refresh)
  return S.near({ ...w, r: rulings(w), list: S.todayList(w.root), texts, ...more })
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
/** A list that came as text (one real call of 129, 21 days to 26 Dec 26): read as one, or the call would go by unchecked. */
const listed = (x) => { if (typeof x !== 'string') return x; try { const v = JSON.parse(x); return Array.isArray(v) ? v : [v] } catch { return [x] } }
const named = (n) => String(n).replace(/\\/g, '/').replace(/^(?:\.?\/)+/, '')
const PAGE = /\.(?:html?|md)$/i, SEEN = /\.(?:a?png|jpe?g|jfif|gif|webp|avif|bmp|ico|svg|css|m?js)$/i
/** Pages, whole: each goes through only with its list, and the list decides alone, whatever
 *  was sent before; the store keeps only which rulings were shown for a version, so that those are the ones asked for. */
function page(w, tool) {
  const g = { ...w.given, files: listed(w.given.files), remove: listed(w.given.remove) }, whole = tool === PAGES + 'publish_version', at = (p) => resolve(w.input.cwd ?? '.', String(p))   // a path may be given from the chat's own folder
  if (tool === PAGES + 'edit_version') return { lane: 'refused', rule: 'R8', deny: L.R8(true) }
  // every file under the name it is sent by; a page by that name or its own
  const removed = (g.remove ?? []).map(named)
  const sent = whole ? [{ name: 'index.html', page: true, text: g.content }] : (g.files ?? []).map((f) => ({ path: f?.path ?? f, name: named(f?.as ?? basename(String(f?.path ?? f).replace(/\\/g, '/'))) })).filter((f) => typeof f.path === 'string')
  for (const f of sent) if (!whole) { f.page = PAGE.test(f.path) || PAGE.test(f.name); if (f.page) f.text = small(64e6)(at(f.path)) }
  // a picture, a style or a script changes a page he has: mere notes beside it are not that page
  if (tool === PAGES + 'publish_files' && g.slug && !sent.some((f) => /\.html?$/i.test(f.name) || /\.html?$/i.test(f.path)) && [...sent.flatMap((f) => [f.path, f.name]), ...removed].some((p) => SEEN.test(p))) return { lane: 'refused', rule: 'R8', deny: L.R8(false) }
  const pages = sent.filter((f) => f.page && f.text).map((f) => ({ ...L.tailOf(f.text), f })), caption = L.editParts(g.caption)
  // a page nobody could read is not one that asked nothing
  if (!pages.length) { const r = asking(w, caption); return r.lane === 'free' && sent.some((f) => f.page && f.text === null) ? { lane: 'open' } : r }
  for (const f of sent) f.mark = f.page ? 'unread' : markOf(at(f.path))
  for (const p of pages) p.f.mark = L.bodyMark(p.body)
  const seen = pages.map((p) => L.seenOf(p.body)), list = { ...L.listOf(pages.flatMap((p) => p.lines)), arrow: pages.some((p) => p.arrow) }, key = { of: [L.versionOf(sent, removed)], n: 0 }, shown = L.shownFor(w.looked, key)
  const parts = seen.filter(L.pageAsks).flatMap((t) => L.pageParts(t)).filter((p) => !L.quick(p.ask)), known = parts.length ? parts : [L.sheetPart(pages.map((p) => p.body))]
  if (w.hold) w.hold.list = list
  // a version a second helper has cleared, in whatever chat, had its list whole there: a ruling recorded since asks for nothing more
  const within = L.wordsIn(seen), done = !L.lacksOf([], list, { within, version: key.of[0] }) && standing(w, L.clearMark(key.of[0], list))
  // looked up by its questions, and once more by all its words: a picture's ruling is seldom in the question
  const near = done ? null : look(w, [...(parts.length ? searches(parts) : []), L.plain(seen.join('\n<p>'))], { least: 16, most: 30, shown })
  const lack = done ? null : L.lacksOf(near.ids, list, { within, version: key.of[0] })
  // what it is known by now: once its list is whole it may be sent as words, or looked at by `hold`, which knows no address
  if (lack) { const its = { of: knownBy(w, pages, at), paths: sent.filter((f) => f.path).map((f) => S.pathKey(at(f.path))) }; try { if (!w.s.pages().some((l) => l.seen === key.of[0] && its.of.every((x) => l.of.includes(x)) && its.paths.every((p) => l.paths.includes(p)))) w.s.page([{ seen: key.of[0], ...its }]) } catch { /* it is stopped all the same */ } }
  if (lack) Object.assign(lack, { stray: pages.some((p) => L.strayIn(p.body)), removed, to: g.slug, files: sent.map((f) => ({ name: f.name, path: f.path && at(f.path).replace(/\\/g, '/') })), names: L.cut([...sent.map((f) => f.name), ...removed.map((n) => `${n} taken away`)].join(', '), 600) })
  // `hold` may be run by the page's reviewer, whose shell carries the chat's own number: what it showed lets no box of the chat by
  const told = ['ask', 'hold'].some((kind) => !L.unseen(known, w.looked, kind, w.now).length)
  // for its boxes, and for how much is said the next time: a store that cannot be written holds nothing up
  const note = (es) => { try { w.s.note(w.session, es) } catch { /* said whole again */ } }
  note([...known.map((p) => ({ kind: w.hold ? 'hold' : 'ask', ...L.noted(p) })), ...(shown || done ? [] : [{ kind: 'list', ...key, ids: near.ids }])])
  if (!lack) {
    const no = uncleared(w, { pages, sent, list, version: key.of[0], at })
    if (no.deny) return no
    // a caption that asks is a question of its own, stopped once; only then has the page gone up
    const r = asking(w, caption)
    if (!r.deny && !w.hold && parts.length) note([{ kind: 'page' }])
    return r.deny ? r : { ...no, lane: 'looked' }
  }
  return { lane: 'refused', rule: told ? 'R7' : 'R1', deny: told ? L.R7(near, lack, true, S.SCRIPT) : L.R1({ parts: parts.map((p) => p.ask), near, script: S.SCRIPT, list: L.listWords(lack, true, S.SCRIPT) }) }
}

/* ---------- a second helper's word on a page (D4599) ---------- */
/** Has a second helper cleared this very mark, with none that holds it back? */
const standing = (w, mark) => { const lines = w.s.pages(), want = lines.find((l) => l.want === mark), state = want && L.clearance(lines, want); return !!state?.by && !state.standing.length }
/** Where all that the helper behind an objection said of that version is kept, or null when it has been cleaned away. */
const reports = (w) => { const kept = new Set(w.s.names('orders')); return (l) => { const n = `${l.mark}-held-${l.agent.slice(0, 7)}.md`; return kept.has(n) ? `${w.s.home}/orders/${n}`.replace(/\\/g, '/') : null } }
/** What ties a version to the others of its page: its file, its address and, in one chat, its titles (as a mark: a title may quote him). */
const knownBy = (w, pages, at) => {
  const plain = (t) => String(t ?? '').replace(/\s+/g, ' ').trim(), titles = [...pages.map((p) => /<title[^>]*>([^<]*)/i.exec(p.f.text)?.[1]), w.given.title].map(plain).filter(Boolean)
  return [...new Set([...pages.filter((p) => p.f.path).map((p) => `file ${S.pathKey(at(p.f.path))}`), ...(w.given.slug ? [`address ${String(w.given.slug).trim().replace(/\/+$/, '').split('/').pop().toLowerCase()}`] : []), ...titles.map((t) => `title ${w.session} ${createHash('sha256').update(t).digest('hex').slice(0, 12)}`)])]
}
/** The sending laid out, or null when a file of it was written over meanwhile. */
const laid = (w, folder, files) => { try { return w.s.lay(folder, files) } catch (e) { if (e.code === 'MOVED') return null; throw e } }
/** A page whose list is whole: the refusal while no second helper has cleared this very version, or one holds it back; what let it by
 *  otherwise. What it was seen in is written down first: a store that cannot be written throws, and the page goes, for nobody could clear it. */
function uncleared(w, { pages, sent, list, version, at }) {
  const mark = L.clearMark(version, list)
  const seen = w.s.pages(), known = seen.filter((l) => l.want === mark)
  const there = sent.filter((f) => f.mark !== 'unread'), before = seen.filter((l) => l.seen === version), all = (now, key) => [...new Set([...now, ...before.flatMap((l) => l[key])])]
  const want = { at: w.now, want: mark, session: w.session, of: all(knownBy(w, pages, at), 'of'), paths: all([...sent.filter((f) => f.path).map((f) => at(f.path)), ...w.s.spots(`orders/${mark}-page`, there)].map(S.pathKey), 'paths'), ids: [...new Set(list.marks.flatMap((m) => m.ids))] }
  // again for each name it is known by and each file it comes from that is new: `hold` knows no address, and a build may be sent from two places
  if (!known.length || [...want.of, ...want.paths].some((x) => !known.some((l) => l.of.includes(x) || l.paths.includes(x)))) w.s.page([want])
  const lines = [...seen, want], state = L.clearance(lines, want), done = state.by && !state.standing.length
  if (w.hold) Object.assign(w.hold, { clear: !done, by: done ? `It is cleared by helper ${state.by.slice(0, 7)}: send it as it is.` : '' })
  if (done) return { cleared: state.by.slice(0, 7), ...(state.unread ? { unread: true } : {}) }
  if (L.letBy(S.his(w.log), lines, want, w.session, w.now)) return { uncleared: true }
  const held = pages.flatMap((p) => L.picturesIn(p.f.text)), pictures = held.map((x, i) => ({ about: x.about, path: w.s.put(`orders/${mark}-${i + 1}.${x.type}`, Buffer.from(x.data, 'base64')) })), r = rulings(w)
  // the page as a reader can read it: without the chat's marks, and each picture by its number; and all of the sending as he will see it
  const copies = pages.map((p, i) => ({ name: p.f.name, path: w.s.put(`orders/${mark}-page${i + 1}.html`, L.numbered(p.body, held)) }))
  const places = laid(w, `orders/${mark}-page`, there.map((f) => ({ name: f.name, mark: f.mark, same: (p) => f.page ? S.readText(p) === (f.path ? f.text : Buffer.from(f.text).toString()) : markOf(p) === f.mark, ...(f.path ? { path: at(f.path) } : { text: f.text }) })))
  if (!places) return { lane: 'refused', rule: 'R9', deny: L.MOVED() }
  const place = (f) => places[there.indexOf(f)] ?? null
  const report = reports(w), was = state.last ? w.s.names('orders').filter((n) => n.startsWith(`${state.last}-page`) && n.endsWith('.html')).map((n) => `${w.s.home}/orders/${n}`.replace(/\\/g, '/')) : []
  const order = L.reviewOrder({
    mark, pictures, copies, was, state, report, marks: list.marks, script: S.SCRIPT, changed: list.signed.find((s) => s.v === version)?.said,
    files: sent.map((f) => ({ name: f.name, page: f.page, path: place(f) ?? (f.path && at(f.path).replace(/\\/g, '/')), lost: !place(f) })),
    row: (id) => r.rows(id).join('\n=== another ruling of the same number, or another version\n'), rule: (id) => S.rulingLine(r, id).slice(id.length + 1),
  })
  const deny = L.R9({ want, state, report, path: w.s.put(`orders/${mark}.md`, order) })
  // last of all: a page that goes, because its order could not be written, is not the one he is asked about
  if (!w.hold) w.s.page([{ asked: mark, session: w.session }])
  return { lane: 'refused', rule: 'R9', deny }
}
/** What a report says of pages, ready for the store: the facts alone, for what they amount to is worked out when it is asked; and what is to
 *  be put right before it is taken. `before`, what was noted of its report that was sent back: the rulings named there, and of which version. The two are one, for that version. */
function verdicts(w, id, before = null) {
  const v = L.verdictsIn(w.given.message), problems = [...v.problems], lines = w.s.pages(), run = w.log ? S.helperRun(w.log, id) : null
  const has = (mark) => lines.some((l) => l.want === mark), spoken = lines.filter((l) => l.agent === id && l.says).map((l) => l.mark)
  // a reviewer owes a word on the newest version it was given: of those whose order it was started with or has read, the one seen last
  const seen = run?.order && !run.fork && has(run.order) ? L.pageOf(lines, run.order).versions : new Map(), due = [run?.order, ...(run?.read ?? [])].filter((m) => seen.has(m)).sort((a, z) => seen.get(z).n - seen.get(a).n)[0]
  const alone = new Set([run?.order, ...(run?.read ?? [])].filter((m) => seen.has(m))).size === 1
  if (due && ![...spoken, ...v.said.map((x) => x.mark)].includes(due)) problems.push(`Your order was to clear a page, and your report does not say it: \`CLEARS ${due}\` or \`HOLDS ${due}: <why>\`, alone on its line`)
  // a mark no page has is told once; an objection under it is then taken to be to the version its helper owes a word on, or it would be lost. Until
  // it is handed in again that is a `guess`, which holds nothing: the helper is about to put the mark right. It stands where the next report names no page
  const judged = !v.said.length && before?.guess?.length ? before.guess.filter((x) => has(x.mark)) : v.said.flatMap((x) => {
    if (has(x.mark)) return [x]
    problems.push(`"${x.says} ${x.mark}": no page has that mark; copy it from your order`)
    return x.says === 'HOLDS' && due ? [{ ...x, mark: due, guess: true }] : []
  })
  const held = new Set(judged.filter((x) => x.says === 'HOLDS').map((x) => x.mark))
  const said = judged.filter((x) => x.says === 'HOLDS' || !held.has(x.mark)).map((x) => ({ ...x, agent: id, session: w.session, names: [...new Set([...v.ids, ...(before?.of?.includes(x.mark) ? before.names : [])])], run: run && { order: run.order, read: run.read.includes(x.mark), fork: run.fork, wrote: [...run.wrote] } }))
  // what each CLEARS would come to with these words kept
  const all = [...lines, ...said]
  for (const { mark } of said.filter((x) => x.says === 'CLEARS')) {
    const how = L.amend(L.pageOf(all, mark).said.findLast((l) => l.agent === id && l.mark === mark && l.says === 'CLEARS').no, `${w.s.home}/orders/${mark}.md`.replace(/\\/g, '/'))
    if (how) problems.push(`"CLEARS ${mark}": ${how}`)
  }
  const sure = said.filter((x) => !x.guess), of = sure.length ? sure.map((x) => x.mark) : due && (alone || !v.said.length) ? [due] : []   // named under a number no page has, they are lent to no version by guess
  return { said, problems, of, names: [...new Set([...v.ids, ...(of.some((m) => before?.of?.includes(m)) ? before.names : [])])] }
}

/* ---------- 2 and 4. an order to a helper ---------- */
function order(w, tool) {
  const message = tool === 'SendMessage', prompt = String((message ? w.given.message : w.given.prompt) ?? ''), to = message ? String(w.given.to ?? '') : null
  const read = small(200 * 1024), named = L.findsNamed(prompt, { to, reports: w.s.reports(), files: L.reach(prompt, read) })
  let typed, unread = false
  const his = () => { typed ??= S.his(w.log)?.map((h) => h.text) ?? null; if (typed === null) unread = true; return typed }
  // his quoted words in the rows of the rulings an answer names or rests on, never in any row there is
  const said = (words, ids) => L.heSaid(words, his, ids.length ? rulings(w).units.filter((u) => u.kind === 'ruling' && ids.includes(u.id)).map((u) => u.body.split(' | ')[2] ?? '') : [])
  const left = L.unanswered(prompt, named.finds, S.todayList(w.root), said), answers = L.saysIn(prompt), says = []
  if (left.length) says.push(L.R5(left, answers.filter((a) => !a.names.length).map((a) => a.line)))
  // its marks out, whether it orders a drawing is asked as it was before there was a list, by the one file read for that; one this chat
  // was shown the look for stays a drawing. Every file it names is read for the rulings it names, and for nothing else
  const own = L.orderOf(prompt), title = message ? '' : String(w.given.description ?? ''), first = L.orderFile(own), file = first ? read(first) : null
  const files = L.orderFiles(own).map((path) => ({ path, text: read(path) })).filter((f) => f.text !== null), key = L.orderKey(message ? `to ${to}` : title, own, files), shown = L.shownFor(w.looked, key)
  let seen = false, rule = null
  // the reviewer's words alone spare it the list: what stands behind them may order a drawing of its own
  if (!(L.reviewerOf(prompt) && !L.drawing(L.behind(prompt), null, message)) && (shown || L.drawing(own, file, message, title))) {
    const part = L.orderPart(own, file, title), near = look(w, [part.text], { shown, named: L.namedIn(`${title}\n${own}`), filed: L.namedIn(files.map((f) => f.text).join('\n')) }), lack = L.lacksOf(near.ids, L.listOf(prompt.split(/\r?\n/)))
    if (lack) Object.assign(lack, { over: near.over, stray: files.find((f) => L.strayIn(f.text))?.path })
    if (lack) {
      const told = !L.unseen([part], w.looked, 'draw', w.now).length, room = L.ROOM - says.join('').length
      rule = told ? 'R7' : 'R6'; says.push(told ? L.R7(near, lack, false, S.SCRIPT, room) : L.R6(near, S.SCRIPT, room, L.listWords(lack, false, S.SCRIPT)))
      try { w.s.note(w.session, [{ kind: 'draw', ...L.noted(part), ...(shown ? {} : { ...key, ids: near.ids }) }]) } catch { /* said whole again */ }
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
  // each write alone, and the reading of the pages: one that fails loses nothing else, and a refusal that cannot be noted is not made
  let failed = false, v = { said: [], problems: [], names: [], of: [] }, was = { refused: 1 }
  const keep = (f) => { try { f(); return true } catch { failed = true; return false } }
  // what was noted of its last report: not to be read, this one is taken as it is, or it would be sent back for ever
  keep(() => { was = w.s.handed(id) })
  keep(() => { v = verdicts(w, id, was.refused ? was : null) })
  const list = S.todayList(w.root), r = L.readReport(String(w.given.message ?? ''), list), wrong = [...r.problems, ...v.problems], sent = was.refused
  // what holds a version back is kept at once, whatever else its report lacks: another helper may clear that version meanwhile. It is its helper's
  // whole report, behind any it made of this version before: the line behind HOLDS is only its name
  const now = String(w.given.message ?? '').slice(0, 2e5), text = was.text && !now.includes(was.text) ? `${was.text}\n\n===== And once it was sent back =====\n\n${now}` : now, guess = sent ? [] : v.said.filter((x) => x.guess)
  const store = (said) => {
    keep(() => w.s.page(said.map(({ guess: _, ...x }) => x)))
    for (const x of said) if (x.says === 'HOLDS') keep(() => w.s.add(`orders/${x.mark}-held-${id.slice(0, 7)}.md`, text))
  }
  const held = v.said.filter((x) => x.says === 'HOLDS' && !guess.includes(x))
  store(held)
  if (wrong.length && !sent && keep(() => w.s.write(`handback/${id}.json`, { refused: 1, at, names: v.names, of: v.of, ...(guess.length ? { guess: guess.map(({ mark, says, why }) => ({ mark, says, why })) } : {}), ...(held.length ? {} : { text }) }))) return { lane: 'refused', rule: 'R4', deny: L.R4({ problems: wrong, list }) }
  store(v.said.filter((x) => !held.includes(x)))
  const line = (f) => ({ at, agent: id, ...f }), none = r.finds.length ? [] : [line(r.problems.length ? { n: '?', state: 'UNSORTED', line: '' } : { state: 'NONE', line: '' })]
  keep(() => w.s.append(`finds/${w.session}.jsonl`, [...r.finds.map(line), ...none, ...r.decide.map((d) => line({ state: 'HIS TO DECIDE', line: d }))]))
  if (sent) keep(() => w.s.write(`handback/${id}.json`, { refused: 0, at }))
  return { lane: failed ? 'open' : sent && r.problems.length ? 'unsorted' : 'free' }
}

// Run by the app, not brought in by `check`, which has the same name: the whole path is compared, links followed, and on Windows
// whatever its letter case. Anything unreadable goes through.
const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  try { const out = await answer(JSON.parse(readFileSync(0, 'utf8'))); if (out) process.stdout.write(JSON.stringify(out)) } catch { /* unreadable input goes through */ }
}
