// e-j08e v1 - walker E: J08 (e) at PC200 reproduced once more - Incoming held (pressed from the top, run ended, white
// gone), Filter pressed at its middle, then ONE wheel notch over the open Filter panel. The page's place read after the
// Filter press and after the wheel; the panel's own scroll room; the lit jump each time. Also the same at his PC size.
import { open, signIn, users, lit, line, shot, say, J, closeAll, done, toTop, settle, sleep, pressAt, row, dump } from './e-lib.mjs'
say('e-j08e v1')
for (const [tag, size, JS] of [['pc200', { dz: 2 }, k => `.od-jumps > button.od-jump[data-jump="${k}"]`], ['pc', {}, k => `#page-admin .adm-jumps [data-jump="${k}"]`]]) {
  const s = await open('jump142', size); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  const Y = () => P.evaluate(() => Math.round(scrollY))
  await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1800)
  const a = { y: await Y(), lit: (await lit(s)).join('+'), max: (await line(s)).max }
  await pressAt(s, '#accFilter', 500)
  const b = { y: await Y(), lit: (await lit(s)).join('+') }
  const fp = await P.evaluate(() => { const p = [...document.querySelectorAll('.od-fpanel')].find(e => e.getBoundingClientRect().height > 1); if (!p) return null; const r = p.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 80)), top: Math.round(r.top), h: Math.round(r.height), sh: p.scrollHeight, ch: p.clientHeight, overscroll: getComputedStyle(p).overscrollBehaviorY } })
  await shot(s, `J08e-${tag}-1-filter-open`)
  await P.mouse.move(fp.x, fp.y); await P.mouse.wheel(0, 100); await sleep(400); await settle(s)
  const c = { y: await Y(), lit: (await lit(s)).join('+'), under: await P.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.od-fpanel') ? 'panel' : 'not the panel', fp) }
  await shot(s, `J08e-${tag}-2-after-panel-wheel`)
  const r = { tag, heldAtRest: a, afterFilterPress: b, panel: fp, afterWheel: c }
  say('J08e', J(r))
  row(`J08 (e) panel wheel ${tag}`, c.lit === 'incoming' ? 'PASS' : 'RECORD', r, [`J08e-${tag}-1-filter-open.png`, `J08e-${tag}-2-after-panel-wheel.png`])
  await done(s)
}
dump('j08e.json'); await closeAll()
