// @vitest-environment jsdom
/* A READING OF A CHART WRITES NOTHING, AND NO PRESS SAVES A SHORT LIST ([TRK-NO-TYPED-STUDENT], his D4900, 31 Dec 26 — the design's
   part D). On the whole app, by a member: a chart that cannot be read is made by a throw nobody thought of. */
import { afterEach, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { app, bootTrkProbe, settle, goTracker, trkDo, C } from '../test-support/msq-guard-testkit'
import { again, keepClean, loose, spoiltFile } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import { setTrkUnitProbe } from '../state/perms'
withThird()
spoiltFile()
const real = globalThis.structuredClone
let bad = false
afterEach(() => { bad = false; vi.unstubAllGlobals(); bootTrkProbe() })
const soon = () => new Promise(r => setImmediate(r))
const cannot = () => { bad = true; vi.stubGlobal('structuredClone', (v: any, o: any) => { if (bad && Array.isArray(v) && v.some(e => e && e.id === 'ONLY-HERE')) throw new Error('a reason nobody thought of'); return real(v, o) }) }
const layKey = (s: string) => 'v3:master:lay:' + s
const listOf = async (y: string) => JSON.parse((await C.storedRecordForTests(`v3:${C.course}:${y}:roster`)) || '[]')
const said: string[] = []
const run = async (go: () => any, ans: (m: string) => any = () => true) => { let over = false; const got: string[] = []; await act(async () => { const p = (async () => go())().catch((e: any) => { loose.push(String(e?.message || e)) }).then(() => { over = true }); for (let i = 0; i < 2500 && (!over || C.dlg); i++) { if (C.dlg) { const m = String(C.dlg.msg); got.push(m); C.dlgClose(ans(m)) } await soon() } await p; await C.whenLoaded(); for (let i = 0; i < 10; i++) await soon(); while (C.dlg) { got.push(String(C.dlg.msg)); C.dlgClose(true); await soon() } }); await settle(); said.push(...got); return got }
const addNth = (n: number) => run(() => C.addStudent(), m => { if (!/crew member/i.test(m)) return true; const on = new Set(C.roster.map((r: any) => C.pidOf(r.id))); const l = (C.dlg.listFn ? C.dlg.listFn() : C.dlg.list).filter((p: any) => !on.has(p.key)); return { pick: l[n].key } })
const chart = async (name: string) => { await act(async () => { await answered(C, () => C.dupSyl(), () => name) }); await settle(); expect(C.curSylName()).toBe(name); return C.curSylId() as string }
const go = async (y: string) => { const g = await run(() => C.switchSyllabus(y)); expect(C.curSylId()).toBe(y); return g }

/* OTHER: his chart with two students, one ball with no stored place. HELD: a chart that cannot be read, two students, one graded */
async function world(noPlace: boolean) {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; said.length = 0; await app('hunter'); await goTracker(); keepClean()
  const other = await chart('OTHER ONE'); await addNth(0); await addNth(0); const n = C.SYL.length
  const held = await chart('HELD'); await addNth(0); await addNth(0); expect(C.roster.length).toBe(2)
  const id = C.SYL[0].id; await act(async () => { C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade('dco') }); await settle()
  await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'ONLY-HERE') }); await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
  if (noPlace) { const l = JSON.parse(await C.storedRecordForTests(layKey(other))), k = Object.keys(l).find(x => !x.startsWith('__'))!; delete l[k]; await act(async () => { await C.storeRecordForTests(layKey(other), JSON.stringify(l)) }); await settle() }
  cannot(); await again(); if (C.curSylId() !== held) await go(held); expect(C.SYL, 'the premise: held').toEqual([]); expect(C.roster).toEqual([])
  return { other, held, n }
}
it('the list needs its own check, even without a hold: Add, Remove and Reorder cannot save the rest of a truncated list', async () => {
  const {other} = await world(false)
  await go(other)
  const orig = await listOf(other)
  for (const press of [() => addNth(1), () => run(() => C.removeStudent(C.roster[0].id)), () => run(() => C.saveCrewOrder([C.roster[0].id]))]) {
    expect(C.roster.length).toBe(2)
    C.roster.pop()
    const g = await press()
    expect(g).toContain(C.NOT_SAVED)
    expect(await listOf(other)).toEqual(orig)
    expect(C.roster).toEqual(orig)
  }
  expect(loose).toEqual([])
},60000)

it('a genuine refusal of a repair leaves the stored list and layout alone, holds the page and retries on a sound reading',async()=>{
  const {other,n}=await world(true)
  const before=await listOf(other), layout=await C.storedRecordForTests(layKey(other))
  setTrkUnitProbe(()=>'u149')
  const g=await run(()=>C.switchSyllabus(other))
  bootTrkProbe()
  expect(g).toContain(C.NOT_SAVED)
  expect(C.SYL).toEqual([])
  expect(await addNth(0)).toContain(C.NOT_SAVED)
  expect(await listOf(other)).toEqual(before)
  expect(await C.storedRecordForTests(layKey(other))).toBe(layout)
  await go(other)
  expect(C.SYL.length).toBe(n)
  expect(C.roster).toEqual(before)
  expect(await C.storedRecordForTests(layKey(other))).not.toBe(layout)
  expect(loose).toEqual([])
},60000)

it('a refused press empties a sheet in mid-read: the old read cannot unlock it',async()=>{
  const {other}=await world(false)
  const {storage}=await import('./storage.js'), get=storage.get
  const before=await listOf(other)
  let struck=false
  try {
    storage.get=async (k:string)=>{
      const got=await get.call(storage,k)
      if(!struck && k===layKey(other)) {
        struck=true
        C.setFont(12)
        await soon()
      }
      return got
    }
    expect(await go(other)).toContain(C.NOT_SAVED)
  } finally {storage.get=get}
  expect(struck).toBe(true)
  expect(C.roster).toEqual([])
  expect(await addNth(0)).toContain(C.NOT_SAVED)
  expect(await listOf(other)).toEqual(before)
  await go(other)
  expect(C.roster).toEqual(before)
  expect(loose).toEqual([])
},60000)
