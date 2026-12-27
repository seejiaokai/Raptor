// wd-x3 v1 — exploration for WD2: the Inputs form's types and what a filed leave does to Ranger's Days taken
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wd-x3 v1')
const rowTxt = s => s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid^="bal-row-"]')].find(e => e.getBoundingClientRect().width > 1); return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) : null })
const s = await L.newRun({ ...A.DESK }); A.lot('x3', 'wd-x3 v1'); await A.signIn(s, 'ad')
await L.toBal(s, null); await press(s, TT('bal-view-taken'), null, 600); await A.typeIn(s, TT('bal-search'), 'Ranger'); await sleep(500)
const pid = await L.pidOf(s, 'Ranger'); say('pid', pid, await rowTxt(s)); await shot(s, 'x3-before')
await L.goTo(s, 'inputs'); await sleep(900)
await press(s, '[data-icday="2026-12-14"]', null, 600); await press(s, '#icPopAdd', null, 700)
say('types', JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('#inpEditType option')].map(o => o.value + '|' + o.textContent))))
await A.selectIn(s, '#inpEditPerson', pid); await A.selectIn(s, '#inpEditType', 'LL'); await sleep(500); await shot(s, 'x3-form')
say('form btns', JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('.floatwin.inpedwin button, .floatwin.inpedwin input, .floatwin.inpedwin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || b.dataset.testid || '') + '|' + (b.value || b.textContent || '').replace(/\s+/g, ' ').slice(0, 22)))))
const m = await A.notesMark(s); await press(s, '#inpEditSave', 'x3-saved', 1000); say('notes', JSON.stringify(await A.notesSince(s, m)))
say('win', JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').slice(0, 100)))))
await L.goTo(s, 'leavewar'); await sleep(1500); await shot(s, 'x3-back'); say('after', await rowTxt(s))
await A.finish()
