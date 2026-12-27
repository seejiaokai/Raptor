// THE ASK GATE'S DISK — [ASK-GATE], his D4568 and D4573: its store, the chats' logs and the list of rulings of every branch.
// The guard (.claude/hooks/ask-gate.mjs) and the commands (ask-gate.mjs) share it; the rules are in ask-gate-lib.mjs.
// The store is ~/.claude/ask-gate/, one for every chat on this PC. Several chats write at once, and Windows refuses to replace a
// file that another one is reading, so what they share is only ever added to; the few files that are replaced are written under
// a temporary name and renamed, again for a second if need be. His typed words are never written here, but where a page quotes them: `orders/` holds a copy of it, and `handback/` a report that was sent back, until the next one. No packages.
import { appendFileSync, closeSync, copyFileSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DAY, FILED, LIST_FILE, hisLines, lastOf, marked, orderLines, ordersIn, plain, readList, reviewerOf, ruleOf, search, shortList, cut } from './ask-gate-lib.mjs'

export const SCRIPT = fileURLToPath(new URL('./ask-gate.mjs', import.meta.url)).replace(/\\/g, '/')
export const STALE = 10 * 60e3
const CLAUDE = join(homedir(), '.claude').replace(/\\/g, '/')
/** Where everything stands; the tests hand in their own. */
export const realWhere = () => ({
  home: process.env.ASK_GATE_HOME || `${CLAUDE}/ask-gate`, projects: `${CLAUDE}/projects`, now: Date.now(), cwd: process.cwd(),
  session: process.env.CLAUDE_CODE_SESSION_ID, refresh: process.env.ASK_GATE_NO_REFRESH ? false : undefined,
})
/** A file's words; one PowerShell wrote may hold two bytes a letter, and says so in its first two. */
export const readText = (p) => { try { const b = readFileSync(p); return b[0] === 0xff && b[1] === 0xfe ? b.toString('utf16le') : b.toString('utf8') } catch { return null } }
const slashed = (p) => String(p).replace(/\\/g, '/')
/** A file's lines, those that hold `has` alone if it is given. Read in pieces: a chat's log can pass 512 MB, more than one
 *  string may hold. Throws when the file cannot be read. */
export function* linesOf(path, has = null, piece = 1 << 24) {
  const f = openSync(path, 'r'), want = has && Buffer.from(has), buf = Buffer.alloc(piece)
  let kept = []   // the parts of a line not ended yet
  const pick = function* (b) {
    for (let i = 0; i < b.length;) {
      const hit = want ? b.indexOf(want, i) : i
      if (hit < 0) return
      const from = want ? b.lastIndexOf(10, hit) + 1 : i, nl = b.indexOf(10, hit), to = nl < 0 ? b.length : nl
      if (to > from) yield b.subarray(from, to).toString('utf8')
      i = to + 1
    }
  }
  try {
    for (let n; (n = readSync(f, buf, 0, piece, null)) > 0;) {
      const b = Buffer.from(buf.subarray(0, n)), nl = b.lastIndexOf(10)
      if (nl < 0) { kept.push(b); continue }
      yield* pick(Buffer.concat([...kept, b.subarray(0, nl + 1)]))
      kept = [b.subarray(nl + 1)]
    }
    yield* pick(Buffer.concat(kept))
  } finally { closeSync(f) }
}
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
/** Another chat that holds a file, or his virus scanner, lets go of it within moments. */
const patient = (f) => { for (let i = 0; ; i++) { try { return f() } catch (e) { if (i >= 20 || !/^(?:EPERM|EACCES|EBUSY)$/.test(e.code)) throw e; nap(50) } } }
/** What is not there is nothing yet; what is there and cannot be read is no empty file: that throws. */
const sure = (f, none) => { try { return patient(f) } catch (e) { if (e.code === 'ENOENT') return none; throw e } }

/* ---------- the store ---------- */
const MONTH = (at) => new Date(at).toISOString().slice(0, 7)
export function store({ home, now, dry }) {
  const read = (name, none = null) => { try { return JSON.parse(readFileSync(`${home}/${name}`, 'utf8')) } catch { return none } }
  /** A file put in its place whole or not at all: `write` makes it under a name of its own first. */
  const place = (p, write) => {
    const t = `${p}.${process.pid}.tmp`
    mkdirSync(dirname(p), { recursive: true })
    try { write(t); patient(() => renameSync(t, p)) } catch (e) { rmSync(t, { force: true }); throw e }
  }
  const raw = (name, data) => { if (!dry) place(`${home}/${name}`, (t) => writeFileSync(t, data)) }
  const write = (name, value) => raw(name, JSON.stringify(value))
  const append = (name, lines) => {
    if (dry || !lines.length) return
    const p = `${home}/${name}`
    mkdirSync(dirname(p), { recursive: true })
    // half a line left by a full disk must not swallow this one
    let cut = existsSync(p)
    try { const f = openSync(p, 'r'); try { const at = statSync(p).size - 1, b = Buffer.alloc(1); cut = at >= 0 && readSync(f, b, 0, 1, at) === 1 && b[0] !== 10 } finally { closeSync(f) } } catch { /* a new file, or one whose end cannot be seen: an empty line too many does no harm */ }
    patient(() => appendFileSync(p, (cut ? '\n' : '') + lines.map((l) => JSON.stringify(l) + '\n').join('')))
  }
  const parsed = (t, torn = []) => t.split('\n').flatMap((l) => { try { return l ? [JSON.parse(l)] : [] } catch { return torn } }), lines = (name) => parsed(readText(`${home}/${name}`) ?? '')
  /** One kind of the gates' lines, every month's, in the order they came; `torn`, what stands for a line that is not whole. Throws where they are there and cannot be read. */
  const monthly = (kind, torn) => sure(() => readdirSync(home), []).filter((n) => n.startsWith(`${kind}-`) && n.endsWith('.jsonl')).sort().flatMap((n) => parsed(sure(() => readFileSync(`${home}/${n}`, 'utf8'), ''), torn))
  const names = (dir) => { try { return readdirSync(`${home}/${dir}`) } catch { return [] } }
  // of two by one name, sent from two folders, he gets both: each then stands in a folder of its own; null for a name that leads out of it
  const spotsOf = (folder, files) => {
    const root = resolve(home, folder), own = files.map((f) => resolve(root, f.name).toLowerCase())
    return files.map(({ name, mark }, i) => own.indexOf(own[i]) === own.lastIndexOf(own[i]) ? resolve(root, name) : resolve(root, mark.slice(0, 8), name)).map((p) => p.startsWith(root + sep) ? p : null)
  }
  return {
    home, read, write, append, lines, names,
    /** What was noted of a helper's last report: throws where it is there and cannot be read, or it would be sent back for ever. */
    handed: (id) => JSON.parse(sure(() => readFileSync(`${home}/handback/${id}.json`, 'utf8'), '{"refused":0}')),
    log: (entry) => append(`log-${MONTH(now)}.jsonl`, [{ at: now, ...entry }]),
    logged: () => names('.').filter((n) => /^log-.*\.jsonl$/.test(n)).flatMap((n) => lines(n)),
    /** What this chat was shown the look for, and that a page went up in it: { at, kind, h, keys } and { at, kind: 'page' }. */
    looked: (session) => lines(`looked/${session}.jsonl`),
    note: (session, entries) => append(`looked/${session}.jsonl`, entries.map((e) => ({ at: now, ...e }))),
    /** Every page whose list was whole ({ want }), each time a chat was refused one ({ asked }) and what helpers said of it ({ says }), of
     *  every chat, in the order they came (D4599); and the files a version was read from before its list was whole ({ seen }). Throws where they are there and cannot be read: taken for none, they would hold a cleared page. */
    pages: () => monthly('pages'),
    page: (entries) => append(`pages-${MONTH(now)}.jsonl`, entries.map((e) => ({ at: now, ...e }))),
    /** The plan check's own lines (D4643): what it saw of each file ({ seen }), the orders it wrote for checkers ({ order }) and what helpers
     *  said of a version ({ says }), of every chat. A line that is not whole is said to be `torn`, for it may have been an objection. What they amount to: plan-gate-lib.mjs. */
    plans: () => monthly('plans', [{ torn: true }]),
    plan: (entries) => append(`plans-${MONTH(now)}.jsonl`, entries.map((e) => ({ at: now, ...e }))),
    /** An order for a reviewer, or a picture of it; one that stands there already is left alone. */
    put: (name, data) => { let was = null; try { was = readFileSync(`${home}/${name}`) } catch { /* not yet */ } if (!was || !was.equals(Buffer.from(data))) raw(name, data); return `${slashed(home)}/${name}` },
    /** A helper's report that holds a version, behind what it said of it before: nothing it said is written over. */
    add: (name, text) => { const was = sure(() => readFileSync(`${home}/${name}`, 'utf8'), ''); if (!was.includes(text)) raw(name, was ? `${was}\n\n===== The same helper, later =====\n\n${text}` : text) },
    /** Where each file of a sending will stand when it is laid out. */
    spots: (folder, files) => spotsOf(folder, files).filter(Boolean),
    /** A sending as he gets it: each file, byte for byte, under the name it is sent by, together in one folder: { name, path or text, mark, same },
     *  `same(path)`, is that file what was read of it. Gives where each stands, or null for a name that cannot stand there; throws `MOVED` when a
     *  file was written over since. One that is there already is looked at too: a helper may have tried its cure on it. */
    lay: (folder, files) => {
      const root = resolve(home, folder), right = new Set(), spots = spotsOf(folder, files)
      const places = files.map(({ path, text, same }, i) => {
        const p = spots[i]
        if (!p) return null
        if (dry) return slashed(p)
        try { if (!existsSync(p) || !same(p)) place(p, (t) => path ? copyFileSync(path, t) : writeFileSync(t, text)) } catch (e) { if (/^(?:EINVAL|ENOENT|ENOTDIR|EEXIST|EISDIR|ENAMETOOLONG)$/.test(e.code)) return null; throw e }
        if (!same(p)) { rmSync(p, { force: true }); throw Object.assign(new Error('a file was written over while it was read'), { code: 'MOVED' }) }
        right.add(p.toLowerCase())
        return slashed(p)
      })
      // what somebody put there since, a missing picture perhaps, he does not get
      if (!dry && existsSync(root)) for (const f of readdirSync(root, { recursive: true, withFileTypes: true })) { const p = join(f.parentPath, f.name); if (!f.isDirectory() && !right.has(p.toLowerCase())) rmSync(p, { force: true }) }
      return places
    },
    /** Every helper's reports of the last 14 days, the newest first; a clean one is a report too. */
    reports: () => {
      const by = new Map()
      for (const n of names('finds')) {
        try { if (Date.now() - statSync(`${home}/finds/${n}`).mtimeMs > 14 * DAY) continue } catch { continue }
        for (const f of lines(`finds/${n}`)) {
          if (now - f.at > 14 * DAY || f.state === 'HIS TO DECIDE') continue
          const k = `${f.agent} ${f.at}`
          if (by.has(k)) by.get(k).finds.push(f); else by.set(k, { agent: f.agent, at: f.at, finds: [f] })
        }
      }
      return [...by.values()].sort((a, z) => z.at - a.at)
    },
    /** This chat's finds since then, each helper's last report alone. */
    finds: (session, since) => lastOf(lines(`finds/${session}.jsonl`)).filter((f) => f.at >= since),
  }
}
/** What is old goes, or his PC would keep every call for good: only the gate's own files, by their names. */
function prune(home) {
  const gone = (dir, is, days) => { for (const n of (() => { try { return readdirSync(dir) } catch { return [] } })()) if (is.test(n)) try { if (Date.now() - statSync(`${dir}/${n}`).mtimeMs > days * DAY) rmSync(`${dir}/${n}`, { recursive: true }) } catch { /* another chat was quicker */ } }
  for (const d of ['looked', 'finds', 'handback']) { gone(`${home}/${d}`, /\.jsonl?$/, 30); gone(`${home}/${d}`, /\.tmp$/, 1) }
  gone(`${home}/orders`, /\.(?:md|html|png|jpg|gif|webp|avif|bmp|svg|bin|tmp)$|^P-[0-9a-f]{8}-page$/, 14)
  gone(`${home}/plan-orders`, /\.(?:md|tmp)$/, 14)
  gone(home, /^list-.*\.(?:json|lock|tried)$/, 30); gone(home, /^(?:log|pages|plans)-.*\.jsonl$/, 60); gone(home, /\.tmp$/, 1)
}

/* ---------- the chats' logs ---------- */
export const chatLog = ({ projects, session, transcript: given }) => {
  const transcript = given?.replace(/[\\/]subagents[\\/]agent-[^\\/]*\.jsonl$/, '.jsonl')   // a helper's own log lies in its chat's folder
  if (transcript && existsSync(transcript)) return slashed(transcript)
  try { for (const d of readdirSync(projects)) if (existsSync(`${projects}/${d}/${session}.jsonl`)) return slashed(`${projects}/${d}/${session}.jsonl`) } catch { /* no logs here */ }
  return null
}
/** What he typed in this chat, oldest first, or null where its log cannot be read. */
export const his = (log) => { try { return hisLines(linesOf(log, '"human"')) } catch { return null } }

/** What he typed in this chat, each with the last thing the chat had said to him ('' where that was before another message of his, a picture alone among them): its last message, or of one that put a question in a box, that question and what came behind it: [{ at, text, before }], oldest first, or null where its log cannot be read. */
export function answered(log) {
  try {
    const out = []
    let id = null, before = ''
    for (const l of linesOf(log)) {
      if (!l.endsWith('}')) { before = ''; id = null; continue }   // cut short: it may have been another question, or a word of his
      if (l.includes('"assistant"') && /"text"|AskUserQuestion|wrap_up/.test(l)) {
        let j
        try { j = JSON.parse(l) } catch { before = ''; id = null; continue }
        if (j.type === 'assistant' && !j.isSidechain && Array.isArray(j.message?.content)) for (const x of j.message.content) {
          const box = x?.type === 'tool_use' && /(?:^AskUserQuestion|wrap_up)$/.test(x.name), said = box ? JSON.stringify(x.input) : x?.type === 'text' ? x.text : ''
          if (said) { before = !box && j.message.id === id ? `${before}\n${said}` : said; id = j.message.id }
        }
      } else if (l.includes('"human"')) for (const h of hisLines([l], true)) { if (h.text) out.push({ ...h, before }); before = ''; id = null }
    }
    return out
  } catch { return null }
}

/** One name for a file, however a tool writes it. */
export const pathKey = (p) => { const s = slashed(resolve(slashed(p))); return process.platform === 'win32' ? s.toLowerCase() : s }
/** What a helper's own log says of it, or, with no `id`, a chat's: `order`, the mark of the checker's order its first instruction is to do, or null; `read`, the marks of
 *  those that came before its eyes, one after the other; `fork`, is it a copy of the chat; `wrote`, the files it wrote with the file tools (few pages are: most are made by a script); `hands`, its reports, each
 *  by its call, null for one in words alone, and for a line that is not whole and may have been one. Null where there is no log. The page check's orders, unless told how another kind is known:
 *  `started(first instruction)` and `seen(text)`. `only`: one that did not begin so is left at its first words, as null. */
export function helperRun(log, id, { started = reviewerOf, seen = ordersIn, only = false } = {}) {
  try {
    const p = log.replace(/\.jsonl$/, '') + (id ? `/subagents/agent-${id}` : ''), wrote = new Set(), read = [], hands = []; let first = null
    for (const l of linesOf(`${p}.jsonl`, null, only ? 1 << 15 : undefined)) {
      const orders = seen(l)
      if (!orders.length && l.endsWith('}') && !(first === null ? /"user"/ : /"(?:Multi)?Edit"|"Write"|"SubagentHandback"|"end_turn"/).test(l)) continue
      let j
      try { j = JSON.parse(l) } catch { hands.push(null); continue }
      const c = j.message?.content
      if (j.type !== 'assistant') read.push(...orders)
      if (first === null && j.type === 'user') first = (typeof c === 'string' ? c : (Array.isArray(c) ? c : []).map((x) => x?.text ?? '').join('\n')).replace(/^(?:\s*<system-reminder[\s\S]*?<\/system-reminder>)*\s*/, '') || null   // its first words, behind whatever the app notes before them
      if (only && first !== null && !started(first)) return null
      if (j.type === 'assistant' && Array.isArray(c)) for (const u of c) if (u?.type === 'text') { if (j.message.stop_reason === 'end_turn' && u.text.trim()) hands.push(null) } else if (u?.type === 'tool_use') { if (/^(?:Write|Edit|MultiEdit)$/.test(u.name) && u.input?.file_path) wrote.add(pathKey(u.input.file_path)); if (u.name === 'SubagentHandback' && !hands.includes(u.id)) hands.push(u.id) }
    }
    if (first === null) return null
    let meta = {}
    try { meta = JSON.parse(readFileSync(`${p}.meta.json`, 'utf8')) } catch { /* none kept */ }
    return { order: started(first), read, hands, fork: meta.agentType === 'fork' || meta.isFork === true, wrote }
  } catch { return null }
}
/** Every chat on this PC, and every helper of one, whose log was written to since then: { log, id }, the chat's log and the helper's number, or null. */
export function* workersSince(projects, since) {
  const all = (dir) => { try { return readdirSync(dir) } catch { return [] } }, late = (p) => { try { return statSync(p).mtimeMs >= since } catch { return false } }
  for (const p of all(projects)) for (const n of all(`${projects}/${p}`)) {
    const log = `${projects}/${p}/${n}`
    if (n.endsWith('.jsonl')) { if (late(log)) yield { log, id: null } } else for (const a of all(`${log}/subagents`)) { const id = /^agent-(.+)\.jsonl$/.exec(a)?.[1]; if (id && late(`${log}/subagents/${a}`)) yield { log: `${log}.jsonl`, id } }
  }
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
/** The branch a folder is on; a commit by itself where it is on none; null where it is no project of git's. Read from git's own file, for it is
 *  asked at every commit of every chat, and starting git for it would cost more than the rest. */
export function branchOf(root) {
  try {
    const dot = `${root}/.git`, dir = statSync(dot).isDirectory() ? dot : resolve(root, /^gitdir: (.+)$/m.exec(readFileSync(dot, 'utf8'))[1].trim()), head = readFileSync(`${dir}/HEAD`, 'utf8').trim()
    return /^ref: refs\/heads\/(.+)$/.exec(head)?.[1] ?? (head.slice(0, 10) || null)
  } catch { return null }
}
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
  if (kind === 'ruling' || kind === 'dead') return [...t.matchAll(/^\| (D\d+) \|.*$/gm)].map((m) => ({ kind, id: m[1], body: m[0] }))
  if (kind === 'done') return [...t.matchAll(/^### \[([A-Z0-9-]+)\]/gm)].map((m) => ({ kind, id: m[1], body: '' }))
  if (kind === 'item') return t.split(/\n(?=#{2,3} )/).map((p) => ({ kind, id: /^### \[([A-Z0-9-]+)\]/.exec(p)?.[1], body: p.slice(0, 6000) })).filter((u) => u.id)
  const page = basename(path, '.md')
  let head = ''
  return t.split('\n').flatMap((l) => { if (/^#+ /.test(l)) { head = l.replace(/^#+ /, ''); return [] } return /^\s*- /.test(l) && /\bD\d+\b/.test(l) ? [{ kind, id: `${page} §${head}`, body: l.trim() }] : [] })
}
const MARKS = /\b(?:NARROWED|REPLACED|ANSWERED|SUPERSEDED|CHANGED)\b/g
/** His quoted words in a row, letters and figures alone: what tells two rulings of one number apart. */
const saying = (row) => plain([...(row.split(' | ')[2] ?? '').matchAll(/["“]([^"”]+)["”]/g)].map((m) => m[1]).join(' ')).replace(/[^a-z0-9]+/g, ' ').trim()
/** The same thing told twice is one: a ruling by its number and his quoted words (the copy with the most marks is shown; with
 *  other words it is another ruling, both kept), an item by its name, a page line by the rulings it states. */
const keyOf = (u) => u.kind === 'ruling' || u.kind === 'dead' ? `${u.kind} ${u.id} ${saying(u.body)}` : u.kind === 'page' ? `p ${u.id} ${(u.body.match(/\bD\d+\b/g) ?? []).sort().join(' ')}` : `${u.kind} ${u.id}`
const marks = (u) => u.kind === 'ruling' ? (u.body.match(MARKS) ?? []).length : 0
/** `sources`: [{ path, text, at, refs }], `refs` the branches that hold it, if that is asked. The archived rows come apart, by number, and
 *  `deadOn` says of each, in their order, where it stands. `on(refs)` puts branches in words, or gives null for one of `main`'s own. */
export function joinUnits(sources, on = () => null) {
  const best = new Map(), at = new Map()
  for (const s of sources) for (const u of cutFile(s.path, s.text)) {
    const k = keyOf(u), was = best.get(k), m = marks(u)
    if (s.refs) { if (!at.has(k)) at.set(k, new Set()); for (const r of s.refs) at.get(k).add(r) }
    if (!was || m > was.m || (m === was.m && s.at > was.at)) best.set(k, { ...u, m, at: s.at })
  }
  const all = [...best].map(([k, u]) => ({ ...u, on: /^(?:ruling|dead)$/.test(u.kind) ? on(at.get(k)) : null })), done = new Set(all.filter((u) => u.kind === 'done').map((u) => u.id)), deadRows = {}, deadOn = {}
  for (const u of all) if (u.kind === 'dead') { (deadRows[u.id] ??= []).push(u.body); (deadOn[u.id] ??= []).push(u.on) }
  return { units: all.filter((u) => u.kind === 'ruling' || u.kind === 'page' || (u.kind === 'item' && !done.has(u.id))).map(({ kind, id, body, on }) => ({ kind, id, body, ...(on ? { on } : {}) })), deadRows, deadOn }
}
/** Is this ruling the one archived under its number? One number has stood for two on two branches (11 of them, 25 Dec 26), so his
 *  words must agree: the archive may cut them short or put a title before them. A row that quotes nothing goes by its number. */
const archived = (u, deadRows) => {
  const x = saying(u.body)
  return (deadRows[u.id] ?? []).some((row) => { const y = saying(row); return !x || !y || x.includes(y.slice(0, 40)) || y.includes(x.slice(0, 40)) })
}
// a reading that fails or is cut off halfway throws: the list there is stays, never half a one or an empty one over it
const batch = (root, asks, format) => { const r = spawnSync('git', ['-C', root, 'cat-file', format], { input: asks.join('\n') + '\n', maxBuffer: 1 << 30, windowsHide: true }); if (r.error || r.status !== 0) throw r.error ?? new Error('git could not read the branches'); return r.stdout }
/** Many objects at once, read as they come back: name → its bytes. In shares, or 500 MB would stand in memory together. */
function* blobs(root, ids, size) {
  for (let i = 0; i < ids.length;) {
    const share = []
    for (let n = 0; i < ids.length && (n < 50e6 || !share.length); i++) { share.push(ids[i]); n += size.get(ids[i]) ?? 0 }
    const buf = batch(root, share, '--batch')
    let at = 0
    for (const id of share) {
      // git says "missing" for a file it cannot find, and all is well with it: read on, and every file after it is misread
      const nl = buf.indexOf(10, at), len = Number(/^\S+ (?:blob|tree) (\d+)$/.exec(buf.subarray(at, nl).toString())?.[1] ?? NaN)
      if (Number.isNaN(len)) throw new Error('git could not read one of the files')
      yield [id, buf.subarray(nl + 1, nl + 1 + len)]; at = nl + len + 2
    }
  }
}
/** `main` and every branch on origin that `main` does not hold already: 194 of 934, a third of the time, and nothing lost but rows
 *  archived since (25 Dec 26). As this PC knows them: every chat here shares one copy of the branches, so each chat's push and
 *  fetch brings it up to date, and a fetch of the gate's own, cut off halfway, could stop everybody's. */
export function buildList({ root, now }) {
  const refsOf = (...more) => git(root, ['for-each-ref', '--format=%(objectname) %(committerdate:unix) %(refname)', ...more]).trim().split('\n').filter(Boolean)
  if (!refsOf('refs/remotes/origin/main').length) throw new Error('no origin/main here: the list of rulings stays as it is')
  const refs = [...refsOf('refs/remotes/origin/main'), ...refsOf('--no-merged=refs/remotes/origin/main', 'refs/remotes/origin')].filter((r) => r && !/\/(?:HEAD|gh-pages)$/.test(r)).map((r) => { const [sha, at, name] = r.split(' '); return { sha, at: at * 1000, name: name.replace('refs/remotes/origin/', '') } })
  const asks = refs.flatMap((r, ref) => WANT.map((p) => ({ p, ref, at: r.at, q: `${r.sha}:${p}` })))
  const size = new Map(), files = new Map(), trees = new Map()
  const keep = (all, path, id, at, refs) => { const was = all.get(id), of = was?.refs ?? new Set(); for (const r of refs) of.add(r); all.set(id, was && was.at >= at ? was : { path, at, refs: of }) }
  // git says "missing" of a path that never was and of one it has lost: what main's own folders list must be there
  const listed = new Set(git(root, ['ls-tree', '--name-only', 'refs/remotes/origin/main', '--', ...WANT]).split('\n'))
  if (asks.length) batch(root, asks.map((a) => a.q), '--batch-check').toString().trim().split('\n').forEach((l, i) => {
    const [id, type, bytes] = l.split(' ')
    if (i < WANT.length && listed.has(asks[i].p) && !/^(?:blob|tree)$/.test(type)) throw new Error('git has lost a file of main')
    if (type === 'blob') { size.set(id, +bytes); keep(files, asks[i].p, id, asks[i].at, [asks[i].ref]) }
    if (type === 'tree') keep(trees, asks[i].p, id, asks[i].at, [asks[i].ref])
  })
  for (const [id, buf] of blobs(root, [...trees.keys()], size)) {
    const { path, at, refs: its } = trees.get(id)
    // a tree is `<mode> <name>\0<20 bytes>`, again and again
    for (let i = 0; i < buf.length;) { const sp = buf.indexOf(32, i), z = buf.indexOf(0, sp), name = buf.subarray(sp + 1, z).toString(); if (name.endsWith('.md')) keep(files, `${path}/${name}`, buf.subarray(z + 1, z + 21).toString('hex'), at, its); i = z + 21 }
  }
  const sources = function* () { for (const [id, buf] of blobs(root, [...files.keys()], size)) yield { ...files.get(id), text: buf.toString('utf8') } }
  // the first is `main`; of the others the youngest is named, and how many more there are
  const on = (its) => { if (!its || its.has(0)) return null; const [r, ...more] = [...its].map((i) => refs[i]).sort((a, z) => z.at - a.at); return [r.name, more.length] }
  return { at: now, branches: refs.length, where: true, ...joinUnits(sources(), on) }
}
/** This folder's own files, uncommitted rows too. */
const ownFiles = (root) => WANT.flatMap((p) => p.endsWith('.md') ? [p] : (() => { try { return readdirSync(`${root}/${p}`).map((n) => `${p}/${n}`) } catch { return [] } })())
  .filter((p) => p.endsWith('.md')).map((path) => ({ path, text: readText(`${root}/${path}`) ?? '', at: Infinity }))
export const listName = (root) => `list-${repoName(root)}.json`
/** The rulings ready to be searched: every branch's by the list, with this folder's own files as they stand. Never built here:
 *  with no list, this folder only. */
export function rulings({ s, root, now }) {
  const list = s.read(listName(root)), saved = list?.branches ? list : null, own = ownFiles(root), mine = joinUnits(own)
  const keys = new Set(mine.units.map(keyOf)), done = new Set(own.filter((f) => f.path === WANT[4]).flatMap((f) => cutFile(f.path, f.text)).map((u) => u.id))
  // a page line of another branch counts for the search; a section shown or ranked is this folder's page
  const pages = new Set(mine.units.filter((u) => u.kind === 'page').map((u) => u.id.split(' §')[0]))
  const deadRows = { ...(saved?.deadRows ?? {}) }
  for (const [id, rows] of Object.entries(mine.deadRows)) deadRows[id] = [...new Set([...rows, ...(deadRows[id] ?? [])])]
  const units = [...mine.units, ...(saved?.units ?? []).filter((u) => !keys.has(keyOf(u)) && !(u.kind === 'item' && done.has(u.id))).map((u) => u.kind === 'page' && pages.has(u.id.split(' §')[0]) ? { ...u, here: false } : u)]
  // A row is of this build if this folder or `main` holds it. One archived on another branch alone is in force on this build: `revived`, for the
  // plan check, which asks what the app at hand is built to. The page check asks what his last word is, and goes on reading it as replaced.
  const here = { ...mine.deadRows }, revived = []
  for (const [id, rows] of Object.entries(saved?.deadRows ?? {})) here[id] = [...(here[id] ?? []), ...rows.filter((_, i) => !saved.deadOn?.[id]?.[i])]
  const kept = units.filter((u) => {
    if (u.kind !== 'ruling' || !archived(u, deadRows)) return true
    if (!u.on && !archived(u, here)) revived.push({ ...u, gone: (saved.deadOn[u.id] ?? []).find(Boolean) ?? ['another branch', 0] })
    return false
  })
  const live = new Set(kept.filter((u) => u.kind === 'ruling').map((u) => u.id))
  const about = saved ? `The list of rulings: ${saved.branches} branches, read ${Math.max(0, Math.round((now - saved.at) / 60e3))} minutes ago.${saved.where ? '' : ' It does not say on which branch a ruling stands: list --refresh.'}` : 'There is no list of every branch yet: only this folder was searched.'
  return { ...search(kept, Object.keys(deadRows).filter((id) => !live.has(id))), deadRows, revived, own, about, saved }
}
const more = ([name, n]) => `${name}${n ? ` and ${n} more` : ''}`
/** Where a row that is not of this folder's build stands, or one replaced elsewhere alone, in words; '' for any other. */
export const standsOn = (u) => u?.gone ? `Replaced on ${more(u.gone)} only: in force on this build` : u?.on ? `NOT ON THIS BUILD: its row stands on ${more(u.on)}` : ''
/** The same of a number: nothing where one of its rows is of this build. */
export function whereOf(r, id) { const its = [...r.units.filter((u) => u.kind === 'ruling' && u.id === id), ...r.revived.filter((u) => u.id === id)]; return its.length && its.every(standsOn) ? standsOn(its[0]) : '' }
/** Starts the list anew behind this call when it is over `stale` old: ten minutes at a look, thirty at any other call, so that the
 *  first look of a morning does not stand on last evening's rulings. The guard never waits for it. */
export function refreshBehind(s, root, now, how, stale = STALE) {
  if (how === false) return
  // its age stands at the head of the file: 15 MB need not be read to learn it
  let at = 0
  try { const f = openSync(`${s.home}/${listName(root)}`, 'r'), b = Buffer.alloc(40); readSync(f, b, 0, 40, 0); closeSync(f); at = +(/"at":(\d+)/.exec(b.toString())?.[1] ?? 0) } catch { /* none yet */ }
  if (now - at < stale) return
  // one that failed is tried again in ten minutes, not at every call of every chat
  if (now - (s.read(`${listName(root)}.tried`, 0) || 0) < STALE) return
  if (how) return how()
  const child = spawn(process.execPath, [SCRIPT, 'list', '--refresh'], { cwd: root, detached: true, stdio: 'ignore', windowsHide: true })
  child.on('error', () => { /* the list as it is */ }); child.unref()
}
/** One at a time; null when another chat is at it. A lock over two minutes old was left by a run that died. */
export function refresh(s, root, now) {
  const lock = `${s.home}/${listName(root)}.lock`
  mkdirSync(s.home, { recursive: true })
  try { writeFileSync(lock, String(process.pid), { flag: 'wx' }) } catch {
    let age = 0
    try { age = Date.now() - statSync(lock).mtimeMs } catch { /* it has just gone: the other one is done */ }
    if (age < 120e3) return null
    writeFileSync(lock, String(process.pid))
  }
  try {
    s.write(`${listName(root)}.tried`, now)
    prune(s.home)
    const list = buildList({ root, now })
    s.write(listName(root), list)
    return list
  } catch (e) {
    s.log({ door: 'list', lane: 'open', why: String(e?.message ?? e).slice(0, 200) })
    throw e
  } finally { rmSync(lock, { force: true }) }
}

/* ---------- the look: what a chat is shown before it asks or draws ---------- */
export const rulingLine = (r, id) => `${id} ${ruleOf(r.rows(id)[0] ?? '(its row was not found)')}`
/** `texts`: the words of each question, or of the one order; `least` and `most`, how many rulings; `named`, those an order names itself; `filed`, those its files
 *  name, the nearest where they are many; `shown`, those this very thing was shown before, and then no others. */
export function near({ s, r, list, texts, log, session, now, least = 12, most = 36, named = [], filed = [], shown = null }) {
  const live = (xs) => [...new Set(xs)].filter((id) => r.rows(id).length), ask = shown ?? [...new Set([...live(named), ...shortList(r, texts, Math.min(most, Math.max(least, 4 * texts.length)))])]
  const rest = shown ? [] : live(filed).filter((id) => !ask.includes(id)), over = Math.max(0, rest.length - FILED), place = over ? new Map(r.rulings(texts.join(' ')).map((id, i) => [id, i])) : null
  const ids = [...ask, ...(over ? rest.sort((a, z) => (place.get(a) ?? 1e9) - (place.get(z) ?? 1e9)).slice(0, FILED) : rest)], typed = (his(log) ?? []).filter((h) => now - h.at < DAY).slice(-3)
  const helpers = s.finds(session, now - DAY / 2).filter((f) => f.state === 'HIS TO DECIDE' || marked(f)).slice(-4)
  return { ids, over, rulings: ids.map((id) => rulingLine(r, id)), order: orderLines(r, ids, texts.join(' ')), helpers: helpers.map((f) => (f.state === 'HIS TO DECIDE' ? 'HIS TO DECIDE: ' : '') + f.line), his: typed.map((h) => cut(h.text)), list, note: r.saved && now - r.saved.at <= STALE ? '' : r.about }
}
