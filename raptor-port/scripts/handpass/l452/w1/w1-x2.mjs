// w1-x2 v2: explore Osprey's Inputs: go to July 2026, open a day, see the add form
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
say('w1-x2 v2')
const s = await mk({ state: W('w1') })
try {
  await signIn(s, 'osprey'); await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  say('month', await s.page.evaluate(() => document.querySelector('#ic-mon')?.textContent))
  await shot(s, 'x2-july')
  await hit(s, vis(s, '[aria-label^="Mon 13 Jul"]').first(), 900); await shot(s, 'x2-day')
  await hit(s, '#icPopAdd', 900); await shot(s, 'x2-add')
  say('dialogs', J(await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, .in-win, [class*=window]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 1500)))))
  say('ctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('button, select, input, textarea')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.placeholder || '').trim().slice(0, 25)).slice(0, 200))))
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'x2-error').catch(() => {}) } finally { await done(s); await closeAll() }
