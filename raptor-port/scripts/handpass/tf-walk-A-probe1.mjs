/* walker A — probe: why did the working face's first Traffic button open nothing (S36w D)? What is on top of it after the
   script brought it into view, and does a press at its centre after centring open it? */
import { world, signIn, go, log, pic, airWin, st, wait } from './tf-walk-A-lib.mjs'
log('tf-walk-A-probe1 v1')
const size = process.argv[2] || 'D'
const { b, p } = await world(size, st('base'))
await signIn(p, 'us', 'us'); await go(p, 'viewsched')
await p.evaluate(() => { const d = document.querySelector('#vWeek .day[data-day="0"]'); d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }); await wait(p, 400)
await p.locator('#vWeek .day[data-day="0"] select[data-vwork]').selectOption('working'); await wait(p, 700)
const loc = p.locator('#vWeek .day[data-day="0"] [data-air="0|0"]').first()
await loc.scrollIntoViewIfNeeded(); await wait(p, 200)
const hit = await loc.evaluate(e => { const r = e.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2; const t = document.elementFromPoint(x, y); return { box: [r.x, r.y, r.width, r.height], vh: innerHeight, top: t ? t.tagName + '.' + t.className + ' ' + (t.id || '') : null, isBtn: t === e } })
log('after scrollIntoViewIfNeeded', JSON.stringify(hit))
await pic(p, 'probe1-' + size + '-1-into-view')
await loc.evaluate(e => e.scrollIntoView({ block: 'center' })); await wait(p, 300)
const hit2 = await loc.evaluate(e => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { box: [r.x, r.y], isBtn: t === e, top: t ? t.tagName + '.' + t.className : null } })
log('after centring', JSON.stringify(hit2))
const bb = await loc.boundingBox()
if (size === 'D') await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2)
await wait(p, 600)
log('window', JSON.stringify(await airWin(p)))
await pic(p, 'probe1-' + size + '-2-centred-press')
await b.close()
