// a283-a-g2p3 v1 (chat A283, Walker A, 5 Dec 26) — W6 (F-S8 / A-S2) on the PHONE in a world made on the phone (WebKit 402
// at 3x, clock 13 Jul 07:30 running): Saber makes Sidewinder, Talisman and Wildcard (142) admins with Plan of 149 on
// Admin → Users and ticks Scheduler on Quals; Kestrel signs 149's Friday with the three; Osprey reads it at 402 wide, then
// the same phone turned to 375 wide (the viewport set, the page reloaded).
// Run from raptor-port/: node scripts/handpass/a283/a283-a-g2p3.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/a
import * as L from './a283-a-lib.mjs'
const { sleep, say, J } = L
L.lot('g2-phone-long', 'a283-a-g2p3 v1')
const step = async (id, fn) => { try { await fn() } catch (e) { say('  STEP ERROR', id, String(e).slice(0, 300)); L.row(id, 'NOT WALKED', { error: String(e).slice(0, 300) }) } }
const p = await L.profile({ size: L.PHONE, clock: L.CLOCK })
const s = await L.win(p)
const unsplit = sl => (sl.names || []).every(n => n.rows === 1)
const LONG = ['Sidewinder', 'Talisman', 'Wildcard']
const WANT = J(['Merlin', 'Sidewinder · 142', 'Talisman · 142', 'Wildcard · 142'])

await step('setup', async () => {
  await L.signIn(s, 'ad'); await L.pick(s, 142)
  const P = await L.people(s)
  const log = {}
  for (const cs of LONG) {
    log[cs + '-signin'] = await L.giveSignIn(s, cs, cs.toLowerCase() + '142', 'admin')
    log[cs + '-plan'] = await L.setAccess(s, cs, 149, 'plan')
  }
  for (const cs of LONG) log[cs + '-tick'] = await L.schedTick(s, P[cs], true)
  const pic = await L.shot(s, 'setup-phone-quals')
  say('SETUP', log)
  L.row('set-up (phone): Sidewinder, Talisman, Wildcard given a sign-in as admins, Plan of 149, the Scheduler tick — on the phone', 'RECORD', log, [pic])
})

await step('W6-phone', async () => {
  await L.as(s, 'ad9'); await L.edit(s)
  const bx = await L.boxes(s, '#eWeek', 4)
  say('Fri lists', bx.map(b => b.k + '=' + b.opts.slice(1).join('|')))
  await L.signAll(s, '#eWeek', 4, { cur: 'Merlin', sked: 'Sidewinder · 142', plan: 'Talisman · 142', appr: 'Wildcard · 142' })
  const cb = (await L.boxes(s, '#eWeek', 4)).map(b => b.closed)
  const pbx = await L.shot(s, 'W6-phone-fri-boxes', '#eWeek .day[data-day="4"] .sgn')
  const r = await L.publish(s, '#eWeek', 4, 'W6-phone-fri-publish')
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="4"] .signedln')?.scrollIntoView({ block: 'center' })); await sleep(400)
  const ed = await L.signedLine(s, '#eWeek .day[data-day="4"]')
  const pe = await L.shot(s, 'W6-phone-kestrel-edit-fri-line', '#eWeek .day[data-day="4"] .signedln')
  L.check('W6 F-S8 phone (Kestrel\'s edit week, 402): the closed boxes and the Signed line hold each long name whole with its number',
    r.pressed && J(cb) === WANT && J(L.lineNames(ed)) === WANT && unsplit(ed) && ed.docW <= ed.vw, { closed: cb, line: L.lineNames(ed), rows: (ed.names || []).map(x => [x.name, x.rows, x.left, x.right, x.top]), box: ed.box, docW: ed.docW, vw: ed.vw }, [pbx, pe])
  await L.as(s, 'us9')
  for (const w of [402, 375]) {
    if (w === 375) { await s.page.setViewportSize({ width: 375, height: 812 }); await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day', { timeout: 30000 }); await sleep(800); if (await L.shown(s, '#luser')) { s.who = null; await L.signIn(s, 'us9') } }
    const v = await L.viewOnly(s, 4, `W6-osprey-phone${w}-fri`)
    L.check(`W6 F-S8/A-S2 phone ${w} (Osprey, View-only Sched): the four names readable, each long outside name whole with its number on one row, the line wraps, nothing wider than the screen`,
      J(L.lineNames(v.view)) === WANT && unsplit(v.view) && v.view.docW <= v.view.vw && v.view.box.right <= v.view.vw,
      { width: await s.page.evaluate(() => innerWidth), names: L.lineNames(v.view), rows: (v.view.names || []).map(x => [x.name, x.rows, x.left, x.right, x.top]), box: v.view.box, docW: v.view.docW }, v.pics)
  }
})

await L.finish()
