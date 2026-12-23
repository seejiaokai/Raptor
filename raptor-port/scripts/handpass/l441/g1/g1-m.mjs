// g1-m v1: Hunter on 149's Leave War: Settings -> Events…: dump the window
import { mk, done, closeAll, signIn, vis, sleep, say, J, shot, pick, go, hit, W, row } from './g1-lib.mjs'
say('g1-m v1')
const s = await mk({ state: W('g1') })
const obs = (id, what) => row(id, 'OBS', what, [])
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'leavewar'); await sleep(1800)
  await hit(s, vis(s, 'button[title^="Settings"]').first(), 800)
  await hit(s, vis(s, 'button').filter({ hasText: /^Events…/ }).first(), 900); await shot(s, 'm-events')
  await hit(s, vis(s, '[data-testid="events-add"]').first(), 900); await shot(s, 'm-events-add')
  obs('events', J(await s.page.evaluate(() => ({ txt: [...document.querySelectorAll('[role=dialog], .modal')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 1200)).join(' || '), ctl: [...document.querySelectorAll('[role=dialog] input, [role=dialog] select, [role=dialog] button, .modal input, .modal select, .modal button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + (b.id || '') + '|' + (b.dataset.testid || '') + '|' + (b.value || '').toString().slice(0, 15) + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25)).slice(0, 60) }))))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'm-error').catch(() => {}) } finally { await done(s); await closeAll() }
