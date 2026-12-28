#!/usr/bin/env node
// THE ASK GATE'S COMMANDS — [ASK-GATE], his D4568 and D4573. Before a question or a drawing reaches him, a chat looks at what he has
// already settled and at what nobody can do in the app today. The guard (.claude/hooks/ask-gate.mjs) makes the main chat look
// once; these are the look by hand, for a chat that draws by itself, for Codex and for the cloud, and the count of what it did.
// The design: raptor-port/docs/superpowers/plans/2026-12-25-ask-gate-design.md.
//   node raptor-port/scripts/ask-gate.mjs <command>
//     look "<question>"                          his nearest rulings, his order of work, what nobody can do today
//     near "<words>"                             the search alone, more of it, with the nearest open to-do items
//     row D<n>                                   a ruling's whole row, from whichever branch holds it
//     section "<name>"                           a section of a rulings page, whole
//     item <NAME>                                an open to-do item
//     today                                      what nobody can do today, and what is ruled and not built
//     list [--refresh]                           the list of every branch's rulings: its age, or read anew
//     hold [<name>=]<path>... [--remove <name>] [--to <address>]  what the list of these files lacks (D4594), and the list with each ruling's rule
//     check <file | ->                           what the guard would do with a hook's JSON; writes nothing
//     score [--days 14] [--allowance <percent>]  what it stopped and what it cost; typed questions, counted
// Exit 0 done, 2 refused, 1 its own failure. The rules: ask-gate-lib.mjs; the disk: ask-gate-store.mjs. Tests: ask-gate.test.mjs.
import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as L from './ask-gate-lib.mjs'
import * as S from './ask-gate-store.mjs'

class Refused extends Error {}
const refuse = (why) => { throw new Refused(why) }
/** The words and the options of a command line. */
function parse(argv) {
  const words = [], o = {}
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([a-z-]+)$/.exec(argv[i])
    if (!m) words.push(argv[i])
    else if (m[1] === 'refresh') o.refresh = true
    else { if (argv[i + 1] === undefined || /^--/.test(argv[i + 1])) refuse(`${argv[i]} needs a value`); const v = argv[++i]; if (m[1] === 'remove') (o.remove ??= []).push(v); else o[m[1]] = v }
  }
  return { words, o }
}

/* ---------- the count ---------- */
const weigh = (u) => (u.input_tokens ?? 0) + 1.25 * (u.cache_creation_input_tokens ?? 0) + 0.1 * (u.cache_read_input_tokens ?? 0) + 5 * (u.output_tokens ?? 0)
const ls = (d) => { try { return readdirSync(d) } catch { return [] } }
/** What the gate did and cost, from its own log and the chats' logs. Typed questions are counted here and only here: the day
 *  one that he had settled reaches him, the check on them is added (D4573). */
function score(w, { o }) {
  const days = +(o.days ?? 14), since = w.now - days * L.DAY, { s } = w
  const seen = s.logged().filter((l) => l.at >= since)
  const tally = (items) => { const m = new Map(); for (const i of items) m.set(i, (m.get(i) ?? 0) + 1); return [...m].sort((a, z) => z[1] - a[1]).map(([k, n]) => `${k}: ${n}`).join(', ') || 'none' }
  const cost = { all: 0, again: 0, reports: 0, words: 0 }, typed = []
  // every helper carries the start words with each step it takes, written once and read from then on; a letter is about a quarter of a token
  const start = L.startWords(S.todayList(w.root)).length / 4
  // a chat that only reads about the gate is refused nothing: the answer to a call it watches, and an error
  const WATCHED = /^(?:mcp__ccd_turn__wrap_up|AskUserQuestion|SendUserFile|mcp__claude-artifacts__\w+|Agent|SendMessage|SubagentHandback)$/
  const count = (path, helper) => {
    const use = new Map(), watched = new Set()
    let again = false, handed = false, box = ''
    for (const l of S.linesOf(path)) {
      let j
      try { j = JSON.parse(l) } catch { continue }
      const at = Date.parse(j.timestamp)
      if (j.type !== 'assistant') {
        if (helper && !handed && l.includes('End your final report with')) handed = true
        // only what follows a call the gate itself refused: a helper may also be sent on after a good report
        const said = j.type === 'user' && Array.isArray(j.message?.content) ? JSON.stringify(j.message.content.filter((x) => x?.type === 'tool_result' && x.is_error && watched.has(x.tool_use_id))) : ''
        if (/ASK GATE \(his D\d+(?:, D\d+)*\): (?:stopped\b|not started|not sent|your report is not delivered yet)/.test(said)) again = true
        continue
      }
      const calls = L.toolCalls(j)
      for (const u of calls) if (WATCHED.test(u.name)) watched.add(u.id)
      if (!(at >= since)) continue
      const m = j.message ?? {}, e = use.get(m.id) ?? { w: 0, again: false, first: !use.size }
      if (m.usage) e.w = weigh(m.usage)
      if (again) e.again = true
      use.set(m.id, e)
      for (const u of calls) {
        if (u.name === 'SubagentHandback' || !helper) again = false   // a chat's one step that sends it again; a helper's, up to its next report
        if (helper || u.name !== 'mcp__ccd_turn__wrap_up') continue
        box = u.input?.ask ?? ''
        for (const q of L.proseQuestions(u.input?.recap ?? '')) typed.push({ at, q, box: ' in the box\'s summary' })
      }
      if (helper || m.stop_reason !== 'end_turn') continue
      const said = (m.content ?? []).filter((x) => x.type === 'text').map((x) => x.text).join('\n')
      for (const q of L.proseQuestions(said)) typed.push({ at, q, box: box ? ' (a box asked too)' : '' })
      box = ''
    }
    for (const e of use.values()) { cost.all += e.w; if (e.again) cost[helper ? 'reports' : 'again'] += e.w; else if (handed) cost.words += start * (e.first ? 1.25 : 0.1) }
  }
  const recent = (p) => { try { return statSync(p).mtimeMs >= Math.min(since, Date.now() - days * L.DAY) } catch { return false } }
  for (const d of ls(w.projects)) for (const n of ls(`${w.projects}/${d}`)) {
    const p = `${w.projects}/${d}/${n}`, dir = p.replace(/\.jsonl$/, '/subagents')
    if (!n.endsWith('.jsonl') || !recent(p)) continue
    const from = typed.length
    count(p, false)
    for (const t of typed.slice(from)) t.chat = d.split('-').slice(-3).join('-')
    for (const h of ls(dir)) if (h.endsWith('.jsonl')) count(`${dir}/${h}`, true)
  }
  const mine = cost.again + cost.reports + cost.words, share = cost.all ? 100 * mine / cost.all : 0
  const part = (n) => `${(cost.all ? 100 * n / cost.all : 0).toFixed(1)}%`
  const finds = s.names('finds').flatMap((n) => s.lines(`finds/${n}`)).filter((f) => f.at >= since)
  const all = s.pages(), idle = (l, n) => l.says === 'CLEARS' && all.some((p) => p.want === l.mark) && L.pageOf(all, l.mark).said.find((x) => x.n === n).no
  const words = all.flatMap((l, n) => l.says && l.at >= since ? [idle(l, n) ? 'CLEARS, not counted' : l.says] : [])
  return [
    `THE ASK GATE, the last ${days} days`,
    `Calls by lane: ${tally(seen.map((l) => l.lane))}`, `Refusals by rule: ${tally(seen.filter((l) => l.rule).map((l) => l.rule))}`,
    `Refusals by door: ${tally(seen.filter((l) => l.lane === 'refused').map((l) => l.door))}`, `Finds stored: ${tally(finds.map((f) => f.state))}`,
    `Pages: gone up ${seen.filter((l) => l.lane === 'looked' && l.door !== 'hold' && l.cleared).length} cleared by a second helper, ${seen.filter((l) => l.uncleared).length} on his own word; stopped for want of one ${seen.filter((l) => l.rule === 'R9' && l.door !== 'hold').length}. Helpers' words on them: ${tally(words)}`,
    `Orders that name no report: ${seen.filter((l) => (l.door === 'Agent' || l.door === 'SendMessage') && l.lane === 'free' && !l.named).length}`,
    `Its share of all tokens (weighted): ${share.toFixed(1)}% (questions and orders sent again ${part(cost.again)}, reports sent again ${part(cost.reports)}, the words handed to helpers ${part(cost.words)})`,
    o.allowance ? `Of his allowance: ${o.allowance}% was used in those days, so about ${(share * o.allowance / 100).toFixed(1)}% went to it` : 'Of his allowance: give --allowance <the percent used in those days> to have its part',
    `Typed questions: ${typed.length}`, ...typed.sort((a, z) => a.at - z.at).map((t) => `  ${new Date(t.at).toISOString().slice(0, 16)} ${t.chat}${t.box}: ${L.cut(t.q, 160)}`),
  ].join('\n')
}

/* ---------- the lookups, and the rest ---------- */
const COMMANDS = {
  look(w, { words }) {
    const text = words.join(' ') || refuse('look "<question>"')
    return L.R1({ parts: [text], near: S.near({ ...w, r: w.rulings(), list: S.todayList(w.root), texts: [text] }), script: S.SCRIPT }).replace(/^ASK GATE \([^)]*\): stopped once; send it again and it goes through\. It asks him: /, 'Before you ask him, or draw it for him: ')
  },
  near(w, { words }) {
    const text = words.join(' ') || refuse('near "<words>"'), r = w.rulings()
    return [...r.rulings(text).slice(0, 15).map((d) => [S.rulingLine(r, d), S.whereOf(r, d)].filter(Boolean).join(' ')), '--- open to-do items', ...r.items(text).slice(0, 6).map((u) => `[${u.id}] ${L.cut(u.body.split('\n')[0])}`), '', r.about].join('\n')
  },
  row(w, { words }) {
    const id = String(words[0] ?? '').toUpperCase(), r = w.rulings(), live = r.units.filter((u) => u.kind === 'ruling' && u.id === id).map((u) => [S.standsOn(u), u.body].filter(Boolean).join('\n')), dead = r.deadRows[id] ?? [], here = r.revived.filter((u) => u.id === id)
    if (!live.length && !dead.length) refuse(`no such ruling: ${id}`)
    return [...(live.length ? [live.join('\n=== another ruling of the same number, or another version\n')] : []), ...(dead.length ? [`REPLACED OR SPENT, not in force:\n${dead.join('\n')}`] : []), ...here.map((u) => `${S.standsOn(u)}:\n${u.body}`)].join('\n\n')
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
  list: (w, { o }) => o.refresh && !S.refresh(w.s, w.root, w.now) ? 'Another chat is reading it now: the list as it stands is used until then.' : w.rulings().about,
  async check(w, { words }) {
    const { answer } = await import('../../.claude/hooks/ask-gate.mjs'), text = S.readText(!words[0] || words[0] === '-' ? 0 : resolve(w.cwd, words[0])) ?? refuse('check <file | ->')
    const { home, projects, now, session } = w.where, out = (await answer(JSON.parse(text), { home, projects, now, session, dry: true, refresh: false }))?.hookSpecificOutput
    return out?.permissionDecision === 'deny' ? `Refused:\n${out.permissionDecisionReason}` : out?.additionalContext ? `Passes, with these words:\n${out.additionalContext}` : 'Passes.'
  },
  async hold(w, { words, o }) {
    if (!words.length) refuse('hold [<name>=]<path>... : the page, and every other file sent with it, under the names they are sent by')
    const { answer } = await import('../../.claude/hooks/ask-gate.mjs'), { home, projects, now, session, refresh } = w.where, hold = {}
    const files = words.map((x) => { const i = x.indexOf('='); return i > 0 ? { as: x.slice(0, i), path: resolve(w.cwd, x.slice(i + 1)) } : { path: resolve(w.cwd, x) } })
    const why = (await answer({ hook_event_name: 'PreToolUse', session_id: session, cwd: w.cwd, tool_name: 'mcp__claude-artifacts__publish_files', tool_input: { files, ...(o.remove ? { remove: o.remove } : {}), ...(o.to ? { slug: o.to } : {}) } }, { home, projects, now, refresh, hold }))?.hookSpecificOutput.permissionDecisionReason
    // its list whole and no helper's word on it yet: that is said after the list
    const no = hold.clear ? null : why
    if (!why && hold.lane !== 'looked') refuse(hold.lane === 'free' ? 'none of these files is a page' : 'not read, unchecked: a page here cannot be read')
    const r = w.rulings(), list = (hold.list?.marks ?? []).flatMap((m) => m.ids.map((id) => `  ${m.says}${m.words ? `: ${m.words}` : ''} | ${S.rulingLine(r, id)}`))
    return [no ?? `Its list is whole, for this version of the page. ${why ?? hold.by ?? ''}`.trim(), ...(o.to ? [] : ['Does it take the place of a page he has? Then run this with --to <that page\'s address>: what was held of that one is shown to the helper.']), ...(list.length ? ['Its list as it stands, each with its ruling:', ...list] : [])].join('\n')
  },
  score,
}
/** One command: { code, out }. */
export async function run(argv, where = S.realWhere()) {
  try {
    const { words, o } = parse(argv), command = COMMANDS[words.shift()]
    if (!command) refuse(`commands: ${Object.keys(COMMANDS).join(', ')} (see the head of ${S.SCRIPT})`)
    const { home, projects, now, cwd, session } = where, root = S.rootOf(cwd) ?? S.rootOf(resolve(S.SCRIPT, '..')), s = S.store({ home, now })
    const w = { where, projects, now, cwd, session, root, s, log: S.chatLog({ projects, session }), rulings: () => S.rulings({ s, root, now }) }
    return { code: 0, out: await command(w, { words, o }) }
  } catch (e) { return e instanceof Refused ? { code: 2, out: `ask-gate: ${e.message}` } : { code: 1, out: `ask-gate failed: ${e.stack}` } }
}
const real = (p) => { try { const r = realpathSync.native(p); return process.platform === 'win32' ? r.toLowerCase() : r } catch { return null } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  const r = await run(process.argv.slice(2))
  process.stdout.write(r.out + '\n')
  process.exitCode = r.code
}
