// @vitest-environment jsdom
/* A DELETED MAN ON THE TRACKER, IN ANY ORDER OF PRESSES (owner D981, D299) — random runs, chat 599, 26 Dec 26.
   THE RULE, in one sentence: a deleted man stays on a course only if all his events there were done when that Tracker first
   found him on it as a deleted man; from then on only a hand on the Tracker changes his place or his record there, and a
   file that brings him in anew is judged the same way. A chart with no events yet never keeps him, and takes him off no
   other chart (D4591, 26 Dec 26; in the judge and among the presses since 29 Dec 26) — unless marks of his, done or N.A.,
   are still stored on it: an import left it empty after he had worked on it (D132).
   THE JUDGE below is written from that sentence alone. It never reads the mark on his entry (`goneKept`) nor calls the
   routine: it reads the stored rows, keeps its own book of each chart's events and its own list of who was found finished
   where, and says after every press who must be on which list, with which marks.
   One file: `npx vitest run src/tracker/gone-random.test.ts`. GONE_RUNS and GONE_FROM pick how many runs and the first
   seed; a failure prints its seed and its presses. */
import { afterAll, beforeAll, expect, it } from 'vitest'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import * as st from './storage.js'
import { setPeople, setGonePeople } from './people.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { addEvent } from '../test-support/trk-put-events'

const C: any = core, F: any = FMT, S: any = st
const env = (globalThis as any).process?.env || {}
const RUNS = Number(env.GONE_RUNS || 8), FROM = Number(env.GONE_FROM || 1), LEN = Number(env.GONE_LEN || 16)
const DONE = ['dco', 'dpco', 'marg', 'na']

let wb = new Whiteboard(), page = '', board: HTMLDivElement
const tick = () => new Promise(r => setTimeout(r, 0))
const until = async (f: () => any) => { for (let i = 0; i < 2000; i++) { if (f()) return; await tick() } throw new Error('timed out') }
const settle = async () => { await C.whenUnitSettled(); await C.whenLoaded(); await tick(); await tick() }
/* a press, its questions answered by `ans` */
async function press(go: () => Promise<any>, ans: (m: string) => any = () => true) {
  const said: string[] = []; let over = false, err: any = null
  const p = go().catch((e: any) => { err = e }).then(() => { over = true })
  while (!over) { await until(() => C.dlg || over); if (over) break; const m = String(C.dlg.msg); said.push(m); C.dlgClose(ans(m)); await tick() }
  await p; if (err) throw err
  await settle(); return said
}

/* ---------- the judge ---------- */
type Marks = Record<string, any>
type Lists = Record<string, Record<string, Record<string, { id: string; marks: Marks }>>>   /* course → chart → man */
type Book = { events: Record<string, string[]>; shipped: Record<string, string[]>; live: string[]; found: Set<string>; lists: Lists; stored: Record<string, Marks> }
const books: Record<string, Book> = {}
const at = (c: string, n: string, p: string) => c + '/' + n + '/' + p
/* a unit's lists as its rows are stored. An entry that names no person is the man another list of the course names for it. */
function read(unit: string): Lists {
  const out: Lists = {}, rows: { c: string; n: string; id: string; pid?: string }[] = [], pre = unit + '@v3:'
  const who: Record<string, string> = {}
  for (const k of wb.keys('tracker') as string[]) {
    const m = k.startsWith(pre) && /^([^:]+):([^:]+):enr:(.+)$/.exec(k.slice(pre.length)); if (!m) continue
    const e = JSON.parse(String(wb.get('tracker', k)) || 'null'); if (!e) continue
    rows.push({ c: m[1], n: m[2], id: m[3], pid: e.pid }); if (e.pid) who[m[1] + '/' + m[3]] = e.pid
  }
  for (const r of rows) {
    const p = r.pid || who[r.c + '/' + r.id]; if (!p) continue
    const raw = wb.get('tracker', `${pre}${r.c}:${r.n}:m:${r.id}`)
    ;((out[r.c] = out[r.c] || {})[r.n] = out[r.c][r.n] || {})[p] = { id: r.id, marks: raw ? JSON.parse(String(raw)) : {} }
  }
  return out
}
/* every mark record stored, whoever is on a list: a man who left keeps his, out of sight */
function storedMarks(unit: string) {
  const out: Record<string, Marks> = {}, pre = unit + '@v3:'
  for (const k of wb.keys('tracker') as string[]) { const m = k.startsWith(pre) && /^([^:]+):([^:]+):m:(.+)$/.exec(k.slice(pre.length)); if (m) out[at(m[1], m[2], m[3])] = JSON.parse(String(wb.get('tracker', k)) || '{}') }
  return out
}
const anyDone = (m: Marks) => Object.values(m).some(x => x && DONE.includes(x.g))
const owes = (events: string[], m: Marks) => events.some(id => !(m[id] && DONE.includes(m[id].g)))
type FileRow = { c: string; n: string; p: string; id: string; marks: Marks | null; kept: boolean }
type Op = { say: string; file?: FileRow[]; off?: (c: string, n: string, p: string) => boolean }
const count = { runs: 0, presses: 0, deletes: 0, kept: 0, left: 0, imports: 0, overKept: 0, broughtBack: 0, filed: 0, empty: 0, emptied: 0, away: 0, picks: 0, linked: 0, elsewhere: 0 }

function judge(unit: string, dead: Set<string>, op: Op, log: string[]) {
  const b = books[unit], was = b.lists, now = read(unit), bad: string[] = []
  const fileAt: Record<string, FileRow> = {}
  for (const r of op.file || []) fileAt[at(r.c, r.n, r.p)] = r
  const off = op.off || (() => false)
  const courses = new Set([...Object.keys(was), ...Object.keys(now), ...(op.file || []).map(r => r.c)])
  for (const c of courses) {
    const charts = new Set([...Object.keys(was[c] || {}), ...Object.keys(now[c] || {}), ...(op.file || []).filter(r => r.c === c).map(r => r.n)])
    const men = new Set<string>(); for (const n of charts) for (const p of [...Object.keys(was[c]?.[n] || {}), ...Object.keys(now[c]?.[n] || {}), ...(op.file || []).filter(r => r.c === c && r.n === n).map(r => r.p)]) men.add(p)
    for (const p of men) {
      const spot = [...charts].map(n => {
        const before = off(c, n, p) ? undefined : was[c]?.[n]?.[p], file = fileAt[at(c, n, p)]
        const found = !!before && b.found.has(at(c, n, p)), carried = !found && !!file?.kept
        return { n, on: !!before || !!file, sure: found || carried, found, marks: found || !file ? (before?.marks || {}) : (file.marks || b.stored[at(c, n, file.id)] || {}) }
      })
      const live = (n: string) => b.live.includes(n)
      if (!dead.has(p)) {   /* a living man: nothing here may touch him */
        /* (an entry that never named him was his only through the list that did: that one Removed, it is a student linked to nobody again) */
        const still = (n: string) => { const e = was[c]?.[n]?.[p]; return !!e && wb.get('tracker', `${unit}@v3:${c}:${n}:enr:${e.id}`) != null }
        for (const s of spot) if (s.on !== !!now[c]?.[s.n]?.[p] && !(s.on && still(s.n))) bad.push(`living ${p} on ${c}/${s.n}: ${!s.on}`)
        continue
      }
      const finished = spot.some(s => s.on && s.sure)
      const running = !finished && spot.some(s => s.on && live(s.n) && owes(b.events[s.n], s.marks))
      for (const s of spot) {
        const none = !b.events[s.n].length, empty = none && !anyDone(s.marks)
        const should = s.on && (s.sure || !(running || empty || owes(b.events[s.n], s.marks))), is = !!now[c]?.[s.n]?.[p]
        if (s.on && !s.sure && empty && !running) count.empty++
        if (s.on && !s.sure && none && !empty && !running) count.emptied++
        if (should !== is) bad.push(`${p} on ${c}/${s.n} should be ${should}, is ${is}${s.found ? ' (found finished before)' : ''}`)
        if (is && !op.say.startsWith('mark') && JSON.stringify(now[c][s.n][p].marks) !== JSON.stringify(s.marks)) bad.push(`${p} on ${c}/${s.n}: his marks changed`)
        if (is && !s.found) count.kept++
        if (!is && s.on) { count.left++; if (s.on && fileAt[at(c, s.n, p)]) count.broughtBack++ }
        if (s.found && fileAt[at(c, s.n, p)]) count.overKept++
        /* the three blunt checks, which owe nothing to the lines above */
        if (is && owes(b.events[s.n], now[c][s.n][p].marks) && !b.found.has(at(c, s.n, p)) && !fileAt[at(c, s.n, p)]?.kept) bad.push(`BLUNT ${p} on ${c}/${s.n} with something to do, never seen finished`)
        if (is && !b.events[s.n].length && !anyDone(now[c][s.n][p].marks) && !b.found.has(at(c, s.n, p)) && !fileAt[at(c, s.n, p)]?.kept) bad.push(`BLUNT ${p} on ${c}/${s.n}, a chart with no events, nothing done on it, never seen finished`)
        if (!is && was[c]?.[s.n]?.[p] && b.found.has(at(c, s.n, p)) && !off(c, s.n, p)) bad.push(`BLUNT ${p} had finished ${c}/${s.n} and is lost`)
      }
    }
    for (const n of charts) for (const p of men) { const k = at(c, n, p); if (dead.has(p) && now[c]?.[n]?.[p]) b.found.add(k); else b.found.delete(k) }
  }
  /* the screen is the store */
  const shown = C.roster.map((r: any) => r.id).sort(), stored = (wb.keys('tracker') as string[]).filter(k => k.startsWith(`${unit}@v3:${C.course}:${C.curSylId()}:enr:`)).map(k => k.split(':enr:')[1]).sort()
  if (JSON.stringify(shown) !== JSON.stringify(stored)) bad.push('the list on screen is not the stored one')
  b.lists = now; b.stored = storedMarks(unit)
  if (bad.length) throw new Error(`after "${op.say}": ${[...new Set(bad)].join(' | ')}\n${log.join('\n')}`)
}
/* the judge's own book of the chart on screen must be the chart's, or it judges nothing */
const bookRight = (unit: string) => {
  const e = books[unit].events[C.curSylId()]; if (!e) throw new Error(`the judge has no page for ${C.curSylId()} (it has ${Object.keys(books[unit].events).join(', ')})`)
  expect([...e].sort()).toEqual(C.SYL.map((x: any) => x.id).sort())
}

/* ---------- the presses ---------- */
beforeAll(async () => {
  S.setStorageMaker((u: string) => trackerTarget(wb, u), () => page)
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  page = "u142"; await C.init(); await settle()
})
afterAll(() => { board.remove(); S.setStorageMaker(null, null); S.setStorageImpl(null) })

async function run(seed: number) {
  let a = (seed * 0x9E3779B1) | 0
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const one = <T,>(l: T[]): T => l[Math.floor(rnd() * l.length)], chance = (x: number) => rnd() < x
  wb = new Whiteboard()
  const units = [`u${1000 + seed}`, `u${5000 + seed}`], men = ['p', 'q', 'r', 's'].map(x => x + seed), dead = new Set<string>(), log: string[] = [], files: any[] = []
  const callsign: Record<string, string> = {}; men.forEach((p, i) => { callsign[p] = 'MAN' + 'PQRS'[i] })
  setGonePeople([]); setPeople(men.map(p => ({ id: p, cs: callsign[p], seat: 'FCP', q: 'OCU', sxo: false })) as any)
  let unit = '', n = 0
  const done = (op: Op) => { log.push(op.say); count.presses++; books[unit].live = C.SYLS.map((e: any) => e.id); judge(unit, dead, op, log) }
  const pick = async (u: string) => {
    page = u; S.rebindStorageUnit(u); await until(() => S.storageUnit() === u && C.ready && C.SYLS.length); await settle(); expect(S.storageUnit()).toBe(u); unit = u
    if (!books[u]) {
      const shipped: Record<string, string[]> = {}, all = C.SYLLABI
      for (const e of C.SYLS) shipped[e.id] = all[e.base].map((x: any) => x.id)
      books[u] = { events: { ...shipped }, shipped, live: [], found: new Set(), lists: read(u), stored: storedMarks(u) }
    }
    count.picks++; done({ say: 'pick ' + u })
  }
  const setMarks = async (p: string, how: 'all' | 'butone' | 'undone') => {
    const id = C.roster.find((r: any) => r.pid === p || r.name === callsign[p]).id, ids = C.SYL.map((e: any) => e.id), m: Marks = { ...(C.marks[id] || {}) }
    if (how === 'undone') delete m[one(ids) as string]
    else { for (const x of ids) if (!(m[x] && DONE.includes(m[x].g))) m[x] = { g: one(DONE), f: 0 }; if (how === 'butone') delete m[one(ids) as string] }
    C.marks[id] = m; await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${id}`, JSON.stringify(m)); await settle()
    done({ say: `mark ${how} ${p} on ${C.courseName(C.course)}/${C.curSylName()}` })
  }
  const add = async (p: string) => { if (dead.has(p) || C.roster.some((r: any) => r.pid === p)) return; const c = C.course, s = C.curSylId(); await press(() => C.addStudent(), () => ({ pick: p })); books[unit].lists = read(unit); expect(books[unit].lists[c][s][p]).toBeTruthy(); done({ say: `+ Add ${p} on ${C.courseName(c)}/${C.curSylName()}` }) }
  const course = async (name: string) => { await press(() => C.addCourse(), () => name); done({ say: 'new course ' + name }) }
  const chart = async (s: string) => { await C.switchSyllabus(s); await settle(); bookRight(unit); done({ say: 'chart ' + C.curSylName() }) }
  const go = async (c: string) => { await C.switchCourse(c); await settle(); bookRight(unit); done({ say: 'course ' + C.courseName(c) }) }
  const ball = async () => {
    const id = `ZZ-${seed}-${n++}`, s = C.curSylId()
    C.toggleArrange(); expect(await addEvent(C, id)).toEqual(['Name for the new sim event:']); C.toggleArrange(); expect(C.sylDirty).toBe(true)
    expect(await C.persistSyl()).toBe(true); books[unit].events[s] = [...books[unit].events[s], id]; await settle(); bookRight(unit)
    done({ say: `Edit chart layout ${C.curSylName()}: + Sim, Save changes` })
  }
  const dup = async () => { const from = C.curSylId(), nm = `COPY${n++}`; await press(() => C.dupSyl(), () => nm); books[unit].events[C.curSylId()] = [...books[unit].events[from]]; bookRight(unit); done({ say: 'Duplicate as ' + nm }) }
  /* + Add syllabus, an empty one, with men put on it */
  const blank = async () => {
    const nm = `EMPTY${n++}`; await press(() => C.addSyl(), () => nm); books[unit].events[C.curSylId()] = []; bookRight(unit); done({ say: '+ Add syllabus ' + nm })
    for (const p of men) if (chance(0.5)) await add(p)
  }
  /* an empty copy of the chart on screen, brought in with "Replace it": every mark on it stays stored, out of sight (D132) */
  const emptyCopy = async () => {
    const s = C.curSylId(), nm = C.curSylName(), f = structuredClone(F.buildFile({ savedAt: '2026-12-26T00:00:00Z', charts: await C.collectCharts([s], {}) }))
    f.charts.syllabi[s] = []; f.charts.layouts[s] = {}
    ;(window as any).__pickOpenForTests = async () => ({ name: 'e.json', text: JSON.stringify(f) })
    try { await press(() => C.importClick()) } finally { delete (window as any).__pickOpenForTests }
    books[unit].events[s] = []; bookRight(unit); done({ say: 'Import an empty copy over ' + nm })
  }
  const delChart = async () => {
    if (C.allSylIds().length < 3) return; const s = C.curSylId(), nm = C.curSylName(); await press(() => C.delSyl())
    if (books[unit].shipped[s]) books[unit].events[s] = books[unit].shipped[s]
    done({ say: 'Delete chart ' + nm, off: (_c, x) => x === s })
  }
  const restoreChart = async () => { const h = (C.SYL_HIDDEN as string[]).filter(x => books[unit].shipped[x]); if (!h.length) return; const s = one(h); await C.restoreHiddenSyl(s); await settle(); count.away++; done({ say: 'Reorder, Restore chart ' + C.sylName(s) }) }
  const delCourse = async () => { if (C.COURSES.length < 2) return; const nm = C.courseName(C.course); await press(() => C.delCourse()); done({ say: 'Delete course ' + nm }) }
  const restoreCourse = async () => { if (!C.DELCOURSES.length) return; const e: any = one(C.DELCOURSES); await C.restoreCourse(e.id); await settle(); done({ say: 'Restore course ' + e.name }) }
  const remove = async (p: string) => { const e = C.roster.find((r: any) => r.pid === p); if (!e) return; const c = C.course, s = C.curSylId(); await press(() => C.removeStudent(e.id)); done({ say: `Remove ${p} from ${C.courseName(c)}/${C.curSylName()}`, off: (x, y, z) => x === c && y === s && z === p }) }
  const del = async (p: string) => { if (dead.has(p)) return; dead.add(p); count.deletes++; setPeople(men.filter(x => !dead.has(x)).map(x => ({ id: x, cs: callsign[x], seat: 'FCP', q: 'OCU', sxo: false })) as any); setGonePeople([...dead]); await settle(); done({ say: 'Admin → Users, Delete ' + p }) }
  const reload = async () => { C.resetInitForTests(); await C.init(); await settle(); done({ say: 'reload' }) }
  /* the pencil gives a student with no roster link a man's callsign; he is then picked on another chart: one student, linked on one list */
  const pencil = async (p: string) => {
    const free = C.roster.find((r: any) => !r.pid && !men.some(x => callsign[x] === r.name)); if (!free || dead.has(p) || Object.values(books[unit].lists[C.course] || {}).some(l => l[p])) return
    await press(() => C.renameStudent(free.id), () => callsign[p]); const s2 = one((C.allSylIds() as string[]).filter(x => x !== C.curSylId())); log.push(`pencil ${free.name} → ${callsign[p]}`)
    await chart(s2); await add(p); count.linked++
  }
  const exp = async (all: boolean, students: boolean) => {
    const ids = all ? C.orderedSylIds() : [C.curSylId()]
    // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file: what comes back is exactly its JSON text
    const f = JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-26T00:00:00Z', charts: await C.collectCharts(ids, { deleted: all }), students: students ? await C.collectStudents() : undefined })))
    files.push({ f, kept: new Set(books[unit].found), no: files.length + 1, from: unit, students }); log.push(`Export ${files.length} (${all ? 'every chart' : C.curSylName()}${students ? ', students' : ''})`)
  }
  const imp = async (which = -1) => {
    if (!files.length) return
    const x = which < 0 ? one(files) : files[which], b = books[unit], renamed: Record<string, string> = {}, how: string[] = []; let asked = ''
    const names: Record<string, string> = {}; for (const e of [...(x.f.charts?.sylcat || []), ...(x.f.students?.sylcat || [])]) names[e.id] = e.name
    ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(x.f) })
    let said: string[] = []
    try {
      said = await press(() => C.importClick(), m => {
        const ex = /^“(.*)” already exists/.exec(m)
        if (ex) { asked = ex[1]; const h = one(['ok', 'ok', 'alt', 'skip', 'skip']); how.push(asked + '=' + h); return h === 'ok' ? true : h === 'alt' ? '__alt__' : false }
        if (/^Name for/.test(m)) { const nm = `NEW${n++}`; renamed[asked] = nm; return nm }
        return true
      })
    } finally { delete (window as any).__pickOpenForTests }
    /* the book: a chart brought in is the file's */
    for (const id of x.f.charts?.order || []) {
      const nm = names[id], h = how.find(q => q.startsWith(nm + '=')), ev = x.f.charts.syllabi[id].map((e: any) => e.id)
      if (h?.endsWith('=skip')) continue
      if (h?.endsWith('=alt')) { b.events[C.sylIdOf(renamed[nm])] = ev; continue }
      b.events[C.sylEntry(id) ? id : (C.sylIdOf(nm) || id)] = ev
    }
    const brought = said.some(m => /students & marks restored/i.test(m)); let file: FileRow[] | undefined
    if (brought) {
      count.imports++; file = []
      for (const fc of x.f.students.courses) {
        const c = C.COURSES.some((e: any) => e.id === fc.id) ? fc.id : C.COURSES.find((e: any) => e.name === fc.name).id
        const block = x.f.students.byCourse[fc.id], who: Record<string, string> = {}
        for (const k of Object.keys(block.bySyllabus)) for (const e of block.bySyllabus[k].roster) if (e.pid) who[e.id] = e.pid
        for (const l of Object.values(b.lists[c] || {})) for (const p of Object.keys(l)) who[l[p].id] = p
        for (const k of Object.keys(block.bySyllabus)) {
          const to = renamed[names[k]] ? C.sylIdOf(renamed[names[k]]) : (C.sylEntry(k) ? k : C.sylIdOf(names[k]))
          for (const e of block.bySyllabus[k].roster) { const p = e.pid || who[e.id]; if (p) { const kept = x.kept.has(at(fc.id, k, p)); if (kept) count.filed++; file.push({ c, n: to, p, id: e.id, marks: block.bySyllabus[k].marks[e.id] || null, kept }) } }
        }
      }
    }
    if (b.events[C.curSylId()]) bookRight(unit)
    done({ say: `Import ${x.no} from ${x.from} [${how.join(', ')}]${brought ? ' with students' : ' charts only' + (x.students ? ' (its students refused)' : '')}`, file })
  }

  /* a start every run shares: a course with men on it, a backup from before some finish and one from after, sometimes a
     second chart and sometimes a built-in chart put away by a backup that names it deleted; then one or two of them go */
  const here = () => C.roster.filter((r: any) => men.includes(r.pid)).map((r: any) => r.pid) as string[]
  const finishSome = async (share: number) => { for (const p of here()) { const h = rnd(); if (h < share) await setMarks(p, 'all'); else if (h < share + 0.15) await setMarks(p, 'butone') } }
  await pick(units[0]); await course('CRS' + seed); const [s1, s2] = C.allSylIds() as string[]
  if (chance(0.25)) {
    await chart(s2); await delChart(); await exp(true, false); const named = files.length - 1
    await C.restoreHiddenSyl(s2); await settle(); done({ say: 'Restore ' + C.sylName(s2) }); await chart(s2); for (const p of men) if (chance(0.6)) await add(p)
    await finishSome(0.6); await imp(named)
  }
  await chart(s1); for (const p of men) if (chance(0.85)) await add(p)
  if (chance(0.55)) await exp(chance(0.5), true)
  await finishSome(0.65)
  if (chance(0.35)) { await chart(one(C.allSylIds() as string[])); for (const p of men) if (chance(0.4)) await add(p); await finishSome(0.5) }
  if (chance(0.35)) await blank()
  if (chance(0.65)) await exp(chance(0.6), true)
  if (chance(0.7)) await del(one(men)); if (chance(0.4)) await del(one(men))
  const table: [number, () => Promise<any>][] = [
    [8, () => del(one(men))], [26, () => imp()], [8, () => exp(chance(0.6), chance(0.9))], [9, ball], [7, delChart], [10, restoreChart], [3, dup],
    [4, delCourse], [6, restoreCourse], [7, async () => { const h = here(); if (h.length) await remove(one(h)) }], [9, async () => pick(units.find(u => u !== unit) as string)],
    [6, reload], [8, async () => { const h = here(); if (h.length) await setMarks(one(h), 'all') }], [2, async () => { const h = here(); if (h.length) await setMarks(one(h), 'butone') }],
    [3, async () => { const h = here(); if (h.length) await setMarks(one(h), 'undone') }], [6, async () => add(one(men))], [8, () => chart(one(C.allSylIds() as string[]))],
    [5, () => go((one(C.COURSES as any[]) as any).id)], [1, () => course(`CRX${n++}`)], [4, () => pencil(one(men))], [5, blank],
  ]
  const presses = async (many: number, from: typeof table) => {
    const total = from.reduce((t, x) => t + x[0], 0)
    for (let i = 0; i < many; i++) { let w = rnd() * total; const t = from.find(x => (w -= x[0]) < 0) || from[0]; await t[1]() }
  }
  await presses(LEN, table)
  /* and to end: whoever is left alive half the time goes, a backup comes in, a restart */
  if (chance(0.5)) await del(one(men)); await imp(); await reload()
  /* ANOTHER BROWSER, where nobody is deleted: a file comes in, one that carries a mark if there is one; a man it names goes
     there, sometimes with an event put back to do; the file again, and a restart */
  wb = new Whiteboard(); dead.clear(); setGonePeople([]); setPeople(men.map(p => ({ id: p, cs: callsign[p], seat: 'FCP', q: 'OCU', sxo: false })) as any)
  units.push(`u${9000 + seed}`); log.push('another browser'); await pick(units[2])
  const carrying = files.findIndex(x => x.students && x.kept.size); await imp(carrying)
  const spots = Object.entries(books[unit].lists).flatMap(([c, l]) => Object.entries(l).flatMap(([s, m]) => Object.keys(m).map(p => ({ c, s, p })))).filter(x => (C.allSylIds() as string[]).includes(x.s))
  const named = spots.filter(x => carrying >= 0 && files[carrying].kept.has(at(x.c, x.s, x.p))), spot = named.length ? one(named) : spots.length ? one(spots) : null
  if (spot) { count.elsewhere++; await go(spot.c); await chart(spot.s); if (chance(0.6)) await setMarks(spot.p, 'undone'); await del(spot.p); await imp(carrying); await reload() }
  /* AND ONE MORE BROWSER, where an import leaves a chart empty after men have worked on it (D132): one or two of them go, then
     any presses, that one among them. Last, so that every press above is the same as before this part was added */
  for (const u of units.splice(0)) delete books[u]
  wb = new Whiteboard(); dead.clear(); files.length = 0; setGonePeople([]); setPeople(men.map(p => ({ id: p, cs: callsign[p], seat: 'FCP', q: 'OCU', sxo: false })) as any)
  units.push(`u${13000 + seed}`, `u${17000 + seed}`); log.push('one more browser'); await pick(units[0]); await course('CRE' + seed); await chart(one(C.allSylIds() as string[]))
  for (const p of men) if (chance(0.85)) await add(p)
  await finishSome(0.6); await exp(false, true); await emptyCopy(); await del(one(men)); if (chance(0.5)) await del(one(men))
  await presses(6, [...table, [12, emptyCopy]]); await imp(0); await reload()
  count.runs++
  for (const u of units) delete books[u]
}

it(`${RUNS} random orders of presses, seeds ${FROM} to ${FROM + RUNS - 1}: who is on which list is the one sentence, after every press`, async () => {
  const failed: string[] = []
  for (let s = FROM; s < FROM + RUNS; s++) { try { await run(s) } catch (e: any) { failed.push(`SEED ${s}: ${String(e?.message || e)}`); if (C.dlg) C.dlgClose(false); await settle() } }
  console.log(`seeds ${FROM}-${FROM + RUNS - 1}`, JSON.stringify(count), 'failed', failed.length)
  if (failed.length) console.log(failed.slice(0, 6).join('\n\n'), '\n\nALL FAILED:', failed.map(x => x.split(':')[0]).join(', '))
  expect(failed.length).toBe(0)
  /* the default seeds must meet a man kept on a chart an import left empty, or the judge's rule for it is never asked */
  if (FROM === 1 && RUNS >= 8) expect(count.emptied, 'men kept on a chart left empty by an import').toBeGreaterThan(2)
}, 3_600_000)
