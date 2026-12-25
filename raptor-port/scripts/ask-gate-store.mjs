// THE ASK GATE'S DISK — [ASK-GATE], his D4568 and D4570: its store, the chats' logs and the list of rulings of every branch.
// The guard (.claude/hooks/ask-gate.mjs) and the commands (ask-gate.mjs) share it; the rules are in ask-gate-lib.mjs.
// The store is ~/.claude/ask-gate/, one for every chat on this PC. Several chats write at once, so a file is written under a
// temporary name and renamed: nobody ever reads half a file. No packages.
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DAY, LIST_FILE, entries, firstMessage, hisLines, isOrderLine, orderLines, plain, readList, ruleOf, search, cut } from './ask-gate-lib.mjs'

export const SCRIPT = fileURLToPath(new URL('./ask-gate.mjs', import.meta.url)).replace(/\\/g, '/')
export const STALE = 10 * 60e3
const CLAUDE = join(homedir(), '.claude').replace(/\\/g, '/')
/** Where everything stands; the tests hand in their own. */
export const realWhere = () => ({
  home: process.env.ASK_GATE_HOME || `${CLAUDE}/ask-gate`, projects: `${CLAUDE}/projects`, now: Date.now(), cwd: process.cwd(),
  session: process.env.CLAUDE_CODE_SESSION_ID, wait: 200e3, refresh: process.env.ASK_GATE_NO_REFRESH ? false : undefined,
})
export const hash = (t) => createHash('sha256').update(t).digest('hex')
/** A page by its words alone: a new picture or style leaves it as it was. */
export const textHash = (raw) => hash(plain(raw))
export const readText = (p) => { try { return readFileSync(p, 'utf8') } catch { return null } }
const slashed = (p) => String(p).replace(/\\/g, '/')

/* ---------- the store ---------- */
export function store({ home, now, dry }) {
  const read = (name, none = null) => { try { return JSON.parse(readFileSync(`${home}/${name}`, 'utf8')) } catch { return none } }
  const write = (name, value) => {
    if (dry) return
    const p = `${home}/${name}`, t = `${p}.${process.pid}.tmp`
    mkdirSync(dirname(p), { recursive: true }); writeFileSync(t, typeof value === 'string' ? value : JSON.stringify(value)); renameSync(t, p)
  }
  const append = (name, lines) => { if (!dry && lines.length) { mkdirSync(dirname(`${home}/${name}`), { recursive: true }); appendFileSync(`${home}/${name}`, lines.map((l) => JSON.stringify(l) + '\n').join('')) } }
  const lines = (name) => { const t = readText(`${home}/${name}`); return t ? [...entries(t)] : [] }
  const names = (dir) => { try { return readdirSync(`${home}/${dir}`) } catch { return [] } }
  return {
    home, read, write, append, lines,
    log: (entry) => append('log.jsonl', [{ at: now, ...entry }]),
    /** This chat's cases, the newest first. */
    cases: (session) => names('cases').filter((n) => n.endsWith('.json')).map((n) => read(`cases/${n}`)).filter((c) => c?.session === session).sort((a, z) => (z.seal?.at ?? z.made) - (a.seal?.at ?? a.made)),
    saveCase: (c) => write(`cases/${c.id}.json`, c),
    /** The next case number for these words: one already judged is kept, its verdict standing in front of the next judge. */
    freeId: (id) => { let n = 1, out = id; while (read(`cases/${out}.json`)?.seal) out = `${id}-${++n}`; return out },
    /** What this chat has been shown before a drawing, and what passed for him in it. */
    chat: (session) => ({ looked: [], passed: [], ...read(`looked/${session}.json`, {}) }),
    saveChat: (session, chat) => write(`looked/${session}.json`, chat),
    /** Every helper's last report of the last 14 days, the newest first. */
    reports: () => {
      const by = new Map()
      for (const n of names('finds')) {
        try { if (Date.now() - statSync(`${home}/finds/${n}`).mtimeMs > 14 * DAY) continue } catch { continue }
        for (const f of lines(`finds/${n}`)) { if (now - f.at > 14 * DAY || f.state === 'HIS TO DECIDE') continue; const r = by.get(f.agent); if (r && r.at === f.at) r.finds.push(f); else if (!r || r.at < f.at) by.set(f.agent, { agent: f.agent, at: f.at, finds: [f] }) }
      }
      return [...by.values()].sort((a, z) => z.at - a.at)
    },
    finds: (session, since) => lines(`finds/${session}.jsonl`).filter((f) => f.at >= since),
  }
}

/* ---------- the chats' logs ---------- */
export const chatLog = ({ projects, session, transcript }) => {
  if (transcript && existsSync(transcript)) return slashed(transcript)
  try { for (const d of readdirSync(projects)) if (existsSync(`${projects}/${d}/${session}.jsonl`)) return slashed(`${projects}/${d}/${session}.jsonl`) } catch { /* no logs here */ }
  return null
}
const helpersOf = (log) => log && log.replace(/\.jsonl$/, '/subagents')
export const helperLog = (log, id) => log && `${helpersOf(log)}/agent-${String(id).replace(/^agent-/, '')}.jsonl`
export const his = (log) => hisLines(readText(log ?? '') ?? '')
/** The newest helper of this chat whose first message names this order: { id, first, fork, log }. */
export function helperWith(log, order) {
  const dir = helpersOf(log), found = []
  let names = []
  try { names = readdirSync(dir) } catch { /* it has none */ }
  for (const n of names) {
    if (!n.endsWith('.jsonl')) continue
    const p = `${dir}/${n}`, text = readText(p) ?? '', first = firstMessage(text)
    if (!slashed(first).includes(order)) continue
    let meta = {}
    try { meta = JSON.parse(readFileSync(p.replace(/\.jsonl$/, '.meta.json'), 'utf8')) } catch { /* an older helper has none */ }
    found.push({ id: n.slice(6, -6), first, text, fork: meta.agentType === 'fork', at: statSync(p).mtimeMs })
  }
  return found.sort((a, z) => z.at - a.at)[0] ?? null
}

/* ---------- the project folder the work stands in, and the list ---------- */
/** The top of the working folder `cwd` stands in, or null outside the project. */
export function rootOf(cwd) {
  for (let d = slashed(cwd ?? ''); d; ) { if (existsSync(`${d}/raptor-port/docs`)) return d; const up = slashed(dirname(d)); if (up === d) break; d = up }
  return null
}
/** One name for a project whatever folder it is worked in: the main folder's, read from a copy's own `.git` file. */
export const repoName = (root) => basename(/^gitdir:\s*(.+?)[\\/]\.git[\\/]/m.exec(readText(`${root}/.git`) ?? '')?.[1] ?? root)
const git = (root, args, opts = {}) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true, ...opts })
/** The list of what nobody can do today: this folder's own, `main`'s only where it has none — the branch that builds a step
 *  must not be told the step cannot happen. */
export function todayList(root) {
  if (!root) return null
  const own = readText(`${root}/${LIST_FILE}`)
  if (own !== null) return readList(own)
  try { return readList(git(root, ['show', `origin/main:${LIST_FILE}`], { timeout: 5000 })) } catch { return null }
}

/* ---------- the list of rulings ---------- */
const WANT = ['.claude/decisions-full', '.claude/rules/decisions', 'OUTSTANDING.md', 'DECISIONS-ARCHIVE.md', 'OUTSTANDING-ARCHIVE.md']
const kindOf = (p) => p.startsWith(WANT[0]) ? 'ruling' : p.startsWith(WANT[1]) ? 'page' : p === WANT[2] ? 'item' : p === WANT[3] ? 'dead' : 'done'
/** One file cut into units: a ruling's row, a to-do item (its first 6,000 characters), a page line that names a ruling. */
function cutFile(path, text) {
  const kind = kindOf(path), t = text.replace(/\r/g, '')
  if (kind === 'ruling') return [...t.matchAll(/^\| (D\d+) \|.*$/gm)].map((m) => ({ kind, id: m[1], body: m[0] }))
  if (kind === 'dead') return [...t.matchAll(/^\| (D\d+) \|.*$/gm)].map((m) => ({ kind, id: m[1], body: m[0].slice(0, 1200) }))
  if (kind === 'done') return [...t.matchAll(/^### \[([A-Z0-9-]+)\]/gm)].map((m) => ({ kind, id: m[1], body: '' }))
  if (kind === 'item') return t.split(/\n(?=#{2,3} )/).map((p) => ({ kind, id: /^### \[([A-Z0-9-]+)\]/.exec(p)?.[1], body: p.slice(0, 6000) })).filter((u) => u.id)
  const page = basename(path, '.md')
  let head = ''
  return t.split('\n').flatMap((l) => { if (/^#+ /.test(l)) { head = l.replace(/^#+ /, ''); return [] } return /^\s*- /.test(l) && /\bD\d+\b/.test(l) ? [{ kind, id: `${page} §${head}`, body: l.trim() }] : [] })
}
const MARKS = /\b(?:NARROWED|REPLACED|ANSWERED|SUPERSEDED|CHANGED)\b/g
/** The same thing told twice is one: a ruling by its number and his quoted words (the copy with the most marks is shown; with
 *  other words it is another ruling, both kept), an item by its name, a page line by the rulings it states. */
const keyOf = (u) => u.kind === 'ruling' ? `r ${u.id} ${plain([...(u.body.split(' | ')[2] ?? '').matchAll(/["“]([^"”]+)["”]/g)].map((m) => m[1]).join(' '))}` : u.kind === 'page' ? `p ${u.id} ${(u.body.match(/\bD\d+\b/g) ?? []).sort().join(' ')}` : `${u.kind} ${u.id}`
const marks = (u) => u.kind === 'ruling' ? (u.body.match(MARKS) ?? []).length : 0
/** `sources`: [{ path, text, at, here }]. */
export function joinUnits(sources) {
  const best = new Map()
  for (const s of sources) for (const u of cutFile(s.path, s.text)) {
    const k = keyOf(u), was = best.get(k), m = marks(u)
    if (!was || m > was.m || (m === was.m && s.at > was.at)) best.set(k, { ...u, m, at: s.at })
  }
  const all = [...best.values()], done = new Set(all.filter((u) => u.kind === 'done').map((u) => u.id))
  return { units: all.filter((u) => u.kind === 'ruling' || u.kind === 'page' || (u.kind === 'item' && !done.has(u.id))).map(({ kind, id, body }) => ({ kind, id, body })), dead: Object.fromEntries(all.filter((u) => u.kind === 'dead').map((u) => [u.id, u.body])) }
}
const batch = (root, asks, format) => spawnSync('git', ['-C', root, 'cat-file', format], { input: asks.join('\n') + '\n', maxBuffer: 1 << 30, windowsHide: true }).stdout
/** Many objects at once, read as they come back: name → its bytes. In shares, or 500 MB would stand in memory together. */
function* blobs(root, ids, size) {
  for (let i = 0; i < ids.length;) {
    const share = []
    for (let n = 0; i < ids.length && (n < 100e6 || !share.length); i++) { share.push(ids[i]); n += size.get(ids[i]) ?? 0 }
    const buf = batch(root, share, '--batch')
    let at = 0
    for (const id of share) { const nl = buf.indexOf(10, at), len = Number(buf.subarray(at, nl).toString().split(' ')[2]); yield [id, buf.subarray(nl + 1, nl + 1 + len)]; at = nl + len + 2 }
  }
}
/** Every branch on origin, read whole. One question to git finds what each of 930 branches holds, so nothing need be
 *  remembered from one time to the next. `asof` plays a day back: each branch as it stood then. */
export function buildList({ root, now, asof = null }) {
  let refs = git(root, ['for-each-ref', '--format=%(objectname) %(committerdate:unix) %(refname)', 'refs/remotes/origin']).trim().split('\n').filter((r) => r && !/\/(?:HEAD|gh-pages)$/.test(r)).map((r) => { const [sha, at] = r.split(' '); return { sha, at: at * 1000 } })
  if (asof) refs = refs.map((r) => { if (r.at <= asof) return r; const sha = git(root, ['rev-list', '-1', `--before=${new Date(asof).toISOString()}`, r.sha]).trim(); return sha && { sha, at: asof } }).filter(Boolean)
  const asks = refs.flatMap((r) => WANT.map((p) => ({ p, at: r.at, q: `${r.sha}:${p}` })))
  const size = new Map(), files = new Map(), trees = new Map()
  const take = (p, id, at) => { const was = files.get(id); if (!was || was.at < at) files.set(id, { path: p, at }) }
  if (asks.length) batch(root, asks.map((a) => a.q), '--batch-check').toString().trim().split('\n').forEach((l, i) => {
    const [id, type, bytes] = l.split(' ')
    if (type === 'blob') { size.set(id, +bytes); take(asks[i].p, id, asks[i].at) }
    if (type === 'tree') { const was = trees.get(id); if (!was || was.at < asks[i].at) trees.set(id, { path: asks[i].p, at: asks[i].at }) }
  })
  for (const [id, buf] of blobs(root, [...trees.keys()], size)) {
    const { path, at } = trees.get(id)
    // a tree is `<mode> <name>\0<20 bytes>`, again and again
    for (let i = 0; i < buf.length;) { const sp = buf.indexOf(32, i), z = buf.indexOf(0, sp), name = buf.subarray(sp + 1, z).toString(); if (name.endsWith('.md')) take(`${path}/${name}`, buf.subarray(z + 1, z + 21).toString('hex'), at); i = z + 21 }
  }
  const sources = function* () { for (const [id, buf] of blobs(root, [...files.keys()], size)) yield { ...files.get(id), text: buf.toString('utf8') } }
  const { units, dead } = joinUnits(sources())
  return { at: now, asof, branches: refs.length, dead: Object.keys(dead), deadRows: dead, units }
}
/** This folder's own files, uncommitted rows too — or, played back, as its branch stood then. */
function ownFiles(root, asof) {
  const read = asof ? (() => { const sha = git(root, ['rev-list', '-1', `--before=${new Date(asof).toISOString()}`, 'HEAD']).trim(); return { list: git(root, ['ls-tree', '-r', '--name-only', sha, '--', ...WANT]).trim().split('\n'), of: (p) => git(root, ['show', `${sha}:${p}`]) } })()
    : { list: WANT.flatMap((p) => p.endsWith('.md') ? [p] : (() => { try { return readdirSync(`${root}/${p}`).map((n) => `${p}/${n}`) } catch { return [] } })()), of: (p) => readText(`${root}/${p}`) ?? '' }
  return read.list.filter((p) => p.endsWith('.md')).map((path) => ({ path, text: read.of(path), at: Infinity }))
}
export const listName = (root, asof) => `list-${repoName(root)}${asof ? `-asof-${new Date(asof).toISOString().slice(0, 16).replace(/[-:]/g, '')}` : ''}.json`
/** The rulings ready to be searched: every branch's by the list, with this folder's own files as they stand. Never fetched or
 *  built here: with no list, this folder only. */
export function rulings({ s, root, now, asof = null }) {
  const saved = s.read(listName(root, asof)), own = ownFiles(root, asof), mine = joinUnits(own)
  const keys = new Set(mine.units.map(keyOf)), done = new Set(own.filter((f) => f.path === WANT[4]).flatMap((f) => cutFile(f.path, f.text)).map((u) => u.id))
  // a page line of another branch counts for the search; a section shown or ranked is this folder's page
  const pages = new Set(mine.units.filter((u) => u.kind === 'page').map((u) => u.id.split(' §')[0]))
  const units = [...mine.units, ...(saved?.units ?? []).filter((u) => !keys.has(keyOf(u)) && !(u.kind === 'item' && done.has(u.id))).map((u) => u.kind === 'page' && pages.has(u.id.split(' §')[0]) ? { ...u, here: false } : u)]
  const deadRows = { ...(saved?.deadRows ?? {}), ...mine.dead }
  const about = saved ? `The list of rulings: ${saved.branches} branches, read ${Math.max(0, Math.round((now - saved.at) / 60e3))} minutes ago${asof ? `, as they stood at ${new Date(asof).toISOString()}` : ''}.` : 'There is no list of every branch yet: only this folder was searched.'
  return { ...search(units, [...(saved?.dead ?? []), ...Object.keys(mine.dead)]), deadRows, own, about, saved }
}
/** Starts the list anew behind this call when it is over ten minutes old. The guard never waits for it. */
export function refreshBehind(s, root, now, how) {
  if (how === false) return
  // its age stands at the head of the file: 15 MB need not be read to learn it
  let at = 0
  try { const f = openSync(`${s.home}/${listName(root)}`, 'r'), b = Buffer.alloc(40); readSync(f, b, 0, 40, 0); closeSync(f); at = +(/"at":(\d+)/.exec(b.toString())?.[1] ?? 0) } catch { /* none yet */ }
  if (now - at < STALE) return
  if (how) return how()
  spawn(process.execPath, [SCRIPT, 'list', '--refresh'], { cwd: root, detached: true, stdio: 'ignore', windowsHide: true }).unref()
}
/** One at a time: a lock over two minutes old was left by a run that died. */
export function refresh(s, root, now, asof = null) {
  const lock = `${s.home}/${listName(root, asof)}.lock`
  mkdirSync(s.home, { recursive: true })
  try { writeFileSync(lock, String(process.pid), { flag: 'wx' }) } catch { if (now - statSync(lock).mtimeMs < 120e3) return null; writeFileSync(lock, String(process.pid)) }
  try {
    if (!asof) spawnSync('git', ['-C', root, 'fetch', '-q', 'origin'], { timeout: 20e3, windowsHide: true, stdio: 'ignore' })
    const list = buildList({ root, now, asof })
    s.write(listName(root, asof), list)
    return list
  } finally { rmSync(lock, { force: true }) }
}

/* ---------- the look: what a chat is shown before it asks or draws ---------- */
export const rulingLine = (r, id) => `${id} ${ruleOf(r.rows(id)[0] ?? '(its row was not found)')}`
export function near({ s, r, list, words, log, session, now }) {
  const ids = r.rulings(words).slice(0, 12), typed = his(log).filter((h) => now - h.at < DAY).slice(-3)
  return { rulings: ids.map((id) => rulingLine(r, id)), order: orderLines(r, ids, words), helpers: helperLines(s, session, now).slice(-4), his: typed.map((h) => cut(h.text)), list, note: r.saved ? '' : r.about }
}
/** The helpers' lines of the last 12 hours that speak of his decision, or of what is not met today or not built. */
export const helperLines = (s, session, now) => s.finds(session, now - DAY / 2).filter((f) => f.at <= now).filter((f) => f.state === 'HIS TO DECIDE' || f.state === 'NOT TODAY' || (f.rulings ?? []).some((x) => x.says === 'ruled, not built')).map((f) => f.line)
/** The backlog's block "His order, as it stands". */
export const hisOrder = (r) => (/\*\*His order, as it stands:\*\*\n([\s\S]*?)(?:\n\s*\n|$)/.exec((r.own.find((f) => f.path === WANT[2])?.text ?? '').replace(/\r/g, ''))?.[1] ?? '').split(/\n(?=- )/).filter(Boolean)
export const orderLinesOf = (r, sections) => { const pages = new Set(sections.map((x) => x.split(' §')[0])); return r.units.filter((u) => u.kind === 'page' && u.here !== false && pages.has(u.id.split(' §')[0]) && isOrderLine(u.body)).map((u) => u.body) }
