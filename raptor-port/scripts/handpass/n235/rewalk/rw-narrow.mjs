// rw-narrow v1 - U6 re-walk, step 2 (F-E2, lesson 40 "both ways"): his PC (Chromium started at 1.25; walker E's library,
// E_DIST/E_BUNDLE/E_OUT/E_LOG set by the runner) — the reproducer e-j32d only widens; this walks the other way. Hunter on
// jump142, Users reached by its entry at 1024 wide, "Incoming" pressed (held), the window then drawn to 820 with nothing
// pressed (the phone's layout): the phone's row of jumps, which one is lit, the stopping pad and band; then drawn back to
// 1024: one jump lit, the pad and band set, "People" pressed lands on the line. Each read at once and settled.
import { open, signIn, users, jumps, jstr, lit, line, shot, say, J, closeAll, done, settle, sleep, pressAt, toFoot, row, dump } from '../e/e-lib.mjs'
say('rw-narrow v1')
const s = await open('jump142', { w: 1024, h: 730 }); const P = s.page
const pad = () => P.evaluate(() => { const cs = getComputedStyle(document.documentElement); return { iw: innerWidth, spt: cs.scrollPaddingTop, band: cs.getPropertyValue('--pin-band').trim() || '(none)', phoneRow: [...document.querySelectorAll('.od-jumps > button.od-jump')].filter(b => b.getBoundingClientRect().width > 1).length, column: [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump')].filter(b => b.getBoundingClientRect().width > 1).length } })
const cdp = await s.ctx.newCDPSession(P); const { windowId } = await cdp.send('Browser.getWindowForTarget')
const widthTo = async w => { await cdp.send('Browser.setWindowBounds', { windowId, bounds: { width: w, height: 730 } }); await P.waitForFunction(w => Math.abs(innerWidth - w) < 40, w, { timeout: 5000 }).catch(() => {}) }
const out = {}
try {
  await signIn(s, 'ad2'); await users(s)
  out.at1024 = { ...(await pad()), jumps: jstr(await jumps(s)) }
  await pressAt(s, '#page-admin .adm-jumps [data-jump="incoming"]', 0); await settle(s); await sleep(400)
  out.held = { lit: (await lit(s)).join('+'), y: await P.evaluate(() => Math.round(scrollY)) }
  await shot(s, 'NW-1-held-1024')
  await widthTo(820)
  out.at820now = { ...(await pad()), lit: (await lit(s)).join('+'), jumps: jstr(await jumps(s)) }
  await settle(s); await sleep(500)
  out.at820 = { ...(await pad()), lit: (await lit(s)).join('+'), jumps: jstr(await jumps(s)), y: await P.evaluate(() => Math.round(scrollY)) }
  await shot(s, 'NW-2-at-820')
  await widthTo(1024)
  out.back1024now = { ...(await pad()), lit: (await lit(s)).join('+') }
  await settle(s); await sleep(500)
  out.back1024 = { ...(await pad()), lit: (await lit(s)).join('+'), jumps: jstr(await jumps(s)) }
  await shot(s, 'NW-3-back-1024')
  await toFoot(s); await pressAt(s, '#page-admin .adm-jumps [data-jump="people"]', 0); await settle(s); await sleep(300)
  const L = await line(s)
  out.people = { head: L.heads.people?.top, line: L.line, lit: (await lit(s)).join('+') }
  await shot(s, 'NW-4-people')
  const litOne = x => x && x.split('+').filter(Boolean).length === 1
  const ok = out.at820.phoneRow === 4 && litOne(out.at820.lit) && litOne(out.back1024.lit) && out.back1024.band !== '(none)' && Math.abs(out.people.head - out.people.line) <= 2
  row('F-E2 the other way (1024 -> 820 -> 1024)', ok ? 'PASS' : 'FAIL', out, ['NW-1-held-1024.png', 'NW-2-at-820.png', 'NW-3-back-1024.png', 'NW-4-people.png'])
} catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row('F-E2 the other way', 'NOT REACHED', String(e).slice(0, 200)) }
say('errs', J(s.errs)); row('rw-narrow console', s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump('rw-narrow.json'); await done(s); await closeAll()
