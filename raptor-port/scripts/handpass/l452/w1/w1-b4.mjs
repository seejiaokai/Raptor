// w1-b4 v1: A26 Ranger files Sat 18 Jul Duty for himself and Ace (Several people)
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-b4 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role=dialog], .modal')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 1200)))
try {
  await signIn(s, 'ranger'); await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  await hit(s, vis(s, '[aria-label^="Sat 18 Jul"]').first(), 900)
  await hit(s, '#icPopAdd', 900)
  await s.page.selectOption('#inpEditType', 'Duty'); await sleep(300)
  await s.page.selectOption('#inpEditPerson', { label: 'Ranger' }); await sleep(300)
  await hit(s, vis(s, '.inpedwin button').filter({ hasText: /^Several people$/ }).first(), 700)
  await shot(s, 'b4-several'); say('several', J(await wins()))
  say('ctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin input, .inpedwin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.value || '').trim().slice(0, 20) + (b.getAttribute('aria-label') ? '|' + b.getAttribute('aria-label') : '')).filter(x => !/^BUTTON#\|\d+\|/.test(x)))))
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'b4-error').catch(() => {}) } finally { await done(s); await closeAll() }
