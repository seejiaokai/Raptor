import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas } from './we-common.mjs'
const J = JSON.stringify
const DOORS = (process.env.DOORS || 'pick149,badge').split(',')
const crew = s => s.page.evaluate(() => { const t = document.querySelector('#page-logic').innerText.replace(/\s+/g, ' '); const m = t.match(/Crew rest ([0-9]+h[0-9]*)/); return { crew: m ? m[1] : null, edit: !!(document.getElementById('lgDone') && document.getElementById('lgDone').getBoundingClientRect().width > 1), changedLine: (t.match(/\d+ settings? changed[^.]*/) || [null])[0] } })
const goLogic = async s => { await K.go(s, 'logic'); await s.page.waitForSelector('#lgEdit', { state: 'visible', timeout: 15000 }).catch(() => {}); await sleep(700) }
for (const door of DOORS) {
  const s = await K.open('base'); const { page } = s
  await K.signIn(s, 'ad2')
  say(`=== W28(a) Logic edit, door ${door}`)
  await goLogic(s); const base142 = await crew(s)
  if (door === 'pick149') { await K.pick(s, 149); await sleep(900); await goLogic(s); say('149 baseline', J(await crew(s))); await K.pick(s, 142); await sleep(900); await goLogic(s) }
  const base149 = door === 'pick149' ? await (async () => { return null })() : null
  await pressAt(s, '#lgEdit', 1500)
  await page.evaluate(() => { const b = [...document.querySelectorAll('#page-logic input:not([type=checkbox])')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'lgSearch')[0]; b.setAttribute('data-wdb', '1') })
  await pressAt(s, '[data-wdb="1"]', 150); await page.keyboard.press('Control+A'); await page.keyboard.type('9h', { delay: 25 })
  const t0 = Date.now()
  if (door === 'pick149') await K.pick(s, 149); else await pressAt(s, '#roleBadge', 300)
  say('door pressed ms after last key', Date.now() - t0)
  await sleep(1500)
  const rec = { door, base142, after: await state(s), logicNow: await crew(s) }
  say('after door', J(rec.after), J(rec.logicNow)); await K.shot(s, `we-w28d-a-${door}-1-after`)
  if (door === 'badge') { await pressAt(s, '#roleBadge', 300); await sleep(1200); rec.back = await crew(s) }
  if (door === 'pick149') { await goLogic(s); rec.on149 = await crew(s); await K.shot(s, `we-w28d-a-${door}-2-149-logic`); await K.pick(s, 142); await sleep(1000); await goLogic(s); rec.on142 = await crew(s) }
  if (door === 'badge') { rec.on142 = await crew(s) }
  await K.shot(s, `we-w28d-a-${door}-3-142-logic`)
  say('REC', J(rec)); say('errs', J(s.errs))
  await K.done(s)
}
await K.closeAll()
