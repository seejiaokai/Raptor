// w1-b7 v1: A26 Ace opens the shared Duty on Sat 18 Jul (calendar, then List), reads the window and its controls
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-b7 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 900)))
try {
  await signIn(s, 'ace1', 'x'); await go(s, 'inputs'); await sleep(1200)
  say('filter', await s.page.evaluate(() => document.querySelector('#inFPerson')?.selectedOptions[0]?.textContent))
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  await shot(s, 'b7-ace-month')
  await hit(s, vis(s, '[aria-label^="Sat 18 Jul"]').first(), 900); say('day', J(await wins()))
  await hit(s, '.inputsday .icard', 900); await shot(s, 'b7-ace-open'); say('open', J(await wins()))
  say('ctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin input, .inpedwin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.value || '').trim().slice(0, 25) + (b.disabled ? '|DIS' : '') + (b.getAttribute('aria-label') ? '|' + b.getAttribute('aria-label') : '')).filter(x => !/^BUTTON#\|\d+\|/.test(x)))))
  say('ro', J(await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin *')].filter(e => /take|out|only|read|can/i.test(e.className + ' ' + (e.children.length ? '' : e.textContent))).map(e => e.className + '|' + e.textContent.trim().slice(0, 100)).slice(0, 15))))
  say('errs', J(s.errs))
  await saveWorld(s).catch(() => {})
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'b7-error').catch(() => {}) } finally { await done(s); await closeAll() }
