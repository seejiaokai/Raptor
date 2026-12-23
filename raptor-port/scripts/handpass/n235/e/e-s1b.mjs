// e-s1b v1 - walker E: J05/J06 follow-ups. (1) W2560 at 1440 tall (a page that does not scroll at all: 149 on cards,
// Kestrel): People lit at rest; press Incoming -> nothing moves, Incoming lit, its heading white; the wheel -> still
// Incoming. (2) W2560 at 1300 tall (31px of travel): the lit jump read every 4px of a slow wheel, down and up.
import { open, signIn, users, jumps, jstr, lit, line, shot, say, J, closeAll, done, toTop, settle, sleep, pressAt, wheel, frames, recStart, recStop, recSum, row, dump } from './e-lib.mjs'
say('e-s1b v1')
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
{
  const k = await open('cards', { scale: 1, w: 2560, h: 1440 }); const K = k.page
  await signIn(k, 'ad9'); await users(k)
  const L0 = await line(k); const js = await jumps(k)
  await shot(k, 'J05-W2560x1440-0-rest')
  await recStart(k); await pressAt(k, JS('incoming'), 0); await frames(k, 3); await sleep(400)
  const L1 = await line(k); await shot(k, 'J05-W2560x1440-1-incoming-white')
  await sleep(1400); const r = recSum(await recStop(k))
  await k.page.mouse.move(1500, 700); await k.page.mouse.wheel(0, 300); await sleep(400); await settle(k)
  const afterWheel = (await lit(k)).join('+'); await shot(k, 'J05-W2560x1440-2-after-wheel')
  const o = { max: L0.max, vh: L0.vh, restLit: jstr(js), y: L1.y, litSeq: r.litSeq, whiteSeq: r.whiteSeq.filter(Boolean), incHeadColor: L1.heads.incoming?.color, afterWheel, scrolls: r.scrolls }
  say('J05 noscroll', J(o))
  row('J05 W2560x1440 (no scroll)', L0.max <= 0 && o.litSeq.at(-1) === 'incoming' && o.whiteSeq.includes('incoming') && afterWheel === 'incoming' ? 'SHOW HIM' : 'FAIL', o, ['J05-W2560x1440-0-rest.png', 'J05-W2560x1440-1-incoming-white.png', 'J05-W2560x1440-2-after-wheel.png'])
  await done(k)
}
{
  const k = await open('cards', { scale: 1, w: 2560, h: 1300 }); const K = k.page
  await signIn(k, 'ad9'); await users(k); await toTop(k)
  const seq = []
  for (const dir of [1, -1]) for (let i = 0; i < 20; i++) {
    const [y, m] = await K.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight])
    if ((dir > 0 && y >= m - 0.5) || (dir < 0 && y <= 0)) break
    await wheel(k, 4 * dir, 1500, 700); await frames(k, 4)
    const L = await line(k); seq.push(`${dir > 0 ? 'v' : '^'}${L.y}:${(await lit(k)).join('+')}`)
  }
  await shot(k, 'J06-W2560-cards-4px-end')
  say('J06 4px', J(seq))
  row('J06 W2560 cards (4px wheel)', 'RECORD', { seq }, ['J06-W2560-cards-4px-end.png'])
  await done(k)
}
dump('s1b.json'); await closeAll()
