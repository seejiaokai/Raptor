// w3-t12 v1: A40 - the bell choices: Saber, Hunter, Merlin; chips, lines, marks, what a tap opens
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, bellOpen, bellClose, bell } from './w3-h.mjs'
say('w3-t12 v1')
const s = await mk({ state: load() })
const chips = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? ' on' : ' off'))))
const lines = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 130) + (l.classList.contains('unread') ? ' [unread]' : ''))))
async function look(tag) { await bellOpen(s); await sleep(500); say(tag, 'chips', await chips(), 'lines', await lines()); await shot(s, 't12-' + tag); }
try {
  await signIn(s, 'ad'); await look('saber-142')
  const c149 = s.page.locator('[data-testid="bell-show"] button', { hasText: '149' }).first()
  if (await c149.count()) { await c149.click(); await sleep(700); await look('saber-149-on'); await c149.click(); await sleep(500) }
  await bellClose(s)
  await as(s, 'ad2'); await look('hunter'); await bellClose(s)
  await as(s, 'merlin'); await look('merlin'); await bellClose(s)
  say('help page for Hunter:')
  await as(s, 'ad2'); await go(s, 'help'); await sleep(1200); await shot(s, 't12-help-hunter')
  say('help ids:', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-help [id], #page-help textarea, #page-help button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + (e.textContent || '').trim().slice(0, 30)).slice(0, 25))))
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't12-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
