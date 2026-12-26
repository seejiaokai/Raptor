// p-s11 v1 - walker P (Hunter, jump142, his iPhone): J19 again, recorded frame by frame - "Incoming" held at the page's
// foot, then a Filter tick (Pilots, then Personnel) that shortens the page: is Incoming's group still live, did the page
// scroll by itself (the browser keeping it inside its shorter height), and which jump is lit on each frame.
import { open, signIn, go, users, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, sleep, tapAt, scrollToY, toFoot, frames, recStart, recStop, recSum, mark, boxOf, row, dump } from './p-lib.mjs'
say('p-s11 v1')
const s = await open('jump142'); const P = s.page; const Y = () => P.evaluate(() => Math.round(scrollY))
await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
const out = []
for (const tick of ['Pilots', 'Personnel', 'WSOs']) {
  for (const held of [true, false]) {
    await toFoot(s); await sleep(300)
    if (held) { await tapAt(s, '.od-jumps > button.od-jump[data-jump="incoming"]', null, 0); await settle(s); await sleep(1700) }
    const l0 = (await lit(s)).join('+'); const y0 = await Y(); const max0 = await P.evaluate(() => document.scrollingElement.scrollHeight - innerHeight)
    await tapAt(s, '#accFilter', null, 500)
    const t = await mark(s, '#accFilterPanel button', '^' + tick + '$', 'tk')
    await recStart(s); await tapAt(s, t, null, 0); await settle(s); await sleep(400); const raw = await recStop(s); const r = recSum(raw)
    const ln = await line(s); const m = compact(await map(s))
    const nm = `J19-r-${tick}-${held ? 'held' : 'free'}`
    await shot(s, nm, null, 'css')
    out.push({ tick, held, before: l0, y0, max0, after: { y: ln.y, max: ln.max, lit: (await lit(s)).join('+'), heads: Object.fromEntries(Object.entries(ln.heads).map(([k, v]) => [k, v.top])), line: ln.line }, scrolls: r.scrolls, litSeq: r.litSeq, yFrames: [...new Set(raw.frames.map(x => x[1]))].slice(0, 6), incomingGroup: (m.match(/G:▾ Incoming[^/]*\/ (i\([^)]*\)|GNOMATCH:[^/]*)/) || [])[1] || null })
    await tapAt(s, t, null, 400); await tapAt(s, '#accFilter', null, 400)
  }
}
say('J19r', J(out))
row('J19 P (a tick that shortens the page, held and not)', out.some(x => x.held && x.after.lit !== 'incoming') ? 'RECORD' : 'PASS', out, out.map(x => `J19-r-${x.tick}-${x.held ? 'held' : 'free'}.png`))
say('errs', J(s.errs)); dump('s11.json'); await done(s); await closeAll()
