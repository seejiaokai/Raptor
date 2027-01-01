// @vitest-environment jsdom
/* IMPORT'S LEAVE TO SAVE ON A CHART THAT COULD NOT BE READ ([TRK-NO-TYPED-STUDENT], his D4900, 31 Dec 26 — the design's part D):
   its own saves have it, nothing else does, and it is gone when the import is, however it ends. On the whole app. */
import { afterEach, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { app, bootTrkProbe, settle, goTracker, trkDo, C, TRK_WB } from '../test-support/msq-guard-testkit'
import { again, keepClean, loose, spoiltFile } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import { setTrkUnitProbe } from '../state/perms'
import * as F from './app/fileFormat.js'

const trap = vi.hoisted(() => ({ flex: false }))
vi.mock('./app/fileFormat.js', async real => { const r: any = await real(); return { ...r, flexFromProblem: (v: any) => { if (trap.flex) throw new Error('a reason nobody thought of'); return r.flexFromProblem(v) } } })
withThird()
spoiltFile()
afterEach(() => { trap.flex = false; bad = false; vi.unstubAllGlobals(); bootTrkProbe() })

const real = globalThis.structuredClone
let bad = false
const soon = () => new Promise(r => setImmediate(r))
const turns = async (n = 8) => { for (let i = 0; i < n; i++) await soon() }
const refuse = (on: boolean) => (on ? setTrkUnitProbe(() => 'u149') : bootTrkProbe())
const cannot = () => { bad = true; vi.stubGlobal('structuredClone', (v: any, o: any) => { if (bad && Array.isArray(v) && v.some(e => e && e.id === 'ONLY-HERE')) throw new Error('a reason nobody thought of'); return real(v, o) }) }
const layKey = (s: string) => 'v3:master:lay:' + s
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a file is its JSON text
const copy = (v: any) => JSON.parse(JSON.stringify(v))
const start = async () => { vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; await app('hunter'); await goTracker(); keepClean() }
const store = () => JSON.stringify(TRK_WB.snapshot())

/* a chart of his that cannot be read, its layout stored, and a sound copy of it in a file */
async function held() {
  await start(); let q: string[] = []; await act(async () => { q = await answered(C, () => C.dupSyl(), () => 'HELD') }); await settle(); const id = C.curSylId() as string; expect(C.curSylName(), 'the premise: his own chart. Said: ' + q.join(' | ')).toBe('HELD')
  const good = copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts([id]) }))
  await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'ONLY-HERE') }); await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
  cannot(); await again(); expect(C.roster, 'the premise: held').toEqual([]); expect(C.SYL).toEqual([])
  const was = await C.storedRecordForTests(layKey(id)); expect(String(was).length, 'the premise: a layout stored').toBeGreaterThan(50)
  return { id, good, was }
}
/* Import run by hand: `at` answers each box as it stands (undefined: left for `at` to have closed) */
async function importing(f: any, at: (m: string) => Promise<any>) {
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); const said: string[] = []; let over = false, threw = ''
  try { await act(async () => {
    const p = C.importClick().catch((e: any) => { threw = String(e?.message || e) }).then(() => { over = true })
    for (let i = 0; i < 1500 && (!over || C.dlg); i++) { if (C.dlg) { const d = C.dlg, m = String(d.msg); said.push(m); const v = await at(m); if (C.dlg === d) C.dlgClose(v) } await soon() } await p
  }) } finally { delete (window as any).__pickOpenForTests } await settle(); return { said, threw }
}
const font = async () => { await act(async () => { void C.setFont(12); await turns() }) }

it('L01 a refusal met in the middle of an Import on a held sheet, its box answered while the closing report waits behind it: a press under that report writes nothing over the chart that could not be read', async () => {
  const { id, good, was } = await held(); let pressed = '', before: any = null
  const { said } = await importing(good, async m => {
    if (/already exists/.test(m)) { refuse(true); return true }
    if (m === C.NOT_SAVED && !pressed) { refuse(false); return true }
    if (/saved|Nothing was/.test(m) && !pressed) { pressed = m; before = await C.storedRecordForTests(layKey(id)); void C.setFont(12); await turns() } return true })
  expect(said, 'the premise: refused').toContain(C.NOT_SAVED); expect(pressed, 'the premise: pressed under the report').not.toBe(''); expect(was).toBeTruthy(); expect((await C.storedRecordForTests(layKey(id))) === before, 'the stored layout as it was').toBe(true)
}, 60_000)
it('L03 no refusal: the Import mends the held chart, and once it is over a chart still held is view-only again', async () => {
  const { id, good, was } = await held(); const { said } = await importing(good, async () => true); expect(said.at(-1)).toMatch(/Brought in/i); expect((await C.storedRecordForTests('v3:master:syls')).includes('ONLY-HERE'), 'mended').toBe(false); expect(C.SYL.length).toBeGreaterThan(5); expect(was).toBeTruthy(); expect(id).toBeTruthy()
}, 60_000)
it('L04 answered No, and over: a press on the sheet still held is refused', async () => {
  const { id, good, was } = await held(); await importing(good, async () => false); await font(); expect((await C.storedRecordForTests(layKey(id))) === was).toBe(true); await act(async () => { while (C.dlg) { C.dlgClose(true); await turns() } })
}, 60_000)
it('L05 a write of an Import on a held sheet is refused, its box left standing: the Import does not say it brought in what it did not', async () => {
  const { good } = await held(); let n = 0
  const { said } = await importing(good, async m => { if (/already exists/.test(m)) { refuse(true); return true } if (m === C.NOT_SAVED && !n++) { refuse(false); await turns(200) } return true })
  expect(await C.storedRecordForTests('v3:master:syls'), 'not brought in').toContain('ONLY-HERE'); expect(said.filter(m => m === C.NOT_SAVED), 'said once').toHaveLength(1)
  expect(said.at(-1)).toBe('Nothing was brought in.\n\nSkipped, left as they are here: HELD.')
}, 60_000)
it('L02 an Import on a held sheet stopped by an error nobody thought of: said, reported, and the leave is not up for good', async () => {
  const { id, good, was } = await held(); good.charts.flex = { on: true, from: [1, 2, 3, 4, 5, 6] }
  const { said, threw } = await importing(good, async m => { if (/already exists/.test(m)) trap.flex = true; return false }); trap.flex = false; expect(threw).toBe(''); expect(said.slice(-2)).toEqual([C.NOT_SAVED, 'Nothing was brought in.\n\nSkipped, left as they are here: HELD.']); expect(C.SYL, 'the premise: still held').toEqual([])
  await font(); expect((await C.storedRecordForTests(layKey(id))) === was, 'the stored layout as it was').toBe(true); expect(C.dlg && C.dlg.msg).toBe(C.NOT_SAVED); await act(async () => { while (C.dlg) { C.dlgClose(true); await turns() } })
}, 60_000)
