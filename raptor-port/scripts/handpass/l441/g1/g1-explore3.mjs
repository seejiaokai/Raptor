// g1-explore3 v1: Hunter on 149's Users: rows and controls
import { mk, done, closeAll, signIn, vis, sleep, say, J, shot, users, go, pick, rowTap, openRow, map, compact, hit, offered, barSq, badge, foldTap } from './g1-lib.mjs'
import { W } from './g1-lib.mjs'
say('g1-explore3 v1')
const s = await mk({ state: W('g1') })
const ctl = () => s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null
  return [...ed.querySelectorAll('input, select, button, textarea')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + (b.id || '') + '|' + (b.getAttribute('data-line') || '') + '|' + (b.value ?? '').toString().slice(0, 25) + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25) + (b.disabled ? '|DIS' : '') + (b.title ? '|t=' + b.title : '') + (b.getAttribute('aria-pressed') ? '|p=' + b.getAttribute('aria-pressed') : '')).concat(['TEXT:' + ed.innerText.replace(/\s+/g, ' ').slice(0, 700)]) })
try {
  await signIn(s, 'hunter')
  say('landing', await s.page.evaluate(() => window.CURPAGE), 'badge', await badge(s), 'bar', await barSq(s))
  say('pickers', J(await (async () => { await pick(s, 149); return 1 })()))
  say('bar', await barSq(s), 'badge', await badge(s), 'topnav', J(await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.offsetParent).map(a => a.dataset.page + ':' + a.textContent.trim()))))
  await users(s); await sleep(600)
  say('users149', compact(await map(s)))
  await shot(s, 'x3-users149')
  for (const nm of ['Osprey', 'Kestrel']) { const r = await rowTap(s, nm); say('open', nm, r, J(await ctl())); await shot(s, 'x3-open-' + nm); await hit(s, '#accEdCancel', 300).catch(() => {}) }
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
