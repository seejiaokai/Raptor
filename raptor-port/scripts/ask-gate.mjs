#!/usr/bin/env node
// THE ASK GATE'S COMMANDS — [ASK-GATE], his D4568 and D4573. A question put to him by a page, a card or the next-step box goes
// up only once a fresh judge has said that he alone can answer it; the guard (.claude/hooks/ask-gate.mjs) refuses it till then
// and names the commands to run. The design: raptor-port/docs/superpowers/plans/2026-12-25-ask-gate-design.md.
//   node raptor-port/scripts/ask-gate.mjs <command>
//     case --from <id> --say <file>                      the judge's order for a refused box or card; <file> holds, word for
//                                                        word, what the closing message will say of it
//     case --page <file> --review-order <file> [--box "<the ask>"]
//                                                        the same for a page, put at the head of its reviewer's own order
//     seal <case> [--page <file>] | [--judge-file <f>]   takes the judge's verdicts (waits up to 200 s; exit 3: not back yet).
//                                                        --judge-file: for Codex and the cloud, marked unverified
//     look "<question>"                                  his nearest rulings and order of work, before a drawing is made
//     near "<words>" · row D<n> · section "<name>" · item <NAME> · today                               the lookups
//     list [--refresh] [--asof <time>]                   the list of every branch's rulings: its age, or read anew
//     check <file | ->                                   what the guard would do with a hook's JSON; writes nothing
//     score [--days 14] [--allowance <percent>]          what it stopped and what it cost; typed questions, counted
//   near, row, section, item, case and look take --asof <time> too: the records as they stood then.
// Exit 0 done, 2 refused, 3 no hand-back yet, 1 its own failure. The rules: ask-gate-lib.mjs; the disk: ask-gate-store.mjs.
// Tests: ask-gate.test.mjs.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as L from './ask-gate-lib.mjs'
import * as S from './ask-gate-store.mjs'

class Refused extends Error {}
const refuse = (why) => { throw new Refused(why) }
const slashed = (p) => p.replace(/\\/g, '/')
const FLAGS = new Set(['refresh'])
/** The words and the options of a command line. */
function parse(argv) {
  const words = [], o = {}
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([a-z-]+)$/.exec(argv[i])
    if (!m) words.push(argv[i])
    else if (FLAGS.has(m[1])) o[m[1]] = true
    else { if (argv[i + 1] === undefined || /^--/.test(argv[i + 1])) refuse(`${argv[i]} needs a value`); o[m[1]] = argv[++i] }
  }
  return { words, o }
}

/* ---------- a case ---------- */
/** The parts and the words of a refused call. */
function ofCall({ tool, input }) {
  if (tool === 'AskUserQuestion') return { parts: L.cardParts(input), reaches: input.questions.map((q) => [q.question, ...(q.options ?? []).map((o) => `  [${o.label}] ${o.description ?? ''}`)].join('\n')).join('\n') }
  return { parts: L.boxParts(input), reaches: [input.ask, ...(input.actions ?? []).map((a) => `  [${a.label}]`), input.recap && `(the box's own recap) ${input.recap}`].filter(Boolean).join('\n') }
}
/** Each list searched once for each part and once for the whole, joined in turn. */
function shortList(r, texts, n) {
  const lists = texts.map((t) => r.rulings(t).slice(0, n)), out = []
  for (let i = 0; i < n; i++) for (const l of lists) if (l[i] && !out.includes(l[i]) && out.length < n) out.push(l[i])
  return out
}
function makeCase(w, { o }) {
  const { s, root, now, session, asof } = w
  if (!session) refuse('no chat to make it for: CLAUDE_CODE_SESSION_ID is not set in this shell')
  const page = o.page && slashed(resolve(w.cwd, o.page)), c = { made: now, session, repo: S.repoName(root) }
  let id, reaches, before = ''
  if (page) {
    const raw = S.readText(page) ?? refuse(`no such page: ${page}`)
    Object.assign(c, { kind: 'page', page }, L.pageParts(raw))
    reaches = [L.pageText(raw), o.box && `\n(the box that goes with it) ${o.box}`].filter(Boolean).join('\n')
    if (o.box) c.parts.push({ n: 'B', ask: o.box, text: L.plain(o.box) })
    id = s.freeId('p' + S.hash(session + page).slice(0, 7))
    if (o['review-order']) { c.review = true; before = S.readText(resolve(w.cwd, o['review-order'])) ?? refuse(`no such order: ${o['review-order']}`) }
  } else {
    if (!o.from) refuse('case --from <id> --say <file>, or case --page <file> --review-order <file>')
    const call = s.read(`refused/${o.from}.json`) ?? refuse(`nothing refused under ${o.from}`)
    if (call.session !== session) refuse(`${o.from} was refused in another chat`)
    if (!o.say) refuse('--say <file> is missing: write in a file, word for word, what your closing message will say of it (what happens now, each choice, your recommendation). The judge sees nothing else of it')
    c.say = S.readText(resolve(w.cwd, o.say)) ?? refuse(`no such file: ${o.say}`)
    const made = ofCall(call)
    Object.assign(c, { kind: 'ask', parts: made.parts })
    reaches = `${made.reaches}\n\n(the closing message beside it)\n${c.say.trim()}`
    id = s.freeId(o.from)
  }
  // a stale list is read anew here, where a chat can wait for it; another chat's refresh in hand: the list as it is
  if (!asof && w.refresh !== false && now - (s.read(S.listName(root))?.at ?? 0) > S.STALE) S.refresh(s, root, now)
  const r = w.rulings(), list = S.todayList(root), texts = [...c.parts.map((p) => p.text), L.plain(reaches)]
  const short = shortList(r, texts, 25), sections = r.sections(short).slice(0, 5), at = asof ? ` --asof ${o.asof}` : ''
  const day = asof ?? now, typed = S.his(w.log).filter((h) => h.at <= day && day - h.at < L.DAY).slice(-8).map((h) => L.cut(h.text, 600))
  const q = new Set(L.wordsOf(reaches)), like = (t) => { const ws = L.wordsOf(t); return ws.filter((x) => q.has(x)).length / Math.sqrt(ws.length + 20) }
  const order = c.review ? slashed(resolve(w.cwd, o['review-order'])) : `${s.home}/cases/${id}.order.md`
  const judge = L.judgeOrder({
    id, script: S.SCRIPT, at, review: c.review, reaches, parts: c.parts, his: typed,
    rulings: short.map((d) => S.rulingLine(r, d)), sections, items: r.items(reaches).slice(0, 5).map((u) => `[${u.id}] ${L.cut(u.body.split('\n')[0])}`),
    workOrder: [...S.hisOrder(r), ...S.orderLinesOf(r, sections)], list,
    helpers: S.helperLines(s, session, day).sort((a, z) => like(z) - like(a)).slice(0, 6),
    earlier: s.cases(session).filter((x) => x.seal).flatMap((x) => x.parts.map((p) => ({ p, v: x.seal.verdicts.find((v) => v.n === p.n), x }))).filter(({ v }) => v).sort((a, z) => like(z.p.text) - like(a.p.text)).slice(0, 6).map(({ p, v, x }) => `${v.v} ${v.by} (case ${x.id}) to: ${L.cut(p.text, 150)}`),
    about: r.about,
  })
  const text = c.review ? L.withJudge(judge, before) : judge
  if (c.review) writeFileSync(order, text); else s.write(`cases/${id}.order.md`, text)
  s.saveCase({ id, ...c, order, orderHash: S.hash(text), his: typed, short, list: { at: r.saved?.at ?? null, branches: r.saved?.branches ?? 0 } })
  const seal = `node ${S.SCRIPT} seal ${id}${page ? ` --page ${page}` : ''}`
  return page
    ? `case ${id}: ${c.parts.length} to judge.${c.review ? ` The judge's order stands at the head of ${order}.\nNext: start the page's reviewer as always, whole order file ${order}; send it nothing afterwards.` : `\nNext: start ONE fresh Opus helper, high thinking. Its whole prompt: "${L.START(order)}"`}\nThen: ${seal}\nThen publish.`
    : `case ${id}: ${c.parts.length} to judge.\nNext: start ONE fresh Opus helper, high thinking. Its whole prompt: "${L.START(order)}" Add nothing and send it nothing afterwards.\nThen, with a 4-minute limit: ${seal}\nThen send the same ${c.parts.length > 1 ? 'card' : 'box'} again, unchanged.`
}

/* ---------- its seal ---------- */
const nap = (ms) => new Promise((done) => setTimeout(done, ms))
/** The judge's report, waited for; null while it is not back. */
async function judgeOf(w, c) {
  const until = Date.now() + w.wait
  for (;;) {
    const h = S.helperWith(w.log, c.order)
    if (h) for (const j of [...L.entries(h.text)].reverse()) for (const u of L.toolCalls(j)) if (u.name === 'SubagentHandback' && u.input?.message) return { ...h, report: u.input.message, backAt: Date.parse(j.timestamp), sentLater: sentTo(w.log, h.id) }
    if (Date.now() >= until) return null
    await nap(3000)
  }
}
/** Has the asking chat sent this helper anything after its start? */
const sentTo = (log, id) => [...L.entries((S.readText(log) ?? '').split('\n').filter((l) => l.includes('SendMessage') && l.includes(id)).join('\n'))].some((j) => L.toolCalls(j).some((u) => u.name === 'SendMessage' && u.input?.to === id))
async function seal(w, { words, o }) {
  const { s } = w, c = s.read(`cases/${words[0]}.json`) ?? refuse(`no case ${words[0] ?? ''}`)
  if (c.session !== w.session) refuse(`case ${c.id} is another chat's`)
  let report, judge = null
  if (o['judge-file']) report = S.readText(resolve(w.cwd, o['judge-file'])) ?? refuse(`no such file: ${o['judge-file']}`)
  else {
    judge = await judgeOf(w, c)
    if (!judge) return { code: 3, out: `case ${c.id}: its judge has not handed back yet. Run this again when the helper's notice comes.` }
    report = judge.report
  }
  const bad = L.sealProblems(c, judge ?? { first: '', report }, judge ? S.hash(S.readText(c.order) ?? '') : c.orderHash)
  if (c.kind === 'page') {
    const file = o.page ? slashed(resolve(w.cwd, o.page)) : c.page, raw = S.readText(file) ?? refuse(`no such page: ${file}`)
    // the guard stores the words' hash as the reviewer hands back; where no guard ran, the file's own time must do
    const left = c.handback?.textHash, moved = left ? S.textHash(raw) !== left : !!judge && statSync(file).mtimeMs > judge.backAt + 1000
    if (moved) bad.push('the page\'s words changed after its reviewer handed back: have the page as it now stands reviewed again')
    else {
      // the reviewer may have mended the words as it judged them: what it left is what it judged
      const now = L.pageParts(raw), box = c.parts.filter((p) => p.n === 'B')
      Object.assign(c, { zero: now.zero, parts: [...now.parts, ...box] })
      const missing = c.parts.filter((p) => !L.verdictsIn(report).some((v) => String(v.n) === String(p.n)))
      if (missing.length && !bad.some((b) => /no line for/.test(b))) bad.push(`its report has no line for ${missing.map((p) => `Q${p.n}:`).join(' ')}`)
    }
  }
  if (bad.length) refuse(`case ${c.id} is not sealed:\n${bad.map((b) => '  ' + b).join('\n')}`)
  const verdicts = L.verdictsIn(report).filter((v) => c.parts.some((p) => String(p.n) === String(v.n)))
  s.saveCase({ ...c, seal: { at: w.now, judge: judge?.id ?? null, verified: !!judge, verdicts } })
  const told = verdicts.map((v) => `Q${v.n}: ${v.v} ${v.answer} ${v.why}`.replace(/\s+/g, ' ').trim()), all = verdicts.every((v) => v.v === 'ASK')
  return { code: 0, out: `case ${c.id} is sealed.\n${told.join('\n')}\n${all ? `Every one is ASK: ${c.kind === 'page' ? 'publish the page' : 'send the same words again, unchanged'}, within a day.` : L.AFTER}` }
}

/* ---------- the count ---------- */
const weigh = (u) => (u.input_tokens ?? 0) + 1.25 * (u.cache_creation_input_tokens ?? 0) + 0.1 * (u.cache_read_input_tokens ?? 0) + 5 * (u.output_tokens ?? 0)
/** What the gate did and cost, from its own log and the chats' logs. Typed questions are counted here and only here: the day
 *  one that he had settled reaches him, the check on them is added (D4573). */
function score(w, { o }) {
  const days = +(o.days ?? 14), since = w.now - days * L.DAY, { s } = w
  const seen = s.lines('log.jsonl').filter((l) => l.at >= since)
  const tally = (items) => { const m = new Map(); for (const i of items) m.set(i, (m.get(i) ?? 0) + 1); return [...m].sort((a, z) => z[1] - a[1]).map(([k, n]) => `${k}: ${n}`).join(', ') || 'none' }
  const cases = [], orders = new Set()
  try { for (const n of readdirSync(`${s.home}/cases`)) if (n.endsWith('.json')) { const c = s.read(`cases/${n}`); if (c?.made >= since) { cases.push(c); if (!c.review) orders.add(c.order) } } } catch { /* none yet */ }
  const cost = { all: 0, judges: 0, asking: 0, refused: 0 }, typed = []
  const steps = (text, helper) => {
    const use = new Map(), first = helper ? L.firstMessage(text) : '', judge = helper && [...orders].some((x) => slashed(first).includes(x))
    let again = false, box = ''
    for (const j of L.entries(text)) {
      const at = Date.parse(j.timestamp)
      // only what follows a report the gate itself refused: a helper may also be sent on after a good one
      if (helper && j.type === 'user' && JSON.stringify(j.message?.content ?? '').includes('ASK GATE (his D4573): your report is not delivered yet')) again = true
      if (j.type !== 'assistant' || !(at >= since)) continue
      const calls = L.toolCalls(j), m = j.message ?? {}, e = use.get(m.id) ?? { w: 0, to: 'none' }
      if (m.usage) e.w = weigh(m.usage)
      if (judge) e.to = 'judges'
      else if (helper) { if (again) e.to = 'refused' }
      else if (calls.some((u) => /ask-gate\.mjs/.test(JSON.stringify(u.input)) || (u.name === 'Agent' && [...orders].some((x) => String(u.input?.prompt).includes(x))))) e.to = 'asking'
      use.set(m.id, e)
      for (const u of calls) { if (u.name === 'SubagentHandback') again = false; if (u.name === 'mcp__ccd_turn__wrap_up') box = u.input?.ask ?? '' }
      if (helper || m.stop_reason !== 'end_turn') continue
      const said = (m.content ?? []).filter((x) => x.type === 'text').map((x) => x.text).join('\n')
      for (const q of L.proseQuestions(said)) typed.push({ at, q, box })
      box = ''
    }
    return use
  }
  const add = (use) => { for (const e of use.values()) { cost.all += e.w; if (e.to !== 'none') cost[e.to] += e.w } }
  const recent = (p) => { try { return statSync(p).mtimeMs >= Math.min(since, Date.now() - days * L.DAY) } catch { return false } }
  const dirs = (() => { try { return readdirSync(w.projects) } catch { return [] } })()
  for (const d of dirs) for (const n of (() => { try { return readdirSync(`${w.projects}/${d}`) } catch { return [] } })()) {
    const p = `${w.projects}/${d}/${n}`
    if (!n.endsWith('.jsonl') || !recent(p)) continue
    const from = typed.length
    add(steps(S.readText(p) ?? '', false))
    for (const t of typed.slice(from)) t.chat = d.split('-').slice(-3).join('-')
    let helpers = []
    try { helpers = readdirSync(p.replace(/\.jsonl$/, '/subagents')) } catch { /* none */ }
    for (const h of helpers) if (h.endsWith('.jsonl')) add(steps(S.readText(`${p.replace(/\.jsonl$/, '/subagents')}/${h}`) ?? '', true))
  }
  const mine = cost.judges + cost.asking + cost.refused, share = cost.all ? 100 * mine / cost.all : 0
  const part = (n) => `${(cost.all ? 100 * n / cost.all : 0).toFixed(1)}%`
  const verdicts = cases.flatMap((c) => c.seal?.verdicts ?? []).map((v) => v.v)
  const finds = (() => { try { return readdirSync(`${s.home}/finds`).flatMap((n) => s.lines(`finds/${n}`)).filter((f) => f.at >= since) } catch { return [] } })()
  return [
    `THE ASK GATE, the last ${days} days`,
    `Calls by lane: ${tally(seen.map((l) => l.lane))}`, `Refusals by rule: ${tally(seen.filter((l) => l.rule).map((l) => l.rule))}`,
    `Refusals by door: ${tally(seen.filter((l) => l.lane === 'refused').map((l) => l.door))}`,
    `Judges' verdicts: ${tally(verdicts)}`, `Finds stored: ${tally(finds.map((f) => f.state))}`,
    `Orders that name no report: ${seen.filter((l) => (l.door === 'Agent' || l.door === 'SendMessage') && l.lane === 'free' && !l.named).length}`,
    `Its share of all tokens (weighted): ${share.toFixed(1)}% (judges ${part(cost.judges)}, the asking chats' steps ${part(cost.asking)}, reports sent twice ${part(cost.refused)})`,
    o.allowance ? `Of his allowance: ${o.allowance}% was used in those days, so about ${(share * o.allowance / 100).toFixed(1)}% went to it` : 'Of his allowance: give --allowance <the percent used in those days> to have its part',
    `Typed questions: ${typed.length}`, ...typed.sort((a, z) => a.at - z.at).map((t) => `  ${new Date(t.at).toISOString().slice(0, 16)} ${t.chat}${t.box ? ' (a box asked too)' : ''}: ${L.cut(t.q, 160)}`),
  ].join('\n')
}

/* ---------- the lookups, and the rest ---------- */
const COMMANDS = {
  case: (w, a) => makeCase(w, a), seal, score,
  look(w, { words }) {
    const text = words.join(' ') || refuse('look "<question>"'), r = w.rulings()
    return L.R6(S.near({ ...w, r, list: S.todayList(w.root), words: L.orderWords(text) }))
  },
  near(w, { words }) {
    const text = words.join(' ') || refuse('near "<words>"'), r = w.rulings()
    return [...r.rulings(text).slice(0, 15).map((d) => S.rulingLine(r, d)), '--- open to-do items', ...r.items(text).slice(0, 6).map((u) => `[${u.id}] ${L.cut(u.body.split('\n')[0])}`), '', r.about].join('\n')
  },
  row(w, { words }) {
    const id = String(words[0] ?? '').toUpperCase(), r = w.rulings(), live = r.rows(id), dead = r.deadRows[id] ?? (r.saved?.dead?.includes(id) ? 'its row stands in an archive of another branch' : null)
    if (dead) return `REPLACED OR SPENT, not in force:\n${dead}`
    return live.length ? live.join('\n=== another ruling of the same number, or another version\n') : refuse(`no such ruling: ${id}`)
  },
  section(w, { words }) {
    const name = words.join(' ').toLowerCase() || refuse('section "<name>"'), r = w.rulings(), [page, head] = name.includes('§') ? name.split('§').map((x) => x.trim()) : ['', name], out = []
    for (const f of r.own) if (f.path.startsWith('.claude/rules/decisions/') && (!page || f.path.toLowerCase().includes(`/${page}`))) {
      const t = f.text.replace(/\r/g, '').split(/\n(?=#{2,4} )/)
      t.forEach((x, i) => { if (/^#/.test(x) && x.split('\n')[0].toLowerCase().includes(head)) { const deep = /^#+/.exec(x)[0].length; let j = i + 1; while (t[j] && /^#+/.exec(t[j])[0].length > deep) x += '\n' + t[j++]; out.push(`${f.path}\n${x.trim()}`) } })
    }
    return out.length ? out.join('\n\n') : refuse(`no section named "${name}" in this folder's pages`)
  },
  item: (w, { words }) => w.rulings().units.find((u) => u.kind === 'item' && u.id === String(words[0] ?? '').replace(/[[\]]/g, '').toUpperCase())?.body ?? refuse(`no open item ${words[0] ?? ''}`),
  today: (w) => { const l = S.todayList(w.root) ?? refuse('no list here'); return ['Nobody can do today:', ...L.listLines(l, 'cannot'), '', 'Ruled, not built yet:', ...L.listLines(l, 'ruled')].join('\n') },
  list(w, { o }) {
    if (o.refresh || w.asof) { const l = S.refresh(w.s, w.root, w.now, w.asof); if (!l) return 'Another chat is reading it now: the list as it stands is used until then.' }
    return w.rulings().about
  },
  async check(w, { words }) {
    const { answer } = await import('../../.claude/hooks/ask-gate.mjs'), text = S.readText(!words[0] || words[0] === '-' ? 0 : resolve(w.cwd, words[0])) ?? refuse('check <file | ->')
    const out = (await answer(JSON.parse(text), { ...w.where, dry: true, refresh: false }))?.hookSpecificOutput
    return out?.permissionDecision === 'deny' ? `Refused:\n${out.permissionDecisionReason}` : out?.additionalContext ? `Passes, with these words:\n${out.additionalContext}` : 'Passes.'
  },
}
/** One command: { code, out }. */
export async function run(argv, where = S.realWhere()) {
  try {
    const { words, o } = parse(argv), name = words.shift(), command = COMMANDS[name]
    if (!command) refuse(`commands: ${Object.keys(COMMANDS).join(', ')} (see the head of ${S.SCRIPT})`)
    const { home, projects, now, cwd, session, wait, refresh } = where, asof = o.asof ? Date.parse(o.asof) || refuse(`--asof takes a time, such as 2026-12-25T06:50Z, not ${o.asof}`) : null
    const root = S.rootOf(cwd) ?? S.rootOf(resolve(S.SCRIPT, '..')), s = S.store({ home, now })
    const w = { where, home, projects, now, cwd, session, wait, refresh, asof, root, s, log: S.chatLog({ projects, session }), rulings: () => { if (asof && !s.read(S.listName(root, asof))) S.refresh(s, root, now, asof); return S.rulings({ s, root, now, asof }) } }
    const r = await command(w, { words, o })
    return typeof r === 'string' ? { code: 0, out: r } : r
  } catch (e) { return e instanceof Refused ? { code: 2, out: `ask-gate: ${e.message}` } : { code: 1, out: `ask-gate failed: ${e.stack}` } }
}
if (process.argv[1] && slashed(resolve(process.argv[1])) === slashed(fileURLToPath(import.meta.url))) {
  const r = await run(process.argv.slice(2))
  process.stdout.write(r.out + '\n')
  process.exitCode = r.code
}
