// rw4-s3wk v1 - his iPhone (WebKit 402x874): the white that came as the finger cut a run (rw4-s3 v2, HIS, phone). The
// order of the browser's events, timed: Hunter on jump142, mid-list (1200).
//   app-finger   - "Others" tapped; 60ms later the finger's stand-in (a touchmove sent to the list) then the page moved up
//                  150 by script, instant - as rw4-s3.
//   app-script   - the same with no touchmove: the page moved by script alone (no input of his: the run's own? no - a
//                  move the app cannot tell from the run's)
//   browser      - no jump pressed: a smooth scroll to the foot by script, 60ms later the instant move up 150 - does
//                  WebKit end its smooth scroll with a scrollend before the move's scroll?
// Each case twice. Every event printed: press, touchmove, scroll (y), scrollend (y), white.
import { open, signIn, users, say, J, sleep, settle, scrollToY, tapAt, assertWhole, closeAll, done, lit } from '../p/p-lib.mjs'
import { rec4Start, rec4Stop } from './rw4-rec.mjs'
import { fingerNothing } from './rw4-rec.mjs'
const TAG = (process.env.RW_TAG || 'new') + '-S3wk'
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
for (const how of ['app-finger', 'app-finger', 'app-script', 'app-script', 'browser', 'browser']) {
  await scrollToY(s, 1200); await sleep(1900)
  await rec4Start(P)
  if (how === 'browser') P.evaluate(() => { setTimeout(() => window.scrollTo({ top: document.scrollingElement.scrollHeight, behavior: 'smooth' }), 0) })
  else await tapAt(s, '.od-jumps > button.od-jump[data-jump="others"]', null, 0)
  await sleep(60)
  if (how === 'app-finger') await fingerNothing(P)
  await P.evaluate(() => window.scrollBy({ top: -150, behavior: 'instant' }))
  await sleep(2000); await settle(s)
  const r = await rec4Stop(P)
  const ev = r.ev.filter(e => e[1] !== 'scroll' || true).map(e => e.join(':'))
  const scrolls = r.ev.filter(e => e[1] === 'scroll')
  say('PROBE', TAG, how, J({ endY: await P.evaluate(() => Math.round(scrollY)), endLit: (await lit(s)).join('+'), scrolls: scrolls.length, ev: ev.filter(x => !/:scroll:/.test(x)).concat(scrolls.slice(0, 3).map(e => e.join(':')), scrolls.slice(-2).map(e => e.join(':'))) }))
}
say('errs', J(s.errs))
await done(s); await closeAll()
