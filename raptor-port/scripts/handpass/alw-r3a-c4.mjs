/* [AL-LOOK] r3 walker A — C4: an emptied time inside the missing-time outline; rows with nobody on them. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c4 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const BX = k => `#eWeek section.day[data-day="0"] [data-txt="${k}"]`
const LEM = [248, 243, 55]
const full = k => p.locator(BX(k)).first().evaluate(e => { const s = getComputedStyle(e); return { text: e.textContent.trim(), line: s.textDecorationLine, style: s.textDecorationStyle, thick: s.textDecorationThickness, outline: s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor, shadow: s.boxShadow.slice(0, 80), border: s.borderTopStyle + ' ' + s.borderTopWidth + ' ' + s.borderTopColor, bg: s.backgroundColor, cls: String(e.className), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), box: (r => [Math.round(r.width), Math.round(r.height)])(e.getBoundingClientRect()) } })
const T = ['ff:0.0.0.ld', 'dr:0.0.0.end', 'sr:0.oft.0.end']
const orig = {}
for (const k of T) { orig[k] = (await full(k)); }
L.log('before', JSON.stringify(Object.fromEntries(Object.entries(orig).map(([k, v]) => [k, [v.text, v.outline, v.shadow, v.border, v.bg, v.box.join('x')]]))))
for (const k of T) await A.erase(p, BX(k), 'Backspace')
await A.away(p)
L.log('--- WAITING (inside outline)')
for (const k of T) {
  const f = await full(k); const x = await A.px(p, BX(k), LEM, { pad: 8, name: 'c4-' + k.replace(/[:.]/g, '_') + '-waiting' })
  L.log('W', k, JSON.stringify(f), 'rows:', A.trim(x), x.file)
}
const warn = await p.evaluate(() => { const w = document.querySelector('#eWeek section.day[data-day="0"] .warnlist, #warnList, .warnlist'); return w ? w.textContent.trim().slice(0, 300) : null })
L.log('warn text', warn)
/* try to publish AL1 with the people's times missing */
const al = await L.publishAL(p, 0).catch(e => 'ERR ' + e.message.split('\n')[0])
L.log('try publish AL1 with outlined times', JSON.stringify(al))
await L.pic(p, 'c4-publish-try')
/* put the three times back through their boxes */
for (const k of T) await L.typeKey(p, k, orig[k].text)
await A.away(p)
for (const k of T) L.log('restored', k, JSON.stringify((({ text, line, aln, alc }) => ({ text, line, aln, alc }))(await full(k))))
L.log('state', JSON.stringify(await L.dayState(p, 0)))
/* nobody rows: Common Programme row ap:0.0 (07:45/08:15) */
L.log('=== nobody row ap:0.0')
await A.erase(p, BX('ap:0.0.str'), 'Delete'); await A.away(p)
{ const f = await full('ap:0.0.str'); const x = await A.px(p, BX('ap:0.0.str'), LEM, { pad: 8, name: 'c4-ap-str-only' }); L.log('one time only cleared', JSON.stringify(f), 'rows:', A.trim(x), x.file); L.log('toast', await L.note(p)) }
const tryOne = await L.publishAL(p, 0).catch(e => 'ERR ' + e.message.split('\n')[0]); L.log('try publish with one time typed without the other', JSON.stringify(tryOne))
await A.erase(p, BX('ap:0.0.end'), 'Delete'); await A.away(p)
for (const k of ['ap:0.0.str', 'ap:0.0.end']) { const f = await full(k); const x = await A.px(p, BX(k), LEM, { pad: 8, name: 'c4-' + k.replace(/[:.]/g, '_') + '-waiting' }); L.log('W nobody', k, JSON.stringify(f), 'rows:', A.trim(x), x.file) }
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0).catch(e => 'ERR ' + e.message.split('\n')[0]))); await A.away(p)
for (const k of ['ap:0.0.str', 'ap:0.0.end']) { const f = await full(k); const x = await A.px(p, BX(k), LEM, { pad: 8, name: 'c4-' + k.replace(/[:.]/g, '_') + '-newest' }); L.log('N nobody', k, JSON.stringify(f), 'rows:', A.trim(x), x.file) }
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
L.log('publish AL2', JSON.stringify(await L.publishAL(p, 0).catch(e => 'ERR ' + e.message.split('\n')[0]))); await A.away(p)
for (const k of ['ap:0.0.str', 'ap:0.0.end']) { const f = await full(k); const x = await A.px(p, BX(k), LEM, { pad: 8, name: 'c4-' + k.replace(/[:.]/g, '_') + '-older' }); L.log('O nobody', k, JSON.stringify(f), 'rows:', A.trim(x), x.file) }
L.log('errors', p.errs)
await b.close()
