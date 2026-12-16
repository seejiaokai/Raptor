// w1-c5 v1: F16 Osprey (149 member) bids on 22 Dec in 149's Leave War: explore the bid route
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-c5 v1')
const s = await mk({ state: W('w1') })
try {
  await signIn(s, 'osprey'); await go(s, 'leavewar'); await sleep(1800)
  say('chip', await s.page.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent))
  await hit(s, '[data-testid="month-DEC"]', 900); await shot(s, 'c5-dec')
  say('osprey cells', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="cell-osp9"], [data-testid*="osp9"]')].slice(0, 12).map(e => e.dataset.testid + '|' + e.getAttribute('aria-label')))))
  await vis(s, '[data-testid="cell-osp9-2026-12-22"]').first().scrollIntoViewIfNeeded(); await hit(s, '[data-testid="cell-osp9-2026-12-22"]', 900); await shot(s, 'c5-myleave')
  say('myleave', J(await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, .floatwin, [data-testid*=leave], [data-testid*=bid]')].filter(e => e.getBoundingClientRect().height > 1).map(e => (e.dataset.testid || e.className) + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 600)))))
  await hit(s, '[data-testid="bid-LL"]', 1200); say('note', await waitNote(s, 2000)); await shot(s, 'c5-bid-LL'); say('after', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-picker"], [data-testid="my-leave"], [role=alert], #toastEl')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300)))))
  await s.page.keyboard.press('Escape'); await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'c5-error').catch(() => {}) } finally { await done(s); await closeAll() }
