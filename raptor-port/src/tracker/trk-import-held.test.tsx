// @vitest-environment jsdom
/* A CHART THAT COULD NOT BE READ, LEFT BY A PICK OR MENDED BY AN IMPORT, AND AN IMPORT REFUSED HALF-WAY ([TRK-NO-TYPED-STUDENT], his
   D4900, 31 Dec 26 — the design's part D and its condition 1: the report matches what was saved). On the whole app. */
import { afterEach, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { app, bootTrkProbe, settle, goTracker, trkDo, C } from '../test-support/msq-guard-testkit'
import { again, keepClean, loose, spoiltFile } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import { setTrkUnitProbe } from '../state/perms'
import * as F from './app/fileFormat.js'
withThird()
spoiltFile()
const real = globalThis.structuredClone
let bad = false
afterEach(() => { bad = false; vi.unstubAllGlobals(); bootTrkProbe() })
const soon = () => new Promise(r => setImmediate(r))
const cannot = () => { bad = true; vi.stubGlobal('structuredClone', (v: any, o: any) => { if (bad && Array.isArray(v) && v.some(e => e && e.id === 'ONLY-HERE')) throw new Error('a reason nobody thought of'); return real(v, o) }) }
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a file is its JSON text
const copy = (v: any) => JSON.parse(JSON.stringify(v))
const layKey = (s: string) => 'v3:master:lay:' + s
const listOf = async (y: string) => JSON.parse((await C.storedRecordForTests(`v3:${C.course}:${y}:roster`)) || '[]')
const said: string[] = []
const run = async (go: () => any, ans: (m: string) => any = () => true) => { let over = false; const got: string[] = []; await act(async () => { const p = (async () => go())().catch((e: any) => { loose.push(String(e?.message || e)) }).then(() => { over = true }); for (let i = 0; i < 2500 && (!over || C.dlg); i++) { if (C.dlg) { const m = String(C.dlg.msg); got.push(m); C.dlgClose(ans(m)) } await soon() } await p; await C.whenLoaded(); for (let i = 0; i < 10; i++) await soon(); while (C.dlg) { got.push(String(C.dlg.msg)); C.dlgClose(true); await soon() } }); await settle(); said.push(...got); return got }
const addNth = (n: number) => run(() => C.addStudent(), m => { if (!/crew member/i.test(m)) return true; const on = new Set(C.roster.map((r: any) => C.pidOf(r.id))); const l = (C.dlg.listFn ? C.dlg.listFn() : C.dlg.list).filter((p: any) => !on.has(p.key)); return { pick: l[n].key } })
const chart = async (name: string) => { await act(async () => { await answered(C, () => C.dupSyl(), () => name) }); await settle(); expect(C.curSylName()).toBe(name); return C.curSylId() as string }
const bring = async (f: any, ans: (m: string) => any = () => true) => { (window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); try { return await run(() => C.importClick(), ans) } finally { delete (window as any).__pickOpenForTests } }
const go = async (y: string) => { const g = await run(() => C.switchSyllabus(y)); expect(C.curSylId()).toBe(y); return g }

/* OTHER: his chart with two students, one ball with no stored place. HELD: a chart that cannot be read, two students, one graded */
async function world(noPlace: boolean) {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; said.length = 0; await app('hunter'); await goTracker(); keepClean()
  const other = await chart('OTHER ONE'); await addNth(0); await addNth(0); const n = C.SYL.length
  const held = await chart('HELD'); await addNth(0); await addNth(0); expect(C.roster.length).toBe(2)
  const id = C.SYL[0].id, who = C.active; await act(async () => { C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade('dco') }); await settle()
  const good = copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts([held]), students: await C.collectStudents() }))
  const whole = copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts(undefined, { deleted: true }), students: await C.collectStudents() }))
  await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'ONLY-HERE') }); await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
  if (noPlace) { const l = JSON.parse(await C.storedRecordForTests(layKey(other))), k = Object.keys(l).find(x => !x.startsWith('__'))!; delete l[k]; await act(async () => { await C.storeRecordForTests(layKey(other), JSON.stringify(l)) }); await settle() }
  cannot(); await again(); if (C.curSylId() !== held) await go(held); expect(C.SYL, 'the premise: held').toEqual([]); expect(C.roster).toEqual([])
  return { other, held, good, whole, n, who, id }
}
it.each([['every ball has its place', false], ['one ball has no stored place', true]])('N1 another chart picked from a held sheet, %s: that chart whole, its students on it, and one added there leaves the others on the stored list', async (_n, noPlace) => {
  const { other, n } = await world(noPlace), before = await listOf(other); expect(before.length).toBe(2)
  const g = await go(other);
  await addNth(0); const now = await listOf(other);
  expect(now.map((e: any) => e.id)).toEqual(expect.arrayContaining(before.map((e: any) => e.id))); expect(now.length).toBe(3); expect(C.SYL.length).toBe(n)
}, 60_000)
it('N2 Import on a held sheet, a ball of the file without its place: the chart mended, its students on it, and one added after leaves them on the stored list', async () => {
  const { held, good, n } = await world(false); delete good.students; good.contains.students = false; const l = good.charts.layouts[held], k = Object.keys(l).find(x => !x.startsWith('__'))!; delete l[k]; const before = await listOf(held)
  const g = await bring(good); await addNth(0); const now = await listOf(held);
  expect(now.map((e: any) => e.id)).toEqual(expect.arrayContaining(before.map((e: any) => e.id))); expect(now.length).toBe(3); expect(C.SYL.length).toBe(n)
}, 60_000)
it('N3 Import on a held sheet, its chart and its students: both in, nothing said to be refused, his grade there', async () => {
  const { good, held, who, id } = await world(false); good.students.byCourse[C.course].bySyllabus[held].marks[who][id].g = 'dpco'; const g = await bring(good); expect(g).not.toContain(C.NOT_SAVED); expect(g.at(-1)).toMatch(/students & marks restored/i); expect(JSON.parse(await C.storedRecordForTests(`v3:${C.course}:${held}:m:${who}`))[id]?.g).toBe('dpco'); expect(C.SYL.length).toBeGreaterThan(5)
}, 60_000)
it('N4 the sheet still held after it (its chart skipped), the students said yes to: brought in, and no box says a change could not be saved', async () => {
  const { good, held, who, id } = await world(false); good.students.byCourse[C.course].bySyllabus[held].marks[who][id].g = 'dpco'; const g = await bring(good, m => !/already exists/.test(m)); expect(JSON.parse(await C.storedRecordForTests(`v3:${C.course}:${held}:m:${who}`))[id]?.g).toBe('dpco'); expect(g.at(-1)).toMatch(/students & marks restored/i); expect(g).not.toContain(C.NOT_SAVED)
}, 60_000)
it('N5 the chart is in and the student save is then refused: nothing of the students written, and what was and was not brought in is said', async () => {
  const { good, held, who, id } = await world(false), key = `v3:${C.course}:${held}:m:${who}`; good.students.byCourse[C.course].bySyllabus[held].marks[who][id].g = 'dpco'; const g = await bring(good, m => { if (/also contains students/.test(m)) setTrkUnitProbe(() => 'u149'); return true }); const kept = await C.storedRecordForTests(key); bootTrkProbe(); expect(g, 'the premise: refused').toContain(C.NOT_SAVED); expect(g.filter(m => m === 'The students could not be brought in.')).toHaveLength(1); expect(JSON.parse(kept)[id].g).toBe('dco'); expect(g.at(-1)).not.toMatch(/students & marks restored/i); expect(g.some(m => /Brought in HELD/i.test(m)), 'that the chart is in, is said').toBe(true); expect((await listOf(held)).length).toBe(2)
}, 60_000)
/* each of Import's own saves goes in while the chart on screen is held: the order, a chart the file names as deleted, the flex settings, the students */
it('N6 a whole backup on a held sheet, every chart skipped, its order turned round, one built-in put away and other flex settings: all in, and no box says a change could not be saved', async () => {
  const { whole, held, other, who, id } = await world(false), c = whole.charts, away = c.order.find((x: string) => x !== held && x !== other)
  const e0 = c.syllabi[away][0].id; c.eventInfoBySyl = { ...c.eventInfoBySyl, [away]: { [e0]: { name: 'ZZ TYPED ON IT' } } }; c.order = c.order.filter((x: string) => x !== away).reverse(); delete c.syllabi[away]; c.deleted = [away]; c.flex = { ...c.flex, on: !c.flex.on }; whole.students.byCourse[C.course].bySyllabus[held].marks[who][id].g = 'dpco'
  const g = await bring(whole, m => !/already exists/.test(m)); expect(g).not.toContain(C.NOT_SAVED); expect(g.at(-1)).toMatch(/students & marks restored/i); expect(g.at(-1)).toMatch(/flex settings restored/i)
  expect(C.flexSetting().on).toBe(c.flex.on); expect(C.orderedSylIds()).not.toContain(away); expect(C.orderedSylIds().filter((x: string) => c.order.includes(x))).toEqual(c.order)
  expect(JSON.parse(await C.storedRecordForTests(`v3:${C.course}:${held}:m:${who}`))[id]?.g).toBe('dpco')
}, 60_000)
it('N7 two charts that wear each other\'s names in the file, both replaced while the chart on screen is held and skipped: each ends with the name the file gives it, and no box says a change could not be saved', async () => {
  const { whole, held, other } = await world(false), c = whole.charts, third = c.order.find((x: string) => x !== held && x !== other), a = C.sylName(other), b = C.sylName(third)
  for (const e of c.sylcat) if (e.id === other) Object.assign(e, { name: b, userNamed: true }); else if (e.id === third) Object.assign(e, { name: a, userNamed: true })
  c.order = [held, other, third]; delete whole.students; whole.contains.students = false; const g = await bring(whole, m => !m.includes('“' + C.sylName(held) + '”')); expect(g).not.toContain(C.NOT_SAVED); expect([C.sylName(other), C.sylName(third)]).toEqual([b, a])
  const cat = JSON.parse(await C.storedRecordForTests('v3:master:sylcat')), named = (id: string) => cat.find((e: any) => e.id === id)?.name; expect([named(other), named(third)]).toEqual([b, a])
}, 60_000)
/* the design's condition 4 (31 Dec 26): only a course that never held a record may keep the file's numbers */
it('an unused course keeps the incoming numbers. Emptying it does not make it unused again', async()=>{
  const {good,held,who,id}=await world(false)
  bad=false
  await go(held)
  const file=copy(good), course='cbrandnew'
  delete file.charts
  file.contains.charts=false
  const s=file.students, block=s.byCourse[C.course]
  s.courses=[{id:course,name:'NEVER USED'}]
  s.byCourse={[course]:block}
  block.bySyllabus={[held]:block.bySyllabus[held]}
  const pid=block.bySyllabus[held].roster.find((r:any)=>r.id===who).pid
  expect((await bring(file)).join('|')).toMatch(/students & marks restored/i)
  await run(()=>C.switchCourse(course))
  await go(held)
  expect(C.pidOf(who)).toBe(pid)
  expect(C.gradeOf(who,id)).toBe('dco')
  for(const r of [...C.roster]) await run(()=>C.removeStudent(r.id))
  expect(await listOf(held)).toEqual([])
  expect((await bring(file)).join('|')).toMatch(/students & marks restored/i)
  expect(C.course).toBe(course)
  const stored=await listOf(held)
  expect(stored).toHaveLength(2)
  expect(stored.find((r:any)=>r.pid===pid).id).not.toBe(who)
  await go(held)
  const back=C.roster.find((r:any)=>r.pid===pid)
  expect(back.id).toBe(stored.find((r:any)=>r.pid===pid).id)
  expect(back.id).not.toBe(who)
  expect(C.gradeOf(back.id,id)).toBe('dco')
  expect(loose).toEqual([])
},60000)

it.each([4871, 4900, 4611])('history: %i interleave holds, readings, good and bad charts and blocked saves',async seed=>{
  const {other,held,good,who,id}=await world(true)
  const old=copy(good), mend=copy(good)
  old.charts.syllabi[held]=JSON.parse(await C.storedRecordForTests('v3:master:syls'))[held]
  const places=mend.charts.layouts[held]
  delete places[Object.keys(places).find(k=>!k.startsWith('__'))!]
  delete mend.students;mend.contains.students=false
  const lists=[held,other]
  const seen=new Map<string,Map<string,string>>()
  const check=async(where:string)=>{
    for(const y of lists) {
      const rows=await listOf(y)
      const ids=new Map<string,string>(rows.map((e:any)=>[e.id,e.pid]))
      expect(ids.size,where).toBe(rows.length)
      expect(new Set(ids.values()).size,where).toBe(rows.length)
      expect(ids.size,where).toBeGreaterThanOrEqual(2)
      for(const [id,pid] of seen.get(y)||[]) expect(ids.get(id),where+' '+id).toBe(pid)
      seen.set(y,ids)
      if(C.curSylId()===y && C.SYL.length) expect(C.roster,where).toEqual(rows)
    }
    expect(loose,where).toEqual([])
  }
  let state=seed, denied=0, blank=0, added=0
  const next=()=>state=(Math.imul(state,1664525)+1013904223)>>>0
  await check('opened')
  for(let pass=0;pass<3;pass++) {
    const bag=['fail','heal','bad file','replace','skip chart','refuse chart','refuse students','pick held','pick other','add','reorder','add']
    while(bag.length) {
      const op=bag.splice(next()%bag.length,1)[0]
      const prev=C.roster.length
      let msg:string[]=[]
      try {
        switch(op) {
          case 'fail':bad=true;msg=await go(held);break
          case 'heal':bad=false;msg=await go(held);break
          case 'bad file':bad=true;msg=await bring(old);break
          case 'replace':msg=await bring(mend);break
          case 'skip chart':msg=await bring(good,m=>!/already exists/.test(m));break
          case 'refuse chart': {
            const different=copy(mend)
            different.charts.layouts[held].__font=17+pass
            const was=await C.storedRecordForTests(layKey(held))
            msg=await bring(different,m=>{if(/already exists/.test(m))setTrkUnitProbe(()=>'u149');return true})
            expect(await C.storedRecordForTests(layKey(held))).toBe(was)
            break
          }
          case 'refuse students': {
            const different=copy(good)
            different.students.byCourse[C.course].bySyllabus[held].marks[who][id].g='marg'
            msg=await bring(different,m=>{if(/also contains/.test(m))setTrkUnitProbe(()=>'u149');return true})
            const key='v3:'+C.course+':'+held+':m:'+who
            expect(JSON.parse(await C.storedRecordForTests(key))[id].g).toBe('dco')
            break
          }
          case 'pick held':msg=await go(held);break
          case 'pick other':msg=await go(other);break
          case 'add':msg=await addNth(0);if(C.roster.length>prev)added++;break
          case 'reorder':msg=await run(()=>C.saveCrewOrder(C.roster.map((r:any)=>r.id).reverse()));break
        }
      }finally{bootTrkProbe()}
      if(op.startsWith('refuse')) {expect(msg,op+JSON.stringify(msg)).toContain(C.NOT_SAVED);denied++}
      if(!C.SYL.length)blank++
      await check(seed+' '+pass+' '+op)
    }
  }
  console.log('history:',seed,{denied,blank,added})
  expect(denied).toBe(6);expect(blank).toBeGreaterThan(0)
},150000)
