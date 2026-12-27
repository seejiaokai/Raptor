// rw-probe2 v1 (chat 226, U4 re-walk) - item 2's set-up read step by step: Saber gives Osprey View of 142 on 142's page
// (the 149 fold), what the row and the note say, and the lines Kestrel's bell then holds. Pictures to .tmp only.
// MODE=d BUNDLE=<index-*.js> RW_OUT=.tmp/n226-rw/probe node scripts/handpass/n226/rw/rw-probe2.mjs   (from raptor-port/)
import { mk, done, closeAll, signIn, as, users, pick, hit, vis, sleep, say, J, map, compact, pidOf, lineBtn, noteNow, shot, W } from './rw-lib.mjs'
say('rw-probe2 v1')
const s = await mk({ state: W('world.json') })
try {
  await signIn(s, 'saber'); await users(s)
  say('  bar page', compact(await map(s)))
  await hit(s, vis(s, '#page-admin [data-fold]').filter({ hasText: /^[▸▾]\s*149\b/ }).first(), 500)
  const osp = await pidOf(s, 'Osprey'); say('  osprey pid', osp)
  await hit(s, `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${osp}"] .acc-tap`, 700)
  const lines = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit [aria-label^="Access to "]')].map(g => g.getAttribute('aria-label') + ':' + [...g.querySelectorAll('button[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(',')))
  say('  row lines', J(lines))
  await shot(s, 'probe-osprey-row')
  await hit(s, lineBtn(142, 'view'), 300)
  const btns = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.id + '|' + b.textContent.trim() + (b.disabled ? '|off' : '')))
  say('  buttons', J(btns))
  await hit(s, '#accEdSave', 200)
  let n = ''; for (let i = 0; i < 20 && !n; i++) { n = await noteNow(s); await sleep(100) }
  say('  note', n)
  await shot(s, 'probe-after-save')
  await as(s, 'kestrel'); await users(s)
  await hit(s, '.bellbtn', 700)
  say('  bell', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))))
  say('  chips', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')))))
  await shot(s, 'probe-bell')
  say('  errs', J(s.errs))
} finally { await done(s); await closeAll() }
