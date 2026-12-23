// w1-e1 v1: A24 set-up: Osprey and Kestrel each file a Duty on Wed 15 Jul (a working day); Kestrel then makes 15 Jul a public holiday on 149 and the OIL list opens
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-e1 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role=dialog]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 900)))
const fileDuty = async (who) => {
  await signIn(s, who); await go(s, 'inputs'); await sleep(1000)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 250)
  await hit(s, vis(s, '[aria-label^="Wed 15 Jul"]').first(), 800); await hit(s, '#icPopAdd', 800)
  await s.page.selectOption('#inpEditType', 'Duty'); await sleep(300)
  await hit(s, vis(s, '.inpedwin button').filter({ hasText: /^Add$/ }).first(), 1000)
  const nd = vis(s, 'button').filter({ hasText: /^(No document|No OIL)$/ }).first(); if (await nd.count()) await hit(s, nd, 800)
  await shot(s, 'e1-filed-' + who); say('filed ' + who, J(await wins()))
  for (const w of await vis(s, '.floatwin .win-x').all()) await w.click().catch(() => {})
  await signOut(s)
}
try {
  await fileDuty('osprey'); await fileDuty('kestrel')
  await signIn(s, 'kestrel'); await go(s, 'leavewar'); await sleep(1800)
  await hit(s, vis(s, '[data-testid="settings-open"]').first(), 800)
  await hit(s, vis(s, 'button').filter({ hasText: /^Events…/ }).first(), 900)
  await hit(s, '[data-testid="events-add"]', 900); await hit(s, '[data-testid="event-quick-0"]', 500)
  for (let i = 0; i < 6 && !(await vis(s, '[data-testid="event-day-2026-07-15"]').count()); i++) await hit(s, '[data-testid="event-prev"]', 350)
  await hit(s, '[data-testid="event-day-2026-07-15"]', 500); await shot(s, 'e1-event-form'); say('form', J(await wins()))
  await hit(s, '[data-testid="event-apply"]', 1500); await shot(s, 'e1-after-apply'); say('after apply', J(await wins()))
  say('ctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog] button, .floatwin button, [data-testid*=oil] button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 30)).slice(0, 30))))
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'e1-error').catch(() => {}) } finally { await done(s); await closeAll() }
