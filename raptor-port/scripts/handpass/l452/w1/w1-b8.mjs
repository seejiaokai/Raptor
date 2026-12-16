// w1-b8 v1: A26 Hunter (142 admin) opens the shared Duty, adds Anvil in its window and saves; Ranger reads it again
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-b8 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role=dialog]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(-420)))
const openDay = async () => { await go(s, 'inputs'); await sleep(1000); for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300); await hit(s, vis(s, '[aria-label^="Sat 18 Jul"]').first(), 900); await hit(s, '.inputsday .icard', 900) }
const ro = () => s.page.evaluate(() => [...document.querySelectorAll('.inpedwin .inped-ro, .inpedwin .abtn')].map(e => e.textContent.trim().slice(0, 140)))
try {
  await signIn(s, 'hunter'); await openDay(); await shot(s, 'b8-hunter-open'); say('hunter ro', J(await ro()))
  await s.page.selectOption('#inFPerson', { label: 'Everyone' }).catch(() => {})
  await hit(s, vis(s, '.inpedwin button[aria-label="Anvil"]').first(), 500)
  say('picked', J(await vis(s, '.inpedwin').first().innerText().then(t => t.match(/\d+ picked/)?.[0])))
  await shot(s, 'b8-anvil-added')
  const sv = vis(s, '.inpedwin button').filter({ hasText: /^Save$/ }).first(); say('save btn n', await sv.count())
  await hit(s, sv, 1200); say('after save', J(await wins())); await shot(s, 'b8-after-save')
  await signOut(s)
  await signIn(s, 'ranger'); await openDay(); await shot(s, 'b8-ranger-open'); say('ranger ro', J(await ro())); say('ranger win', J(await wins()))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'b8-error').catch(() => {}) } finally { await done(s); await closeAll() }
