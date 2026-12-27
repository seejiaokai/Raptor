// sc-world v1 (chat A278's helper, 5 Dec 26) - the worlds the D3315 walk starts from, every step a press in the app on
// the frozen build (desktop Chromium at 125%), saved to .tmp/n278/worlds/<name>.json. A saved world is tied to its
// server's address: run this on the same SC_ORIGIN the walk uses, before the walk. Copied in part from
// scripts/handpass/n227/d/d-world.mjs and d-stage.mjs (chat 227's postOut through the Leave War, unchanged there).
//   plan.json  - Saber, on 142's Users: Hunter -> Plan of 149; Ranger -> View of 149.
//   lines.json - plan + Kestrel posts out, on 149's Leave War, dated today: Raven (WSO) and Osprey (pilot), both SANS -
//                a posting line about each on the bells of 149's admins and the master admin (the question's own example:
//                Saber on 142 taps the line about Raven, a 149 WSO). Saber's bell set to show 149 (its "Show
//                149" button, his own saved choice); Hunter (Plan of 149) gets 149's lines without it.
// SC_ORIGIN=http://localhost:4783 SC_DIST=<frozen folder> node scripts/handpass/n278/sc-world.mjs [ONLY=plan,lines]   (from raptor-port/)
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, go, pick, hit, vis, sleep, say, J, map, compact, setLines, waitNote, shot, bellLines, bellOpen, bellClose, want, TMP, W } from './sc-lib.mjs'
say('sc-world v1 (n278)')
mkdirSync(resolve(TMP, 'worlds'), { recursive: true })
const save = async (s, n) => { writeFileSync(resolve(TMP, 'worlds', n + '.json'), J(await s.ctx.storageState())); say('  saved world', n) }
const TT = id => `[data-testid="${id}"]`
const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][Number(TODAY.slice(5, 7)) - 1]
say('today', TODAY, MON)
let n = 0
const pic = (s, k) => shot(s, `world-${String(++n).padStart(2, '0')}-${k}`)

/* a posting out through the Leave War: the man's cell on today's date, the bid window's more actions -> Post out, the
   outcome chip (pressed only when not already lit - one is always lit, D3164), the date checked to read today, Post out */
async function postOut(s, cs, outcome) {
  const P = s.page
  await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await hit(s, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) { say('  postOut: no person', cs); return { ok: false, why: 'no person ' + cs } }
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await hit(s, TT('month-' + MON), 1200)
  if (!(await vis(s, cell).count())) { await pic(s, cs + '-nocell'); return { ok: false, why: 'no cell ' + cell } }
  await hit(s, cell, 800)
  if (!(await vis(s, TT('bid-more')).count())) { await pic(s, cs + '-nomore'); return { ok: false, why: 'no more-actions' } }
  await hit(s, TT('bid-more'), 500)
  await hit(s, TT('bid-postout'), 700)
  const chip = vis(s, TT('po-' + outcome)).first()
  if (!(await chip.count())) { await pic(s, cs + '-nochip'); return { ok: false, why: 'no chip ' + outcome } }
  if ((await chip.getAttribute('aria-pressed')) !== 'true') await hit(s, chip, 400)
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== TODAY) {
    await hit(s, TT('po-date'), 600)
    if (await vis(s, TT('dcal-day-' + TODAY)).count()) await hit(s, TT('dcal-day-' + TODAY), 600)
    else await hit(s, `.dcal button[data-iso="${TODAY}"]`, 600).catch(() => {})
  }
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  await pic(s, cs + '-sheet')
  await hit(s, TT('po-confirm'), 900)
  const note = await waitNote(s, 2500)
  await pic(s, cs + '-posted')
  if (await vis(s, '[data-testid="bid-cancel"]').count()) { await s.page.keyboard.press('Escape'); await sleep(400) }
  say('  posted', cs, outcome, 'date', d0, '->', d1, 'note', note)
  return { ok: d1 === TODAY, d0, d1, note }
}

if (want('plan')) {
  const s = await mk()
  try {
    await signIn(s, 'saber'); await users(s)
    say('  142 before:', compact(await map(s)))
    await setLines(s, 'Hunter', { 149: 'plan' })
    await setLines(s, 'Ranger', { 149: 'view' })
    say('  142 after:', compact(await map(s)))
    await pick(s, 149); await users(s); say('  149 (Saber):', compact(await map(s)))
    await pick(s, 142)
    await signOut(s)
    await save(s, 'plan')
    say('  errs', J(s.errs))
  } finally { await done(s) }
}
if (want('lines')) {
  const s = await mk({ state: W('plan') })
  try {
    await signIn(s, 'kestrel')
    const r1 = await postOut(s, 'Raven', 'sans')
    const r2 = await postOut(s, 'Osprey', 'sans')
    await users(s); say('  149 (Kestrel):', compact(await map(s)))
    say('  Kestrel bell', J(await bellLines(s)))
    /* Saber, the master admin: his bell shows 149's lines once he presses "149" under its "Show" (his own saved choice) */
    await as(s, 'saber'); await bellOpen(s)
    const b149 = vis(s, '[data-testid="bell-show"] button').filter({ hasText: /^149$/ }).first()
    if (await b149.count() && (await b149.getAttribute('aria-pressed')) !== 'true') await hit(s, b149, 500)
    say('  Saber bell shows 149:', await b149.getAttribute('aria-pressed').catch(() => null))
    await bellClose(s); say('  Saber bell', J(await bellLines(s)))
    await as(s, 'hunter'); say('  Hunter bell', J(await bellLines(s)))
    await signOut(s)
    await save(s, 'lines')
    say('  lines', J({ r1, r2 }), 'errs', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
