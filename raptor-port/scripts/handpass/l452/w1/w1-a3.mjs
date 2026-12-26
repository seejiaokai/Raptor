// w1-a3 v1: A22 Osprey opens his late LL on Mon 13 Jul and extends its end to 14 Jul
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-a3 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 900)))
try {
  await signIn(s, 'osprey'); await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  await hit(s, vis(s, '[aria-label^="Mon 13 Jul"]').first(), 900)
  await shot(s, 'a3-day'); say('day', J(await wins()))
  say('dayctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('.inputsday *')].filter(b => b.getBoundingClientRect().width > 1 && (b.tagName === 'BUTTON' || b.onclick || b.dataset.iid || /row|card|item/.test(b.className))).map(b => b.tagName + '.' + b.className + '#' + b.id + '|' + (b.textContent || '').trim().slice(0, 30)).slice(0, 30))))
  await hit(s, '.inputsday .icard', 900); await shot(s, 'a3-open'); say('open', J(await wins()))
  say('ctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin input, .inpedwin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.value || '').trim().slice(0, 20) + (b.getAttribute('aria-label') ? '|' + b.getAttribute('aria-label') : '')).slice(0, 25))))
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a3-error').catch(() => {}) } finally { await done(s); await closeAll() }
