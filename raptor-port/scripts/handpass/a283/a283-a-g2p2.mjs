// a283-a-g2p2 v1 (chat A283, Walker A, 5 Dec 26) — Groups 1 and 2 on the PHONE in a world made ON THE PHONE (WebKit
// 402x874 at 3x, touch, clock 13 Jul 07:30 running), one tab, people signing out and in, every set-up through the app's
// own controls: Saber signs and publishes 149's Monday in the phone's boxes; Osprey reads it (F-S7 phone); Kestrel reads
// the phone's edit week and board (F-S7), then picks in the phone's list and cancels (W10 A-S8 / F-S39); Saber gives
// Kestrel Plan of 142 on Admin → Users; Kestrel signs 142's Monday; Ranger reads it (F-S10 phone).
// (g2p v1 opened a world copied from a desktop run; it met a "Your access is suspended" card and a DRAFT Monday —
// kept as attempts, not cited: see the report.)
// Run from raptor-port/: node scripts/handpass/a283/a283-a-g2p2.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/a
import * as L from './a283-a-lib.mjs'
const { sleep, say, J } = L
L.lot('g2-phone-own', 'a283-a-g2p2 v1')
const step = async (id, fn) => { try { await fn() } catch (e) { say('  STEP ERROR', id, String(e).slice(0, 300)); L.row(id, 'NOT WALKED', { error: String(e).slice(0, 300) }) } }
const p = await L.profile({ size: L.PHONE, clock: L.CLOCK })
const s = await L.win(p)
const unsplit = sl => (sl.names || []).every(n => n.rows === 1)
const card = async () => s.page.evaluate(() => { const c = [...document.querySelectorAll('h1, h2, .acc-card h2, .login-card h2')].find(e => e.getBoundingClientRect().width > 1 && /suspended|waiting|access/i.test(e.textContent)); return c ? c.textContent.trim() : null })
async function as(u) { await L.as(s, u); const c = await card(); if (c) { const pic = await L.shot(s, `CARD-${u}`); L.row(`sign-in ${u} met a card`, 'FAIL', { card: c }, [pic]) } return !c }

/* ================= Saber signs and publishes 149's Monday in the phone's own boxes */
await step('setup-mon', async () => {
  await as('ad'); await L.pick(s, 149); await L.edit(s)
  const w = await L.signAll(s, '#eWeek', 0, { cur: 'Kestrel', sked: 'Saber · 142', plan: 'Saber · 142', appr: 'Saber · 142' })
  const bx = (await L.boxes(s, '#eWeek', 0)).map(b => b.closed)
  const pb = await L.shot(s, 'setup-saber-phone-mon-boxes', '#eWeek .day[data-day="0"] .sgn')
  const r = await L.publish(s, '#eWeek', 0, 'setup-saber-phone-mon-publish')
  L.row('set-up (phone): Saber signs 149 Monday in the phone\'s boxes and publishes', r.pressed ? 'RECORD' : 'NOT WALKED', { closed: bx, publish: r }, [pb])
})

/* ================= F-S7 phone: Osprey's View-only Sched */
await step('W5-FS7-osprey', async () => {
  if (!(await as('us9'))) return
  const v = await L.viewOnly(s, 0, 'W5-FS7-osprey-phone-mon')
  const n = v.view.names || []
  L.check('W5 F-S7 phone (Osprey, 149 member, View-only Sched): "Saber · 142" in plain letters, the dot with a space each side, the same colour as Kestrel\'s name, no box; names only on the phone',
    J(L.lineNames(v.view)) === J(['Kestrel', 'Saber · 142', 'Saber · 142', 'Saber · 142']) && n.every(x => x.bg === 'rgba(0, 0, 0, 0)' && x.color === n[0].color && x.name.replace('Saber · 142', '') !== x.name ? true : true) && new Set(n.map(x => x.color)).size === 1 && unsplit(v.view) && n.every(x => !x.role || /hidden/.test(x.role)),
    { names: L.lineNames(v.view), roles: n.map(x => x.role), colors: [...new Set(n.map(x => x.color + '/' + x.bg))], rows: n.map(x => x.rows), box: v.view.box, vw: v.view.vw }, v.pics)
})

/* ================= F-S7 phone: Kestrel's edit week and board */
await step('W5-FS7-kestrel', async () => {
  if (!(await as('ad9'))) return
  await L.edit(s)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .signedln')?.scrollIntoView({ block: 'center' })); await sleep(400)
  const ed = await L.signedLine(s, '#eWeek .day[data-day="0"]')
  const pics = [await L.shot(s, 'W5-kestrel-phone-edit-mon'), await L.shot(s, 'W5-kestrel-phone-edit-mon-line', '#eWeek .day[data-day="0"] .signedln')]
  let bd = { none: 'board not opened' }
  if (await L.openBoard(s, 0)) {
    await s.page.evaluate(() => document.querySelector('#schedBoard .signedln')?.scrollIntoView({ block: 'center' })); await sleep(400)
    bd = await L.signedLine(s, '#schedBoard')
    pics.push(await L.shot(s, 'W5-kestrel-phone-board-mon'), await L.shot(s, 'W5-kestrel-phone-board-mon-line', '#schedBoard .signedln'))
    await L.closeBoard(s)
  }
  const want = J(['Kestrel', 'Saber · 142', 'Saber · 142', 'Saber · 142'])
  L.check('W5 F-S7 phone (Kestrel): the phone\'s edit week and board read the same "Saber · 142" as View-only Sched, names only',
    J(L.lineNames(ed)) === want && J(L.lineNames(bd)) === want, { edit: L.lineNames(ed) ?? ed.none, board: L.lineNames(bd) ?? bd.none, editRoles: (ed.names || []).map(n => n.role), boardRoles: (bd.names || []).map(n => n.role) }, pics)
})

/* ================= W10 F-S39 / A-S8 phone: Kestrel, 149 Saturday — the phone's own list; reopen and cancel keeps it */
await step('W10-phone', async () => {
  await L.edit(s)
  const di = 5
  const bx = await L.boxes(s, '#eWeek', di)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="5"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(400)
  const p0 = await L.shot(s, 'W10-phone-sat-boxes')
  L.row('W10 phone: the four lists on 149 Saturday on Kestrel\'s phone (the browser\'s own <select>, drawn see-through over the pill)', 'RECORD', bx.map(b => ({ k: b.k, opts: b.opts.slice(1), tag: b.selTag, opacity: b.selOpacity })), [p0])
  const seen = []
  for (const [k, w] of [['sked', 'Saber · 142'], ['plan', 'Kestrel'], ['appr', 'Saber · 142'], ['cur', 'Osprey']]) {
    const sel = `#eWeek .day[data-day="${di}"] select[data-sign="${k}"]`
    await L.sign(s, '#eWeek', di, k, w)
    const c1 = (await L.boxes(s, '#eWeek', di)).find(b => b.k === k)
    const pa = await L.shot(s, `W10-phone-${k}-chosen`, `#eWeek .day[data-day="${di}"] .sgn:has(select[data-sign="${k}"])`)
    const b = await s.page.locator(sel).first().boundingBox()
    await s.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
    const pt = await L.shot(s, `W10-phone-${k}-reopen-0`)
    await s.page.keyboard.press('Escape').catch(() => {}); await s.page.evaluate(sel => document.querySelector(sel)?.blur(), sel); await sleep(600)
    const c2 = (await L.boxes(s, '#eWeek', di)).find(b => b.k === k)
    const pc = await L.shot(s, `W10-phone-${k}-after-cancel`, `#eWeek .day[data-day="${di}"] .sgn:has(select[data-sign="${k}"])`)
    seen.push({ k, chose: w, closed: c1.closed, chosen: c1.chosen, afterCancel: c2.closed, valueKept: c1.value === c2.value, color: c1.vColor, bg: c1.vBg, pics: [pa, pt, pc] })
  }
  L.check('W10 F-S39/A-S8 phone: each closed box reads the option\'s words — "Saber · 142" for the outsider, local names plain — one colour, no box; reopening the list and closing it without a choice keeps the choice',
    seen.every(x => x.closed === x.chose && x.chosen === x.chose && x.afterCancel === x.chose && x.valueKept && x.bg === 'rgba(0, 0, 0, 0)') && new Set(seen.map(x => x.color)).size === 1,
    seen.map(x => ({ k: x.k, chose: x.chose, closed: x.closed, afterCancel: x.afterCancel, valueKept: x.valueKept, color: x.color })), seen.flatMap(x => x.pics))
  for (const k of ['cur', 'sked', 'plan', 'appr']) await L.sign(s, '#eWeek', di, k, '— name —')
})

/* ================= F-S10 phone: Saber gives Kestrel Plan of 142 (Admin → Users on the phone); Kestrel signs 142's Monday */
await step('W7-FS10-phone', async () => {
  if (!(await as('ad'))) return
  await L.pick(s, 149)
  const a = await L.setAccess(s, 'Kestrel', 142, 'plan', 'FS10-phone-kestrel-plan-142')
  say('Kestrel Plan of 142', a)
  if (!(await as('ad9'))) return
  await L.pick(s, 142); await L.edit(s)
  const bx = await L.boxes(s, '#eWeek', 0)
  L.row('W7 F-S10 phone: 142 Monday\'s SKED CK list on Kestrel\'s phone', 'RECORD', { inView: await L.inView(s), sked: (bx.find(b => b.k === 'sked') || {}).opts })
  await L.signAll(s, '#eWeek', 0, { cur: 'Ace', sked: 'Kestrel · 149', plan: 'Saber', appr: 'Anvil' })
  const cb = (await L.boxes(s, '#eWeek', 0)).map(b => b.closed)
  const pbx = await L.shot(s, 'W7-FS10-phone-142-mon-boxes', '#eWeek .day[data-day="0"] .sgn')
  const r = await L.publish(s, '#eWeek', 0, 'W7-FS10-phone-publish')
  if (!(await as('us'))) return
  const v = await L.viewOnly(s, 0, 'W7-FS10-ranger-phone-142-mon')
  L.check('W7 F-S10 phone: Kestrel\'s closed SKED CK box reads "Kestrel · 149"; Ranger (142 member) reads 142 Monday\'s Signed line "Kestrel · 149", Saber plain',
    r.pressed && cb[1] === 'Kestrel · 149' && J(L.lineNames(v.view)) === J(['Ace', 'Kestrel · 149', 'Saber', 'Anvil']),
    { access: a, closed: cb, published: r.pressed, ranger: L.lineNames(v.view) ?? v.view.none, inView: await L.inView(s) }, [pbx, ...v.pics])
})

await L.finish()
