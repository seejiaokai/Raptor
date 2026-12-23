import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas } from './we-common.mjs'
const J = JSON.stringify
const DOORS = (process.env.DOORS || 'badge,pick149,member').split(',')
const aceRow = s => s.page.evaluate(() => { const tr = [...document.querySelectorAll('#page-quals tr')].find(t => (t.querySelector('input') ? t.querySelector('input').value === 'Ace' : /^Ace/.test(t.textContent.trim()))); if (!tr) return null; return [...tr.querySelectorAll('td')].map(td => (td.textContent.replace(/\s+/g, ' ').trim() || (td.querySelector('input,select') ? td.querySelector('input,select').value : '')).slice(0, 8)).join('|') })
const heads = s => s.page.evaluate(() => [...document.querySelectorAll('#page-quals th')].map(t => t.textContent.replace(/\s+/g, ' ').trim()).join(','))
const editing = s => s.page.evaluate(() => { const d = document.getElementById('qSave'); const q = document.getElementById('qNewQual'); return { done: !!d && d.getBoundingClientRect().width > 1, newQual: !!q && q.getBoundingClientRect().width > 1 ? q.value : null } })
for (const door of DOORS) {
  const s = await K.open('base'); const { page } = s
  await K.signIn(s, 'ad2')
  say(`=== W28(b) Quals edit, door ${door}`)
  await K.go(s, 'quals'); await sleep(900)
  const row0 = await aceRow(s); const h0 = await heads(s)
  say('Ace row before', row0)
  await pressAt(s, '#qEdit', 900); await pressAt(s, '#qEditQuals', 1000)
  await pressAt(s, { x: 462, y: 272, w: 72, h: 26 }, 600)
  const row1 = await aceRow(s); say('Ace row after tick', row1)
  await pressAt(s, '#qNewQual', 200); await page.keyboard.type('NVG2', { delay: 40 })
  say('editing state', J(await editing(s)), J(await state(s)))
  await K.shot(s, `we-w28d-b-${door}-1-open`)
  const rec = { door, row0, row1 }
  const doit = async () => { if (door === 'badge' || door === 'member') await pressAt(s, '#roleBadge', 300); else await K.pick(s, 149) }
  await doit(); await sleep(1500)
  rec.after = await state(s); say('after door', J(rec.after)); await K.shot(s, `we-w28d-b-${door}-2-after`)
  if (door !== 'pick149') { await pressAt(s, '#roleBadge', 300); await sleep(1500); rec.back = await state(s); say('back', J(rec.back)) }
  else { await K.pick(s, 142); await sleep(1200) }
  await K.go(s, 'quals'); await sleep(900)
  rec.ed = await editing(s); rec.row142 = await aceRow(s); rec.heads142 = (await heads(s)).includes('NVG2') ? 'HAS NVG2' : 'no NVG2'
  rec.headsSame = (await heads(s)) === h0
  say('REC', J(rec)); await K.shot(s, `we-w28d-b-${door}-3-quals-back`)
  say('errs', J(s.errs))
  await K.done(s)
}
await K.closeAll()
