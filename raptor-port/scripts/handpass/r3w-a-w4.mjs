/* Walker A — W4 (F18, A12, A13): "Overlaps standby", made through the Scheduler Board on day 4 (Friday): + Wave → SC
   standby, its START/END typed 07:00–13:00, Warden (nact) seated in its first MAIN row; (a) + Item → a ground row
   LECTURE 09:00–10:00 with Warden on it; (b) + Inputs on the Ground Programme → a Meeting for Warden 11:00–12:00.
   Each "Overlaps standby" line: hover, hide, note; the ground row's time moved (still inside); then the standby line set
   to fly by its own FLIES control — RECORD what the hide does. */
import { open, go, pic, freshOut, check, record, summary, DESK } from './r3w-a-lib.mjs'
import { boardOn, boardOff, readBoardList, toastNow, noteGone, typeBox, handPut, openList, readList, sleep } from './r3w-a-lib.mjs'
console.log('r3w-a-w4 v1')
freshOut()
const HOV2 = 'Hide this warning. No flag. It remains hidden when the same man is on the same 2 items or timing changed. Else it comes back.'
const NOTE2 = 'Warning hidden: no flag, not counted. It stays hidden while the same man is on the same two items, even if their times change.'
const DI = 4, MAN = 'nact'
const { browser, page, errors } = await open({ vp: DESK })
await go(page, 'editsched')
record('W4-0', `day ${DI} before: ${JSON.stringify(await page.evaluate(i => ({ dow: window.DAYS[i].dow, waves: window.DAYS[i].waves.map(w => w.label), ground: (window.DAYS[i].ground || []).map(g => g.prog), ah: (window.DAYS[i].allhands || []).map(a => a.prog) }), DI))}`)
await boardOn(page, DI)
/* + Wave → SC */
const before = await page.evaluate(i => window.DAYS[i].waves.map(w => w.label), DI)
await page.locator(`#schedBoard [data-wvadd="${DI}"]`).first().click(); await sleep(400)
const kinds = await page.evaluate(() => [...document.querySelectorAll('.wavemenu [data-wmkind]')].map(e => e.dataset.wmkind + '=' + e.textContent.trim()))
record('W4-1 menu', `+ Wave menu: ${JSON.stringify(kinds)}`)
await page.locator('.wavemenu [data-wmkind="sc"]').first().click(); await sleep(700)
const waves = await page.evaluate(i => window.DAYS[i].waves.map(w => w.label), DI)
const gi = waves.findIndex(l => !before.includes(l))
record('W4-2 SC', `waves now ${JSON.stringify(waves)}; new SC wave index ${gi}`)
await typeBox(page, '#schedBoard', `ff:${DI}.${gi}.0.to`, '0700')
await typeBox(page, '#schedBoard', `ff:${DI}.${gi}.0.ld`, '1300')
const seat = await handPut(page, `${DI}.${gi}.0.0.p`, MAN)
record('W4-3 seated', `${JSON.stringify(seat)} · shift ${JSON.stringify(await page.evaluate(([i, g]) => { const f = window.DAYS[i].waves[g].formations[0]; return { to: f.to, ld: f.ld, br: f.br, ac: f.aircraft.map(a => (a.spare ? 'SPARE ' : 'MAIN ') + (a.p || '-') + '/' + (a.w || '-')) } }, [DI, gi]))}`)
/* (a) + Item: a ground row */
const gb = await page.evaluate(i => (window.DAYS[i].ground || []).length, DI)
const gadd = page.locator(`#schedBoard [data-gradd="${DI}"]`).first()
record('W4-4 + Item', `present ${await gadd.count()}`)
await gadd.evaluate(e => e.scrollIntoView({ block: 'center' })); await gadd.click(); await sleep(600)
const ga = await page.evaluate(i => (window.DAYS[i].ground || []).length, DI)
const gk = ga - 1
const gkeys = await page.evaluate(() => [...document.querySelectorAll('#schedBoard [data-bfld^="gr:"], #schedBoard [data-bfld^="g:"], #schedBoard [data-txt^="g"]')].map(e => e.dataset.bfld || e.dataset.txt))
record('W4-5 ground', `ground rows ${gb} → ${ga}; ground boxes on the board ${JSON.stringify(gkeys.slice(-12))}`)
const P = k => gkeys.find(x => new RegExp(`^gr?:${DI}\\.${gk}\\.${k}$`).test(x))
const kp = P('prog'), ks = P('str'), ke = P('end')
record('W4-5b keys', `prog ${kp} str ${ks} end ${ke}`)
if (kp) await typeBox(page, '#schedBoard', kp, 'LECTURE')
if (ks) await typeBox(page, '#schedBoard', ks, '0900')
if (ke) await typeBox(page, '#schedBoard', ke, '1000')
const fills = await page.evaluate(i => [...document.querySelectorAll('#schedBoard [data-fill]')].map(e => e.dataset.fill).filter(k => k.startsWith('g:' + i)), DI)
record('W4-6 fills', JSON.stringify(fills))
const fk = fills.find(k => k.startsWith(`g:${DI}.${gk}.`)) || fills[fills.length - 1]
const gp = await handPut(page, fk, MAN)
record('W4-7 on the row', `${fk}: ${JSON.stringify(gp)} · row ${JSON.stringify(await page.evaluate(([i, k]) => window.DAYS[i].ground[k], [DI, gk]))}`)
let B = await readBoardList(page)
record('W4-8 list', JSON.stringify(B.lines.map(l => [l.text.slice(0, 120), l.btn, l.hid])))
await pic(page, 'w4-board-after-fixture')

async function hideStandby(re, tag) {
  B = await readBoardList(page)
  const l = B.lines.find(x => re.test(x.text) && x.btn === '✕')
  if (!l) { record(tag, 'no Overlaps standby line with a ✕ for ' + re); return null }
  const b = page.locator(`#schedBoard .sb-warn [data-woff="${l.di}.${l.ix}"]`).first()
  await b.evaluate(e => e.scrollIntoView({ block: 'center' })); await b.hover(); await sleep(250)
  const title = await b.getAttribute('title')
  check(tag + ' hover', title === HOV2, `"${l.text.slice(0, 120)}" · hover "${title}"`)
  await pic(page, tag + '-line', page.locator(`#schedBoard .sb-warn .wln[data-wix="${l.ix}"]`).first(), 30)
  await noteGone(page)
  await b.click(); await sleep(150)
  await pic(page, tag + '-right-after-press')
  await sleep(300)
  const note = await toastNow(page)
  check(tag + ' note', note === NOTE2, `"${note}"`)
  return l
}
const la = await hideStandby(/Overlaps standby: LECTURE/i, 'w4a')
/* the lecture moved inside the shift */
if (la && ks && ke) {
  await typeBox(page, '#schedBoard', ks, '0930'); await typeBox(page, '#schedBoard', ke, '1030')
  B = await readBoardList(page)
  const l = B.lines.find(x => /Overlaps standby/.test(x.text) && /LECTURE/.test(x.text))
  check('w4a moved: stays hidden', l && l.hid, `"${l && l.text.slice(0, 130)}" hid ${l && l.hid}`)
  await pic(page, 'w4a-after-move', page.locator(`#schedBoard .sb-warn .wln[data-wix="${l ? l.ix : 0}"]`).first(), 30)
}
/* (b) + Inputs on the Ground Programme: a Meeting for Warden 11:00–12:00 */
{
  await noteGone(page)
  const ib = page.locator(`#schedBoard [data-inpadd="${DI}.g"]`).first()
  record('W4b-0', `+ Inputs present ${await ib.count()}`)
  if (await ib.count()) {
    await ib.evaluate(e => e.scrollIntoView({ block: 'center' })); await ib.click(); await sleep(700)
    const has = async s => (await page.locator(s + ':visible').count()) > 0
    record('W4b-1 window', `person select ${await has('#inpEditPerson')}, type ${await has('#inpEditType')}, all day ${await has('#inpEditAllday')}, start ${await has('#inpEditStart')}, save ${await has('#inpEditSave')}`)
    await pic(page, 'w4b-window')
    if (await has('#inpEditType')) {
      const types = await page.locator('#inpEditType option').evaluateAll(os => os.map(o => o.value))
      const mt = types.find(t => /meeting/i.test(t))
      record('W4b-2 types', JSON.stringify(types))
      if (mt) await page.selectOption('#inpEditType', mt)
      if (await has('#inpEditPerson')) await page.selectOption('#inpEditPerson', MAN).catch(e => record('W4b-p', 'person not chosen: ' + e.message.slice(0, 80)))
      if (await has('#inpEditAllday') && await page.locator('#inpEditAllday').isChecked()) await page.locator('#inpEditAllday').click()
      if (await has('#inpEditStart')) { await page.locator('#inpEditStart').fill('11:00'); await page.locator('#inpEditEnd').fill('12:00') }
      await pic(page, 'w4b-window-filled')
      await page.locator('#inpEditSave').click(); await sleep(900)
      for (let i = 0; i < 3; i++) {
        const conf = page.locator('[data-testid="oilconf"]:visible, [data-testid="inped-clash"]:visible')
        if (!(await conf.count())) break
        record('W4b-ask', `a question showed: "${(await conf.first().innerText()).replace(/\s+/g, ' ').slice(0, 200)}"`)
        await pic(page, 'w4b-ask-' + i)
        const yes = conf.first().locator('button').filter({ hasText: /^(Yes|Save|Keep|Add|OK|Continue)/ }).first()
        if (await yes.count()) { await yes.click(); await sleep(700) } else break
      }
      record('W4b-3 saved', `note "${await toastNow(page)}"; window open ${await has('#inpEditPop')}; ground now ${JSON.stringify(await page.evaluate(i => (window.DAYS[i].ground || []).map(g => g.prog + ' ' + g.str + '-' + g.end + ' ' + JSON.stringify(g.pax || g.ppl || '') + (g.src ? ' src ' + g.src : '')), DI))}`)
      B = await readBoardList(page)
      record('W4b-4 list', JSON.stringify(B.lines.map(l => [l.text.slice(0, 120), l.btn, l.hid])))
      await hideStandby(/Overlaps standby: (MEETING|Meeting)/, 'w4b')
    }
  }
}
/* the standby line set to fly — its FLIES control on Warden's row */
{
  const fl = page.locator(`#schedBoard [data-safly^="${DI}.${gi}.0."]`).first()
  const n = await fl.count()
  const all = await page.evaluate(() => [...document.querySelectorAll('#schedBoard [data-safly]')].map(e => e.dataset.safly + ' "' + e.textContent.trim() + '" ' + e.getAttribute('title')))
  record('W4-F0', `FLIES controls on the board: ${JSON.stringify(all)}`)
  if (n) {
    await noteGone(page)
    await fl.evaluate(e => e.scrollIntoView({ block: 'center' })); await fl.click(); await sleep(700)
    record('W4-F1', `FLIES pressed: note "${await toastNow(page)}"; control now "${(await fl.textContent().catch(() => '')).trim()}"`)
    B = await readBoardList(page)
    record('W4-F2 list after fly', JSON.stringify(B.lines.filter(l => /Warden/.test(l.text)).map(l => [l.text.slice(0, 140), l.btn, l.hid ? 'HIDDEN' : 'shown'])))
    await pic(page, 'w4-after-flies')
  } else record('W4-F1', 'no FLIES control on the SC line')
}
await boardOff(page)
await openList(page, DI)
const W = await readList(page, DI)
record('W4-week', `week day ${DI}: bar "${W.bar}" · Warden lines ${JSON.stringify(W.lines.filter(l => /Warden/.test(l.text)).map(l => [l.text.slice(0, 140), l.hid ? 'HIDDEN' : 'shown']))}`)
await pic(page, 'w4-week-list', page.locator(`#eWeek .day[data-day="${DI}"] [data-dwbox="${DI}"]`).first())
console.log('errors', JSON.stringify(errors))
summary()
await browser.close()
