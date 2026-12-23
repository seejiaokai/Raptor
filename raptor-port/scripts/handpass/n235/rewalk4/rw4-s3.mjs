// rw4-s3 v2 - U6 re-walk 4, step 3: the plain hold still right. Hunter on jump142.
//   RUN     - mid-list (PC 1500, phone 1200), "Outgoing" pressed: it runs to its heading (the page to its end), stays lit
//             through the run and at rest (read again 2.5s on), and its heading turns white at rest (after the last scroll).
//   HIS     - mid-list, "From other squadrons" / "Others" pressed; 150ms into the run his own scroll: PC the wheel turned
//             up; phone the finger (stand-in: a touchmove sent to the list, then the page moved up by the browser) -
//             the hold ends at once (the place lit from the scroll's first frames), no white ever.
//   ENDNOTHING (phone) - "Incoming" at the foot, 40ms later a finger that moves nothing: Incoming stays lit and turns
//             white (the PC's wheel / End / Page Down at the page's end is round 3's rw-a7, run apart).
// RW_DEV pc|phone; RW_TAG the build.
const DEV = process.env.RW_DEV || 'pc'
const L = DEV === 'phone' ? await import('../p/p-lib.mjs') : await import('../d/d-lib.mjs')
import { rec4Start, rec4Stop, rec4Sum, whiteOnAt, pressAtT, heads, fingerNothing } from './rw4-rec.mjs'
const { open, signIn, users, say, J, settle, sleep, toFoot, assertWhole, row, dump, shot, closeAll, done } = L
const TAG = (process.env.RW_TAG || 'new') + '-S3-' + DEV
say('rw4-s3 v2', TAG)
const OTH = 'others'
const jsel = k => DEV === 'phone' ? `.od-jumps > button.od-jump[data-jump="${k}"]` : `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`
const press = async k => DEV === 'phone' ? L.tapAt(s, jsel(k), null, 0) : L.pressAt(s, jsel(k), 0)
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const MID = DEV === 'phone' ? 1200 : 1500
const toMid = async () => { if (DEV === 'phone') await L.scrollToY(s, MID); else await L.toY(s, MID); await sleep(1900) }
const litNow = async () => (await L.lit(s)).join('+')
// RUN
for (const rep of [1, 2]) {
  const id = `${TAG}-run-outgoing-${rep}`
  try {
    await toMid()
    const y0 = (await heads(P)).y
    await rec4Start(P)
    await press('outgoing')
    const wh = await P.waitForFunction(() => document.getElementById('accOutHead')?.getAttribute('data-jumpwhite') === 'on', null, { timeout: 2500, polling: 'raf' }).then(() => true, () => false)
    await shot(s, id + (wh ? '-white' : '-nowhite'))
    await sleep(2500)
    const r = await rec4Stop(P)
    const t1 = pressAtT(r, 'outgoing'), wOn = whiteOnAt(r, 'outgoing')
    const sc = r.ev.filter(e => e[1] === 'scroll' && e[0] >= t1)
    const last = sc.at(-1)?.[0] ?? null
    const after = [...new Set(r.frames.filter(x => x[0] >= t1 + 40).map(x => x[2]))]
    const lit25 = await litNow()
    await shot(s, id + '-at-rest-2_5s')
    const ok = after.length === 1 && after[0] === 'outgoing' && lit25 === 'outgoing' && wOn != null && last != null && wOn >= last && sc.length > 0
    row(id, ok ? 'PASS' : 'FAIL', { y0, endY: (await heads(P)).y, pressAt: t1, firstScroll: sc[0]?.[0] ?? null, lastScroll: last, whiteOn: wOn, whiteAfterLastScroll: wOn != null && last != null ? wOn - last : null, litAfterPress: after, litAt2_5sAfterRest: lit25, sum: rec4Sum(r) }, [id + (wh ? '-white' : '-nowhite') + '.png', id + '-at-rest-2_5s.png'])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(id, 'NOT REACHED', String(e).slice(0, 200)) }
}
// HIS
for (const rep of [1, 2]) {
  const id = `${TAG}-his-scroll-during-run-${rep}`
  try {
    await toMid()
    await rec4Start(P)
    await press(OTH)
    /* v2: the phone's finger at 60ms (WebKit's test browser ends this run in ~200ms: at 150ms v1's finger came after the
       run's rest); the verdict no longer asks where the page ends - after his wheel, Chromium's own smooth scroll carries
       the page on to the foot, the browser alone doing the same with no jump pressed (rw4-s3probe v2), both builds -
       RECORD, not the hold */
    await sleep(DEV === 'phone' ? 60 : 150)
    if (DEV === 'phone') { await fingerNothing(P); await P.evaluate(() => window.scrollBy({ top: -150, behavior: 'instant' })) }
    else { await P.mouse.move(1100, 450); await P.mouse.wheel(0, -150) }
    await sleep(100)
    await shot(s, id + '-just-after')
    await sleep(2200)
    const r = await rec4Stop(P)
    const t1 = pressAtT(r, OTH)
    const tIn = r.ev.find(e => ['wheel', 'touchmove'].includes(e[1]))?.[0] ?? null
    const sIn = r.ev.find(e => e[1] === 'scroll' && tIn != null && e[0] >= tIn)?.[0] ?? null
    const f1 = [...new Set(r.frames.filter(x => sIn != null && x[0] >= sIn + 20 && x[0] <= sIn + 90).map(x => x[2]))]
    const anyWhite = r.ev.filter(e => e[1] === 'white' && e[3] === 'on').map(e => `${e[0]}:${e[2]}`)
    const endLit = await litNow(), endY = (await heads(P)).y
    const ok = sIn != null && !f1.includes(OTH) && anyWhite.length === 0
    row(id, ok ? 'PASS' : 'FAIL', { pressAt: t1, hisInputAt: tIn, hisScrollAt: sIn, litJustAfterHisScroll: f1, whites: anyWhite, endLit, endY, sum: rec4Sum(r) }, [id + '-just-after.png'])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(id, 'NOT REACHED', String(e).slice(0, 200)) }
}
// ENDNOTHING (phone)
if (DEV === 'phone') for (const rep of [1, 2]) {
  const id = `${TAG}-finger-nothing-at-end-${rep}`
  try {
    await L.scrollBy(s, -300); await toFoot(s); await sleep(1900)
    await rec4Start(P)
    await press('incoming')
    await sleep(40)
    await fingerNothing(P)
    const wh = await P.waitForFunction(() => document.getElementById('accInHead')?.getAttribute('data-jumpwhite') === 'on', null, { timeout: 2500, polling: 'raf' }).then(() => true, () => false)
    await shot(s, id + (wh ? '-white' : '-nowhite'))
    await sleep(1800)
    const r = await rec4Stop(P)
    const t1 = pressAtT(r, 'incoming'), wOn = whiteOnAt(r, 'incoming')
    const after = [...new Set(r.frames.filter(x => x[0] >= t1 + 40).map(x => x[2]))]
    const ok = after.length === 1 && after[0] === 'incoming' && wOn != null
    row(id, ok ? 'PASS' : 'FAIL', { pressAt: t1, whiteOn: wOn, litAfterPress: after, sum: rec4Sum(r) }, [id + (wh ? '-white' : '-nowhite') + '.png'])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(id, 'NOT REACHED', String(e).slice(0, 200)) }
}
say('errs', J(s.errs)); row(`${TAG} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump(`rw4-${TAG}.json`); await done(s); await closeAll()
