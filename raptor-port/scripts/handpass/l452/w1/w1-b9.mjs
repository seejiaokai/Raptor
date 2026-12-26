// w1-b9 v1: A26 Ace takes himself out; Ranger/Hunter read the entry; Kestrel (149) sees nothing on 18 Jul
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-b9 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role=dialog]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(-300)))
const toMonth = async () => { await go(s, 'inputs'); await sleep(1000); for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 300) }
const cell18 = () => s.page.evaluate(() => { const c = [...document.querySelectorAll('[aria-label^="Sat 18 Jul"]')].find(e => e.getBoundingClientRect().width > 1); return c ? c.getAttribute('aria-label') + ' :: ' + c.textContent.replace(/\s+/g, ' ') : null })
try {
  await signIn(s, 'ace1', 'x'); await toMonth(); say('ace cell before', await cell18())
  await hit(s, vis(s, '[aria-label^="Sat 18 Jul"]').first(), 900); await hit(s, '.inputsday .icard', 900)
  await hit(s, vis(s, '.inpedwin button').filter({ hasText: /^Take me out$/ }).first(), 900); await shot(s, 'b9-ace-confirm'); say('confirm', J(await wins()))
  await hit(s, vis(s, '.inpedwin button').filter({ hasText: /^Take me out$/ }).first(), 1200); await shot(s, 'b9-ace-took-out'); say('after take out', J(await wins())); say('note', await waitNote(s, 1500))
  await signOut(s)
  await signIn(s, 'ranger'); await toMonth(); say('ranger cell', await cell18())
  await hit(s, vis(s, '[aria-label^="Sat 18 Jul"]').first(), 900); await shot(s, 'b9-ranger-day'); say('ranger day', J(await wins()))
  await go(s, 'viewsched'); await sleep(500)
  await signOut(s)
  await signIn(s, 'hunter'); await toMonth(); say('hunter cell', await cell18())
  await s.page.selectOption('#inFPerson', { label: 'Everyone' }).catch(() => {}); await sleep(500)
  say('hunter cell all', await cell18()); await hit(s, vis(s, '[aria-label^="Sat 18 Jul"]').first(), 900); await hit(s, '.inputsday .icard', 900); await shot(s, 'b9-hunter-open')
  say('hunter win', J(await wins()))
  await signOut(s)
  await signIn(s, 'kestrel'); await toMonth(); await s.page.selectOption('#inFPerson', { label: 'Everyone' }).catch(() => {}); await sleep(500)
  say('kestrel cell', await cell18()); await shot(s, 'b9-kestrel-month')
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'b9-error').catch(() => {}) } finally { await done(s); await closeAll() }
