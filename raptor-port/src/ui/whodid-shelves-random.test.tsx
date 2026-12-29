// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES, AND WHEN, WITH EVERYTHING AT ONCE ([ASTRA-LOOK-BACK-FAULTS]; D4780, D99). Three hands (142's master admin, its second
   admin, and 149's admin who may plan 142's days) file, re-time, move, reject, put back and delete meetings and press their red box, put
   people in a seat and delete them, change from when a person is SANS, hide and show a warning, type times, notes, In-time and Traffic
   lines alike, clear them and take them off, copy, pick and delete plans, put amendments out, take them back, load versions, undo and redo,
   and leave the week and come back. All of it by the app's own controls.
   After every press each line of the list is held against A RECORD OF ITS OWN, which shares nothing with the app's reading: it looks at the
   day, the meetings and the people before the press and after it, and whatever differs is that person's, at that minute. A thing each
   plan has its own copy of is kept by the plan; what the plans share is kept once. Two things are no press of the hand that did them: an
   amendment taken back puts a meeting's filing where it stood, and that is its own maker's again; and what a plan brought is its putter's,
   but older than what was typed on it. The name AND the time must be the record's. "earlier" is right only where the record
   itself has two answers, and each of those is counted; no name at all only for what the app did by itself. */
import { expect, it } from 'vitest'
import { ACCT, PID, useMsqWorld } from '../test-support/msq-world'
import { route } from '../test-support/waiting-kit'
import {
  accept, amend, as, copyPlan, file, FRI, friday, FRONT, intime, live, load, meeting, moveTo, note, plainDay, plan, plans, publish, redBox, remove, said, save, seat,
  settle, startOver, traffic, type, useFriday, version, withdraw, type Said,
} from '../test-support/waiting-doors'
import { draftDelete } from '../engine/drafts'
import { elogLoad, weekDates } from '../engine/editlog'
import { inputCoversDate } from '../engine/inputs'
import { PEOPLE, sansOn } from '../engine/people'
import { validate } from '../engine/validate'
import { hideKey } from '../engine/warnhide'
import { CURWEEK } from '../engine/waves'
import { postOut } from '../leavewar/sync'
import { saveAccess } from '../state/accounts'
import { deletePerson } from '../state/person-delete'
import { updatePersonField } from '../state/quals-write'
import { schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { loadWeek } from '../state/store'
import { displayedByDay } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'

useMsqWorld(); useFriday()

/* ---- the record of its own ---- */
/** one press: its number, whose, and the minute as the list prints it */
type Maker = { n: number; who: string; when: string }
/** `self`: the app did it by itself, as a version went out */
type Set1 = { v: string; by: Maker | null; del?: true; self?: true }
type List = 'it' | 'tr' | 'dn'
type Line = { id: string; words: string }
/** `lines`: each list after each press that touched it, every line with a name of the record's own (a note's is its own id) */
type Plan = { id: string; facts: Record<string, Set1[]>; lines: Record<List, { by: Maker | null; now: Line[]; vague?: true }[]>; puts: Maker[] }
type Issue = { n: number; ver: string; facts: Record<string, string>; shared: Record<string, string>; lists: Record<List, Line[]> }
type Rec = { plans: Plan[]; live: string; shared: Record<string, Set1[]>; issues: Issue[]; deleted: Record<string, Maker> }
const LISTS: List[] = ['it', 'tr', 'dn']
const last = <T,>(l: readonly T[]): T => l[l.length - 1]!
const newest = (l: readonly (Maker | null | undefined)[]) => l.reduce<Maker | null>((a, b) => (b && (!a || b.n > a.n) ? b : a), null)

/* what stands now, read off the day, the meetings and the people: never off the history or the list */
const ISO = () => weekDates(CURWEEK)[FRI]!
const row = (rid: string) => friday().allhands.find((r: any) => r.rid === rid)
const factsNow = (): Record<string, string> => ({
  'mb.str': row('mb')?.str ?? '', 'mb.end': row('mb')?.end ?? '', 'sb.str': row('sb')?.str ?? '', seat: friday().waves[0].formations[0].aircraft[0].p || '',
  ...Object.fromEntries(TITLES.flatMap(t => { const g = friday().ground.find((x: any) => x.src && x.prog === t); return [['row.' + t, g ? 'on' : ''], ['start.' + t, String(g?.str ?? '')], ['box.' + t, g ? (g.flag ? 'on' : 'off') : '']] })),
})
let TITLES: string[] = []
const warning = () => (displayedByDay(FRI) as any).warns.find((w: any) => w.code === 'DOUBLE_BOOK' && (w.who || []).includes('split'))
const sharedNow = (): Record<string, string> => {
  const o: Record<string, string> = { sans: sansOn(PID.ranger, ISO()) ? 'yes' : 'no', hide: warning()?.off ? 'hidden' : 'shown' }
  for (const t of TITLES) {
    const r = meeting(t)
    if (!r) { o[t + '.day'] = 'deleted'; continue }
    o[t + '.day'] = inputCoversDate(r, friday().dt) ? 'here' : 'moved'
    o[t + '.acc'] = String(r.acc || ''); o[t + '.time'] = String(r.s); o[t + '.flag'] = r.flag ? 'on' : 'off'
  }
  return o
}
const listsNow = (): Record<List, Line[]> => {
  const w = friday().waves[0], bare = (l: any[]) => (l || []).map((x: any): Line => ({ id: '', words: String(x) }))
  return { it: bare(w.intimes), tr: bare(w.traffic), dn: (friday().notes || []).map((n: any) => ({ id: String(n.rid), words: String(n.t ?? '') })) }
}
const liveOf = (r: Rec) => r.plans.find(p => p.id === r.live)!
const on = (p: Plan, l: List): Line[] => last(p.lines[l]).now
let made = 0
const name = () => 'l' + made++
const keep = (p: Plan, l: List, now: Line[], by: Maker | null, vague = false) => { if (JSON.stringify(now) !== JSON.stringify(on(p, l))) p.lines[l].push({ by, now, ...(vague && { vague }) }) }
/** two lists with no press on any one line between them (a version loaded, a plan put in): where one line alone reads otherwise it is
 *  that line, typed over as far as the list shows; else the lines that read the same are the same, the others went and others came. `vague`: one of
 *  two alike is left, and nobody can tell which, the app no more than this */
const between = (was: readonly Line[], now: readonly Line[]): { now: Line[]; vague: boolean } => {
  if (was.length === now.length && now.filter((x, i) => x.words !== was[i]!.words).length === 1) return { now: now.map((x, i) => ({ id: was[i]!.id, words: x.words })), vague: false }
  /* (one that reads the same in the same place first) */
  const had = [...was], placed = now.map((x, i) => (was[i]?.words === x.words ? had.splice(had.indexOf(was[i]!), 1)[0]! : null))
  const same1 = now.map((x, i) => { const k = placed[i] ? -1 : had.findIndex(y => y.words === x.words); return placed[i] ?? (k < 0 ? null : had.splice(k, 1)[0]!) })
  return { now: now.map((x, i) => same1[i] ?? { id: name(), words: x.words }), vague: had.some(x => same1.some(y => y?.words === x.words)) }
}
const align = (p: Plan, l: List, now: Line[], by: Maker) => {
  if (l === 'dn') return keep(p, l, now, by)
  const x = between(on(p, l), now)
  keep(p, l, x.now, by, x.vague)
}

/* ---- what the list must say, line by line ---- */
type Want = { may: Maker[]; sure: boolean; why?: string }
const as1 = (m: Maker | null | undefined): Want => ({ may: m ? [m] : [], sure: !!m })
const BY_ITSELF: Want = { may: [], sure: false, why: 'the app put it on by itself as a version went out or was taken back' }
function wantFact(r: Rec, k: string): Want {
  const p = liveOf(r), out = last(r.issues), set: Set1 = last(p.facts[k] ?? [{ v: '', by: null }])
  return set.self ? BY_ITSELF : as1(set.by && set.by.n > out.n ? set.by : last(p.puts.filter(x => x.n > out.n)))
}
/** two times on one line: the newest typed on this plan, and what the plan brought only where neither was */
function wantTimes(r: Rec): Want {
  const p = liveOf(r), out = last(r.issues), moved = ['mb.str', 'mb.end'].filter(k => last(p.facts[k]!).v !== out.facts[k])
  const typed = moved.map(k => last(p.facts[k]!).by).filter(m => m && m.n > out.n)
  return typed.length ? as1(newest(typed)) : as1(last(p.puts.filter(x => x.n > out.n)))
}
function wantShared(r: Rec, keys: string[]): Want {
  const out = last(r.issues), sets = keys.map((k): Set1 => last(r.shared[k] ?? [{ v: '', by: null }])), by = newest(sets.map(s => s.by).filter(m => m && m.n > out.n))
  /* (a meeting moved off the day and back is not put on it again while the older version stands; once the next goes out, or one is taken back,
     the app does it) */
  return by || (keys.every((k, i) => sets[i]!.v === out.shared[k]) && !sets.some(s => s.self)) ? as1(by) : BY_ITSELF
}
/** a seat: who took out the one it went out with, and who put in the one there now. What the plan brought is older than what was typed on it */
function wantSeat(r: Rec): Want {
  const p = liveOf(r), out = last(r.issues), was = out.facts.seat!, now = last(p.facts.seat!).v, log = p.facts.seat!, brought = last(p.puts.filter(x => x.n > out.n))
  const parts: { m: Maker; typed: boolean; put: boolean }[] = []
  if (was) {
    const k = log.map((s, i) => i > 0 && log[i - 1]!.v === was && s.v !== was && !!s.by && s.by.n > out.n).lastIndexOf(true), gone = r.deleted[was]
    if (k >= 0) parts.push({ m: log[k]!.by!, typed: !log[k]!.del, put: false })
    else if (gone && (!brought || gone.n < brought.n)) parts.push({ m: gone, typed: false, put: false })
    else if (brought) parts.push({ m: brought, typed: false, put: true })
  }
  if (now) { const s = last(log); if (s.by && s.by.n > out.n) parts.push({ m: s.by, typed: true, put: false }); else if (brought) parts.push({ m: brought, typed: false, put: true }) }
  const typed = parts.some(x => x.typed)
  return as1(newest(parts.filter(x => !(typed && x.put)).map(x => x.m)))
}
/** every line of a list that reads otherwise than it went out: what it read, what it reads, whose, and who took its old words off. Told
 *  over from the day as it went out: once a list reads as it did then nothing of it waits, and what was done to it before is over */
type Changed = { was: string | null; now: string | null; by: Maker; off: Maker }
type Trail = { was: string | null; now: string | null; by: Maker | null; off: Maker | null }
function changedLines(r: Rec, l: List): { left: Changed[]; vague: boolean } {
  const p = liveOf(r), out = last(r.issues), brought = last(p.puts.filter(x => x.n > out.n)) ?? null, issued = out.lists[l]
  let at = new Map<string, Trail>(), vague = false
  const step = (now: Line[], by: Maker | null, had: Line[]) => {
    if (JSON.stringify(now.map(x => x.words)) === JSON.stringify(issued.map(x => x.words))) { at = new Map(now.map(x => [x.id, { was: x.words, now: x.words, by: null, off: null }])); vague = false; return }
    const set = (id: string, words: string | null) => {
      const x = at.get(id) ?? { was: null, now: null, by: null, off: null }
      if (x.now === words) return
      at.set(id, words === x.was ? { was: x.was, now: words, by: null, off: null } : { was: x.was, now: words, by, off: words === null || x.now === x.was ? by : x.off })
    }
    for (const x of had) if (!now.some(y => y.id === x.id)) set(x.id, null)
    for (const x of now) set(x.id, x.words)
  }
  const before = last(p.lines[l].filter(s => !s.by || s.by.n <= out.n)).now
  at = new Map(issued.map(x => [x.id, { was: x.words, now: x.words, by: null, off: null }]))
  /* (what a plan brought is told from the two lists alone, as the list of "To go out" does: which copy of a line it once was says nothing) */
  const base = l === 'dn' ? { now: before, vague: false } : between(issued, before), as1 = new Map(before.map((x, i) => [x.id, base.now[i]!.id])), named = (now: Line[]) => now.map(x => ({ id: as1.get(x.id) ?? x.id, words: x.words }))
  vague = base.vague
  step(base.now, brought, issued)
  let had = base.now
  for (const s of p.lines[l]) if (s.by && s.by.n > out.n) {
    vague ||= !!s.vague
    /* a new line that reads as one that is gone is that line again (a note by its id). Of several gone alike by different hands, whose is left cannot be told */
    for (const x of named(s.now)) {
      const gone = [...at].filter(([id, y]) => x.words && y.was === x.words && !named(s.now).some(z => z.id === id))
      if (at.get(x.id)?.was != null || !gone.length) continue
      if (new Set(gone.map(([, y]) => y.by?.n)).size > 1) vague = true
      const [id, y] = gone[0]!; at.delete(x.id); at.set(id, { was: y.was, now: y.was, by: null, off: null })
      for (const [raw, to] of [...as1]) if (to === x.id) as1.set(raw, id)
      as1.set(x.id, id); had = had.map(z => (z.id === x.id ? { ...z, id } : z))
    }
    const now = named(s.now); step(now, s.by, had); had = now
  }
  const left = [...at.values()].flatMap(x => x.was !== x.now && x.by ? [{ was: x.was, now: x.now, by: x.by, off: x.off ?? x.by }] : [])
  return { left, vague }
}

/* ---- reading the printed list ---- */
/** the meeting itself is on this day's programme */
const onIt = (t: string) => !!meeting(t) && inputCoversDate(meeting(t), friday().dt) && meeting(t).acc === 'g'
const LINE = /^(?:WAVE 1 · (In-time|traffic)|(Day note))( added| removed)?$/
const blank = (s: string) => s === '(blank)' ? '' : s
type Tally = { names: number; earlier: number; why: Record<string, number>; kinds: Record<string, number> }
function check(r: Rec, tally: Tally): string[] {
  const bad: string[] = [], lines = said(), lists: Record<List, { from: string | null; to: string | null; got: Said[] }[]> = { it: [], tr: [], dn: [] }
  const hold = (l: Said, w: Want, kind: string, why = w.why ?? '') => {
    tally.names++; tally.kinds[kind] = (tally.kinds[kind] || 0) + 1
    /* (no name at all is for what nobody did, and no line of it is ever a blank else) */
    if (!l.who && w !== BY_ITSELF) bad.push(`${JSON.stringify(l)} is blank, and wants ${w.may.map(m => m.who + ' ' + m.when).join(' or ') || '"earlier"'}`)
    else if (l.who === 'earlier' || !l.who) {
      if (w.sure || !why) bad.push(`${JSON.stringify(l)} wants ${w.may.map(m => m.who + ' ' + m.when).join(' or ') || 'the reason nobody can be named'}`)
      else { tally.earlier++; tally.why[why] = (tally.why[why] || 0) + 1 }
    } else if (!w.may.some(m => m.who === l.who && m.when === l.when)) bad.push(`${JSON.stringify(l)} wants ${w.may.map(m => m.who + ' ' + m.when).join(' or ') || 'nobody'}`)
  }
  for (const l of lines) {
    const m = LINE.exec(l.where), title = TITLES.find(t => l.where.toUpperCase().includes(t.toUpperCase()))
    if (/order changed/i.test(l.where)) continue
    if (m) {
      const [a, b] = l.what.split(' → '), at = lists[m[1] === 'In-time' ? 'it' : m[1] ? 'tr' : 'dn'], one = !m[3] && b == null, from = m[3] === ' added' ? null : one && !l.cut ? '' : blank(a!), to = m[3] === ' removed' ? null : one ? (l.cut ? '' : a!) : blank(m[3] ? a! : b!)
      const had = at.find(x => x.from === from && x.to === to)
      if (had) had.got.push(l); else at.push({ from, to, got: [l] })
    /* (a meeting is on every plan or on none, D4781, D4783: only a version loaded brings a row of one deleted, rejected or moved away since, and that is its
       loader's. Out with an amendment, and gone as another plan was picked: nobody took it off since) */
    } else if (title && l.what === 'on the programme' && !onIt(title)) hold(l, wantFact(r, 'row.' + title), 'a row a load brought')
    else if (title && l.what === 'on the programme → removed') hold(l, { may: [], sure: false, why: 'a row a load had brought, gone as another plan was picked' }, 'a row a load brought')
    else if (title) {
      const k = (s: string) => `${title}.${s}`, out = last(r.issues).shared
      const keys = /deleted|no longer/.test(l.what) ? [k('day')] : [...(/programme|Unavailable|taken off|filed/.test(l.what) ? (out[k('day')] === 'here' ? [k('acc')] : [k('day'), k('acc')]) : []), ...(/Start|End/.test(l.what) ? [k('time')] : []), ...(/flagged/.test(l.what) ? [k('flag')] : [])]
      hold(l, wantShared(r, keys), 'meeting')
    } else if (l.where.startsWith('Ranger')) hold(l, wantShared(r, ['sans']), 'SANS')
    else if (/MASS BRIEF/.test(l.where)) hold(l, wantTimes(r), 'time')
    else if (/^SODB/.test(l.where)) hold(l, wantFact(r, 'sb.str'), 'time')
    else if (/FCP/.test(l.where)) hold(l, wantSeat(r), 'seat')
    else if (l.where === 'SDO') hold(l, as1(r.deleted.yeti), 'a person deleted')
    else if (/hidden|flagged again|shown/i.test(l.where + l.what)) hold(l, wantShared(r, ['hide']), 'hidden warning')
    else if (l.who) bad.push(`not known: ${JSON.stringify(l)}`)
  }
  for (const k of LISTS) {
    const { left, vague } = changedLines(r, k), two: typeof lists[List] = []
    /* (which line became which cannot be told: theirs who changed one that waits, or who put the plan in, and nobody else's) */
    const all = [...left.flatMap(c => [c.by, c.off]), ...liveOf(r).puts.filter(m => m.n > last(r.issues).n)]
    if (vague) { for (const x of lists[k]) for (const l of x.got) hold(l, { may: all, sure: false }, 'line, which of several not known', 'a version loaded or a plan put in left lines nobody can tell apart'); continue }
    for (const x of lists[k]) {
      const very = left.filter(c => c.was === x.from && c.now === x.to)
      if (very.length < x.got.length) { two.push(x); continue }
      const over = very.length > x.got.length && new Set(very.map(c => c.by.who)).size > 1, spare = very.map(c => c.by)
      for (const l of x.got) {
        const i = spare.findIndex(m => m.who === l.who && m.when === l.when)
        hold(l, { may: i >= 0 ? [spare[i]!] : spare, sure: !over }, 'line', 'more lines changed so than are told of')
        if (i >= 0) spare.splice(i, 1)
      }
      if (!over && very.length === x.got.length) for (const c of very) left.splice(left.indexOf(c), 1)
    }
    for (const x of two) {
      const off = x.from == null ? [null] : left.filter(c => c.was === x.from).map(c => c.off), on = x.to == null ? [null] : left.filter(c => c.now === x.to).map(c => c.by)
      /* (made of what the plan brought and of what was typed on it: the typed) */
      const plan = last(liveOf(r).puts.filter(m => m.n > last(r.issues).n)), later = (p: Maker | null, q: Maker | null) => p && q && (p === plan) !== (q === plan) ? (p === plan ? q : p) : newest([p, q])
      const may = (off.length ? off : [null]).flatMap(p => (on.length ? on : [null]).map(q => later(p, q))).filter((m): m is Maker => !!m)
      for (const l of x.got) hold(l, { may, sure: may.length > 0 && new Set(may.map(m => m.who)).size === 1 }, 'line', 'a line made of two, several of them alike')
    }
  }
  return bad
}

/* ---- the presses ---- */
const HANDS = { saber: 'Saber', hunter: 'Hunter', kestrel: 'Kestrel' } as const
type Hand = keyof typeof HANDS
const dice = (seed: number) => { let n = seed * 7919 + 13; return (k: number) => { n = (n * 48271) % 2147483647; return n % k } }
const SEATS = ['rocky', 'waldo', 'cards', 'vinci', 'yeti']
const WORDS = ['HELO DROP', 'BUS', 'TANKER', 'VIP VISIT'], TIMES = ['05:05', '05:15', '05:25'], CLOCKS = ['09:10', '09:20', '09:30']

async function round(seed: number, presses: number, tally: Tally): Promise<string[]> {
  startOver(); TITLES = []; made = 0
  const r = dice(seed), trail: string[] = []
  as('saber', 6); saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })
  plainDay(); as('saber', 7)
  const newMeeting = async () => { const t = `TALK${TITLES.length + 1}`; await file([['pike', 'badger', 'bullet'][TITLES.length % 3]!], t); if (meeting(t)) TITLES.push(t) }
  await newMeeting(); await newMeeting()
  await traffic(0, WORDS[r(4)]!); await traffic(1, WORDS[r(4)]!); await note(0, WORDS[r(4)]!); await note(1, WORDS[r(4)]!); await intime(0, WORDS[r(4)]!)
  let rec: Rec = { plans: [], live: '', shared: {}, issues: [], deleted: {} }
  const fresh = (id: string): Plan => {
    const p: Plan = { id, facts: Object.fromEntries(Object.entries(factsNow()).map(([k, v]) => [k, [{ v, by: null }]])), lines: { it: [], tr: [], dn: [] }, puts: [] }
    for (const l of LISTS) p.lines[l].push({ by: null, now: listsNow()[l].map(x => ({ id: x.id || name(), words: x.words })) })
    return p
  }
  rec.plans.push(fresh('')); for (const [k, v] of Object.entries(sharedNow())) rec.shared[k] = [{ v, by: null }]
  /* before the day goes out: a second plan or a third, each a little other than the last */
  const copyAs = async (by: Maker | null) => {
    const from = liveOf(rec), id = await copyPlan()
    if (!from.id) from.id = plans().find(x => x !== id)!
    rec.plans.push({ ...structuredClone(from), id }); rec.live = id
    void by
  }
  /** (what the app put on by itself as a version went out is not in that version: it stood there as it was before) */
  let sentWith: Record<string, string> = {}
  const look = (by: Maker | null, back = false, sent = false) => {
    sentWith = {}
    /* (a meeting left off by a version loaded or a plan: with the older version standing again the app puts it on by itself. Filed since that
       one, it is its filer's; else nobody's) */
    const p = liveOf(rec), was = (l: Set1[], v: string, k = '') => !back ? by : k.endsWith('.acc') ? rec.shared[k.replace('.acc', '.day')]?.find(s => s.v === 'here')?.by ?? null : [...l].reverse().find(s => s.v === v)?.by ?? by
    for (const [k, v] of Object.entries(factsNow())) { const l = p.facts[k] ??= [{ v: '', by: null }]; if (last(l).v !== v) l.push(sent && /^(row|start|box)\./.test(k) ? { v, by: null, self: true } : { v, by: was(l, v) }) }
    for (const [k, v] of Object.entries(sharedNow())) if (!rec.shared[k] || last(rec.shared[k]!).v !== v) {
      if (sent && rec.shared[k]) sentWith[k] = last(rec.shared[k]!).v
      ;(rec.shared[k] ??= []).push(sent ? { v, by: null, self: true } : { v, by: was(rec.shared[k]!, v, k) })
    }
  }
  for (let k = r(3); k > 0; k--) {
    await copyAs(null)
    await type(`ap:${FRI}.${r(2)}.str`, TIMES[r(3)]!); await seat(FRONT, SEATS[r(3)]!)
    if (r(2)) { const i = r(2), w = WORDS[r(4)]!; await traffic(i, w); const p = liveOf(rec); keep(p, 'tr', on(p, 'tr').map((x, j) => (j === i ? { ...x, words: w } : x)), null) }
    look(null)
  }
  const goesOut = (n: number) => rec.issues.push({ n, ver: version(), facts: factsNow(), shared: { ...sharedNow(), ...sentWith }, lists: Object.fromEntries(LISTS.map(l => { const now = listsNow()[l]; return [l, on(liveOf(rec), l).map((x, i) => ({ id: x.id, words: now[i]!.words }))] })) as Record<List, Line[]> })
  await publish(); goesOut(0)
  let minute = 0, day = 15
  const at = () => ({ hour: 8 + Math.floor(minute / 60), min: minute % 60 })
  const agree = (): string[] => {
    const p = liveOf(rec), now = listsNow()
    return LISTS.flatMap(l => { const mine = on(p, l).map(x => x.words); return JSON.stringify(mine) === JSON.stringify(now[l].map(x => x.words)) ? [] : [`the record is out of step: ${l} ${JSON.stringify(mine)} ${JSON.stringify(now[l].map(x => x.words))}`] })
  }
  for (let n = 1; n <= presses; n++) {
    minute++
    if (n > presses / 2 && day < 18 && r(12) === 0) { day++; minute = 1 }
    const who = (['saber', 'hunter', 'kestrel'] as Hand[])[r(3)]!, { hour, min } = at(), by: Maker = { n, who: HANDS[who], when: `${day}/7 ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}` }
    as(who, hour, min, day)
    const was = structuredClone(rec), p = liveOf(rec), k = r(100), t = TITLES[r(TITLES.length)]!, now = listsNow()
    let what = '', undoable = true, added: List | null = null
    if (k < 8) { const c = r(2), v = TIMES[r(3)]!; await type(`ap:${FRI}.${c}.str`, v); what = `types ${c ? 'SODB' : 'MASS BRIEF'} ${v}` }
    else if (k < 11) { const v = TIMES[r(3)]!.replace('05', '06'); await type(`ap:${FRI}.0.end`, v); what = `types MASS BRIEF's end ${v}` }
    else if (k < 17) { const left = SEATS.filter(x => !(PEOPLE as any)[x].deleted), v = r(5) ? left[r(left.length)]! : ''; await seat(FRONT, v); what = `seat ${v || 'emptied'}` }
    else if (k < 19) {
      const v = last(p.facts.seat!).v, other = SEATS.filter(x => !(PEOPLE as any)[x].deleted && x !== 'yeti'), gone = r(2) && v ? v : other[r(other.length)]
      if (!gone || other.length < 3 || who === 'kestrel') continue
      if (deletePerson(gone) != null) continue
      await settle(); if (day <= 17) rec.deleted[gone] = by; undoable = false; what = `deletes ${gone}`
      /* (their last day is the day before: off this day only while it is still to come) */
      if (day <= 17) for (const x of rec.plans) if (last(x.facts.seat!).v === gone) x.facts.seat!.push({ v: '', by, del: true })
    } else if (k < 22) { if (TITLES.length > 5) continue; await newMeeting(); what = `files ${last(TITLES)}` }
    else if (k < 27) { if (!meeting(t)) continue; const c = CLOCKS[r(3)]!; await save({ sTime: c }, t); what = `re-times ${t} ${c}` }
    else if (k < 30) { if (!meeting(t)) continue; const to = inputCoversDate(meeting(t), friday().dt) ? 3 : FRI; await moveTo(to, t); what = `moves ${t} to ${to === FRI ? 'Friday' : 'Thursday'}` }
    else if (k < 37) { if (!meeting(t) || !inputCoversDate(meeting(t), friday().dt)) continue; const to = (['x', 'x', 'g', 'u'] as const)[r(4)]!; if (!await accept(to, t)) continue; what = `${{ x: 'rejects', g: 'accepts', u: 'puts under Unavailable' }[to]} ${t}` }
    else if (k < 39) { if (!meeting(t)) continue; await remove(t); what = `deletes ${t}` }
    else if (k < 42) { if (!meeting(t) || !await redBox(t)) continue; what = `presses the red box of ${t}` }
    else if (k < 46) {
      if (who === 'kestrel') continue
      if (r(3)) { if (updatePersonField(PID.ranger, { tick: 'san' } as any) != null) continue; what = 'ticks or unticks SANS' }
      else { const on = `2026-07-${day + r(4)}`; if (!postOut(PID.ranger, on, 'sans')) continue; what = `sets a SANS posting on ${on}` }
      await settle()
    } else if (k < 50) { validate(); const w = warning(), i = (displayedByDay(FRI) as any).warns.indexOf(w); if (!w) continue; route({ woff: `${FRI}.${i}`, wkey: hideKey(w) }); await settle(); what = 'hides or shows the warning' }
    else if (k < 66) {
      const l = LISTS[r(3)]!, door = { it: intime, tr: traffic, dn: note }[l], had = now[l], i = had.length ? r(had.length) : 0, how = r(10)
      if (how < 5 && had.length) { const w = l === 'tr' && r(5) === 0 ? '' : WORDS[r(4)]!; if (had[i]!.words === w) continue; await door(i, w); keep(p, l, on(p, l).map((x, j) => (j === i ? { ...x, words: w } : x)), by); what = `${l} ${i} typed ${w || '(blank)'}` }
      else if (how < 8 && had.length < 5) { const w = WORDS[r(4)]!; await door(had.length, w); const x = last(listsNow()[l]); keep(p, l, [...on(p, l), { id: x.id || name(), words: w }], by); added = l; what = `${l} added ${w}` }
      else if (had.length) { await door(i, null); keep(p, l, on(p, l).filter((_, j) => j !== i), by); what = `${l} ${i} taken off` } else continue
    } else if (k < 78) {
      if (rec.plans.length < 2) continue
      const to = rec.plans.filter(x => x.id !== rec.live)[r(rec.plans.length - 1)]!
      await plan(to.id); expect(live()).toBe(to.id); rec.live = to.id; to.puts.push(by); what = `picks plan ${to.id}`
      for (const l of LISTS) align(to, l, listsNow()[l], by)
    } else if (k < 82) { if (rec.plans.length > 3) continue; await copyAs(by); what = `copies the plan to ${rec.live}` }
    else if (k < 84) {
      if (rec.plans.length < 2) continue
      const gone = rec.plans.filter(x => x.id !== rec.live)[r(rec.plans.length - 1)]!
      if (!schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(FRI, gone.id))) continue
      await settle(); rec.plans.splice(rec.plans.indexOf(gone), 1); if (rec.plans.length === 1) { rec.plans[0]!.id = ''; rec.live = '' }
      what = `deletes plan ${gone.id}`
    } else if (k < 88) { if (!said().length || !await amend()) continue; what = 'puts an amendment out'; undoable = false; look(by, false, true); goesOut(n) }
    else if (k < 91) { if (rec.issues.length < 2 || !await withdraw()) continue; rec.issues.pop(); what = 'takes the amendment back'; undoable = false; look(by, true); for (const l of LISTS) align(liveOf(rec), l, listsNow()[l], by) }
    else if (k < 95) { const x = rec.issues[r(rec.issues.length)]!; await load(x.ver); what = `loads version ${rec.issues.indexOf(x)}`; undoable = false; for (const l of LISTS) align(p, l, listsNow()[l], by) }
    else { loadWeek('20/07/2026'); await settle(); loadWeek('13/07/2026'); await settle(); elogLoad(); what = 'leaves the week and comes back'; undoable = false }
    look(by)
    trail.push(`${by.who} ${by.when} ${what}`)
    const bad = [...agree(), ...check(rec, tally)]
    if (!bad.length && undoable && r(6) === 0) {
      const now = structuredClone(rec)
      if (globalUndo().ok) {
        await settle(); rec = was; trail.push('Undo')
        /* (a line added is two presses, "+" and its words: one Undo leaves it with the words "+" gave it) */
        const half = added && listsNow()[added], mine = added && on(liveOf(rec), added)
        if (half && mine && half.length > mine.length) { const x = last(half); keep(liveOf(rec), added!, [...mine, { id: x.id || name(), words: x.words }], by) }
        bad.push(...agree(), ...check(rec, tally))
        if (!bad.length && r(2)) { expect(globalRedo().ok).toBe(true); await settle(); rec = now; trail.push('Redo'); bad.push(...agree(), ...check(rec, tally)) }
      }
    }
    if (bad.length) return [`seed ${seed}`, ...trail, ...bad, 'the lists as they went out: ' + JSON.stringify(last(rec.issues).lists), 'and on this plan since: ' + JSON.stringify(liveOf(rec).lines), '']
  }
  return []
}

/* (the last two are the rounds that found what the first twenty-four, and hundreds more, had not) */
const PRESSES = 60
const total: Tally = { names: 0, earlier: 0, why: {}, kinds: {} }
/* (WHODID_LOOK=1 prints what each round checked) */
it.each([...Array.from({ length: 24 }, (_, k) => k + 1), 5017, 6030])('three hands, everything at once: the name and the time after every press (round %s)', { timeout: 60_000 }, async seed => {
  const tally: Tally = { names: 0, earlier: 0, why: {}, kinds: {} }, bad = await round(seed, PRESSES, tally)
  total.names += tally.names; total.earlier += tally.earlier
  for (const [k, n] of Object.entries(tally.why)) total.why[k] = (total.why[k] || 0) + n
  for (const [k, n] of Object.entries(tally.kinds)) total.kinds[k] = (total.kinds[k] || 0) + n
  if (process.env.WHODID_LOOK) console.warn('TALLY', seed, JSON.stringify(total))
  expect(bad).toEqual([])
})
it('and it was a check of many names, hardly any of them "earlier"', () => {
  expect(total.names).toBeGreaterThan(5000)
  expect(total.earlier / total.names, JSON.stringify(total)).toBeLessThan(0.02)
})
