// g1-n v1: F5 / A24 Hunter makes published Mon 13 Jul a public holiday on 149; who is told; 142 untouched
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, pick, go, hit, W, row, waitNote, bellLines } from './g1-lib.mjs'
import { saveWorld } from './g1-util.mjs'
say('g1-n v1')
const s = await mk({ state: W('g1') })
const obs = (id, what) => row(id, 'OBS', what, [])
const win = () => s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, [data-testid*=oil]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 900)).join(' || '))
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'leavewar'); await sleep(1800)
  await hit(s, vis(s, 'button[title^="Settings"]').first(), 800)
  await hit(s, vis(s, 'button').filter({ hasText: /^Events…/ }).first(), 900)
  await hit(s, '[data-testid="events-add"]', 900); await hit(s, '[data-testid="event-quick-0"]', 500)
  for (let i = 0; i < 6 && !(await vis(s, '[data-testid="event-day-2026-07-13"]').count()); i++) await hit(s, '[data-testid="event-prev"]', 350)
  await hit(s, '[data-testid="event-day-2026-07-13"]', 500); await shot(s, 'n-form'); obs('F5.form', J({ win: await win() }))
  await hit(s, '[data-testid="event-apply"]', 1200); await shot(s, 'n-after-save')
  obs('F5.after-save', J({ note: await waitNote(s, 2000), win: await win() }))
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'n-error').catch(() => {}) } finally { try { await s.page.keyboard.press('Escape'); await signOut(s); await saveWorld(s) } catch (e) { say('save failed', e.message.split(String.fromCharCode(10))[0]) } await done(s); await closeAll() }
