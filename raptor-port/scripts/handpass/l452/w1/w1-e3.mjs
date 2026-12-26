// w1-e3 v1: A24 Hunter (picked on 142) taps 149's holiday bell line; the left-over question is answered; Ranger (142 member) sees no 149 notice
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, bellLines, bellTap, pick, barSq, curPage } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-e3 v1')
const s = await mk({ state: W('w1') })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role=dialog]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 700)))
try {
  await signIn(s, 'hunter'); await pick(s, 142); say('bar before', await barSq(s), 'page', await curPage(s))
  const t = await bellTap(s, /Public holiday/, { wait: 1800 }); say('tapped', t)
  await shot(s, 'e3-after-tap'); say('bar after', await barSq(s), 'page', await curPage(s)); say('wins', J(await wins()))
  await hit(s, '[data-testid^="odl-yes-"]', 500).catch(e => say('yes fail', e.message.slice(0, 80)))
  await hit(s, '[data-testid="odl-save"]', 1500); say('note', await waitNote(s, 2000)); await shot(s, 'e3-saved'); say('after save', J(await wins()))
  say('hunter bell', J(await bellLines(s))); await s.page.keyboard.press('Escape')
  await signOut(s)
  await signIn(s, 'ranger'); say('ranger bell', J(await bellLines(s))); await s.page.keyboard.press('Escape')
  await signOut(s)
  await signIn(s, 'kestrel'); say('kestrel bell', J(await bellLines(s))); await s.page.keyboard.press('Escape')
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'e3-error').catch(() => {}) } finally { await done(s); await closeAll() }
