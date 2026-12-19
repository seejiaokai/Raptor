// w3-t14 v1: A40 - Saber's bell with 149 off after the Help reports; a person asks for access to 149 (waiting-request line) and its tap
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, bellOpen, bellClose } from './w3-h.mjs'
say('w3-t14 v1')
const s = await mk({ state: load() })
const chips = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? ' on' : ' off'))))
const lines = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 130))))
async function look(tag) { await bellOpen(s); await sleep(500); say(tag, 'chips', await chips(), 'lines', await lines()); await shot(s, 't14-' + tag) }
try {
  await signIn(s, 'ad'); await look('saber-149-off'); await bellClose(s)
  // an unknown sign-in asks for access
  await signOut(s)
  await s.page.fill('#luser', 'newbie'); await s.page.fill('#lpass', 'x'); await hit(s, '#loginForm button[type=submit]', 1500)
  await shot(s, 't14-01-request-card')
  say('card text:', J(await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 500))))
  say('card ctrls:', J(await s.page.evaluate(() => [...document.querySelectorAll('#accForm input, #accForm select, #accForm button, #accessWaiting button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + (e.tagName) + '|' + (e.textContent || e.placeholder || '').trim().slice(0, 30)))))
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't14-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
