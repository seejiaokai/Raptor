// w1-a6 v1: A22 Osprey's LL is on 14 Jul only (the tap moved it); a mouse drag 13->14 in the edit calendar makes it 13-14
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-a6 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 700)))
try {
  await signIn(s, 'osprey'); await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  await hit(s, vis(s, '[aria-label^="Tue 14 Jul"]').first(), 900)
  await hit(s, '.inputsday .icard', 900)
  const a = vis(s, '.inpedwin button').filter({ hasText: /^13$/ }).last(), b = vis(s, '.inpedwin button').filter({ hasText: /^14$/ }).first()
  const ba = await a.boundingBox(), bb = await b.boundingBox()
  await s.page.mouse.move(ba.x + ba.width / 2, ba.y + ba.height / 2); await s.page.mouse.down()
  await s.page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 6 }); await s.page.mouse.up(); await sleep(500)
  await shot(s, 'a6-drag'); say('after drag', J(await wins()))
  const sv = vis(s, '.inpedwin button').filter({ hasText: /^Save$/ }).first()
  await hit(s, sv, 1200); say('note', await waitNote(s, 2000)); await shot(s, 'a6-saved')
  say('wins', J(await wins()))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a6-error').catch(() => {}) } finally { await done(s); await closeAll() }
