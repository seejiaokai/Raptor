// a283-a-g1b v1 (chat A283, Walker A, 5 Dec 26) — a second fresh desktop world (Chromium 1536x864) for W6 (long names
// from another squadron in three boxes, F-S8 / A-S2) and W7 F-S10 (a 149 man signs a 142 day), plus a 149 Monday signed
// by Saber for the phone's F-S7. Set-ups through Admin → Users and Quals only. Ends by saving the browser's storage the
// app wrote to the scratchpad, for the phone lot (a283-a-g2p.mjs).
// Run from raptor-port/: node scripts/handpass/a283/a283-a-g1b.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/a --state <file>
import * as L from './a283-a-lib.mjs'
const { sleep, say, J } = L
const argv = process.argv.slice(2); const STATE = argv[argv.indexOf('--state') + 1]
if (!STATE || argv.indexOf('--state') < 0) { console.error('--state <file> required'); process.exit(2) }
L.lot('g1b-desk', 'a283-a-g1b v2')
const p = await L.profile({ clock: L.CLOCK })
const s = await L.win(p)
const step = async (id, fn) => { try { await fn() } catch (e) { say('  STEP ERROR', id, String(e).slice(0, 300)); L.row(id, 'NOT WALKED', { error: String(e).slice(0, 300) }) } }
const opts = (bx, k) => (bx || []).find(b => b.k === k)?.opts.slice(1) || []

await L.signIn(s, 'ad')
const P = await L.people(s)
const LONG = ['Sidewinder', 'Talisman', 'Wildcard']

/* ---------- set-ups: Hunter Plan of 149 + Scheduler; three long-callsign 142 men made admins with Plan of 149 + Scheduler */
await step('setup', async () => {
  await L.pick(s, 142)
  const log = {}
  log.hunterPlan = await L.setAccess(s, 'Hunter', 149, 'plan')
  for (const cs of LONG) {
    await L.users(s); const row = await L.openRow(s, cs)
    const give = await L.shown(s, '#accGiveName'); const role = give ? null : await s.page.evaluate(() => document.getElementById('accEdRole')?.value)
    await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
    if (give) log[cs + '-signin'] = await L.giveSignIn(s, cs, cs.toLowerCase() + '142', 'admin')
    else if (role !== 'admin' && role !== 'master') log[cs + '-role'] = await L.setRole(s, cs, 'admin')
    else log[cs + '-role'] = 'already ' + role
    log[cs + '-plan'] = await L.setAccess(s, cs, 149, 'plan')
  }
  for (const cs of ['Hunter', ...LONG]) log[cs + '-tick'] = await L.schedTick(s, P[cs], true)
  const pic = await L.shot(s, 'setup-quals-ticks')
  say('SETUP', log)
  L.row('setup (g1b): Hunter Plan of 149 + Scheduler tick; Sidewinder, Talisman, Wildcard (142) admins with Plan of 149 + Scheduler tick — Admin → Users and Quals', 'RECORD', log, [pic])
})

/* ================= W6 F-S8 / A-S2 (desktop): three long outside names in one Signed line */
await step('W6-desk', async () => {
  await L.as(s, 'ad9'); await L.edit(s)
  const bx = await L.boxes(s, '#eWeek', 4)
  say('Fri boxes', bx.map(b => b.k + '=' + b.opts.slice(1).join('|')))
  await L.signAll(s, '#eWeek', 4, { cur: 'Merlin', sked: 'Sidewinder · 142', plan: 'Talisman · 142', appr: 'Wildcard · 142' })
  const cb = (await L.boxes(s, '#eWeek', 4)).map(b => b.closed)
  const pbx = await L.shot(s, 'W6-fri-boxes-chosen', '#eWeek .day[data-day="4"] .signoff, #eWeek .day[data-day="4"] .sgn')
  const pb = await L.publish(s, '#eWeek', 4, 'W6-fri-publish')
  const t = await L.threeScreens(s, 4, 'W6-fri')
  const want = J(['Merlin', 'Sidewinder · 142', 'Talisman · 142', 'Wildcard · 142'])
  const unsplit = k => (t[k].names || []).every(n => n.rows === 1)
  L.check('W6 F-S8/A-S2 (desktop): CUR CK Merlin and three long outside names — every name with its number on one row ("Sidewinder · 142" never split), nothing pushed past the page, on the three screens',
    pb.pressed && ['edit', 'board', 'view'].every(k => J(L.lineNames(t[k])) === want && unsplit(k) && t[k].docW <= t[k].vw),
    { closedBoxes: cb, edit: t.edit, board: t.board, view: t.view }, [pbx, ...t.pics])
})

/* ================= a 149 Monday signed by Saber (CUR CK Kestrel, the other three "Saber · 142") — for the phone's F-S7 */
await step('mon-saber', async () => {
  await L.as(s, 'ad'); await L.pick(s, 149); await L.edit(s)
  await L.signAll(s, '#eWeek', 0, { cur: 'Kestrel', sked: 'Saber · 142', plan: 'Saber · 142', appr: 'Saber · 142' })
  const pb = await L.publish(s, '#eWeek', 0, 'mon-saber-publish')
  const l = await L.signedLine(s, '#eWeek .day[data-day="0"]')
  L.row('set-up (g1b): 149 Monday published by Saber for the phone lot', pb.pressed ? 'RECORD' : 'NOT WALKED', { line: L.lineNames(l) })
})

/* ================= W7 F-S10: Kestrel (149) given Plan of 142 + Scheduler tick by Saber; signs SKED CK on 142's Monday */
await step('W7-FS10', async () => {
  await L.as(s, 'ad'); await L.pick(s, 149)
  const a = await L.setAccess(s, 'Kestrel', 142, 'plan', 'FS10-kestrel-plan-142')
  const tk = await L.schedTick(s, P.Kestrel, true)
  say('Kestrel plan/tick', a, tk)
  await L.as(s, 'ad9')
  const picked = await L.pick(s, 142); await L.edit(s)
  const bx = await L.boxes(s, '#eWeek', 0)
  L.row('W7 F-S10: 142 Monday\'s lists as Kestrel sees them (Plan of 142, Scheduler tick)', 'RECORD', { picked, inView: await L.inView(s), sked: opts(bx, 'sked'), plan: opts(bx, 'plan'), appr: opts(bx, 'appr'), curHasKestrel: opts(bx, 'cur').some(o => /Kestrel/.test(o)) })
  await L.signAll(s, '#eWeek', 0, { cur: 'Ace', sked: 'Kestrel · 149', plan: 'Saber', appr: 'Hunter' })
  const cb = (await L.boxes(s, '#eWeek', 0)).map(b => b.closed)
  const pbx = await L.shot(s, 'W7-FS10-142-mon-boxes', '#eWeek .day[data-day="0"] .sgn')
  const pb = await L.publish(s, '#eWeek', 0, 'W7-FS10-publish')
  const t = await L.threeScreens(s, 0, 'W7-FS10-142-mon')
  const want = J(['Ace', 'Kestrel · 149', 'Saber', 'Hunter'])
  L.check('W7 F-S10: on 142\'s Monday the SKED CK box and the Signed line read "Kestrel · 149"; Saber and Hunter (142\'s own) plain, on the three screens',
    pb.pressed && cb[1] === 'Kestrel · 149' && ['edit', 'board', 'view'].every(k => J(L.lineNames(t[k])) === want),
    { closedBoxes: cb, edit: L.lineNames(t.edit), board: L.lineNames(t.board), view: L.lineNames(t.view) }, [pbx, ...t.pics])
})

/* v2: the saves settle before the storage is copied — g1b v1's copy was taken straight after the last publish, and the
   phone opened a world without the last two publishes (149 Monday read DRAFT): the app writes in the background. Now:
   wait, reload, sign in, and prove both last publishes are read back from storage before the copy is taken. */
let proved = null
for (let i = 0; i < 4 && !proved; i++) {
  await sleep(4000)
  await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day', { timeout: 30000 }); await sleep(800)
  s.who = null; if (await L.shown(s, '#luser')) await L.signIn(s, 'ad'); else s.who = 'ad'
  await L.pick(s, 142); const a = await L.viewOnly(s, 0, 'state-proof-142-mon')
  await L.pick(s, 149); const b = await L.viewOnly(s, 0, 'state-proof-149-mon')
  say('state proof', i, L.lineNames(a.view), L.lineNames(b.view))
  if (L.lineNames(a.view) && L.lineNames(b.view)) proved = { m142: L.lineNames(a.view), m149: L.lineNames(b.view) }
}
L.row('the world read back after a reload before it is copied for the phone', proved ? 'RECORD' : 'NOT WALKED', proved || { why: 'the last publishes not read back after four reloads' })
await sleep(3000)
await s.p.ctx.storageState({ path: STATE })
say('STATE saved', STATE)
await L.finish()
