/* [AL-LOOK] r3 walker A — C3: every other typed box, filled, erased alone, waiting -> newest -> older. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c3 v1')
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
const BX = k => `#eWeek section.day[data-day="0"] [data-txt="${k}"]`
const LEM = [248, 243, 55]
/* fill the ones the seed leaves empty, through their own boxes, before publishing */
const FILL = { 'dr:0.0.0.rmks': 'DUTYRMK', 'ap:0.2.rmks': 'PROGRMK', 'ap:0.0.sub': 'SUBT' }
for (const [k, v] of Object.entries(FILL)) await L.typeKey(p, k, v)
/* find a sim label that never held words, if any */
const blank = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-txt$=".label"]')].filter(e => e.getBoundingClientRect().width > 0).map(e => [e.getAttribute('data-txt'), e.textContent.trim()]))
L.log('sim label boxes', JSON.stringify(blank))
await A.away(p)
L.log('publish', JSON.stringify(await L.publishDay(p, 0))); await A.away(p)
const KEYS = ['fr:0.0.0.0', 'dr:0.0.0.rmks', 'sr:0.amt.0.rmks', 'gr:0.7.rmks', 'ff:0.0.0.cs', 'ff:0.0.1.msn', 'wl:0.1', 'dl:0.1', 'dr:0.0.1.role', 'ap:0.1.prog', 'dn:0.0', 'sr:0.oft.0.label', 'ap:0.2.rmks', 'ap:0.0.sub', 'gr:0.1.prog']
const before = {}
for (const k of KEYS) { before[k] = await A.read(p, BX(k)); }
L.log('before', JSON.stringify(Object.fromEntries(Object.entries(before).map(([k, v]) => [k, v.text + '|' + v.line + '|' + v.thick + '|h' + (v.box && v.box[3])]))))
for (const k of KEYS) { await A.erase(p, BX(k), 'Backspace'); }
await A.away(p)
const refused = {}
const state = async (tag, pre) => {
  for (const k of KEYS) {
    const r = await A.read(p, BX(k)); const x = await A.px(p, BX(k), LEM, { pad: 4, name: pre + '-' + k.replace(/[:.]/g, '_') })
    const bb = before[k].box
    L.log(tag, k, JSON.stringify({ text: r.text, line: r.line, style: r.style, thick: r.thick, aln: r.aln, alc: r.alc, alo: r.alo, h: r.box && r.box[3], hBefore: bb && bb[3] }), 'rows:', A.trim(x), x.file)
    if (!A.trim(x)) { await L.pic(p, 'c3-' + pre + '-wide-' + k.replace(/[:.]/g, '_'), BX(k), 50); L.log('   (no rows found; wide picture taken; box on screen:', JSON.stringify(await p.locator(BX(k)).first().evaluate(e => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [Math.round(r.y), Math.round(r.height), t ? t.tagName + '.' + String(t.className).slice(0, 20) : null] })), ')') }
  }
}
L.log('--- WAITING'); await state('W', 'c3w')
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
L.log('--- NEWEST'); await state('N', 'c3n')
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
L.log('publish AL2', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
L.log('--- OLDER'); await state('O', 'c3o')
for (const k of KEYS) L.log('older pseudo', k, JSON.stringify(await p.locator(BX(k)).first().evaluate(e => { const a = getComputedStyle(e, '::after'); return [e.getAttribute('data-alo'), a.content, a.width, a.height] }).catch(e => 'err')))
L.log('errors', p.errs)
await b.close()
