// rr-b-1 v1 (walker B) - W3 phone Undo from Inputs, last man
import * as L from './rr-b-lib.mjs'
const { sleep, say, shot, check, row } = L
console.log('rr-b-1 v1')
const DAY = '2026-02-09'
L.lot('w3', 'rr-b-1 v1')
const s = await L.newRun(L.PHONE)
await L.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1500)
const ids = await L.rowIds(s); const pid = ids[ids.length - 1]
say('rows', ids.length, 'last', pid, 'cs', await s.page.evaluate(id => document.querySelector(`[data-testid="person-${id}"]`)?.textContent.trim(), pid))
await L.placeLL(s, pid, DAY, 'w3-01')
say('cell', await L.cellText(s, pid, DAY))
say('testids with bubble/manning', await s.page.evaluate(() => [...new Set([...document.querySelectorAll('[data-testid]')].map(e => e.dataset.testid).filter(t => /bubble|manning|bar|note|toast/i.test(t)))]))
await L.toTop(s); await L.shot(s, 'w3-02-top')
const before = await L.rowPlace(s, pid, DAY)
row('w3-H0 row out of view at top', before.inView ? 'FAIL' : 'PASS', before)
await L.goTo(s, 'inputs'); await sleep(900)
const m = await L.tapMeasure(s, '#undoBtn', 'w3-03-undo', pid, DAY, 1300)
say(JSON.stringify(m))
const page = await L.curPage(s)
const r = m.r1
const note = m.c0.note
row('w3 Undo on Inputs: phone, last man', page === 'leavewar' && r.inView ? 'PASS' : 'FAIL', { page, row: [r.rowTop, r.rowBottom], band: [r.bandTop, r.bandBottom], cell: r.col, topbarBottom: m.c1.topbar?.bottom, note0: m.c0.note, noteText0: m.c0.noteText, note1: m.c1.note, bubble1: m.c1.bubble, r0: m.r0 && [m.r0.rowTop, m.r0.rowBottom, m.r0.scrollY], ms: m.ms }, m.pics)
await L.finish()
