// w3-t15 v1: A40 - a request to 149; the waiting-request line on Merlin's, Hunter's and Saber's bells and what a tap opens
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, bellOpen, bellClose } from './w3-h.mjs'
say('w3-t15 v1')
const s = await mk({ state: load() })
const chips = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? ' on' : ' off'))))
const lines = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 130))))
async function look(tag) { await bellOpen(s); await sleep(500); say(tag, 'chips', await chips(), 'lines', await lines()); await shot(s, 't15-' + tag) }
try {
  await signOut(s).catch(() => {})
  await signIn(s, 'newbie', 'x')
  await s.page.selectOption('#accSqn', { label: '149' }); await s.page.fill('#accCs', 'Newbie'); await s.page.fill('#accIni', 'NB')
  await s.page.selectOption('#accSeat', { label: 'Pilot' })
  say('cat options:', J(await s.page.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.text))))
  await s.page.selectOption('#accCat', { index: 1 })
  await hit(s, '#accSend', 1500); await shot(s, 't15-01-request-sent')
  say('after send:', J(await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 300))))
  await as(s, 'merlin'); await look('merlin');
  const ln = s.page.locator('[data-testid="bell-list"] .bl-line', { hasText: /Newbie/ }).first()
  if (await ln.count()) { await ln.click(); await sleep(1500); say('Merlin tap: page', await curPage(s), 'bar', await barSq(s)); await shot(s, 't15-merlin-tap') }
  await as(s, 'ad2'); await look('hunter');
  const l2 = s.page.locator('[data-testid="bell-list"] .bl-line', { hasText: /Newbie/ }).first()
  if (await l2.count()) { await l2.click(); await sleep(1500); say('Hunter tap: page', await curPage(s), 'bar', await barSq(s)); await shot(s, 't15-hunter-tap') }
  await as(s, 'ad'); await look('saber-149off'); await bellClose(s)
  const c149 = s.page.locator('[data-testid="bell-show"] button', { hasText: '149' }).first()
  await bellOpen(s); await c149.click(); await sleep(600); await look('saber-149on')
  const l3 = s.page.locator('[data-testid="bell-list"] .bl-line', { hasText: /Newbie/ }).first()
  if (await l3.count()) { await l3.click(); await sleep(1500); say('Saber tap: page', await curPage(s), 'bar', await barSq(s)); await shot(s, 't15-saber-tap') }
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't15-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
