// THE PC'S SUMMARY ([PC-DOOR] §2.5, his D4430): `gatelock.mjs report`. It reads the record the door, the lock and the
// bookings write (door.jsonl, pc-door.mjs `note`) and answers three questions in plain words: who had the whole PC, who
// waited, and what should have gone elsewhere; and, from the small jobs' own history, which single test files ran and for
// whom (D4851). It writes nothing but the morning mark.
import { existsSync, readFileSync, renameSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'
import { isWaiting, note, NOTES, readLine, REASONS, shown } from './pc-door.mjs'
import { chatNumber } from './ci/tests-form.mjs'

const MINUTE = 60_000, HOUR = 60 * MINUTE
const ASIDE = 'door.1.jsonl', LIGHT = 'light-history.jsonl', MOST = 10 * 1024 * 1024
const clock = ms => new Date(ms).toTimeString().slice(0, 5)
const min = ms => Math.round(ms / MINUTE)
const jsonLines = file => {
  let text = ''
  try { text = readFileSync(file, 'utf8') } catch { return [] }
  return text.split('\n').flatMap(line => { try { const x = JSON.parse(line); return x && typeof x === 'object' ? [x] : [] } catch { return [] } })
}
/** The record, with the part moved aside. A line that cannot be read is passed over. */
export const readNotes = root => [ASIDE, NOTES].flatMap(name => jsonLines(join(root, name))).filter(x => Number.isFinite(x.at)).map(x => x.chat == null ? x : { ...x, chat: chatNumber(x.chat) })

/* Does a command run node's own tests? They leave no line of their own inside a hold. Null: it runs a script that cannot
   be read from here. */
function runsNodeTests(what) {
  const names = text => /\bnode(?:\.exe)?\b[^;&|\n]*\s--test\b/.test(text)
  if (names(what)) return true
  let unread = false
  for (const [word] of String(what).matchAll(/[^\s"'=;&|]+\.(?:sh|bash|ps1|cmd|bat|mjs|cjs|js)\b/g)) {
    if (!existsSync(word)) { unread = true; continue }
    try { if (names(readFileSync(word, 'utf8'))) return true } catch { unread = true }
  }
  return unread ? null : false
}
const SMALL = new Set(['unit file', 'build', 'install'])
const sum = (list, of) => list.reduce((n, x) => n + of(x), 0)
function grouped(list, key) {
  const out = new Map()
  for (const x of list) { const k = key(x); out.has(k) ? out.get(k).push(x) : out.set(k, [x]) }
  return [...out]
}
const byLength = (list, key, name) => grouped(list, key).map(([k, xs]) => ({ [name]: k, runs: xs.length, ms: sum(xs, x => x.ms) }))
  .sort((a, b) => b.ms - a.ms).map(({ ms, ...x }) => ({ ...x, min: min(ms) }))
/* Did a send leave the PC: yes, no, or unknown (its push went unanswered, and so did the look after it). Older code wrote no such word:
   its `pushed: true` says yes (its false proved nothing), else its verdict. */
const leftOf = x => x.left ?? (x.pushed === true ? 'yes' : { PASSED: 'yes', FAILED: 'yes', 'WRONG COMMAND': 'no' }[x.verdict] ?? 'unknown')
const tally = (list, key) => Object.fromEntries(grouped(list, key).map(([k, xs]) => [k, xs.length]))

/** The answers, as data. `history` is the lock's own history file, `held` the bookings now, `lock` who has the PC now
 *  ({ pid, started, last: its last sign of life, live, hung: live with no such sign }), `unread` a file of the record nobody can read and `waiting` the
 *  programs waiting in line; `light` the small jobs' history. */
export function summary({ notes, history = [], light = [], held = [], unread = null, lock = null, waiting = [], since, now }) {
  const inside = at => at >= since && at <= now, only = (list, key, value) => {
    const out = new Map(grouped(list, key).map(([k, xs]) => [k, [...new Set(xs.map(value))]]))
    return k => out.get(k)?.length === 1 ? out.get(k)[0] : null
  }
  // A line with no chat number takes its session's, or its branch's, where only one chat has given one. A helper's copy is a
  // folder of its own, its branch "master" or nothing: it shares its chat's session, so it takes the chat's last branch before it.
  const real = x => x.session && x.session !== 'unknown', own = x => /^claude\//.test(x.branch ?? '')
  const chatIn = only(notes.filter(x => x.chat && real(x)), x => x.session, x => x.chat)
  const chatOf = only(notes.filter(x => x.chat && x.branch && !/^(?:master|main|unknown)$/.test(x.branch)), x => x.branch, x => x.chat)
  const branches = new Map(grouped([...notes, ...light.map(x => ({ ...x, at: x.ended }))].filter(x => own(x) && real(x)), x => x.session)
    .map(([k, xs]) => [k, xs.sort((a, b) => a.at - b.at)]))
  const branchOf = x => { const seen = real(x) && branches.get(x.session); return seen && (seen.findLast(y => y.at <= (x.at ?? x.ended)) ?? seen[0]).branch }
  const who = x => {
    const branch = own(x) ? x.branch : branchOf(x) || x.branch, chat = x.chat ?? (real(x) && chatIn(x.session) || chatOf(branch))
    return chat ? `chat ${chat} (${branch ?? 'no branch'})` : branch ?? 'unknown'
  }
  const byId = event => new Map(notes.filter(x => x.event === event).map(x => [x.id, x]))
  const ends = byId('end'), gots = byId('got'), broke = notes.filter(x => x.event === 'broke')
  /* A check with no end is still going only if the lock, or the line, names its program now: another program may have its number
     since. Else it was stopped by force, and had the PC until about its last sign of life, which the check that cleared its
     lock wrote down (none has yet: the lock still shows it). Not written, by a check on older code: at most until the next
     hold, by the lock's own history too. */
  const begins = [...[...gots.values()].map(g => g.at), ...history.map(h => Date.parse(h.ended) - h.ms)].filter(Number.isFinite)
  const facts = x => {
    const end = ends.get(x.id), got = gots.get(x.id)
    if (end) return { end, waited: end.waited ?? 0, had: end.outcome === 'ran' && [end.at - end.ran, end.at] }
    const cleared = got && broke.find(b => b.pid === x.pid && b.at > got.at)
    // The lock is this check's only where it was taken before the check had the PC, and no later ask has its number.
    const reused = notes.some(y => y.event === 'ask' && y.pid === x.pid && y.at > x.at)
    const has = !!lock && lock.pid === x.pid && !cleared && !reused && (!got || !lock.started || lock.started <= got.at + 1000)
    const going = has && lock.live || !got && !reused && waiting.includes(x.pid)
    if (!got) return { going, waited: 0 }
    const last = going ? now : cleared?.last ?? (has ? lock.last : null)
    // One check has the PC at a time: whatever was written, a stopped one had it no longer than to the next hold.
    const next = Math.min(now, ...begins.filter(at => at > got.at))
    return { going, stopped: !going, hung: going && lock.hung && lock.last, atMost: last == null, waited: got.at - x.at, had: [got.at, Math.max(got.at, going ? now : Math.min(last ?? next, next))] }
  }
  const asks = notes.filter(x => x.event === 'ask').map(x => ({ ...x, who: who(x), ...facts(x) })).filter(x => inside(x.end?.at ?? x.had?.[1] ?? x.at))
  const holds = asks.filter(x => x.had).map(x => {
    const from = Math.max(since, x.had[0]), to = x.had[1], nodeTests = runsNodeTests(x.what ?? '')
    return { ...x, from, to, ms: to - from, nodeTests,
      sort: x.kind !== 'other' ? x.kind : nodeTests ? 'node tests' : /\bplaywright\b/.test(x.what ?? '') ? 'chosen browser files' : 'other' }
  })
  // The lock keeps its own list, by whatever code: a hold there with no line here was older code's.
  const older = history.map(h => ({ ...h, to: Date.parse(h.ended) })).filter(h => inside(h.to) && !holds.some(x => Math.abs(x.to - h.to) < 5000))
    .map(h => ({ who: 'older code', why: null, what: shown(h.kind), ms: Math.min(h.ms, h.to - since), from: h.to - h.ms }))
  const all = [...holds, ...older], brief = x => ({ who: x.who, min: min(x.ms), why: x.why, what: x.what, from: x.from, ...x.stopped && { stopped: true, atMost: x.atMost }, ...x.hung && { hung: x.hung } })
  const longestFirst = list => [...list].sort((a, b) => b.ms - a.ms)
  const minutes = (list, key) => grouped(list, key).map(([k, xs]) => [k, min(sum(xs, x => x.ms))]).sort((a, b) => b[1] - a[1])

  const jobs = notes.filter(x => x.event === 'waited' && inside(x.at)).map(x => ({ ...x, who: who(x) }))
  const waited = [...new Set([...asks, ...jobs].map(x => x.who))].map(name => {
    const mine = asks.filter(x => x.who === name), small = jobs.filter(x => x.who === name)
    return { who: name, asks: mine.length, min: min(sum(mine, x => x.waited)), gaveUp: mine.filter(x => x.end?.outcome === 'gave-up').length,
      // no end, and not going on: stopped while it waited or ran (a tool's time limit, a kill)
      stopped: mine.filter(x => !x.end && !x.going).length,
      failed: tally(mine.filter(x => x.end?.outcome in FAILED), x => x.end.outcome),
      small: min(sum(small, x => x.ms)), smallGaveUp: small.filter(x => x.outcome === 'gave-up').length }
  }).filter(x => x.min || x.gaveUp || x.stopped || x.small || x.smallGaveUp || Object.keys(x.failed).length).sort((a, b) => b.min + b.small - a.min - a.small)

  // One test file at a time: whose they were, which files had the places longest, and the word that kept a slow one here.
  const single = light.filter(x => x.kind === 'unit file' && Number.isFinite(x.ms) && inside(x.ended))
  const whoRan = x => { const name = !x.session && !x.branch ? 'not written' : who(x); return /^(?:master|main|unknown)$/.test(name) ? 'a copy nobody can name' : name }
  const asked = notes.filter(x => x.event === 'sent' && inside(x.at)), sends = asked.filter(x => leftOf(x) === 'yes'), took = sends.map(x => x.seconds).filter(Number.isFinite).sort((a, b) => a - b)

  const ran = notes.filter(x => x.event === 'inside'), noRoute = holds.filter(x => x.why === 'no-route')
  const onlySmall = noRoute.filter(h => {
    const seen = ran.filter(x => x.at >= h.from && x.at <= h.to)
    return h.nodeTests === false && seen.length > 0 && seen.every(x => SMALL.has(x.kind))
  })
  return {
    since, now, unread,
    had: { min: min(sum(all, x => x.ms)), by: minutes(all, x => x.who).map(([name, n]) => ({ who: name, min: n })), reasons: Object.fromEntries(minutes(holds, x => x.why ?? 'none')),
      longest: longestFirst(all).slice(0, 5).map(brief), typed: longestFirst(holds.filter(x => x.why in REASONS)).map(brief) },
    waited,
    sent: tally(notes.filter(x => x.event === 'refused' && x.way && inside(x.at)), x => x.kind),
    single: { runs: single.length, min: min(sum(single, x => x.ms)), by: byLength(single, whoRan, 'who'),
      files: byLength(single.filter(x => x.file), x => x.file, 'file').slice(0, 10), here: tally(single.filter(x => x.why), x => x.why) },
    slow: tally(notes.filter(x => x.event === 'refused' && x.kind === 'slow unit file' && inside(x.at)), x => x.file ?? 'not written'),
    sends: { n: sends.length, files: sum(sends, x => x.files ?? 0), seconds: took[(took.length - 1) >> 1] ?? null, by: tally(sends, x => x.verdict),
      unsent: tally(asked.filter(x => leftOf(x) === 'no'), x => x.verdict), unknown: tally(asked.filter(x => leftOf(x) === 'unknown'), x => x.verdict) },
    noRoute: minutes(noRoute, x => x.sort).map(([kind, n]) => ({ kind, min: n })),
    onlySmall: longestFirst(onlySmall).map(brief),
    olderCode: { holds: older.length, min: min(sum(older, x => x.ms)) },
    dropped: tally(notes.filter(x => x.event === 'dropped' && inside(x.at)), x => x.why),
    oldNow: held.filter(t => now - t.started > 30 * MINUTE).map(t => ({ who: t.branch, kind: t.kind, min: min(now - t.started) })),
  }
}

const long = n => n < 90 ? `${n} min` : `${Math.floor(n / 60)} h ${n % 60} min`
const WHY = { 'no-route': 'GitHub has no way to run it yet', copy: 'a folder GitHub cannot take', breaks: 'a break list\'s own run', cloud: 'on a cloud machine', none: 'no reason written', ...REASONS }
// The asks that ended with no wait and no PC, and why.
const FAILED = { 'record-broken': "the PC's record could not be read", 'record-busy': 'was busy', failed: 'another fault' }
const failures = by => { const n = sum(Object.values(by), x => x), said = Object.keys(FAILED).filter(k => by[k]).map(k => (k === 'record-busy' && !by['record-broken'] ? "the PC's record " : '') + `${FAILED[k]} (${by[k]})`)
  return n > 0 && `could not start ${times(n)}: ${said.join(', ')}` }
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`
/** The same answers in plain words. */
export function inWords(s) {
  const out = [`The PC, ${new Date(s.since).toDateString().slice(0, 10)} ${clock(s.since)} to ${clock(s.now)}`], say = (...lines) => out.push(...lines)
  const one = x => `  ${long(x.min)} — ${x.who}: ${String(x.what ?? '').slice(0, 110)}${x.stopped ? ` (stopped by force; ${x.atMost ? 'this long at most' : 'about this long'})` : x.hung ? ` (no sign of life since ${clock(x.hung)}, and it still has the PC: it may be hung)` : ''}`
  if (s.unread) say('', `The PC's record cannot be read (${s.unread.replaceAll('\\', '/')}): no heavy check can start until it is repaired. The next one refused says how.`)
  if (!s.had.by.length) say('', 'Nobody had the whole PC to themselves.')
  else {
    say('', `Had the whole PC: ${long(s.had.min)} of ${long(min(s.now - s.since))}`, ...s.had.by.map(x => `  ${x.who} — ${long(x.min)}`))
    say('Why:', ...Object.entries(s.had.reasons).map(([why, n]) => `  ${long(n)} — ${WHY[why] ?? why}`))
    say('The longest:', ...s.had.longest.map(one))
    if (s.had.typed.length) say('With a reason the chat gave:', ...s.had.typed.map(x => one(x) + ` (${WHY[x.why]})`))
  }
  if (s.waited.length) say('', 'Waited:', ...s.waited.map(x => `  ${x.who} — ` + [
    x.min && `${long(x.min)} for the whole PC, over ${x.asks} ask${x.asks === 1 ? '' : 's'}`, x.small && `${long(x.small)} for a small job, a walk or a browser test`,
    x.gaveUp && `gave up ${times(x.gaveUp)}${x.gaveUp >= 3 ? ' (look at this one)' : ''}`, x.smallGaveUp && `gave up a small job or walk ${times(x.smallGaveUp)}`,
    x.stopped && `stopped part-way ${times(x.stopped)}`, failures(x.failed)].filter(Boolean).join(', ')))
  else say('', 'Nobody waited long.')
  const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`, counts = by => Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} (${n})`).join(', ')
  if (s.single.runs) {
    say('', `One test file at a time: ${many(s.single.runs, 'run')}, ${long(s.single.min)} added up`, ...s.single.by.map(x => `  ${long(x.min)} — ${x.who}, ${many(x.runs, 'run')}`))
    if (s.single.files.length) say('The files that held a place longest:', ...s.single.files.map(x => `  ${long(x.min)} — ${x.file}, ${many(x.runs, 'run')}`))
    if (Object.keys(s.single.here).length) say(`Run here all the same, with a word for it: ${counts(s.single.here)}`)
  }
  if (Object.keys(s.slow).length) say('', `Slow test files refused here: ${counts(s.slow)}`)
  if (s.sends.n) say('', `Sent to GitHub: ${many(s.sends.n, 'send')}, ${many(s.sends.files, 'file')}${s.sends.seconds == null ? '' : `, half of them back within ${s.sends.seconds} s`}` +
    ` — ${Object.entries(s.sends.by).map(([k, n]) => `${k} ${n}`).join(', ')}`)
  if (Object.keys(s.sends.unsent).length) say('', `Never left the PC: ${counts(s.sends.unsent)}`)
  if (Object.keys(s.sends.unknown).length) say('', `Not known whether it left the PC, so it may be public: ${counts(s.sends.unknown)}`)
  const sent = Object.entries(s.sent)
  if (sent.length) say('', 'Refused here and pointed to GitHub:', ...sent.map(([kind, n]) => `  ${kind} — ${times(n)}`))
  if (s.noRoute.length || s.onlySmall.length || s.olderCode.holds) {
    say('', 'Should have gone elsewhere, or could:')
    say(...s.noRoute.map(x => `  ${long(x.min)} — ${x.kind === 'other' ? "a chat's own scripts and commands" : x.kind}: a way to run these on GitHub would free this`))
    say(...s.onlySmall.map(x => `  ${long(x.min)} — ${x.who}: only small jobs were seen in it, which need no lock: ${String(x.what).slice(0, 90)}`))
    if (s.olderCode.holds) say(`  ${long(s.olderCode.min)} — ${s.olderCode.holds} check${s.olderCode.holds === 1 ? '' : 's'} by chats on older code: ask them to bring main in`)
  }
  const dropped = Object.entries(s.dropped)
  if (dropped.length || s.oldNow.length) say('', 'Dead or stuck:', ...dropped.map(([why, n]) => `  ${n} place${n === 1 ? '' : 's'} given back: ${why === '45 minutes' ? 'ended at the 45-minute limit' : why}`),
    ...s.oldNow.map(x => `  still booked after ${long(x.min)}: ${x.kind} (${x.who})`))
  return out.join('\n')
}

/* a time as typed: a whole date and time, or HH:MM, the last time the clock showed it */
function timeOf(text, now) {
  const hm = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(text)
  if (!hm) return Date.parse(text)
  const at = new Date(now).setHours(Number(hm[1]), Number(hm[2]), 0, 0)
  return at > now ? at - 24 * HOUR : at
}
/** The command. Returns its exit code. */
export function report({ root, history, held, unread, lock, since: from, json, morning, who, now = Date.now(), print = console.log }) {
  const notes = readNotes(root), last = morning && notes.filter(x => x.event === 'morning').at(-1)
  const since = from != null ? timeOf(from, now) : last ? last.at : now - 12 * HOUR
  if (!Number.isFinite(since) || since > now) { console.error(`Not a time: ${from}. Use 22:30, or 2026-12-23T22:30.`); return 2 }
  const s = summary({ notes, history: jsonLines(history), light: jsonLines(join(root, LIGHT)), held, unread, lock, waiting: readLine(root).filter(e => isWaiting(e)).map(e => e.pid), since, now })
  if (last && now - last.at < 12 * HOUR) print(`The morning summary was given at ${clock(last.at)} by ${last.who}. New since then (the whole night again: report --since <time>):`)
  print(json ? JSON.stringify(s) : inWords(s))
  if (morning) {
    // Under a megabyte a day: moved aside once it is large, and still read there.
    try { if (statSync(join(root, NOTES)).size > MOST) renameSync(join(root, NOTES), join(root, ASIDE)) } catch {}
    note(root, { event: 'morning', who })
  }
  return 0
}
