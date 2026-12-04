/* [AL-LOOK] r3 walker A — C2: erased notes (public and scheduler-only), four states. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c2 v1')
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
const NOTE = k => `#eWeek .blknote.ed[data-txt="${k}"]`
const KEYS = ['pn:0', 'dtn:0', 'sn:0', 'gn:0']
const LEM = [248, 243, 55], ORG = [255, 149, 72]
for (const k of KEYS) { await L.typeKey(p, k, 'NOTE ' + k); }
/* make the Sims note public through its own button */
const tog = p.locator('#eWeek section.day[data-day="0"] button.notepub').filter({ visible: true })
L.log('toggle buttons', await tog.count(), await tog.evaluateAll(a => a.map(x => x.getAttribute('data-notepub') + '|' + x.textContent)))
await p.locator('#eWeek section.day[data-day="0"] button[data-notepub^="sn"]').first().click(); await L.wait(p, 500)
await A.away(p)
L.log('toggles after', await tog.evaluateAll(a => a.map(x => x.getAttribute('data-notepub') + '|' + x.textContent)))
L.log('publish', JSON.stringify(await L.publishDay(p, 0)))
await A.away(p)
for (const k of KEYS) L.log('filled', k, JSON.stringify(await A.read(p, NOTE(k))))
async function rd(tag, k, rgb, pic) {
  const r = await A.read(p, NOTE(k)); const x = await A.px(p, NOTE(k), rgb, { name: pic, pad: 4 })
  L.log(tag, k, JSON.stringify(r), 'rows:', A.trim(x), 'clip', x.w + 'x' + x.h, x.file)
}
for (const k of KEYS) await A.erase(p, NOTE(k), 'Backspace')
await A.away(p)
L.log('--- WAITING')
for (const k of KEYS) await rd('waiting', k, LEM, 'c2-' + k.replace(':', '') + '-waiting')
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
L.log('--- NEWEST')
for (const k of KEYS) await rd('newest', k, LEM, 'c2-' + k.replace(':', '') + '-newest')
/* view-only after AL1 goes out */
await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
const vn = await p.evaluate(() => [...document.querySelectorAll('#vWeek section.day[data-day="0"] .blknote-h,#vWeek section.day[data-day="0"] .blknote')].map(e => { const s = getComputedStyle(e); return [e.className, e.textContent.trim().slice(0, 30), e.getAttribute('data-alc'), e.getAttribute('data-alo'), s.textDecorationLine, s.textDecorationStyle, s.textDecorationThickness, Math.round(e.getBoundingClientRect().width)] }))
L.log('view-only notes after AL1', JSON.stringify(vn))
await L.pic(p, 'c2-viewonly-notes', '#vWeek .blknote', 100)
const vh = await p.locator('#vWeek section.day[data-day="0"] .blknote').count()
L.log('view-only blknote count', vh)
await L.go(p, 'editsched'); await L.weekDay(p, 0)
/* an unrelated change, AL2 */
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
L.log('publish AL2', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
L.log('--- OLDER')
for (const k of KEYS) {
  await rd('older', k, LEM, 'c2-' + k.replace(':', '') + '-older')
  L.log('older pseudo', k, JSON.stringify(await p.locator(NOTE(k)).first().evaluate(e => { const a = getComputedStyle(e, '::after'), bf = getComputedStyle(e, '::before'); return { a: [a.content, a.width, a.height, a.backgroundColor], b: [bf.content, bf.width, bf.height] } })))
}
await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
L.log('view-only notes after AL2', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#vWeek section.day[data-day="0"] .blknote-h,#vWeek section.day[data-day="0"] .blknote')].map(e => [e.className, e.textContent.trim().slice(0, 30), e.getAttribute('data-alc'), e.getAttribute('data-alo')]))))
L.log('errors', p.errs)
await b.close()
