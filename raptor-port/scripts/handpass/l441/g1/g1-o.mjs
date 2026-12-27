// g1-o v1: after the 149 holiday: bells of Kestrel, Merlin, Hunter, Saber; 142's holiday list
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, pick, go, hit, W, row, bellLines } from './g1-lib.mjs'
say('g1-o v1')
const s = await mk({ state: W('g1') })
const obs = (id, what) => row(id, 'OBS', what, [])
try {
  for (const [who, pw] of [['kestrel'], ['mer9', 'x'], ['hunter'], ['saber']]) { if (s.who) await signOut(s); await signIn(s, who, pw); obs('F5.bell.' + who, J(await bellLines(s))) }
  await pick(s, 142); await go(s, 'leavewar'); await sleep(1800)
  await hit(s, vis(s, 'button[title^="Settings"]').first(), 800); await hit(s, vis(s, 'button').filter({ hasText: /^Events…/ }).first(), 900)
  obs('F5.142-holidays', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="evedit-"]')].map(b => b.dataset.testid)))); await shot(s, 'o-142-holidays')
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'o-error').catch(() => {}) } finally { await done(s); await closeAll() }
