import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, tapText, pageHas } from './we-pcommon.mjs'
const J = JSON.stringify
const DOORS = (process.env.DOORS || 'member,pick149').split(',')
const aceRow = s => s.page.evaluate(() => { const tr = [...document.querySelectorAll('#page-quals tr')].find(t => (t.querySelector('input') ? t.querySelector('input').value === 'Ace' : /^Ace/.test(t.textContent.trim()))); if (!tr) return null; return [...tr.querySelectorAll('td')].map(td => (td.textContent.replace(/\s+/g, ' ').trim() || (td.querySelector('input,select') ? td.querySelector('input,select').value : '')).slice(0, 8)).join('|') })
const editing = s => s.page.evaluate(() => { const d = document.getElementById('qSave'); const q = document.getElementById('qNewQual'); return { done: !!d && d.getBoundingClientRect().width > 1, newQual: !!q && q.getBoundingClientRect().width > 1 ? q.value : null } })
for (const door of DOORS) {
  const s = await P.open('base'); const { page } = s
  await P.signIn(s, 'ad2')
  say(`=== W28(b) phone Quals edit, door ${door}`)
  await P.go(s, 'quals'); await sleep(900)
  const row0 = await aceRow(s)
  await tapAt(s, '#qEdit', null, 900); await tapAt(s, '#qEditQuals', null, 1000)
  const cell = await page.evaluate(() => { const tr = [...document.querySelectorAll('#page-quals tr')].find(t => t.querySelector('input') && t.querySelector('input').value === 'Ace'); const td = tr && tr.querySelectorAll('td')[4]; if (!td) return null; td.setAttribute('data-we', 'cell'); const r = td.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] })
  say('cell', J(cell))
  if (cell) await P.bringAndTap(s, '[data-we="cell"]', null, 600)
  const row1 = await aceRow(s)
  await P.bringAndTap(s, '#qNewQual', null, 300).catch(() => {}); await page.keyboard.type('NVG2', { delay: 40 })
  say('editing', J(await editing(s)), 'row1', row1, J(await state(s)))
  await P.shot(s, `we-w28p-b-${door}-1-open`)
  await P.openBurger(s); await sleep(500)
  if (!(await P.vis(s, '#drawerNav').count())) { say('drawer not open first tap'); await P.openBurger(s); await sleep(500) }
  if (door === 'member') await tapAt(s, '#drawerRole', `we-w28p-b-${door}-2-door`, 1500)
  else { if (!(await P.vis(s, '#drawerSqnList').count())) await tapAt(s, '#drawerSqnBtn', null, 500); await page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '149'); r.setAttribute('data-pwalk', 'pick') }); await tapAt(s, '.sqm-row[data-pwalk="pick"]', `we-w28p-b-${door}-2-door`, 1500) }
  const rec = { door, row0, row1, after: await state(s) }
  say('after door', J(rec.after))
  for (let i = 0; i < 3 && await P.vis(s, '#drawerNav').count(); i++) { await s.page.touchscreen.tap(395, 700); await sleep(600) }
  if (door === 'member') { await P.openBurger(s); await tapAt(s, '#drawerRole', null, 1500); for (let i = 0; i < 3 && await P.vis(s, '#drawerNav').count(); i++) { await s.page.touchscreen.tap(395, 700); await sleep(600) } }
  else { await P.pick(s, 142); await sleep(1000) }
  await P.go(s, 'quals'); await sleep(900)
  rec.ed = await editing(s); rec.rowBack = await aceRow(s); rec.state = await state(s)
  await P.shot(s, `we-w28p-b-${door}-3-back`)
  say('REC', J(rec)); say('errs', J(s.errs))
  await P.done(s)
}
await P.closeAll()
