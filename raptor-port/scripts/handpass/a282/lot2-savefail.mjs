// Lot L2 — the `?savefail` test switch (his D1666; D2205 M2). Chat A282's FULL check, 5 Dec 26. Scenarios C16–C25 of
// `docs/superpowers/briefs/2026-12-05-msq-b1-rest-282-scenarios-combined.md`. Assertions of the RIGHT behaviour.
//   cd raptor-port && node scripts/handpass/a282/lot2-savefail.mjs --out <folder> [--base …] [--dist <built folder> | none] [--only C16,C17]
// Every scenario on REAL storage in a fresh profile (walk-scripts.md §3 — never ?fresh=1): "a browser that never opened
// the app" = a fresh profile's first load. The control (the build before tonight's change, "as today") is the SAME script
// run with `--dist <the base build>` into its own --out folder; the sheet compares the two results files (C21).
import * as L from './a282-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('L2-savefail', 'a282 lot2-savefail v1')

const cardState = s => s.page.evaluate(() => {
  const btn = document.querySelector('#loginForm button[type=submit]')
  const held = document.getElementById('lheld'), err = document.getElementById('lerr')
  const vis = e => !!e && e.getBoundingClientRect().width > 1 && getComputedStyle(e).display !== 'none'
  return { card: vis(document.getElementById('luser')), button: btn ? btn.textContent.trim() : null, disabled: btn ? btn.disabled : null, held: vis(held) ? held.textContent.trim() : null, err: vis(err) ? err.textContent.trim() : null, inApp: !!document.querySelector('#vWeek .day, #page-admin.on, #page-viewsched.on, #page-editsched.on') }
})
const retry = async (s, name) => { const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('.savestat button, .saveband button')].find(b => b.textContent.trim() === 'Retry' && b.getBoundingClientRect().width > 1); if (!b) return false; b.setAttribute('data-a282retry', '1'); return true }); if (!ok) { say('  no Retry drawn'); return null } return L.press(s, '[data-a282retry="1"]', name, 1200) }
/* watch the band from now on, every 100 ms: did it ever show? */
const bandWatch = s => s.page.evaluate(() => { window.__a282band = []; setInterval(() => { const e = [...document.querySelectorAll('.savestat, .saveband')].find(e => e.getBoundingClientRect().width > 1 && /Not saved|Not kept|Not sent/.test(e.textContent)); if (e) window.__a282band.push([Math.round(performance.now()), e.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)]) }, 100) })
const bandSeen = s => s.page.evaluate(() => (window.__a282band || []).slice(0, 3))
async function signInTimed(s, u, p) { const t0 = Date.now(); const ok = await L.signIn(s, u, p); return { ok, ms: Date.now() - t0, card: await cardState(s) } }

/* ============================== C16 (F11 = A10): a browser that never opened the app, with the switch — desktop and phone */
for (const [tag, size] of [['d', L.DESK], ['p', L.PHONE]]) {
  if (!L.want('C16')) break
  const p = await L.profile({ size }); const s = await L.win(p, '?savefail'); await L.notesOn(s)
  await sleep(10000)
  const b0 = await L.band(s); await L.shot(s, `C16${tag}-card-before-typing`)
  check(`C16${tag} the card shows no "Not saved" band before anyone has done anything (D1666: the switch is for seeing a person's refused save)`, !b0, { band: b0 }, [`C16${tag}-card-before-typing.png`])
  const r = await signInTimed(s, 'ad', 'a')
  await L.shot(s, `C16${tag}-after-sign-in`)
  check(`C16${tag} the first sign-in completes — never left at "Signing in…", no line under the button (D1666: "can be seen on his own iPhone" — he must get in)`, r.ok && r.card.inApp && !r.card.held, r, [`C16${tag}-after-sign-in.png`])
  await bandWatch(s); await sleep(30000)
  for (const pg of ['viewsched', 'inputs', 'quals', 'admin']) { await L.go(s, pg); await sleep(800) }
  const seen = await bandSeen(s); await L.shot(s, `C16${tag}-idle-and-pages`)
  row(`C16${tag} RECORD (reading (e), the reading's case — shown to him; the other side C17, a person's change refused): once in, with no change made, 30 s idle and four pages — did the band ever appear by itself`, 'RECORD', { appeared: seen.length > 0, first: seen }, [`C16${tag}-idle-and-pages.png`])
  await p.ctx.close()
}

/* ============================== C17 (F12): the band and Retry after a change; a reload */
if (L.want('C17')) {
  const p = await L.profile(); const s = await L.win(p, '?savefail'); await L.notesOn(s)
  await L.signIn(s, 'ad', 'a'); await L.pick(s, 149)
  await L.setRole(s, 'Osprey', 'admin', 'C17-change-osprey-admin')
  const b1 = await L.band(s)
  check('C17 the top bar reads "Not saved — keep this page open" with Retry (D1666; the failed-save contract)', /Not saved/.test(b1 || '') && /keep this page open/.test(b1 || ''), { band: b1 }, ['C17-change-osprey-admin.png'])
  await retry(s, 'C17-retry')
  const b2 = await L.band(s)
  check('C17 Retry is refused again while the switch is on: the band stays (D1666\'s recorded reading)', /Not saved/.test(b2 || ''), { band: b2 }, ['C17-retry.png'])
  const onPages = {}
  for (const pg of ['viewsched', 'inputs', 'leavewar']) { await L.go(s, pg); onPages[pg] = await L.band(s) }
  await L.shot(s, 'C17-band-on-leavewar')
  check('C17 the band stands on every page', Object.values(onPages).every(v => /Not saved/.test(v || '')), onPages, ['C17-band-on-leavewar.png'])
  await L.gotoApp(s, '?savefail')
  const r = await signInTimed(s, 'ad', 'a'); await L.pick(s, 149); await L.users(s); await L.openRow(s, 'Osprey')
  const sub = await L.rowText(s, '.acc-row[data-person]:has(.acc-name)') ; const os = await s.page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person]')].map(r => r.textContent.replace(/\s+/g, ' ').trim()).find(t => /^Osprey/.test(t)))
  await L.shot(s, 'C17-after-reload-osprey')
  check('C17 after the reload the refused change is gone (Osprey a member), the sign-in works at once (D1666: "reading what is saved still works")', r.ok && !r.card.held && /Member/i.test(os || ''), { r, os }, ['C17-after-reload-osprey.png'])
  await p.ctx.close()
}

/* ============================== C18 (F13 = A11): a browser that HAS opened the app, then the switch */
if (L.want('C18')) {
  const p = await L.profile(); const s = await L.win(p); await L.notesOn(s)
  await L.signIn(s, 'ad', 'a'); await L.addPerson(s, { cs: 'Keptone', ini: 'KO', seat: 'FCP' }); await L.signOut(s)
  await L.gotoApp(s, '?savefail')
  const r = await signInTimed(s, 'ad', 'a')
  await L.users(s); const kept = await s.page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person] .acc-name')].some(e => e.textContent.trim() === 'Keptone')); await L.shot(s, 'C18-kept-change-there')
  check('C18 the change kept before is there; the sign-in at once', r.ok && !r.card.held && kept, { r, kept }, ['C18-kept-change-there.png'])
  await L.addPerson(s, { cs: 'Failone', ini: 'FO', seat: 'FCP' }, 'C18-change-under-switch')
  const b = await L.band(s)
  check('C18 a change under the switch: the band and Retry, as C17', /Not saved/.test(b || ''), { band: b }, ['C18-change-under-switch.png'])
  /* (C19's opened-before half, on this profile) */
  await L.gotoApp(s, '?savefail'); if (!(await L.shown(s, '#luser'))) await L.signOut(s)
  const pass = await L.requestAccess(s, 'nobody2@mail', 'u149', 'Nobodytwo', 'NT', 'RCP', 'C19b-request-opened-before')
  check('C19b (opened before) the pass reads "Not sent yet", never "Waiting for an admin" (D1657/D1664)', /Not sent yet/.test(pass || '') && !/Waiting for an admin/.test(pass || ''), { pass }, ['C19b-request-opened-before.png'])
  await p.ctx.close()
}

/* ============================== C19 (F14 = A12): the access pass's "Not sent yet"; nobody else is touched */
if (L.want('C19')) {
  const p = await L.profile(); const s = await L.win(p, '?savefail'); await L.notesOn(s)
  const pass = await L.requestAccess(s, 'nobody@mail', 'u149', 'Nobody', 'NB', 'RCP', 'C19-request-under-switch')
  const b = await L.band(s)
  check('C19 the pass reads "Not sent yet" (never "Waiting for an admin" / "Request sent"), with the band and Retry on that screen', /Not sent yet/.test(pass || '') && !/Waiting for an admin|Request sent/.test(pass || '') && !!b, { pass, band: b }, ['C19-request-under-switch.png'])
  const sendBox = await L.boxOf(s, '#accSend'); if (sendBox) await s.page.mouse.dblclick(sendBox.x + sendBox.w / 2, sendBox.y + sendBox.h / 2)
  await retry(s, 'C19-retry'); await retry(s, null)
  const pass2 = await s.page.evaluate(() => (document.querySelector('.acc-pass, .login-card')?.textContent || '').replace(/\s+/g, ' ').trim())
  check('C19 Retry (twice) changes nothing: still "Not sent yet"', /Not sent yet/.test(pass2), { pass2 }, ['C19-retry.png'])
  const w2 = await L.win(p); await L.signIn(w2, 'ad9'); const lit = await L.bellLit(w2); await L.users(w2)
  const none = await w2.page.evaluate(() => { const e = document.getElementById('admNoWaiting'); return { noWaiting: e ? e.textContent.trim() : null, waiting: (document.getElementById('admWaiting')?.textContent || '').includes('nobody@mail') } })
  await L.shot(w2, 'C19-plain-window-kestrel')
  check('C19 in a plain window: nobody is waiting for access and Kestrel\'s bell is dark (D1666: "nobody else is touched")', !none.waiting && lit === false, { none, lit }, ['C19-plain-window-kestrel.png'])
  await p.ctx.close()
}

/* ============================== C20 (F15 = A13): signing out and in again under the switch — as it stands */
if (L.want('C20')) {
  const p = await L.profile(); const s = await L.win(p, '?savefail'); await L.notesOn(s)
  await L.signIn(s, 'ad', 'a'); await L.signOut(s)
  const a = await signInTimed(s, 'ad', 'a'); await L.shot(s, 'C20a-second-sign-in-no-change')
  check('C20 (a) signed in, nothing changed, signed out: the second sign-in goes straight through', a.ok && a.card.inApp && !a.card.held, a, ['C20a-second-sign-in-no-change.png'])
  await L.addPerson(s, { cs: 'Heldone', ini: 'HO', seat: 'FCP' })
  await L.signOut(s)
  const c0 = await cardState(s); const b0 = await L.band(s); await L.shot(s, 'C20b-card-after-sign-out')
  await s.page.fill('#luser', 'us'); await s.page.fill('#lpass', 'us'); await L.press(s, '#loginForm button[type=submit]', 'C20b-sign-in-pressed', 2500)
  const c1 = await cardState(s); const b1 = await L.band(s)
  row('C20 (b) RECORD (D2205 M2: "a sign-in … whose last person\'s save is still waiting is held until that save lands"; under the switch it never lands — the reading\'s case, shown to him): the card, its button and the line under it, and the band', 'RECORD', { beforePress: { c0, b0 }, afterPress: { c1, b1 } }, ['C20b-card-after-sign-out.png', 'C20b-sign-in-pressed.png'])
  check('C20 (b) Ranger is not let in while Saber\'s save waits (D2205 M2)', !c1.inApp, c1)
  await L.gotoApp(s, '?savefail')
  const r = await signInTimed(s, 'us', 'us'); await L.shot(s, 'C20-reload-gets-back-in')
  check('C20 opening the link again gets him back in', r.ok && r.card.inApp, r, ['C20-reload-gets-back-in.png'])
  await p.ctx.close()
}

/* ============================== C21 (F16 = A1 = A14): WITHOUT the switch nothing differs from today */
if (L.want('C21')) {
  const p = await L.profile(); const s = await L.win(p); await L.notesOn(s); await bandWatch(s)
  const r = await signInTimed(s, 'ad', 'a')
  await L.addPerson(s, { cs: 'Plainone', ini: 'PO', seat: 'FCP' }, 'C21-plain-change')
  await sleep(1500)
  await L.gotoApp(s); await bandWatch(s)
  const r2 = await signInTimed(s, 'ad', 'a'); await L.users(s)
  const kept = await s.page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person] .acc-name')].some(e => e.textContent.trim() === 'Plainone'))
  await L.signOut(s); const r3 = await signInTimed(s, 'us', 'us'); await L.signOut(s)
  const pass = await L.requestAccess(s, 'plainreq@mail', 'u149', 'Plainreq', 'PR', 'RCP', 'C21-plain-pass')
  const seen = await bandSeen(s)
  check('C21 the plain address: no band at any moment; the change kept after a reload; sign-out and sign-in immediate; the pass "Waiting for an admin" (D1666: "without it the app saves as always")', r.ok && r2.ok && r3.ok && !r3.card.held && kept && !seen.length && /Waiting for an admin/.test(pass || ''), { r, r2, r3, kept, band: seen, pass }, ['C21-plain-change.png', 'C21-plain-pass.png'])
  await p.ctx.close()
  /* the address's near misses — each in a fresh profile, one change, the band read */
  const near = {}
  for (const suf of ['?savefailx', '?nosavefail', '?savefail=1', '?x=1&savefail']) {
    const q = await L.profile(); const t = await L.win(q, suf); await L.signIn(t, 'ad', 'a'); await L.addPerson(t, { cs: 'Near' + Object.keys(near).length, ini: 'NR', seat: 'FCP' }); await sleep(1200)
    near[suf] = await L.band(t); await q.ctx.close()
  }
  row('C21 RECORD (Fable 16: "?savefailx" and "?nosavefail" must save; "?savefail=1" and "?x=1&savefail" must refuse): the band after one change at each address', 'RECORD', near)
  check('C21 the near misses that are not the switch save as plain', !near['?savefailx'] && !near['?nosavefail'], near)
}

/* ============================== C22 (F41 i): the sign-in pressed the instant the card appears */
if (L.want('C22')) {
  const p = await L.profile(); const page = await p.ctx.newPage(); const s = { p, page, errs: [], phone: false, name: 'c22' }
  page.on('pageerror', e => s.errs.push('PAGEERROR ' + e)); p.pages.push(s)
  await page.goto(L.BASE + '/?savefail'); await page.waitForSelector('#luser', { state: 'visible' })
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await page.click('#loginForm button[type=submit]')
  await sleep(8000); const c = await cardState(s); await L.shot(s, 'C22-instant-sign-in')
  check('C22 a sign-in pressed the instant the card appears (fresh profile, the switch on) does not hang at "Signing in…"', c.inApp && !c.held, c, ['C22-instant-sign-in.png'])
  await p.ctx.close()
}

/* ============================== C23 (A14, F41 iv): two windows of one profile, one with the switch — only that tab refuses */
if (L.want('C23')) {
  const p = await L.profile(); const plain = await L.win(p); await L.signIn(plain, 'ad', 'a'); await L.addPerson(plain, { cs: 'Seedone', ini: 'SO', seat: 'FCP' })
  const fail = await L.win(p, '?savefail'); await L.signIn(fail, 'ad', 'a'); await L.addPerson(fail, { cs: 'Failtwo', ini: 'FT', seat: 'FCP' }, 'C23-fail-tab-change')
  const bf = await L.band(fail)
  await plain.page.bringToFront(); await L.addPerson(plain, { cs: 'Plaintwo', ini: 'PT', seat: 'FCP' }, 'C23-plain-tab-change'); await sleep(1200)
  const bp = await L.band(plain)
  await L.gotoApp(plain); await L.signIn(plain, 'ad', 'a'); await L.users(plain)
  const kept = await plain.page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person] .acc-name')].map(e => e.textContent.trim()).filter(t => /^(Plaintwo|Failtwo|Seedone)$/.test(t)))
  check('C23 the switch tab refuses (band); the plain tab saves and keeps after a reload (D1666: "in the one tab opened with it")', /Not saved/.test(bf || '') && !bp && kept.includes('Plaintwo'), { bf, bp, kept })
  row('C23 RECORD: whether the switch tab\'s refused person shows in the plain tab after its reload (expected not)', 'RECORD', { kept })
  await p.ctx.close()
}

/* ============================== C24 (F41 vi, A40 tail): under the switch — Show and Mark all read */
if (L.want('C24')) {
  const p = await L.profile(); const s = await L.win(p); await L.notesOn(s)
  await L.signIn(s, 'ad9'); await L.setAccess(s, 'Hunter', '149', 'plan'); await L.signOut(s)
  await L.gotoApp(s, '?savefail'); await L.signIn(s, 'ad', 'a')
  await L.bellOpen(s); await L.showPress(s, '149', 'C24-show-149-under-switch'); const afterShow = await L.band(s)
  const b = await L.bellRead(s)
  if (b?.markAll) await L.press(s, '[data-testid="bell-markall"]', 'C24-mark-all-under-switch', 600)
  const afterMark = await L.band(s); await L.bellClose(s)
  row('C24 RECORD: under the switch, does a Show press, and Mark all read, bring the band', 'RECORD', { afterShow, afterMark, lines: b?.lines.map(l => [l.words, l.unread]) }, ['C24-show-149-under-switch.png', 'C24-mark-all-under-switch.png'])
  await L.gotoApp(s, '?savefail'); await L.signIn(s, 'ad', 'a'); await L.bellOpen(s, 'C24-after-reload'); const b2 = await L.bellRead(s)
  row('C24 RECORD: after a reload — the lines unread again? the 149 switch back as saved?', 'RECORD', { show: b2?.show.map(x => [x.t, x.on]), lines: b2?.lines.map(l => [l.words, l.unread]) }, ['C24-after-reload.png'])
  await p.ctx.close()
}

/* ============================== C25 (F41 vii): "Give sign-in" as an Admin under the switch */
if (L.want('C25')) {
  const p = await L.profile(); const s = await L.win(p, '?savefail'); await L.notesOn(s)
  await L.signIn(s, 'ad9')
  const n = await L.giveSignIn(s, 'Merlin', 'merlin@mail', 'admin', 'C25-give-under-switch')
  const b = await L.band(s)
  row('C25 RECORD: under the switch, does the screen claim "can sign in now" for a save that was refused; the band', 'RECORD', { notes: n, band: b }, ['C25-give-under-switch.png'])
  await p.ctx.close()
}

await L.finish()
