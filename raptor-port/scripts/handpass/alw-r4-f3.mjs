import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f3 v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
const DAY = R.DAY
await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 700)
const APPT = await p.evaluate(t => { const e = [...document.querySelectorAll('#eWeek section.day[data-day="0"] .pl-row.accd button.inpedit')].find(x => x.textContent.trim() === t); return e && e.getAttribute('data-inpedit') }, 'Appointment')
R.out('APPT id', APPT)
R.out('ids of elements carrying it on ES', await p.evaluate(id => [...document.querySelectorAll(`[data-inpedit="${id}"]`)].map(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 40), vis: e.getBoundingClientRect().width > 0, inBoard: !!e.closest('#schedBoard'), t: e.textContent.trim().slice(0, 20) })), APPT))
await L.openBoard(p, 0); await L.wait(p, 500)
await p.locator('#schedBoard [data-grcx="0.6"]').first().scrollIntoViewIfNeeded()
await p.locator('#schedBoard [data-grcx="0.6"]').first().click(); await L.wait(p, 700)
await p.keyboard.type('WRONG DAY'); await L.wait(p, 200)
await p.getByRole('button', { name: /^Cancel line$/ }).filter({ visible: true }).first().click(); await L.wait(p, 900)
R.out('toast', await L.note(p))
// the board: where does the request show?
R.out('board elements', await p.evaluate(id => [...document.querySelectorAll(`#schedBoard [data-inpedit="${id}"], #schedBoard [data-inprow="${id}"]`)].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 40), t: e.textContent.trim().slice(0, 30), line: getComputedStyle(e).textDecorationLine })), APPT))
await L.closeBoard(p); await A.away(p)
await L.go(p, 'editsched'); await L.weekDay(p, 0)
if (await p.locator(DAY + `button[data-inpedit="${APPT}"]`).filter({ visible: true }).count() === 0) { await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 600) }
const nameSel = DAY + `.pl-row.accd button[data-inpedit="${APPT}"]`
const progSel = DAY + '[data-txt="gr:0.6.prog"]'

async function round(tag) {
  R.out('=== ' + tag)
  await L.weekDay(p, 0)
  const el = p.locator(nameSel).filter({ visible: true }).first()
  await el.evaluate(e => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.y - 300) }); await L.wait(p, 300)
  const bb = await el.boundingBox()
  for (const [nm, x, y] of [['away', 2, 400], ['on', bb.x + bb.width / 2, bb.y + bb.height / 2]]) {
    await p.mouse.move(x, y); await L.wait(p, 350)
    const d = await R.readDeco(p, nameSel)
    R.out(`ES name ${nm}`, { aln: d.aln, alc: d.alc, alo: d.alo, line: d.line, style: d.style, thick: d.thick, dcol: d.dcol, color: d.color })
    R.out('pic', await R.zoom(p, `f3-${tag}-name-${nm}`, nameSel, 12, 60))
  }
  await p.mouse.move(2, 400)
  const pr = await p.locator(progSel).first().boundingBox()
  for (const [nm, x, y] of [['away', 2, 400], ['on', pr.x + pr.width / 2, pr.y + pr.height / 2]]) {
    await p.mouse.move(x, y); await L.wait(p, 350)
    const d = await R.readDeco(p, progSel)
    R.out(`ES prog ${nm}`, { t: d.t, aln: d.aln, alc: d.alc, alo: d.alo, line: d.line, style: d.style, thick: d.thick, dcol: d.dcol })
    R.out('pic', await R.zoom(p, `f3-${tag}-prog-${nm}`, DAY + '.pl-row.gr-frominput:has([data-txt="gr:0.6.prog"])', 6))
  }
  await p.mouse.move(2, 400)
  // board
  await L.openBoard(p, 0); await L.wait(p, 500)
  R.out('board holds', await p.evaluate(id => [...document.querySelectorAll(`#schedBoard [data-inpedit="${id}"]`)].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ cls: String(e.className).slice(0, 40), t: e.textContent.trim().slice(0, 30), line: getComputedStyle(e).textDecorationLine, st: getComputedStyle(e).textDecorationStyle, col: getComputedStyle(e).textDecorationColor, aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo') })), APPT))
  await L.closeBoard(p); await A.away(p)
}
await round('waiting')
R.out('AL1', await L.publishAL(p, 0)); await A.away(p)
await round('AL1')
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
R.out('AL2', await L.publishAL(p, 0)); await A.away(p)
await round('AL2')
R.out('errors', p.errs)
await b.close()
