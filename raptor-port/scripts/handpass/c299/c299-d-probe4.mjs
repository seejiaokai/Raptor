// c299-d-probe4 v1 (Walker D) — the changes window's button on Edit Schedule, Admin -> Data's clear controls, Help's bug list
import * as L from './c299-lib.mjs'
L.lot('probe4', 'v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
await L.go(s, 'editsched')
L.row('buttons', 'RECORD', await s.page.evaluate(() => [...document.querySelectorAll('#topbar button, header button, .topbar button, #undoBtn, [id*=hist], [id*=Hist], [id*=chg], [id*=Chg]')].filter(b => b.getBoundingClientRect().width > 1).map(b => ({ id: b.id, t: (b.title || b.getAttribute('aria-label') || b.textContent).trim().slice(0, 40) })).slice(0, 30)))
await L.adminCat(s, 'Data'); await L.shot(s, '01-data')
L.row('data', 'RECORD', await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button, #page-admin input, #page-admin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => ({ id: b.id, tag: b.tagName, t: (b.textContent || b.value || '').trim().slice(0, 50), type: b.type })).slice(0, 40)))
await L.go(s, 'help'); await L.shot(s, '02-help')
L.row('help', 'RECORD', await s.page.evaluate(() => ({ btns: [...document.querySelectorAll('#page-help button, #page-help textarea, #page-help select')].filter(b => b.getBoundingClientRect().width > 1).map(b => ({ id: b.id, t: (b.textContent || '').trim().slice(0, 40), cls: String(b.className).slice(0, 30) })).slice(0, 25) })))
await L.finish()
