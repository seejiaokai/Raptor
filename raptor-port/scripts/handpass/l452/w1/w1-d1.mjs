// w1-d1 v1: PHONE: A22 Osprey (member) reads published Mon 13 Jul (AL1) and his late LL on Inputs; F16 Hunter (Plan holder) on 149's Leave War Approvals
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, press, waitNote, W, pick, barSq, bellLines, openBurger, closeBurger, curPage, badge } from './w1-lib.mjs'
say('w1-d1 v1 (phone)')
const s = await mk({ state: W('w1'), phone: true })
const wins = () => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role=dialog]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.className + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 500)))
try {
  await signIn(s, 'osprey'); say('badge', await badge(s)); await shot(s, 'd1-o-home')
  await go(s, 'viewsched'); await sleep(1500); await shot(s, 'd1-o-view')
  say('o-view', await s.page.evaluate(() => document.querySelector('#vWeek .day')?.innerText.replace(/\s+/g, ' ').slice(0, 400)))
  await go(s, 'inputs'); await sleep(1200)
  for (let i = 0; i < 5; i++) await hit(s, '#icPrev', 250)
  await shot(s, 'd1-o-july')
  say('cells', J(await s.page.evaluate(() => [...document.querySelectorAll('[aria-label*="13 Jul"], [aria-label*="14 Jul"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.getAttribute('aria-label')))))
  const c = vis(s, '[aria-label^="Mon 13 Jul"]').first(); await press(s, c, 'd1-o-day13', 900); say('day13', J(await wins())); await hit(s, vis(s, '.floatwin .win-x').first(), 500); await shot(s, 'd1-o-closed')
  await signOut(s)
  await signIn(s, 'hunter'); say('badge', await badge(s))
  await pick(s, 149); say('bar', await barSq(s)); await go(s, 'leavewar'); await sleep(1800); await shot(s, 'd1-h-lw')
  await press(s, vis(s, '[data-testid="lw-tab-approvals"]').first(), 'd1-h-appr', 900)
  say('appr', await s.page.evaluate(() => document.querySelector('#page-leavewar')?.innerText.replace(/\s+/g, ' ').slice(0, 300)))
  await signOut(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'd1-error').catch(() => {}) } finally { await done(s); await closeAll() }
