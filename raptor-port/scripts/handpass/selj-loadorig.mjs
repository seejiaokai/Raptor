/* His report, 3 Dec 26 (chat 233): on Edit Schedule he looked at the issued Original of a day published to AL6 with 7
   edits waiting, pressed "Discard 7 edits & load — confirm", and the day then showed AL6 · Not yet signed · 7 pending with
   AL7-waiting marks — "seems like the app broke". This reproduces it smaller (Original, AL1, AL2, then one edit waiting)
   through the screen's own controls, and reads what the working copy holds after the load: is it the Original's content,
   counted pending against the issued AL2? Settings: ALW_URL, ALW_OUT. */
import * as L from './alw-lib.mjs'
console.log('selj-loadorig v1')
const DI = 0, MSN = 'ff:0.1.0.msn'
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
const val = () => p.evaluate(k => window.txtGet ? window.txtGet(k) : null, MSN)
const pend = () => p.evaluate(di => { const e = document.querySelector(`#eWeek section.day[data-day="${di}"] .dpend`); return e ? e.textContent.trim() : '' }, DI)
const orig = await val(); L.log('Original mission', orig)
await L.publishDay(p, DI)
await L.typeKey(p, MSN, 'AL1 MSN'); await L.publishAL(p, DI)
await L.typeKey(p, MSN, 'AL2 MSN'); await L.publishAL(p, DI)
await L.typeKey(p, MSN, 'WAITING MSN')
L.log('before: mission', await val(), '| pending', await pend())
/* the plans selector → the issued Original (read-only look) */
await p.locator(`#eWeek [data-planmenu="${DI}"]`).first().click(); await L.wait(p, 400)
const items = await p.evaluate(() => [...document.querySelectorAll('.wavemenu [data-planpv]')].map(e => e.getAttribute('data-planpv') + '=' + e.textContent.trim().slice(0, 20)))
L.log('issued in menu', items)
await p.locator('.wavemenu [data-planpv]').first().click(); await L.wait(p, 700)
await L.pic(p, 'lo-1-look-original', `#eWeek section.day[data-day="${DI}"] .day-head`, 10)
const rest = p.locator(`#eWeek [data-restore="${DI}"]`).first()
L.log('restore button', await rest.textContent())
await rest.click(); await L.wait(p, 600)
const rest2 = p.locator(`#eWeek [data-restore="${DI}"]`).first()
if (await rest2.count()) { L.log('second tap', await rest2.textContent()); await rest2.click(); await L.wait(p, 900) }
L.log('note', await L.note(p))
L.log('after: mission', await val(), '| pending', await pend())
const head = await p.evaluate(di => document.querySelector(`#eWeek section.day[data-day="${di}"] .day-head`).textContent.replace(/\s+/g, ' ').trim(), DI)
L.log('after: head', head)
await L.pic(p, 'lo-2-after-load', `#eWeek section.day[data-day="${DI}"] .day-head`, 10)
L.log('errors', p.errs)
await b.close()
