// w2-f13b v1 - F13: Ranger files commitments; Hunter moves one "→ Unavail" on Edit Schedule; Ranger then opens it: what is locked, what is his
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, press, noteNow } from './w2-lib.mjs'
say('w2-f13b v1')
const s = await mk({ phone: false })
async function openInputs() { await go(s, 'inputs'); await sleep(900); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 700) }
async function fileInput({ type, rmk, d1 }) {
  await hit(s, '#inNew', 900)
  await s.page.selectOption('#inpEditType', { label: type })
  await s.page.fill('#inpEditRmk', rmk)
  await s.page.mouse.move(300, 600); await sleep(300)
  await vis(s, '#inpEdCal button').filter({ hasText: new RegExp('^' + d1 + '$') }).first().click({ force: true }); await sleep(400)
  await hit(s, '#inpEditSave', 900)
  if (await vis(s, '[data-testid=docconf-nodoc]').count()) await hit(s, '[data-testid=docconf-nodoc]', 900)
  say('  filed', type, rmk, 'note', await noteNow(s), 'window open', !!(await vis(s, '#inpEditSave').count()))
}
const winRead = async () => ({
  text: await s.page.evaluate(() => { const w = document.querySelector('.inpedwin'); return w ? w.innerText.replace(/\s+/g, ' ').slice(0, 500) : '(no window)' }),
  ctl: await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin input, .inpedwin select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.tagName[0] + '#' + (e.id || e.dataset.testid || '') + '|' + (e.textContent || e.value || '').trim().slice(0, 18) + (e.disabled || e.readOnly ? '|OFF' : '')).filter(x => !/inpEdCal/.test(x)).join(' ; ')),
})
await signIn(s, 'us'); await openInputs()
for (const [type, rmk, d1] of [['Appointment', 'RG-APPT', '14'], ['Personal', 'RG-PERS', '15'], ['Duty', 'RG-DUTY', '16'], ['Training', 'RG-TRAIN', '17']]) await fileInput({ type, rmk, d1 })
await shot(s, 'f13b-ranger-filed')
await signOut(s)
await signIn(s, 'ad2'); await go(s, 'editsched'); await sleep(1500)
say('ACCB', J(await s.page.evaluate(() => [...document.querySelectorAll('button.accb')].map(b => b.dataset.acc + '|' + b.textContent + '|' + (b.getBoundingClientRect().width > 1)))))
await shot(s, 'f13b-editsched')
// find the personal-inputs panel opener
say('PANEL openers', J(await s.page.evaluate(() => [...document.querySelectorAll('button,summary,[role=button]')].filter(b => b.getBoundingClientRect().width > 1 && /input|personal|ground|unavail|\bpl\b/i.test(b.textContent + b.id + b.title)).slice(0, 25).map(b => b.id + '|' + b.className.toString().slice(0, 20) + '|' + b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)))))
const nb = vis(s, 'button').filter({ hasText: /new/ })
say('NEW badges', await nb.count(), J(await nb.allTextContents()))
await hit(s, nb.first(), 900); await shot(s, 'f13b-newpanel')
say('ACCB after', J(await s.page.evaluate(() => [...document.querySelectorAll('button.accb')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.acc + '|' + b.textContent))))
say('PANEL text', await s.page.evaluate(() => [...document.querySelectorAll('.accs')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.closest('div,li')?.parentElement?.innerText.replace(/\s+/g, ' ').slice(0, 400)).join(' || ')))
await done(s); await closeAll()
