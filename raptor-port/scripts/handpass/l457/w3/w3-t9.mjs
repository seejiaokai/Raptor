// w3-t9 v1: A40 - Ranger (142 member): mark Student B's ACG-01 DCO, edit details, flex gear; Hunter and Saber then read the mark
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge } from './w3-h.mjs'
say('w3-t9 v1')
const s = await mk({ state: load() })
const pop = async () => J(await s.page.evaluate(() => { const p = document.getElementById('pop'); return p && p.getBoundingClientRect().width > 1 ? p.innerText.replace(/\s+/g, ' ').slice(0, 420) : null }))
const modal = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('.modal')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 500))))
async function openNode(id, crew) {
  if (crew) await s.page.locator('select#activeSel').selectOption({ label: crew }); await sleep(600)
  await s.page.locator(`g[data-id="${id}"]`).first().click({ force: true }); await sleep(800)
}
try {
  await signIn(s, 'us'); await go(s, 'tracker'); await sleep(1800)
  await openNode('ACG-01', 'STUDENT B')
  say('pop before:', await pop())
  await s.page.getByRole('button', { name: 'DCO', exact: true }).click(); await sleep(900)
  say('pop after DCO:', await pop(), 'note', await noteNow(s))
  await shot(s, 't9-01-marked-dco')
  say('saved pill:', await s.page.evaluate(() => document.body.innerText.match(/(saved|Saving…|Saving\.\.\.)/i)?.[0]))
  // edit details
  await openNode('ACG-02')
  await hit(s, '#popEditInfo', 800); await shot(s, 't9-02-edit-details')
  say('details modal:', await modal())
  say('inputs:', J(await s.page.evaluate(() => [...document.querySelectorAll('.modal input, .modal textarea')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.value.slice(0, 25)))))
  say('buttons:', J(await s.page.evaluate(() => [...document.querySelectorAll('.modal button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 20)))))
  await s.page.keyboard.press('Escape'); await sleep(400)
  // flex gear
  await hit(s, '#flexBtn', 800); await shot(s, 't9-03-flex')
  say('flex:', await modal(), J(await s.page.evaluate(() => [...document.querySelectorAll('#flexPanel input, #flexPanel select, .flex input')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + (e.disabled ? 'off' : 'on')))))
  await s.page.keyboard.press('Escape'); await sleep(400)
  await save(s)
  // Hunter reads the mark
  await as(s, 'ad2'); await go(s, 'tracker'); await sleep(1500)
  await openNode('ACG-01', 'STUDENT B')
  say('Hunter sees:', await pop()); await shot(s, 't9-04-hunter-sees-mark')
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't9-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
