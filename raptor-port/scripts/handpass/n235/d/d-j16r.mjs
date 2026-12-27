// d-j16r v1 - walker D: J16 reproduced - a mouse press on a jump, at rest, then Space, then Space (Hunter, jump142, his PC,
// fresh world). For Incoming and Outgoing from the top, and Outgoing from mid-list. Each Space: the keys, the page, the folds.
import { open, signIn, users, lit, line, shot, say, J, closeAll, done, toTop, toY, settle, assertWhole, sleep, pressAt } from './d-lib.mjs'
say('d-j16r v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const st = () => P.evaluate(() => { const a = document.activeElement; return { keys: a?.dataset?.jump ? 'jump:' + a.dataset.jump : (a?.closest('[id$="Head"]')?.id || a?.id || a?.tagName), ring: getComputedStyle(a).outlineStyle, y: Math.round(scrollY), folds: ['accOutHead', 'accInHead', 'accOtherHead'].map(id => document.querySelector(`#${id} .od-fold`)?.textContent.replace(/\s+/g, ' ').trim()).join(' | '), lit: [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].map(b => b.dataset.jump).join('+') } })
for (const [k, from] of [['incoming', 'top'], ['outgoing', 'top'], ['outgoing', 'mid']]) {
  await toTop(s); if (from === 'mid') await toY(s, 1500)
  await pressAt(s, JS(k), 0); await settle(s); await sleep(1700)
  const a = await st(); await shot(s, `J16-r-${k}-${from}-0-mouse`)
  await P.keyboard.press('Space'); await settle(s); await sleep(300)
  const b = await st(); await shot(s, `J16-r-${k}-${from}-1-space`)
  await P.keyboard.press('Space'); await settle(s); await sleep(300)
  const c = await st(); await shot(s, `J16-r-${k}-${from}-2-space`)
  say('REPRO', k, from, J({ afterMouse: a, space1: b, space2: c }))
  // put the fold back by its heading if Space folded it
  for (const id of ['accOutHead', 'accInHead', 'accOtherHead']) if ((await P.evaluate(id => document.querySelector(`#${id} .od-fold`)?.getAttribute('aria-expanded'), id)) === 'false') { await pressAt(s, `#${id} .od-fold`, 300) }
}
say('errs', s.errs)
await done(s); await closeAll()
