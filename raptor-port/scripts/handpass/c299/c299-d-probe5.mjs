// c299-d-probe5 v1 (Walker D) — Admin -> Data's date pickers; Edit Schedule's board button and sign-off boxes; the changes window's tabs
import * as L from './c299-lib.mjs'
L.lot('probe5', 'v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
await L.adminCat(s, 'Data')
const pk = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 || e.tagName === 'BUTTON').filter(e => e.getBoundingClientRect().width > 1 && /Pick a date/.test(e.textContent)).map(e => ({ tag: e.tagName, id: e.id, cls: String(e.className).slice(0, 40), par: e.parentElement && (e.parentElement.id || String(e.parentElement.className).slice(0, 30)) })))
L.row('pickers', 'RECORD', pk)
const first = pk[0]
const sel = first.id ? '#' + first.id : first.tag.toLowerCase() + '.' + String(first.cls).split(' ')[0]
await L.press(s, sel, '01-picker', 700)
L.row('popup', 'RECORD', await s.page.evaluate(() => { const c = [...document.querySelectorAll('[data-icday], [data-day], .cal-day, .dp-day, .rp-day, button.day')].filter(e => e.getBoundingClientRect().width > 1); return { n: c.length, first: c.slice(0, 4).map(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 30), attrs: [...e.attributes].map(a => a.name + '=' + a.value).slice(0, 5).join(' ') })) } }))
await L.go(s, 'editsched')
L.row('editsched buttons', 'RECORD', await s.page.evaluate(() => [...document.querySelectorAll('button, a')].filter(b => b.getBoundingClientRect().width > 1 && /board|sign|publish|sched/i.test((b.id + ' ' + b.textContent + ' ' + (b.title || '')))).map(b => ({ id: b.id, t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30), cls: String(b.className).slice(0, 25) })).slice(0, 30)))
await L.press(s, '#histBtn', '02-hist', 700)
L.row('hist window', 'RECORD', await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^All changes/.test(b.textContent.trim())); let w = b; while (w && !/floatwin|hist/i.test(String(w.className) + w.id) && w.parentElement) w = w.parentElement; return { btn: b && b.className, win: w && (w.id + ' ' + w.className) } }))
await L.finish()
