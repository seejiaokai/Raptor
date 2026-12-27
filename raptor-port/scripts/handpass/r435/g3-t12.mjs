// g3-t12 v1 — G3-22 (doubts 3 and 4): a day holding a refused bid and another record opens the day's list; are the refused bid's remark and file editable there for S while the single-bid window shows them read only? Both sizes (--phone).
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-t12 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t12-' + d, 'g3-t12 v1')
const OUT = `D:/raptor-work/435/walks/g3/t12-${d}/`
const p = await G.mkP(phone); const s = await G.win(p)
const pic = async n => OUT + await G.shot(s, `${d}-${n}`)
const fields = () => s.page.evaluate(() => [...document.querySelectorAll('.bidsheet textarea, .bidsheet input')].filter(e => e.getBoundingClientRect().width > 1).map(e => ({ id: e.dataset.testid || e.id || e.type, value: (e.value || '').slice(0, 30), readOnly: e.readOnly, disabled: e.disabled })))
// day A (24 Feb): R's refused whole day alone; day B (25 Feb): R's refused AM + R's waiting PM
const pid = await G.worldList(p.pages[0], [{ iso: '2026-02-24', remark: 'Alone' }, { iso: '2026-02-25', portion: 'am', remark: 'RefAM' }, { iso: '2026-02-25', portion: 'pm', remark: 'WaitPM', refuse: false }])
await G.signIn(s, 'ad'); await G.lw(s, '2026-02-24')
// day B: refuse only the AM (first Refuse)
await G.tapCell(s, pid, '2026-02-25', null)
const b0 = await G.refuseBox(s, 0)
say('  day B list before refusing AM:', (await G.sheetText(s) || '').slice(0, 240))
// (the world refused everything on that day; S puts the PM back to waiting by pressing its lit Refused)
await G.closeSheet(s)
await G.tapCell(s, pid, '2026-02-24', `${d}-22-A-tap`)
const A = { sheet: (await G.sheetText(s) || '').slice(0, 300), fields: await fields() }
const picA = await pic('22-A-window')
await G.closeSheet(s)
await G.tapCell(s, pid, '2026-02-25', `${d}-22-B-tap`)
const B = { sheet: (await G.sheetText(s) || '').slice(0, 400), fields: await fields(), refuseButtons: await G.refuseCount(s) }
const picB = await pic('22-B-list')
G.row(`${d}-G3-22 doubt 3: a refused bid alone (A) and a day with two records (B), what a tap opens (S)`, 'RECORD', { A, B }, [picA, picB])
// try editing a remark in B
const rm = await s.page.evaluate(() => { const e = [...document.querySelectorAll('.bidsheet textarea')].filter(e => e.getBoundingClientRect().width > 1)[0]; return e ? { v: e.value, ro: e.readOnly, dis: e.disabled } : null })
let typed = null
if (rm && !rm.ro && !rm.dis) { await s.page.locator('.bidsheet textarea').first().fill('S edited remark'); await s.page.locator('.bidsheet textarea').first().blur(); await sleep(400); typed = 'typed' }
const mid = await G.cellInfo(s, pid, '2026-02-25')
await G.closeSheet(s)
await G.tapCell(s, pid, '2026-02-25', null)
const after = (await G.sheetText(s) || '').slice(0, 400)
G.row(`${d}-G3-22 doubt 4: S edits a refused bid's remark in the day's list`, 'RECORD', { firstRemarkBox: rm, typed, windowAfterReopen: after, singleBidWindowFieldsReadOnly: A.fields }, [await pic('22-B-after-edit')])
await G.closeSheet(s)
await G.finish()
