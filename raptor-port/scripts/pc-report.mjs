// THE PC'S SUMMARY ([PC-DOOR] §2.5, his D4430): `gatelock.mjs report`. It reads the record the door, the lock and the
// bookings write (door.jsonl, pc-door.mjs `note`) and answers three questions in plain words: who had the whole PC, who
// waited, and what should have gone elsewhere. It changes nothing but the morning mark.
import { existsSync, readFileSync, renameSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'
import { note, NOTES, programGone, REASONS, shown } from './pc-door.mjs'

const MINUTE = 60_000, HOUR = 60 * MINUTE
const ASIDE = 'door.1.jsonl', MOST = 10 * 1024 * 1024
const clock = ms => new Date(ms).toTimeString().slice(0, 5)
const min = ms => Math.round(ms / MINUTE)
const jsonLines = file => {
  let text = ''
  try { text = readFileSync(file, 'utf8') } catch { return [] }
  return text.split('\n').flatMap(line => { try { const x = JSON.parse(line); return x && typeof x === 'object' ? [x] : [] } catch { return [] } })
}
/** The record, with the part moved aside. A line that cannot be read is passed over. */
export const readNotes = root => [ASIDE, NOTES].flatMap(name => jsonLines(join(root, name))).filter(x => Number.isFinite(x.at))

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
const tally = (list, key) => Object.fromEntries(grouped(list, key).map(([k, xs]) => [k, xs.length]))

/** The answers, as data. `history` is the lock's own history file, `held` the bookings now. */
export function summary({ notes, history = [], held = [], since, now }) {
  const inside = at => at >= since && at <= now
  // A line with no chat number takes its branch's, where only one chat has given one.
  const chats = new Map(grouped(notes.filter(x => x.chat && x.branch), x => x.branch).map(([b, xs]) => [b, [...new Set(xs.map(x => x.chat))]]))
  const who = x => {
    const known = chats.get(x.branch), chat = x.chat ?? (known?.length === 1 ? known[0] : null)
    return chat ? `chat ${chat} (${x.branch ?? 'no branch'})` : x.branch ?? 'unknown'
  }
  const ends = new Map(notes.filter(x => x.event === 'end').map(x => [x.id, x]))
  const asks = notes.filter(x => x.event === 'ask' && inside(ends.get(x.id)?.at ?? x.at)).map(x => ({ ...x, who: who(x), end: ends.get(x.id) }))
  const holds = asks.filter(x => x.end?.outcome === 'ran').map(x => {
    const from = Math.max(since, x.end.at - x.end.ran), nodeTests = runsNodeTests(x.what ?? '')
    return { ...x, from, to: x.end.at, ms: x.end.at - from, nodeTests,
      sort: x.kind !== 'other' ? x.kind : nodeTests ? 'node tests' : /\bplaywright\b/.test(x.what ?? '') ? 'chosen browser files' : 'other' }
  })
  // The lock keeps its own list, by whatever code: a hold there with no line here was older code's.
  const older = history.map(h => ({ ...h, to: Date.parse(h.ended) })).filter(h => inside(h.to) && !holds.some(x => Math.abs(x.to - h.to) < 5000))
    .map(h => ({ who: 'older code', why: null, what: shown(h.kind), ms: Math.min(h.ms, h.to - since), from: h.to - h.ms }))
  const all = [...holds, ...older], brief = x => ({ who: x.who, min: min(x.ms), why: x.why, what: x.what, from: x.from })
  const longestFirst = list => [...list].sort((a, b) => b.ms - a.ms)
  const minutes = (list, key) => grouped(list, key).map(([k, xs]) => [k, min(sum(xs, x => x.ms))]).sort((a, b) => b[1] - a[1])

  const jobs = notes.filter(x => x.event === 'waited' && inside(x.at)).map(x => ({ ...x, who: who(x) }))
  const waited = [...new Set([...asks, ...jobs].map(x => x.who))].map(name => {
    const mine = asks.filter(x => x.who === name), small = jobs.filter(x => x.who === name)
    return { who: name, asks: mine.length, min: min(sum(mine, x => x.end?.waited ?? 0)), gaveUp: mine.filter(x => x.end?.outcome === 'gave-up').length,
      // no end, and its program is gone: stopped while it waited or ran (a tool's time limit, a kill)
      stopped: mine.filter(x => !x.end && (x.pid == null || programGone(x.pid))).length,
      small: min(sum(small, x => x.ms)), smallGaveUp: small.filter(x => x.outcome === 'gave-up').length }
  }).filter(x => x.min || x.gaveUp || x.stopped || x.small || x.smallGaveUp).sort((a, b) => b.min + b.small - a.min - a.small)

  const ran = notes.filter(x => x.event === 'inside'), noRoute = holds.filter(x => x.why === 'no-route')
  const onlySmall = noRoute.filter(h => {
    const seen = ran.filter(x => x.at >= h.from && x.at <= h.to)
    return h.nodeTests === false && seen.length > 0 && seen.every(x => SMALL.has(x.kind))
  })
  return {
    since, now,
    had: { min: min(sum(all, x => x.ms)), by: minutes(all, x => x.who).map(([name, n]) => ({ who: name, min: n })), reasons: Object.fromEntries(minutes(holds, x => x.why ?? 'none')),
      longest: longestFirst(all).slice(0, 5).map(brief), typed: longestFirst(holds.filter(x => x.why in REASONS)).map(brief) },
    waited,
    sent: tally(notes.filter(x => x.event === 'refused' && x.way && inside(x.at)), x => x.kind),
    noRoute: minutes(noRoute, x => x.sort).map(([kind, n]) => ({ kind, min: n })),
    onlySmall: longestFirst(onlySmall).map(brief),
    olderCode: { holds: older.length, min: min(sum(older, x => x.ms)) },
    dropped: tally(notes.filter(x => x.event === 'dropped' && inside(x.at)), x => x.why),
    oldNow: held.filter(t => now - t.started > 30 * MINUTE).map(t => ({ who: t.branch, kind: t.kind, min: min(now - t.started) })),
  }
}

const long = n => n < 90 ? `${n} min` : `${Math.floor(n / 60)} h ${n % 60} min`
const WHY = { 'no-route': 'GitHub has no way to run it yet', copy: 'a folder GitHub cannot take', cloud: 'on a cloud machine', none: 'no reason written', ...REASONS }
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`
/** The same answers in plain words. */
export function inWords(s) {
  const out = [`The PC, ${new Date(s.since).toDateString().slice(0, 10)} ${clock(s.since)} to ${clock(s.now)}`], say = (...lines) => out.push(...lines)
  const one = x => `  ${long(x.min)} — ${x.who}: ${String(x.what ?? '').slice(0, 110)}`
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
    x.stopped && `stopped part-way ${times(x.stopped)}`].filter(Boolean).join(', ')))
  else say('', 'Nobody waited long.')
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
export function report({ root, history, since: from, json, morning, who, now = Date.now(), print = console.log }) {
  const notes = readNotes(root), last = morning && notes.filter(x => x.event === 'morning').at(-1)
  const since = from != null ? timeOf(from, now) : last ? last.at : now - 12 * HOUR
  if (!Number.isFinite(since) || since > now) { console.error(`Not a time: ${from}. Use 22:30, or 2026-12-23T22:30.`); return 2 }
  let held = []
  try { held = JSON.parse(readFileSync(join(root, 'places.json'), 'utf8')).tickets ?? [] } catch {}
  const s = summary({ notes, history: jsonLines(history), held, since, now })
  if (last && now - last.at < 12 * HOUR) print(`The morning summary was given at ${clock(last.at)} by ${last.who}. New since then (the whole night again: report --since <time>):`)
  print(json ? JSON.stringify(s) : inWords(s))
  if (morning) {
    // Under a megabyte a day: moved aside once it is large, and still read there.
    try { if (statSync(join(root, NOTES)).size > MOST) renameSync(join(root, NOTES), join(root, ASIDE)) } catch {}
    note(root, { event: 'morning', who })
  }
  return 0
}
