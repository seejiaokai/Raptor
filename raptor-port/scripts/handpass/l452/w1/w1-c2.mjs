// w1-c2 v1: F16 Hunter (Plan of 149) picks 149, Leave War, opens the bidding window: explore
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, pick, barSq } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-c2 v1')
const s = await mk({ state: W('w1') })
const dlg = () => s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, .floatwin, [data-testid*=open], [class*=popover]')].filter(e => e.getBoundingClientRect().height > 1).map(e => (e.dataset.testid || e.className) + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 700)))
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'leavewar'); await sleep(1800); say('bar', await barSq(s)); await shot(s, 'c2-h-lw')
  await hit(s, '[data-testid="open-chip"]', 900); await shot(s, 'c2-open'); say('open', J(await dlg()))
  say('ctrls', J(await s.page.evaluate(() => [...document.querySelectorAll('button, input, select')].filter(b => b.getBoundingClientRect().width > 1 && /open|bid|period|apply|save|clear|close/i.test((b.dataset.testid || '') + b.textContent)).map(b => b.tagName + '|' + (b.dataset.testid || b.id) + '|' + b.textContent.trim().slice(0, 25)).slice(0, 40))))
  await hit(s, '.od-more, [data-testid="od-more"], button:has-text("Open more dates")', 900); await shot(s, 'c2-more'); say('more', J(await dlg())); say('ctrls2', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar [data-testid*=od], #page-leavewar [data-testid*=open], .od-pop button, .od-pop input')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '|' + (b.dataset.testid || b.id || b.className) + '|' + b.textContent.trim().slice(0, 25)).slice(0, 40))))
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'c2-error').catch(() => {}) } finally { await done(s); await closeAll() }
