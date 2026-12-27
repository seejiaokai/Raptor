// w3-t2 v1: A40 - Ranger marks another student's event (Student B, ST-01), flex gear, chart detail
import { mk, done, closeAll, signIn, signOut, go, vis, sleep, say, J, shot, hit, noteNow, curPage, save } from './w3-h.mjs'
say('w3-t2 v1')
const s = await mk({})
try {
  await signIn(s, 'us'); await go(s, 'tracker'); await sleep(2000)
  say('student chips:', J(await s.page.evaluate(() => [...document.querySelectorAll('#studentChips [id], .stu-chip, [data-sid]')].slice(0, 10).map(e => (e.id || e.dataset.sid) + '|' + e.textContent.trim().slice(0, 20)))))
  say('selects', J(await s.page.evaluate(() => [...document.querySelectorAll('select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + [...e.options].map(o => o.text).join(',')))))
  await s.page.locator('select').filter({ hasText: 'STUDENT B' }).first().selectOption({ label: 'STUDENT B' }); await sleep(700)
  await shot(s, 't2-01-student-b')
  const nodes = await s.page.evaluate(() => [...document.querySelectorAll('[data-id], .node, g.node')].slice(0, 6).map(e => e.tagName + '|' + (e.dataset.id || e.id) + '|' + e.textContent.trim().slice(0, 12)))
  say('nodes:', J(nodes))
  await s.page.locator('g[data-id="ACG-01"]').first().click({ force: true }); await sleep(900)
  await shot(s, 't2-02-node-open')
  say('modal:', J(await s.page.evaluate(() => [...document.querySelectorAll('.modal, #evModal, [role=dialog]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 400)))))
  say('buttons:', J(await s.page.evaluate(() => [...document.querySelectorAll('.modal button, [role=dialog] button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 25)))))
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't2-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
