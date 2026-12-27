// w1-a7 v1: A22 Osprey deletes the moved LL (14 Jul), then drags 13->14 on the month and files LL for both days (late)
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-a7 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 700)))
try {
  await signIn(s, 'osprey'); await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  await hit(s, vis(s, '[aria-label^="Tue 14 Jul"]').first(), 900)
  await hit(s, '.inputsday .icard', 900)
  await hit(s, vis(s, '.inpedwin button').filter({ hasText: /^Delete$/ }).first(), 900); await shot(s, 'a7-delete1'); say('after del1', J(await wins()))
  const again = vis(s, 'button').filter({ hasText: /^(Delete|Yes|Confirm)/ })
  say('confirm btns', J(await again.allTextContents()))
  if (await vis(s, '.inpedwin').count()) { await hit(s, again.last(), 1000) }
  say('after del', J(await wins()))
  await s.page.keyboard.press('Escape')
  for (const w of await vis(s, '.floatwin .win-x').all()) await w.click().catch(() => {})
  await sleep(500)
  const c13 = vis(s, '[aria-label^="Mon 13 Jul"]').first(), c14 = vis(s, '[aria-label^="Tue 14 Jul"]').first()
  const ba = await c13.boundingBox(), bb = await c14.boundingBox()
  await s.page.mouse.move(ba.x + 40, ba.y + 60); await s.page.mouse.down()
  await s.page.mouse.move(bb.x + 40, bb.y + 60, { steps: 8 }); await s.page.mouse.up(); await sleep(900)
  await shot(s, 'a7-dragged'); say('after month drag', J(await wins()))
  await signOut(s).catch(() => {}); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a7-error').catch(() => {}) } finally { await done(s); await closeAll() }
