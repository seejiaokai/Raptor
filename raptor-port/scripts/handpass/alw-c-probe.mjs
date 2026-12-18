/* [AL-LOOK] walker C — a read-only look at which controls the top bar and Wednesday's day head offer (names, titles,
   ids), at one size, to find the plain-user round's routes. ALW_SIZE=D|P node scripts/handpass/alw-c-probe.mjs */
import { L } from './alw-c-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D'
const { b, p } = await L.world(SIZE)
await L.signIn(p)
await L.weekDay(p, 2)
const ctl = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 0).map(e => [e.tagName.toLowerCase(), e.id ? '#' + e.id : '', [...e.attributes].filter(a => a.name.startsWith('data-') || a.name === 'title' || a.name === 'aria-label').map(a => a.name + '=' + a.value.slice(0, 30)).join(' '), (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 30)].join(' ')), sel)
L.log('TOP BAR:', JSON.stringify(await ctl('header button, header a, .topbar button, #topbar button, nav button'), null, 0))
L.log('PAGE ROW:', JSON.stringify(await ctl('.pgrow button, .pagebar button, .ctlrow button')))
L.log('WED HEAD:', JSON.stringify(await ctl(`${L.daySel(2)} .dayhead button, ${L.daySel(2)} .dayhead select, ${L.daySel(2)} header button`)))
L.log('ALL BUTTONS (first 80):', JSON.stringify((await ctl('button')).slice(0, 80)))
await L.pic(p, `probe-${SIZE}-top`)
await b.close()
