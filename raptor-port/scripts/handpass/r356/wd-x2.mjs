// wd-x2 v1 — exploration for WD2: Quals rename and Admin -> Users posting out
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wd-x2 v1')
const vis = (s, q) => s.page.evaluate(q => [...document.querySelectorAll(q)].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().height > 1).map(b => (b.dataset.testid || b.id || b.className || '').toString().slice(0, 30) + '|' + (b.textContent || b.value || '').replace(/\s+/g, ' ').trim().slice(0, 24)).slice(0, 60), q)
const s = await L.newRun({ ...A.DESK }); A.lot('x2', 'wd-x2 v1'); await A.signIn(s, 'ad')
await L.goTo(s, 'quals'); await sleep(900); await shot(s, 'x2-quals')
say('quals btns', JSON.stringify(await vis(s, '#page-quals button, #page-quals [role=button]')))
say('qcs inputs', await s.page.evaluate(() => document.querySelectorAll('input.qcs').length))
await A.users(s); const sel = await A.openRow(s, 'Ranger'); await shot(s, 'x2-user')
say('sel', sel, JSON.stringify(await vis(s, '#page-admin button, #page-admin [role=button], #page-admin input, #page-admin select')))
await press(s, '#accEdArchive', 'x2-arch', 900)
say('after archive', JSON.stringify(await vis(s, '#page-admin button, #page-admin input, #page-admin select, [data-testid^="po-"], .floatwin button')))
await A.finish()
