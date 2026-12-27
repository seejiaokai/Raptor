// w1-c1 v1: F16 set-up: Saber gives Hunter Plan of 149; Kestrel's Leave War on 149: controls
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, users, pick, setLines, openRow, rowTap } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-c1 v1')
const s = await mk({ state: W('w1') })
try {
  await signIn(s, 'saber'); await users(s); await sleep(500)
  await setLines(s, 'Hunter', { 149: 'plan' })
  await rowTap(s, 'Hunter'); await sleep(500); say('hunter row', J(await openRow(s)))
  await shot(s, 'c1-hunter-plan')
  await vis(s, '#accEdCancel').first().click().catch(() => {})
  await signOut(s)
  await signIn(s, 'kestrel'); await go(s, 'leavewar'); await sleep(1800); await shot(s, 'c1-k-lw')
  say('lw', J(await s.page.evaluate(() => document.querySelector('#page-leavewar')?.innerText.replace(/\s+/g, ' ').slice(0, 700))))
  say('btns', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 22) + '|' + (b.title || b.getAttribute('aria-label') || '')).slice(0, 50))))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'c1-error').catch(() => {}) } finally { await done(s); await closeAll() }
