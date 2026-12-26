// e-j32e v1 - walker E: the J32 (d) lead, its consequence - Admin's first screen at 820, the window drawn to 1024 (Users
// drawn, nothing lit, no stopping pad). Then, with no press on a jump: (1) a slow wheel down - does a jump light by place,
// and does the pad come back; (2) mid-list, the search pressed, Tab down into the rows and on - is any focused row left
// under the stuck band (the pad is what keeps it clear); (3) Shift+Tab back up the rows. Beside it the control: the same
// at 1024 reached by the Users entry. Hunter, jump142.
import { open, signIn, users, go, lit, line, shot, say, J, closeAll, done, toTop, toY, settle, sleep, pressAt, wheel, frames, row, dump } from './e-lib.mjs'
say('e-j32e v1')
const out = []
for (const road of ['first-screen-then-1024', 'entry-at-1024']) {
  const s = await open('jump142', { w: road === 'entry-at-1024' ? 1024 : 820, h: 730 }); const P = s.page
  await signIn(s, 'ad2')
  if (road === 'first-screen-then-1024') { await go(s, 'admin'); await sleep(500); const cdp = await s.ctx.newCDPSession(P); const { windowId } = await cdp.send('Browser.getWindowForTarget'); await cdp.send('Browser.setWindowBounds', { windowId, bounds: { width: 1024, height: 730 } }); await sleep(800); await settle(s) } else await users(s)
  const pad = () => P.evaluate(() => { const cs = getComputedStyle(document.documentElement); return cs.scrollPaddingTop + '/' + (cs.getPropertyValue('--pin-band').trim() || '-') })
  const r = { road, rest: { lit: (await lit(s)).join('+'), pad: await pad() } }
  const seq = []
  for (let i = 0; i < 30; i++) { await wheel(s, 120, 800, 400); await frames(s, 3); const l = (await lit(s)).join('+'); const p = await pad(); const y = await P.evaluate(() => Math.round(scrollY)); if (!seq.length || seq.at(-1).l !== l || seq.at(-1).p !== p) seq.push({ y, l, p }) }
  r.wheel = seq
  await toY(s, 1500); await pressAt(s, '#accFind', 200)
  const under = []
  for (let i = 0; i < 30; i++) { await P.keyboard.press('Tab'); await sleep(90); await frames(s, 2); const f = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const t = document.getElementById('accTop').getBoundingClientRect(); return { k: a.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || a.id || a.tagName, top: Math.round(r.top), bandFoot: Math.round(t.bottom), pinned: !!a.closest('#accTop') } }); if (!f.pinned && f.top < f.bandFoot) under.push(f) }
  for (let i = 0; i < 20; i++) { await P.keyboard.press('Shift+Tab'); await sleep(90); await frames(s, 2); const f = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const t = document.getElementById('accTop').getBoundingClientRect(); return { k: a.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || a.id || a.tagName, top: Math.round(r.top), bandFoot: Math.round(t.bottom), pinned: !!a.closest('#accTop'), up: 1 } }); if (!f.pinned && f.top < f.bandFoot) { under.push(f); if (under.length < 3) await shot(s, `J32e-${road}-under-${under.length}`) } }
  r.underBand = under
  await shot(s, `J32e-${road}-end`)
  say('J32e', J(r)); out.push(r); await done(s)
}
const a = out[0], b = out[1]
row('J32 (d) consequence: nothing lit, no pad after the 820 first screen', a.rest.lit === '' && a.rest.pad.startsWith('auto') ? 'FAIL' : 'PASS', out, ['J32d-first-screen-then-1024-0.png', 'J32d-entry-at-1024-0.png', 'J32e-first-screen-then-1024-end.png'].concat(a.underBand.length ? ['J32e-first-screen-then-1024-under-1.png'] : []))
dump('j32e.json'); await closeAll()
