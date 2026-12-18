/* chat 287's re-walk of his D3335 / D3333 / D3334 as built (5 Dec 26): every line of a wave removed — the dots start where
   the sentence under them starts, the typing list reads "No traffic booked. Add a row.", the words stay under the dots,
   no hover words on a dot; with a line left (or a new empty line from Add row) the dots go back to the words' start.
   Every state is made through the app's own controls. run from raptor-port:
   TM_URL=http://localhost:4297/ TM_OUT=docs/img/handpass/2026-12-05-traffic-dot/r3 SZ=P|D node <this file> */
import * as L from './tm-lib.mjs'
import * as X from './tm-fix.mjs'
const SZ = process.env.SZ || 'P'
const w = await L.world(SZ); const p = w.p
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, X.DI)
const res = []
const check = (name, ok, what, got) => { const line = `[${ok ? 'PASS' : 'FAIL'}] J-${SZ}-${name} — ${what} :: ${got}`; res.push(line); console.log(line) }
/* each dot's left edge against the sentence's (or the first line's words') left edge, and the sentence */
const measure = () => p.evaluate(() => {
  const body = document.querySelector('#airBody')
  const dots = [...body.querySelectorAll('.trgone > span:is([data-alc],[data-aln])')]
  const sentence = [...body.querySelectorAll('div, span')].find(e => e.children.length === 0 && /^No traffic booked/.test(e.textContent.trim()))
  const box = body.querySelector('[data-airi], .airview > div:not(.trgone) .adot')
  const L0 = el => Math.round(el.getBoundingClientRect().left * 10) / 10
  return { dots: dots.map(L0), filled: dots.map(d => getComputedStyle(d).backgroundColor !== 'rgba(0, 0, 0, 0)'),
    titles: dots.filter(d => d.hasAttribute('title')).length, sentence: sentence ? sentence.textContent.trim() : null,
    sLeft: sentence ? L0(sentence) : null, bodyLeft: L0(body) + parseFloat(getComputedStyle(body).paddingLeft), lines: body.querySelectorAll('[data-airi]').length }
})
L.log('lines', await L.setLines(p, '#eWeek', X.DI, X.GI, [X.F, X.H, X.K]))
L.log('publish', JSON.stringify(await L.publishDay(p, X.DI)))
await L.openAir(p, '#eWeek', X.DI, X.GI)
await L.pressX(p, 2); await L.pressX(p, 1)
let m = await measure()
await L.airPic(p, `J-${SZ}-1-one-line-left`)
check('one-left', m.dots.length === 2 && m.dots.every(x => x - m.bodyLeft > 15) && m.sentence === null, 'one line left: the two dots stay at the words\' start, no sentence', JSON.stringify(m))
await L.pressX(p, 0)
m = await measure()
await L.airPic(p, `J-${SZ}-2-all-removed-waiting`)
check('all-waiting', m.dots.length === 3 && m.sLeft != null && Math.abs(m.dots[0] - m.sLeft) <= 0.5 && m.dots[1] - m.dots[0] === 10 && m.dots[2] - m.dots[1] === 10,
  'every line removed, waiting: the first ring starts where the sentence starts, the next 10px on each (D3335)', JSON.stringify(m))
check('words', m.sentence === 'No traffic booked. Add a row.', 'the typing list\'s words (D3335)', m.sentence)
check('no-titles', m.titles === 0 && m.filled.every(f => !f), 'hollow rings, no hover words (D3334)', JSON.stringify(m))
await L.addRow(p)
m = await measure()
await L.airPic(p, `J-${SZ}-3-add-row-empty-line`)
check('add-row', m.lines === 1 && m.dots.every(x => x - m.bodyLeft > 15), 'Add row\'s new empty line: the dots go back to the words\' start', JSON.stringify(m))
await L.pressX(p, 0)
await L.closeAir(p)
L.log('AL1', JSON.stringify(await L.publishAL(p, X.DI)))
await L.openAir(p, '#eWeek', X.DI, X.GI)
m = await measure()
await L.airPic(p, `J-${SZ}-4-all-removed-out-editsched`)
check('out-editsched', m.dots.length === 3 && Math.abs(m.dots[0] - m.sLeft) <= 0.5 && m.filled.every(f => f), 'AL1 out, Edit Schedule: filled dots from the sentence\'s edge', JSON.stringify(m))
await L.closeAir(p)
await L.weekDay(p, X.DI, 'viewsched')
await L.openAir(p, '#vWeek', X.DI, X.GI)
m = await measure()
await L.airPic(p, `J-${SZ}-5-all-removed-out-view`)
check('out-view', m.dots.length === 3 && Math.abs(m.dots[0] - m.sLeft) <= 0.5 && m.sentence === 'No traffic booked.' && m.titles === 0,
  'View-only, issued: the dots from the sentence\'s edge, "No traffic booked." under them (D3333, D3335), no hover words', JSON.stringify(m))
await L.closeAir(p)
const errs = p.errs || []
console.log(`J-${SZ} errs ${JSON.stringify(errs)}`)
await w.b.close()
