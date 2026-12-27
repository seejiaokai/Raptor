// w1-a4 v1: A22 Osprey extends the late LL (13 Jul) to 14 Jul and saves
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-a4 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 900)))
try {
  await signIn(s, 'osprey'); await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  await hit(s, vis(s, '[aria-label^="Mon 13 Jul"]').first(), 900)
  await hit(s, '.inputsday .icard', 900)
  await hit(s, vis(s, '.inpedwin [aria-label="Tue 14 Jul 2026"]').first(), 600)
  await shot(s, 'a4-extend-pick'); say('after pick', J(await wins()))
  const sv = vis(s, '.inpedwin button').filter({ hasText: /^Save$/ }).first()
  await hit(s, sv, 1200); say('note', await waitNote(s, 2000)); await shot(s, 'a4-saved')
  say('wins', J(await wins()))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a4-error').catch(() => {}) } finally { await done(s); await closeAll() }
