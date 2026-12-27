// w1-c6 v1: F16 Hunter (Plan of 149) approves Osprey's bid in 149's Approvals; who sees what after
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, pick, barSq, bellLines } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-c6 v1')
const s = await mk({ state: W('w1') })
const lwtxt = () => s.page.evaluate(() => document.querySelector('#page-leavewar')?.innerText.replace(/\s+/g, ' ').slice(0, 500))
const cell = id => s.page.evaluate(id => { const e = document.querySelector(`[data-testid="${id}"]`); return e ? e.className + '|' + e.textContent.trim() + '|' + (e.getAttribute('aria-label') || e.title || '') : 'none' }, id)
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'leavewar'); await sleep(1800)
  await hit(s, '[data-testid="lw-tab-approvals"]', 1000); await shot(s, 'c6-approvals'); say('approvals', J(await lwtxt()))
  say('btns', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button')].filter(b => b.getBoundingClientRect().width > 1 && /approve|refuse|accept|reject|decline|decid/i.test(b.textContent + (b.dataset.testid || ''))).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 30)))))
  const ap = vis(s, '#page-leavewar button').filter({ hasText: /^Approve$/ }).first()
  if (await ap.count()) { await hit(s, ap, 1200); say('note', await waitNote(s, 2000)); await shot(s, 'c6-approved') }
  say('after', J(await lwtxt()))
  await hit(s, '[data-testid="lw-tab-grid"]', 900); say('hunter my-leave controls', await vis(s, '[data-testid="my-leave"]').count(), 'rows named Hunter', await s.page.evaluate(() => document.querySelectorAll('[data-testid="person-hun"], [data-testid^="row-hun"]').length)); await shot(s, 'c6-hunter-grid')
  say('hunter myleave', J(await s.page.evaluate(() => document.querySelector('[data-testid="person-window"]')?.innerText.replace(/\s+/g, ' ').slice(0, 400) ?? null)))
  await s.page.keyboard.press('Escape'); await sleep(300)
  await signOut(s)
  await signIn(s, 'osprey'); say('osprey bell', J(await bellLines(s))); await shot(s, 'c6-osprey-bell'); await s.page.keyboard.press('Escape')
  await go(s, 'leavewar'); await sleep(1500); await hit(s, '[data-testid="month-DEC"]', 800)
  say('osprey cell', await cell('cell-osp9-2026-12-22')); say('osprey pending', await s.page.evaluate(() => document.querySelector('[data-testid="my-leave"]')?.textContent.replace(/\s+/g, ' ')))
  await shot(s, 'c6-osprey-war')
  await signOut(s)
  await signIn(s, 'kestrel'); say('kestrel bell', J(await bellLines(s))); await s.page.keyboard.press('Escape')
  await go(s, 'leavewar'); await sleep(1500); await hit(s, '[data-testid="month-DEC"]', 800); say('kestrel cell', await cell('cell-osp9-2026-12-22')); await shot(s, 'c6-kestrel-war')
  await signOut(s)
  await signIn(s, 'saber'); say('saber bell', J(await bellLines(s))); await s.page.keyboard.press('Escape')
  await pick(s, 142); await go(s, 'leavewar'); await sleep(1500); await hit(s, '[data-testid="month-DEC"]', 800)
  say('saber 142 osp cell', await cell('cell-osp9-2026-12-22')); say('saber 142 pending text', await s.page.evaluate(() => document.querySelector('[data-testid="my-leave"]')?.textContent.replace(/\s+/g, ' ')))
  await hit(s, '[data-testid="lw-tab-approvals"]', 900); say('saber 142 approvals', J(await lwtxt())); await shot(s, 'c6-saber-142-approvals')
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'c6-error').catch(() => {}) } finally { await done(s); await closeAll() }
