// w1-c3 v1: F16 Hunter (Plan of 149) opens 149's bidding for 21-31 Dec 2026
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, pick, barSq } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-c3 v1')
const s = await mk({ state: W('w1') })
const dlg = () => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="open-dates"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 500)))
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'leavewar'); await sleep(1800)
  await hit(s, '[data-testid="open-chip"]', 800); await hit(s, '[data-testid="od-more"]', 800)
  for (let i = 0; i < 9; i++) await hit(s, '[data-testid="od-new-next"]', 250)
  await hit(s, '[data-testid="od-new-day-2026-12-21"]', 500); await hit(s, '[data-testid="od-new-day-2026-12-31"]', 800)
  await shot(s, 'c3-picked'); say('picked', J(await dlg()))
  say('btns', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="open-dates"] button')].filter(b => b.getBoundingClientRect().width > 1 && !/od-new-day/.test(b.dataset.testid || '')).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 25)))))
  await hit(s, '[data-testid="od-apply"]', 1200); say('note', await waitNote(s, 2000)); await shot(s, 'c3-applied'); say('chip', await s.page.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent))
  if (await vis(s, '[data-testid="open-dates-close"]').count()) await hit(s, '[data-testid="open-dates-close"]', 500)
  await s.page.mouse.click(700, 500).catch(() => {}); await sleep(400); await shot(s, 'c3-closed')
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'c3-error').catch(() => {}) } finally { await done(s); await closeAll() }
