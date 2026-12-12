// rw4-s3probe v2 - is the page carrying on to the foot after his wheel the browser's or the app's? His PC (Chromium 1.25,
// 1536x730), Hunter on jump142, mid-list (1500). The BROWSER ALONE: a smooth scroll to the foot asked by script (no jump
// pressed - nothing of the app's run), then 150ms later the wheel turned up 150; where does the page end? Twice. Then the
// same with the app's own run (Outgoing pressed) for the side-by-side.
import { open, signIn, users, say, J, sleep, settle, toY, assertWhole, closeAll, done, pressAt } from '../d/d-lib.mjs'
import { rec4Start, rec4Stop, rec4Sum } from './rw4-rec.mjs'
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
for (const how of ['browser', 'browser', 'app', 'app']) {
  await toY(s, 1500); await sleep(1900)
  await rec4Start(P)
  if (how === 'browser') P.evaluate(() => { setTimeout(() => window.scrollTo({ top: document.scrollingElement.scrollHeight, behavior: 'smooth' }), 0) }) // v2: not awaited (v1's wheel came after the scroll had ended)
  else await pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="outgoing"]', 0)
  await sleep(150)
  await P.mouse.move(1100, 450); await P.mouse.wheel(0, -150)
  await sleep(2000); await settle(s)
  const r = rec4Sum(await rec4Stop(P))
  const ys = await P.evaluate(() => Math.round(scrollY))
  say('PROBE', how, J({ endY: ys, lit: r.litSeq, inputs: r.inputs, white: r.whiteEv }))
}
say('errs', J(s.errs))
await done(s); await closeAll()
