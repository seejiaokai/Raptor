// g3-t04 v1 — G3-04: saving an Inputs leave again (approved LL AM beside a refused LL PM). Both sizes (--phone).
import * as G from './g3-world.mjs'
import { writeFileSync } from 'node:fs'
const { sleep, say, press, T } = G
console.log('g3-t04 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t04-' + d, 'g3-t04 v1')
const OUT = `D:/raptor-work/435/walks/g3/t04-${d}/`
const DOC = OUT + 'tiny.png'
writeFileSync(DOC, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64'))
const p = await G.mkP(phone); const s = await G.win(p)
const days = { a: '2026-02-03', b: '2026-02-04', d: '2026-02-05', e: '2026-02-06' }
const pid = await G.worldList(s, Object.values(days).map(iso => ({ iso, portion: 'pm' })))
await G.signIn(s, 'us')
for (const k of Object.keys(days)) { const r = await G.fileLeave(s, { person: pid, type: 'LL', start: days[k], portion: 'AM', name: k === 'a' ? `${d}-00-file` : null }); say('filed AM LL on', days[k], r.ok) }
const refusedN = i => (i || '').split('|').filter(x => /\.s-r\./.test(x)).length
const state = async iso => { await G.lw(s, iso); return G.cellInfo(s, pid, iso) }
const before = {}
for (const k of Object.keys(days)) before[k] = await state(days[k])
say('BEFORE', before)
G.row(`${d}-G3-04 setup: each day holds an approved AM and a refused PM`, 'RECORD', { before })
async function openEdit(iso, tag) {
  await G.inputsMonth(s, iso)
  await press(s, `[data-icday="${iso}"]`, null, 700)
  const row = await s.page.evaluate(() => { const e = document.querySelector('[data-testid^="idy-row-"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
  if (!row) { say('  openEdit: no row', iso); return false }
  await press(s, row, tag ? `${d}-${tag}-open` : null, 800)
  return await G.shown(s, '#inpEditSave')
}
async function save(tag) {
  const m = await G.notesMark(s)
  await G.pressSafe(s, '#inpEditSave', tag, 1000)
  const nb = await G.boxByText(s, 'body', 'No document', 'button'); if (nb) await press(s, nb, null, 800)
  const notes = await G.notesSince(s, m)
  const still = await G.shown(s, '#inpEditSave')
  if (await G.shown(s, '.floatwin.inpedwin .win-x')) await press(s, '.floatwin.inpedwin .win-x', null, 500)
  if (await G.shown(s, T('win-inputsday-x'))) await press(s, T('win-inputsday-x'), null, 400)
  return { notes, still }
}
const rows = {}
// (a) remark only
{
  const k = 'a', iso = days[k]
  const o = await openEdit(iso, 'a')
  say('(a) editor open', o, 'title', await G.pageText(s, '.floatwin.inpedwin .win-title, .floatwin.inpedwin'))
  await s.page.locator('#inpEditRmk').fill('changed remark'); await sleep(200)
  const r = await save(`${d}-a-save`)
  const st = await state(iso); const pic = await G.shot(s, `${d}-a-war`)
  G.row(`${d}-G3-04(a) edit the remark only`, 'RECORD', { editorOpened: o, ...r, cell: st, refusedPMLeft: refusedN(st), reading: 'Side A: PM stays; Side B: PM removed' }, [OUT + pic])
}
// (b) document only
{
  const k = 'b', iso = days[k]
  const o = await openEdit(iso, 'b')
  await G.pressText(s, '.floatwin.inpedwin', 'Document', null, 700)
  say('(b) file inputs', await s.page.evaluate(() => [...document.querySelectorAll('input[type=file]')].length))
  let attached = false
  try { await s.page.setInputFiles('input[type=file]', DOC); attached = true } catch (e) { say('  setInputFiles failed', String(e).slice(0, 150)) }
  await sleep(900); await G.shot(s, `${d}-b-attached`)
  say('(b) layers after attach', (await G.outsideLW(s)).filter(x => /Close|Remove|Add|file|Done/i.test(x)).join(' ;; '))
  const r = await save(`${d}-b-save`)
  const st = await state(iso); const pic = await G.shot(s, `${d}-b-war`)
  G.row(`${d}-G3-04(b) change the document only`, attached ? 'RECORD' : 'NOT WALKED', { editorOpened: o, attached, ...r, cell: st, refusedPMLeft: refusedN(st) }, [OUT + pic])
}
// (c) split one person's row — needs a group leave
G.row(`${d}-G3-04(c) split one person's row`, 'NOT WALKED', 'a group leave (the "Several people" row) is walked in G3-05 to G3-07; the split-the-row control is not driven here')
// (d) widen to the whole day
{
  const k = 'd', iso = days[k]
  const o = await openEdit(iso, 'd')
  await G.pressText(s, '.floatwin.inpedwin', 'All day', null, 500)
  const r = await save(`${d}-d-save`)
  const st = await state(iso); const pic = await G.shot(s, `${d}-d-war`)
  G.check(`${d}-G3-04(d) widen to the whole day removes the refused PM`, o && !r.still && refusedN(st) === 0, { editorOpened: o, ...r, cell: st }, [OUT + pic])
}
// (e) move the hours, same length
{
  const k = 'e', iso = days[k]
  const o = await openEdit(iso, 'e')
  await G.pressText(s, '.floatwin.inpedwin', 'Custom', null, 500)
  const was = await s.page.evaluate(() => [document.getElementById('inpEditStart')?.value, document.getElementById('inpEditEnd')?.value])
  await s.page.locator('#inpEditStart').fill('01:00'); await s.page.locator('#inpEditEnd').fill('13:00'); await sleep(300)
  const r = await save(`${d}-e-save`)
  const st = await state(iso); const pic = await G.shot(s, `${d}-e-war`)
  G.row(`${d}-G3-04(e) move the hours, same length (12 h, 01:00-13:00)`, 'RECORD', { editorOpened: o, hoursBefore: was, ...r, cell: st, refusedPMLeft: refusedN(st), reading: 'Side A: only newly covered hours remove a refusal (12:00-13:00 is newly covered); Side B: any save over those hours' }, [OUT + pic])
}
await G.finish()
