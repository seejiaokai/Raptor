import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas } from './we-common.mjs'
const J = JSON.stringify
const CASES = (process.env.CASES || 'a:pick,b:pick,b:badge,d:pick,d:badge').split(',')
const peopleCount = s => s.page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.trim())
const addForm = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin input, #page-admin select')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'accFind').map(b => (b.id || b.name || b.tagName) + '=' + b.value + (b.tagName === 'SELECT' ? '[' + [...b.options].map(o => o.value).join('/') + ']' : '')))
async function openRanger(s) { const sel = await K.rowSel(s, 'Ranger'); await K.bringAndPress(s, sel, 800); return K.openRowInfo(s) }
for (const c of CASES) {
  const [k, door] = c.split(':')
  const s = await K.open('base'); const { page } = s
  await K.signIn(s, 'ad')
  say(`=== W26 (${k}) door ${door}`)
  await K.users(s)
  const rec = { k, door, before: await peopleCount(s) }
  if (k === 'a' || k === 'b') {
    rec.row = await openRanger(s); say('row', J(rec.row))
    if (k === 'b') {
      const f = await addForm(s); say('row boxes', J(f))
      // role: press an unpressed access button (the row's own control)
      const tgt = await page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const bb = [...ed.querySelectorAll('button[aria-pressed="false"]')].filter(b => b.getBoundingClientRect().width > 1)[0]; if (!bb) return null; bb.setAttribute('data-we', 'chg'); return bb.closest('[aria-label]')?.getAttribute('aria-label') + ':' + bb.textContent.trim() }); say('change', tgt)
      await K.bringAndPress(s, 'button[data-we="chg"]', 600)
      rec.rowChanged = (await K.openRowInfo(s) || {}).pressed
    }
  }
  if (k === 'd') {
    await pressAt(s, '#accAddOpen', 800)
    say('add form', J(await addForm(s)))
    await K.shot(s, `we-w26d-${k}-${door}-0-form`)
    await page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin input')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'accFind' && b.type !== 'checkbox' && b.type !== 'radio')[0]; b.setAttribute('data-we', 'cs') })
    await pressAt(s, '[data-we="cs"]', 200); await page.keyboard.type('WeTest', { delay: 30 })
    rec.formTyped = await addForm(s)
  }
  await K.shot(s, `we-w26d-${k}-${door}-1-open`)
  say('open', J(await state(s)), J(rec.rowChanged || rec.formTyped || null))
  if (door === 'pick') { await K.pick(s, 149) } else { await pressAt(s, '#roleBadge', 300) }
  await sleep(1500)
  let st = await state(s)
  const bad = door === 'pick' ? !st.unit.startsWith('149') : (await page.evaluate(() => document.querySelector('#roleBadge')?.textContent.trim())) === 'Hunter · Admin'
  say('after door', J(st)); await K.shot(s, `we-w26d-${k}-${door}-2-after`)
  rec.after = st
  if (bad) { say('first press did not go; pressing again'); rec.firstPressOnlyClosed = true; if (door === 'pick') await K.pick(s, 149); else await pressAt(s, '#roleBadge', 300); await sleep(1500); st = await state(s); rec.after2 = st; say('after 2nd', J(st)); await K.shot(s, `we-w26d-${k}-${door}-2b-after2`) }
  // where 149's users stands
  if (door === 'pick') {
    rec.on149 = await page.evaluate(() => ({ lit: [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].map(b => b.textContent.trim()), scrollY: Math.round(scrollY), find: document.getElementById('accFind')?.value, anyRowOpen: !![...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1), addForm: !![...document.querySelectorAll('#accAddForm,#page-admin .acc-add')].find(e => e.getBoundingClientRect().height > 1) }))
    say('149 users', J(rec.on149))
  }
  // back on 142, verify
  if (door === 'badge') { await pressAt(s, '#roleBadge', 300); await sleep(1000) }
  await K.pick(s, 142); await sleep(1200)
  await K.go(s, 'admin'); await K.users(s)
  rec.after142 = await peopleCount(s)
  rec.has = await pageHas(s, 'WeTest')
  if (k !== 'd') { rec.row142 = await openRanger(s); rec.row142pressed = (rec.row142 || {}).pressed }
  if (k === 'd') { await pressAt(s, '#accAddOpen', 800); rec.formAgain = await addForm(s) }
  await K.shot(s, `we-w26d-${k}-${door}-3-142`)
  say('REC', J(rec))
  say('errs', J(s.errs))
  await K.done(s)
}
await K.closeAll()
