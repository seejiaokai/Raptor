// lws226-a-oldwin.mjs — walker A, the host's follow-up: on the build served on PORT (the OLD build, 4227), does a press on the
// empty page outside an Inputs window leave the window open? Saber, desktop; an ordinary whole-day LL for Ranger on Thu 3 Dec.
//   PORT=4227 ATTEMPT=mid-old node scripts/handpass/lws226-a-oldwin.mjs
import * as L from './lws226-a-lib.mjs'
const { sleep, check, note, shot } = L
console.log('version: lws226-a-oldwin 1, port', L.PORT, 'out', L.OUT)
const html = await (await fetch(L.BASE)).text()
note(null, 'served bundle ' + (html.match(/assets\/index-[^"]+\.js/) || ['?'])[0])
const S = await L.world('desktop', 'oldwin')
await L.signIn(S, 'ad', 'a', { leavewar: false })
const P = S.P
const made = await L.fileOnInputs(S, { type: 'LL', person: 'bane', iso: '2026-12-03', span: 'all', pic: 'filing' })
check(S, 'old.filed', made.length === 1, `filed ${JSON.stringify(made)}`)
const iid = made[0]?.iid
const pt = await P.evaluate(i => { const e = [...document.querySelectorAll(`[data-iid="${i}"]`)].find(e => e.getBoundingClientRect().width > 0); const r = e.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width * 0.15), y: r.top + Math.min(r.height / 2, 17) } }, iid)
await P.mouse.click(pt.x, pt.y); await sleep(800)
const open0 = await P.locator('[data-testid="win-inputedit"]').isVisible().catch(() => false)
await shot(S, 'inwin-open')
const o = await P.evaluate(() => { const r = document.querySelector('[data-testid="win-inputedit"]').getBoundingClientRect(); const x = r.left > 60 ? 30 : Math.min(innerWidth - 10, r.right + 30), y = Math.round(innerHeight * 0.5); return { x, y, hit: document.elementFromPoint(x, y)?.className } })
note(S, `press outside at ${o.x},${o.y} meets "${o.hit}"`)
await P.mouse.click(o.x, o.y); await sleep(700)
const open1 = await P.locator('[data-testid="win-inputedit"]').isVisible().catch(() => false)
await shot(S, 'after-press-outside')
check(S, 'old.outside', open0, `old build: window opened ${open0}; after a press outside it is ${open1 ? 'STILL OPEN' : 'closed'}`)
check(S, 'old-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
