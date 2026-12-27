// w3-t13 v1: A40 - a 149 posting line reaches Hunter (Plan) and Merlin; Hunter's tap, his read does not clear Merlin's; Help reports
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, bellOpen, bellClose, lw, openPost } from './w3-h.mjs'
say('w3-t13 v1')
const s = await mk({ state: load() })
const chips = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? ' on' : ' off'))))
const lines = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 130) + (l.className.match(/unread|new/) ? ' [unread]' : ''))))
async function look(tag) { await bellOpen(s); await sleep(500); say(tag, 'chips', await chips(), 'lines', await lines()); await shot(s, 't13-' + tag) }
try {
  await signIn(s, 'ad'); await pick(s, '149'); await lw(s)
  await openPost(s, 'rav9', '2026-12-17')
  await hit(s, '[data-testid="po-confirm"]', 1500); say('Raven posted out from today; note', await noteNow(s))
  await as(s, 'ad2'); await look('hunter-after-raven')
  const ln = s.page.locator('[data-testid="bell-list"] .bl-line', { hasText: 'Raven' }).first()
  say('Raven line count', await ln.count())
  if (await ln.count()) { await ln.click(); await sleep(1500); say('after tap: page', await curPage(s), 'bar', await barSq(s)); await shot(s, 't13-hunter-tap-result') }
  await bellOpen(s); const mk_ = s.page.locator('[data-testid="bell-markall"]'); if (await mk_.count()) { await mk_.click(); await sleep(700) }
  await look('hunter-after-markall'); await bellClose(s)
  await as(s, 'merlin'); await look('merlin-after-hunter-read'); await bellClose(s)
  // Help reports
  await as(s, 'ad2'); await go(s, 'help'); await sleep(1000)
  await s.page.fill('#bugText', 'Practice report from Hunter (walk w3)'); await hit(s, '#bugSend', 1200)
  say('Hunter sent: note', await noteNow(s)); await shot(s, 't13-help-hunter-sent')
  say('Hunter Help text:', J(await s.page.evaluate(() => document.getElementById('page-help')?.innerText.replace(/\s+/g, ' ').slice(-500))))
  await as(s, 'merlin'); await go(s, 'help'); await sleep(1000)
  await s.page.fill('#bugText', 'Practice report from Merlin (walk w3)'); await hit(s, '#bugSend', 1200)
  say('Merlin Help text:', J(await s.page.evaluate(() => document.getElementById('page-help')?.innerText.replace(/\s+/g, ' ').slice(-500))))
  await shot(s, 't13-help-merlin')
  await as(s, 'ad'); await go(s, 'help'); await sleep(1000)
  say('Saber Help text:', J(await s.page.evaluate(() => document.getElementById('page-help')?.innerText.replace(/\s+/g, ' ').slice(-700))))
  await shot(s, 't13-help-saber')
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't13-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
