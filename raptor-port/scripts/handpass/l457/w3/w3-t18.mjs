// w3-t18 v1: A40 - Saber presses the bell once with a request waiting on 149 (149 shown / hidden)
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, curPage, load, barSq } from './w3-h.mjs'
say('w3-t18 v1')
const s = await mk({ state: load() })
try {
  await signIn(s, 'ad'); await pick(s, '149'); await sleep(2500)
  await s.page.locator('#notifyBell').click(); await sleep(1000)
  say('bell panel:', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"], [data-testid="bell-empty"], [data-testid="bell-show"]')].map(e => e.dataset.testid + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 300)))))
  await shot(s, 't18-saber-bell-once')
  const c = s.page.locator('[data-testid="bell-show"] button', { hasText: '149' }).first()
  if (await c.count()) { await c.click(); await sleep(700); say('149 on:', J(await s.page.evaluate(() => document.querySelector('[data-testid="bell-list"]')?.innerText.replace(/\s+/g, ' ').slice(0, 500)))); await shot(s, 't18-saber-149on') }
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't18-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
