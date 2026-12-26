// w1-b3 v1: A26: Hunter turns on "Members may file duties for others" in the Inputs gear; Ranger then files a Sat 18 Jul Duty for himself and Ace
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-b3 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 900)))
try {
  await signIn(s, 'hunter'); await go(s, 'inputs'); await sleep(1200)
  await hit(s, '#inGear', 800); await shot(s, 'b3-gear')
  const cb = vis(s, '[data-testid="iset-memberfile"]').first()
  say('switch before', await cb.isChecked())
  if (!(await cb.isChecked())) await hit(s, cb, 400)
  say('switch now', await cb.isChecked())
  const sv = vis(s, 'button').filter({ hasText: /^Save$/ }).first(); await hit(s, sv, 1000); say('note', await waitNote(s, 2000))
  await shot(s, 'b3-gear-saved')
  await signOut(s)
  await signIn(s, 'ranger'); await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300)
  await hit(s, vis(s, '[aria-label^="Sat 18 Jul"]').first(), 900)
  await hit(s, '#icPopAdd', 900)
  await s.page.selectOption('#inpEditType', 'Duty'); await sleep(400)
  await shot(s, 'b3-ranger-form'); say('form', J(await wins()))
  say('formctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin input, .inpedwin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.value || '').trim().slice(0, 20) + (b.getAttribute('aria-label') ? '|' + b.getAttribute('aria-label') : '')).filter(x => !/^BUTTON#\|\d+\|/.test(x)))))
  say('errs', J(s.errs))
  await saveWorld(s).catch(() => {})
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'b3-error').catch(() => {}) } finally { await done(s); await closeAll() }
