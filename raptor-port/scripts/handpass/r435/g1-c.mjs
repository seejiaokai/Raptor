// g1-c v1 (walker G1) — sign-in rows under ?savefail: G1-31 (save problem at startup), G1-29 / G1-30 (Sign in held), G1-28 (shared computer), one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-c v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`c-${sz}`, 'g1-c v1')
const N = x => `${sz}-${x}`
const cardState = s => s.page.evaluate(() => {
  const btn = document.querySelector('#loginForm button[type=submit]')
  const held = document.getElementById('lheld'), err = document.getElementById('lerr')
  const vis = e => !!e && e.getBoundingClientRect().width > 1 && getComputedStyle(e).display !== 'none'
  return { card: vis(document.getElementById('luser')), user: (document.getElementById('luser') || {}).value, pass: (document.getElementById('lpass') || {}).value, button: btn ? btn.textContent.trim() : null, disabled: btn ? btn.disabled : null, held: vis(held) ? held.textContent.trim() : null, err: vis(err) ? err.textContent.trim() : null, inApp: !!document.querySelector('#vWeek .day, #page-admin.on') && !vis(document.getElementById('luser')) }
})
/* ---- G1-31: a page whose first save failed, nobody signed out on it ---- */
{
  const p = await G.profile({ size: G.SIZES[sz], clock: G.CLOCK })
  const s = await G.win(p, '?savefail'); s.key = sz
  await sleep(4000)
  const b0 = await G.band(s)
  const t0 = Date.now(); const ok = await G.signIn(s, 'us')
  const c = await cardState(s); await shot(s, N('G1-31-after-sign-in'))
  row(N('G1-31 sign-in goes through on a ?savefail page, never held'), ok && c.inApp && !c.held ? 'PASS' : 'FAIL', { ms: Date.now() - t0, bandBefore: b0, card: c, bandAfter: await G.band(s) })
  await p.ctx.close()
}
/* ---- G1-29 / G1-30 / G1-28: S makes a change that cannot save, signs out, R presses Sign in ---- */
{
  const p = await G.profile({ size: G.SIZES[sz], clock: G.CLOCK })
  const s = await G.win(p, '?savefail'); s.key = sz
  await G.signIn(s, 'ad')
  await G.toWar(s); s.pid = await G.gridPid(s, 'Ranger')
  /* S changes something: places leave for Ranger (a war change) */
  await G.openDay(s, 5, N('g29-open'))
  await G.bid(s, 'LL', N('g29-bid'), 1500)
  await G.closeWin(s)
  const band = await G.band(s)
  say('  band after the change:', band); await shot(s, N('G1-29-band'))
  const undoBefore = await G.undoTitle(s)
  await G.signOut(s)
  const c0 = await cardState(s); await shot(s, N('G1-29-after-signout'))
  say('  card after sign-out:', J(c0))
  /* R presses Sign in */
  await s.page.fill('#luser', 'us'); await s.page.fill('#lpass', 'us')
  await press(s, '#loginForm button[type=submit]', N('G1-29-press'), 0)
  const series = []
  for (const ms of [100, 400, 1000, 2500, 5000, 9000, 14000, 20000]) {
    await sleep(ms - (series.length ? series[series.length - 1].t : 0))
    const c = await cardState(s); series.push({ t: ms, ...c, band: await G.band(s) })
    if (ms === 1000 || ms === 5000 || ms === 14000) await shot(s, N(`G1-29-held-${ms}`))
  }
  say('  held series', J(series))
  const held = series.find(x => x.held)
  row(N('G1-29 Sign in held: greyed "Signing in…" with "The last change has not saved yet — check the connection. Sign in waits until it saves."'), 'RECORD', { bandAfterChange: band, firstCard: c0, series: series.map(x => ({ t: x.t, button: x.button, disabled: x.disabled, held: x.held, err: x.err, inApp: x.inApp, user: x.user, passLen: (x.pass || '').length })) })
  const stillOut = series.every(x => !x.inApp)
  row(N('G1-29 never signed in by himself while the failure lasts'), stillOut ? 'PASS' : 'FAIL', { stillOut })
  const greyNoWords = series.filter(x => x.disabled && !x.held && !x.err)
  row(N('G1-30 a greyed Sign in with nothing written under it (RECORD)'), 'RECORD', { sampledGreyNoWords: greyNoWords.map(x => ({ t: x.t, button: x.button })), anyHeldWords: !!held })
  row(N('G1-29 save put back, then Retry / page reloads with name kept, password empty, "Saved. Press Sign in again."'), 'NOT WALKED', { why: '?savefail refuses every save for the whole page, so saving cannot be put back in the same tab; carried by signout-join.test.tsx "U2 — belt …" and "U5 — a save that never answers …"' })
  await p.ctx.close()
}
await G.finish()
