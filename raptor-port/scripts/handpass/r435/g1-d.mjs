// g1-d v1 (walker G1) — G1-32..G1-36: the document warning at sign-out. Only a browser that cannot keep a file makes a failed document save by itself:
// the test browser's WebKit on Windows (walk-scripts.md §7 (a)). So the phone size only. Run: --size=p (or s)
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-d v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=p').slice(7)
G.lot(`d-${sz}`, 'g1-d v1')
const N = x => `${sz}-${x}`
const card = s => s.page.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 1 && getComputedStyle(e).display !== 'none'
  const btn = document.querySelector('#loginForm button[type=submit]')
  const lo = document.getElementById('luser')
  const root = lo ? (lo.closest('form') ? lo.closest('form').parentElement : document.body) : document.body
  const t = vis(lo) ? root.innerText.replace(/\s+/g, ' ').slice(0, 500) : null
  return { card: vis(lo), user: lo ? lo.value : null, passLen: (document.getElementById('lpass') || { value: '' }).value.length, button: btn ? btn.textContent.trim() : null, disabled: btn ? btn.disabled : null, text: t, inApp: !!document.querySelector('#vWeek .day, #page-admin.on') && !vis(lo) }
})
const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); const r = t && t.getBoundingClientRect(); return t && r.width > 1 ? t.textContent.trim() : null })
/* make: S places a bid for Ranger with a file (the test browser cannot keep it), then signs out */
async function sMakeAndLogout(tag, { withFile = true } = {}) {
  const s = await G.mk(sz)
  await G.signInWar(s, 'ad')
  await G.openDay(s, 5, N(tag + '-open'))
  if (withFile) { await G.setRemarks(s, 'with file'); await G.blurRemarks(s); await G.attach(s, 'a1'); await sleep(600) }
  const nt1 = await noteNow(s); await shot(s, N(tag + '-attached'))
  await G.bid(s, 'LL', N(tag + '-bid'), 1500)
  const nt2 = await noteNow(s); say('  notes after attach/bid:', J([nt1, nt2, await s.page.evaluate(() => (window.__a282notes || []).slice(-4))]))
  await G.closeWin(s)
  /* the phone's menu, then Logout */
  if (!(await G.shown(s, '#drawerLogout'))) await press(s, '#burger', null, 600)
  await press(s, '#drawerLogout', N(tag + '-logout'), 0)
  return s
}
const series = async (s, label, dur = 16000, step = 700) => {
  const out = []; const t0 = Date.now(); let k = 0
  while (Date.now() - t0 < dur) { const c = await card(s); out.push({ t: Date.now() - t0, ...c }); if (!c.card && !out.slice(-3).some(x => x.card)) break; await sleep(step); k++ }
  return out
}
/* ---- G1-32: the warning appears, keeps its few seconds ---- */
{
  const s = await sMakeAndLogout('g32')
  const ser = await series(s, 'g32', 16000, 600)
  await shot(s, N('G1-32-end'))
  const first = ser.find(x => x.card)
  const withWarn = ser.filter(x => x.text && /ocument|file|photo/i.test(x.text))
  say('  series g32', J(ser.map(x => ({ t: x.t, card: x.card, btn: x.button, dis: x.disabled, text: x.text && x.text.slice(0, 160) }))))
  row(N('G1-32 document warning after a sign-out with a failed document (RECORD: words, length)'), 'RECORD', { warningSeenFromMs: withWarn[0] && withWarn[0].t, lastWithWarningMs: withWarn.length && withWarn[withWarn.length - 1].t, firstCardText: first && first.text, button: first && first.button, endedAtMs: ser[ser.length - 1].t, endCard: ser[ser.length - 1].card })
  await s.p.ctx.close()
}
/* ---- G1-33: R presses Sign in during the warning ---- */
{
  const s = await sMakeAndLogout('g33')
  await sleep(1200)
  const c0 = await card(s); await shot(s, N('G1-33-warning'))
  await s.page.fill('#luser', 'us'); await s.page.fill('#lpass', 'us')
  await press(s, '#loginForm button[type=submit]', N('g33-press'), 0)
  const ser = await series(s, 'g33', 9000, 500)
  await shot(s, N('G1-33-after'))
  say('  series g33', J(ser.map(x => ({ t: x.t, card: x.card, inApp: x.inApp, btn: x.button, dis: x.disabled, text: x.text && x.text.slice(0, 120) }))))
  const last = ser[ser.length - 1]
  const w = await G.recs(s, null)
  row(N('G1-33 R presses Sign in before the warning ends: the warning goes at once, R signs in'), 'RECORD', { warningBeforePress: c0.text, afterPress: ser.slice(0, 5).map(x => ({ t: x.t, inApp: x.inApp, card: x.card, text: x.text && x.text.slice(0, 100) })), end: { card: last.card, inApp: last.inApp } })
  await s.p.ctx.close()
}
/* ---- G1-34: wrong password / unknown name / switched-off? during the warning ---- */
{
  const s = await sMakeAndLogout('g34')
  await sleep(1200)
  const c0 = await card(s)
  const tries = [['us', 'wrongpw', 'wrong password for a seeded account'], ['nosuchman', 'x', 'unknown name']]
  const res = []
  for (const [u, p, lab] of tries) {
    const before = await card(s)
    if (!before.card) { res.push({ lab, skipped: 'card gone before this try' }); continue }
    await s.page.fill('#luser', u); await s.page.fill('#lpass', p)
    await press(s, '#loginForm button[type=submit]', N('g34-' + u), 0)
    await sleep(1500)
    const after = await card(s)
    res.push({ lab, warningBefore: /ocument|file/i.test(before.text || ''), cardAfter: after.card, textAfter: after.text && after.text.slice(0, 200), inApp: after.inApp })
    await shot(s, N('G1-34-' + u))
    if (!after.card) { await sleep(800) }
  }
  row(N('G1-34 wrong / unknown name during the warning: does the warning go (RECORD); no old session opens'), 'RECORD', { c0: c0.text, res })
  await s.p.ctx.close()
}
await G.finish()
