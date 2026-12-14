// d-j20s v1 - walker D: J20 step 6 reproduced - one space typed into the empty search (Hunter, jump142, his PC):
// (1) mid-list with no hold; (2) mid-list with People held (pressed from mid-list); (3) at the end with Incoming held.
// Before and after: scrollY, the page's height, the lit jump, every drawn part above the fold that changed height.
import { open, signIn, users, lit, line, shot, say, J, closeAll, done, toTop, toY, settle, assertWhole, sleep, pressAt, map, compact } from './d-lib.mjs'
say('d-j20s v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const snap = () => P.evaluate(() => ({ y: Math.round(scrollY), h: document.scrollingElement.scrollHeight, lit: [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].map(b => b.dataset.jump).join('+'), find: JSON.stringify(document.getElementById('accFind').value), parts: [...document.querySelectorAll('#accTop, #accAddBlock, #accWaitHead, #admNoWaiting, #accShowing, #accNoMatch, #accPeopleHead, .od-cols')].filter(e => e.getBoundingClientRect().height > 0).map(e => (e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().height)) }))
for (const [id, setup] of [
  ['mid-nohold', async () => { await toTop(s); await toY(s, 1500) }],
  ['mid-people-held', async () => { await toTop(s); await toY(s, 1500); await pressAt(s, JS('people'), 0); await settle(s); await sleep(1600); await toY(s, 1500).catch(() => {}); await pressAt(s, JS('people'), 0); await settle(s); await sleep(1600) }],
  ['end-incoming-held', async () => { await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1600) }],
]) {
  await setup()
  const a = await snap(); await shot(s, `J20-6r-${id}-0`)
  await pressAt(s, '#accFind', 200); const b = await snap()
  await P.keyboard.type(' '); await sleep(700); await settle(s); const c = await snap(); await shot(s, `J20-6r-${id}-1-space`)
  say('REPRO', id, J({ before: a, afterPress: b, afterSpace: c }))
  await P.keyboard.press('Backspace'); await sleep(500)
}
say('errs', s.errs)
await done(s); await closeAll()
