// rw-a7 v1 - U6 re-walk, step 3, Astra 7: on his PC (Chromium started at 1.25, 1536x730; walker D's library), a wheel at
// the page's end — or a key that moves nothing — during a jump's run leaves the jump lit. Hunter on jump142, the page at
// its foot; "Incoming" pressed at its own place (its heading stands below the line and the page cannot go further down:
// a run that moves nothing); 40ms later:
//   wheel   - the wheel turned down at the page's end (moves nothing)
//   end     - the End key (the keys on the page after a press — fix round 1 F4) — moves nothing
//   pgdn    - Page Down — moves nothing
//   control - the wheel turned UP (it moves the page: his own scroll — the place decides at once, no white)
// every frame recorded for 2s: the lit jump, the white mark (its painted colour), the scroll. D_DIST/D_BUNDLE/D_OUT/D_LOG
// set by the runner; RW_TAG names the build.
import { open, signIn, users, lit, line, shot, say, J, closeAll, done, settle, sleep, pressAt, toFoot, wheel, row, dump, recStart, recStop, recSum, assertWhole } from '../d/d-lib.mjs'
say('rw-a7 v1')
const TAG = process.env.RW_TAG || 'A7'
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
for (const how of ['wheel', 'end', 'pgdn', 'control', 'wheel2']) {
  try {
    await toFoot(s); await sleep(300)
    // a fresh start: the hold of the last case ended by a scroll of his (a notch up and back down to the foot)
    await wheel(s, -200); await settle(s); await toFoot(s); await sleep(400)
    const before = { y: await P.evaluate(() => Math.round(scrollY)), lit: (await lit(s)).join('+') }
    await recStart(s)
    await pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="incoming"]', 0)
    await sleep(40)
    if (how === 'wheel' || how === 'wheel2') { await P.mouse.move(900, 450); await P.mouse.wheel(0, 120) }
    else if (how === 'end') await P.keyboard.press('End')
    else if (how === 'pgdn') await P.keyboard.press('PageDown')
    else { await P.mouse.move(900, 450); await P.mouse.wheel(0, -150) }
    if (how === 'wheel2') { for (let i = 0; i < 4; i++) { await sleep(60); await P.mouse.wheel(0, 120) } }
    await sleep(2000)
    const r = recSum(await recStop(s))
    const l = await line(s)
    await shot(s, `${TAG}-${how}`)
    const after = { lit: (await lit(s)).join('+'), y: l.y, max: l.max, inTop: l.heads.incoming?.top, inWhite: l.heads.incoming?.white, inColor: l.heads.incoming?.color, line: l.line, focus: await P.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement?.id || document.activeElement?.tagName) }
    const expect = how === 'control' ? (after.lit !== 'incoming' && !r.whiteSeq.some(w => w)) : (after.lit === 'incoming' && r.litSeq.every(x => x === 'incoming' || x === before.lit) && r.litSeq.at(-1) === 'incoming')
    row(`${TAG} ${how}`, expect ? 'PASS' : 'FAIL', { before, rec: r, after }, [`${TAG}-${how}.png`])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(`${TAG} ${how}`, 'NOT REACHED', String(e).slice(0, 200)) }
}
say('errs', J(s.errs)); row(`${TAG} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump(`rw-${TAG}.json`); await done(s); await closeAll()
