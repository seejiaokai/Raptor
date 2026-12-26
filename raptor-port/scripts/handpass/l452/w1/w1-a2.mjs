// w1-a2 v1: A22 Osprey (149 member) files LL for published Mon 13 Jul, then opens it to extend
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-a2 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 900)))
try {
  await signIn(s, 'osprey'); await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  await hit(s, vis(s, '[aria-label^="Mon 13 Jul"]').first(), 900)
  await hit(s, '#icPopAdd', 900)
  await s.page.selectOption('#inpEditType', 'LL'); await sleep(400)
  await shot(s, 'a2-form-LL')
  say('form', J(await wins()))
  say('formctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin input, .inpedwin textarea, .inpedwin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.placeholder || b.value || '').trim().slice(0, 20)))))
  const add = vis(s, '.inpedwin button').filter({ hasText: /^Add$/ }).first()
  await hit(s, add, 900); await shot(s, 'a2-nodoc')
  const nd = vis(s, 'button').filter({ hasText: /^No document$/ }).first()
  if (await nd.count()) await hit(s, nd, 1200)
  say('note', await waitNote(s, 2000)); await shot(s, 'a2-added')
  say('wins', J(await wins()))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a2-error').catch(() => {}) } finally { await done(s); await closeAll() }
