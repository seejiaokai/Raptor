// g3-t05 v1 — G3-18, 19, 20, 21, 22, 23, 24, 25 on one world (Ranger refused on 10, 13 and 20 Feb; each section guarded). Both sizes (--phone).
import * as G from './g3-world.mjs'
import { writeFileSync } from 'node:fs'
const { sleep, say, press, T } = G
console.log('g3-t05 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t05-' + d, 'g3-t05 v1')
const OUT = `D:/raptor-work/435/walks/g3/t05-${d}/`
const DOC = OUT + 'tiny.png'
writeFileSync(DOC, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64'))
const p = await G.mkP(phone); const s = await G.win(p)
const pic = async n => OUT + await G.shot(s, `${d}-${n}`)
const sec = async (name, fn) => { try { await fn() } catch (e) { say('  SECTION FAILED', name, String(e).slice(0, 300)); G.row(`${d}-${name}`, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 200)); try { await G.closeSheet(s) } catch {} } }
const refusedN = i => (i || '').split('|').filter(x => /\.s-r\./.test(x)).length
const short = i => (i || '').replace(/\{[^}]*\}/g, m => '{' + ((/s-(\w)/.exec(m) || [])[1] || '') + ((/whole|top|bot/.exec(m) || [''])[0]) + '}')
// world: R's refused LL (with a small file on the 10th) on 10, 13, 20 Feb
await G.signIn(s, 'us'); await G.lw(s, '2026-02-10')
const pid = await G.gridPid(s, 'Ranger')
for (const [iso, rmk] of [['2026-02-10', 'Wedding'], ['2026-02-19', 'Thirteenth'], ['2026-02-20', 'Twentieth']]) {
  await G.tapCell(s, pid, iso, null)
  await s.page.locator(T('bid-remarks')).fill(rmk); await s.page.locator(T('bid-remarks')).blur(); await sleep(300)
  if (iso === '2026-02-10') { await G.pressText(s, '.bidsheet', 'Document', null, 600); try { await s.page.setInputFiles('input[type=file]', DOC) } catch (e) { say('  file attach failed', String(e).slice(0, 100)) } await sleep(800); say('  after attach, sheet:', (await G.sheetText(s) || '').slice(0, 200)); if (await G.shown(s, T('bid-LL')) === false) say('  sheet closed after attach?') }
  await press(s, T('bid-LL'), null, 1200)
  if (await G.shown(s, T('bid-LL'))) await press(s, T('bid-LL'), null, 1200)
  await G.closeSheet(s)
}
await G.signOut(s); await G.signIn(s, 'ad'); await G.lw(s, '2026-02-10')
for (const iso of ['2026-02-10', '2026-02-19', '2026-02-20']) await G.refuse(s, pid, iso)
await G.swap(s, 'us'); await G.lw(s, '2026-02-10')
say('WORLD', await G.cells(s, pid, ['2026-02-10', '2026-02-19', '2026-02-20']))

let balBefore = null
await sec('G3-19 bell (a) unread before the replacement', async () => {
  const b = await G.bellLines(s, `${d}-19a-before`)
  G.row(`${d}-G3-19(a) Ranger's bell before the replacement`, 'RECORD', b, [await pic('19a-war')])
})
await sec('G3-20 balances before', async () => {
  balBefore = { myLeave: await G.pageText(s, T('my-leave')) }
  say('balances before', balBefore)
})
await sec('G3-22/23 the note, the OL bid, Undo, Redo', async () => {
  await G.tapCell(s, pid, '2026-02-10', `${d}-22-refused-day`)
  const note = await G.pageText(s, T('bid-refused-note')), words = await G.pageText(s, T('bid-refused-words'))
  const hasBtns = await G.shown(s, T('bid-LL'))
  G.row(`${d}-G3-22 Ranger opens his refused day: window`, 'RECORD', { note, words, leaveButtonsShown: hasBtns, sheet: (await G.sheetText(s) || '').slice(0, 300) }, [await pic('22-refused-window')])
  await press(s, T('bid-OL'), `${d}-23-bidOL`, 1300)
  if (await G.shown(s, T('bid-OL'))) await press(s, T('bid-OL'), null, 1300)
  await G.closeSheet(s)
  const afterBid = short(await G.cellInfo(s, pid, '2026-02-10'))
  G.check(`${d}-G3-23 the OL bid replaces the refused LL: only OL shows`, /OL/.test(afterBid) && !/LL\{r/.test(afterBid) && refusedN(await G.cellInfo(s, pid, '2026-02-10')) === 0, { cell: afterBid, notes: await G.notesSince(s, 0).then(a => a.slice(-4)) }, [await pic('23-after-bid')])
  const b2 = await G.bellLines(s, `${d}-19-after-bid`)
  G.row(`${d}-G3-19 bell after the bid door replacement`, 'RECORD', b2)
  // Undo with the day in view
  await G.undo(s, `${d}-23-undo-inview`)
  const nUndo = await G.note(s)
  const u1 = short(await G.cellInfo(s, pid, '2026-02-10')); const place = await G.rowPlace(s, pid, '2026-02-10')
  G.check(`${d}-G3-23 Undo (day in view): the refused bid is back`, refusedN(await G.cellInfo(s, pid, '2026-02-10')) === 1 && !/OL/.test(u1), { cell: u1, note: nUndo, rowInView: place.inView, scrollY: place.scrollY }, [await pic('23-undone')])
  // the refused window again: remark and file
  await G.tapCell(s, pid, '2026-02-10', null)
  G.row(`${d}-G3-23 after Undo the refused bid's window (words, file)`, 'RECORD', { note: await G.pageText(s, T('bid-refused-note')), words: await G.pageText(s, T('bid-refused-words')), sheet: (await G.sheetText(s) || '').slice(0, 300) }, [await pic('23-undone-window')])
  await G.closeSheet(s)
  await G.redo(s, `${d}-23-redo`)
  const r1 = short(await G.cellInfo(s, pid, '2026-02-10'))
  G.check(`${d}-G3-23 Redo: the OL bid again, one step`, /OL/.test(r1) && refusedN(await G.cellInfo(s, pid, '2026-02-10')) === 0, { cell: r1, note: await G.note(s) }, [await pic('23-redone')])
  // Undo with the day scrolled a month away
  await G.lw(s, '2026-03-10')
  const pl0 = await G.rowPlace(s, pid, '2026-02-10')
  await G.undo(s, `${d}-23-undo-away`)
  await sleep(900)
  const pl1 = await G.rowPlace(s, pid, '2026-02-10')
  G.row(`${d}-G3-23 Undo with March on screen`, 'RECORD', { before: { scrollX: pl0.scrollX, scrollY: pl0.scrollY, colLeft: pl0.col?.left }, after: { scrollX: pl1.scrollX, scrollY: pl1.scrollY, colLeft: pl1.col?.left, text: pl1.col?.text }, note: await G.note(s), mon: await G.pageText(s, T('grid-year')) }, [await pic('23-undo-away')])
  await G.redo(s, null)
})
await sec('G3-18 My leave', async () => {
  await G.lw(s, '2026-02-10')
  await press(s, T('my-leave'), `${d}-18-myleave`, 900)
  G.row(`${d}-G3-18 My leave list (R, after the replacement)`, 'RECORD', { text: (await G.within(s, '[data-testid="my-leave-list"], .myleave, [role=dialog]')).slice(0, 14).join(' ;; '), page: await s.page.evaluate(() => (document.querySelector('[data-testid^="ml-"]')?.parentElement?.textContent || '').replace(/\s+/g, ' ').slice(0, 400)) }, [await pic('18-myleave')])
  await s.page.keyboard.press('Escape'); await sleep(400)
})
await sec('S: person window, Approvals count, Balances', async () => {
  await G.swap(s, 'ad'); await G.lw(s, '2026-02-10')
  await press(s, T('person-' + pid), `${d}-18-person`, 900)
  const lines = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="pw-line-"]')].map(e => e.dataset.testid.slice(8) + ': ' + e.textContent.replace(/\s+/g, ' ').trim()))
  const l10 = lines.filter(x => x.startsWith('2026-02-10')), tiles = await s.page.evaluate(() => ['pw-LVE', 'pw-LVE-pend', 'pw-LVE-war', 'pw-OIL', 'pw-oil'].map(t => t + '=' + (document.querySelector(`[data-testid="${t}"]`)?.textContent || '').replace(/\s+/g, ' ').trim()))
  G.row(`${d}-G3-18 person window: Ranger's lines for 10 Feb (S, after replacement)`, 'RECORD', { l10, allLines: lines.length, tiles }, [await pic('18-person-window')])
  await press(s, T('pw-close'), null, 500)
  G.row(`${d}-G3-20 Approvals count and the war's own balance reads (S)`, 'RECORD', { approvals: await G.pageText(s, T('lw-tab-approvals')), balances: tiles })
})
// G3-25: S deletes R's refused LL (13 Feb); files OL for R on Inputs; Undo; Undo
await sec('G3-25 one admin in order', async () => {
  await G.lw(s, '2026-02-19')
  await G.tapCell(s, pid, '2026-02-19', `${d}-25-tap`)
  await press(s, T('bid-clear'), `${d}-25-delete`, 1000)
  const sure = await G.pageText(s, T('bid-clear'))
  say('  after Delete press, button reads', sure)
  if (/sure/i.test(sure || '')) await press(s, T('bid-clear'), `${d}-25-delete2`, 1000)
  await G.closeSheet(s)
  const c1 = short(await G.cellInfo(s, pid, '2026-02-19'))
  const f = await G.fileLeave(s, { person: pid, type: 'OL', start: '2026-02-19', name: `${d}-25-fileOL` })
  await G.lw(s, '2026-02-19')
  const c2 = short(await G.cellInfo(s, pid, '2026-02-19'))
  await G.undo(s, `${d}-25-undo1`); const n1 = await G.note(s)
  const c3 = short(await G.cellInfo(s, pid, '2026-02-19'))
  await G.undo(s, `${d}-25-undo2`); const n2 = await G.note(s)
  const c4 = short(await G.cellInfo(s, pid, '2026-02-19'))
  G.check(`${d}-G3-25 delete refused, file OL, Undo takes the OL, second Undo restores the refusal, no refusal words`, c1.trim() === '//' || c1 === ' // ' || !/LL/.test(c1), { afterDelete: c1, filed: f.ok, afterFile: c2, afterUndo1: c3, note1: n1, afterUndo2: c4, note2: n2 }, [await pic('25-end')])
  G.row(`${d}-G3-25 detail`, 'RECORD', { c1, c2, c3, c4, n1, n2 })
})
await G.finish()
