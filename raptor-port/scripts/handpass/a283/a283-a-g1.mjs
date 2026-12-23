// a283-a-g1 v2 (chat A283, Walker A, 5 Dec 26) — Groups 1 and 2 on the DESKTOP, one fresh world (Chromium 1536x864):
// W11 (who is offered, before and after Hunter's Scheduler tick), W12 (142's own boxes plain), W10 (option against the
// closed box, all four boxes), W7 F-S9 (a mixed day), W1/W3/W5/W8/W9 on 149's days (the Signed line on the three
// screens, amendments, the working boxes beside the issued line, Undo/Redo, the board's look at older versions), F-S12
// (who looks), A-S9 (leave the week, the squadron, reload, Logout, sign in again).
// Run from raptor-port/: node scripts/handpass/a283/a283-a-g1.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/a
import * as L from './a283-a-lib.mjs'
const { sleep, say, J } = L
L.lot('g1-desk', 'a283-a-g1 v3')
/* v3: the clock set to the demo's week and left running (a283-a-lib CLOCK) — v2 ran on the real date, 5 Dec, so a
   right or a tick given in the walk never covered the July week on screen (its W11 / W10 / W12 / A-S4 FAILs were that) */
const p = await L.profile({ clock: L.CLOCK })
L.say('page clock', L.CLOCK.toISOString())
const s = await L.win(p)
const DOT = ' · '
const has142 = t => /· 142/.test(t || '')
const step = async (id, fn) => { try { await fn() } catch (e) { say('  STEP ERROR', id, String(e).slice(0, 300)); L.row(id, 'NOT WALKED', { error: String(e).slice(0, 300) }) } }
async function reloadIn(u) {
  await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day', { timeout: 30000 }); await sleep(600)
  if (await L.shown(s, '#luser')) { s.who = null; await L.signIn(s, u) }
}
const opts = (bx, k) => (bx || []).find(b => b.k === k)?.opts.slice(1) || []

/* ---------- the world as it starts: the rights rows (read only) */
await L.signIn(s, 'ad')
const grants = await s.page.evaluate(() => Object.keys(localStorage).filter(k => /grant:|home:/.test(k)).map(k => k + ' = ' + localStorage.getItem(k).slice(0, 200)))
say('GRANTS/HOMES', grants)
const P = await L.people(s)
/* the demo as it stands has two squadrons (142, 149) and Hunter has None of 149 (probe, 5 Dec): the brief's "Plan of 149"
   is given here through Admin → Users, as an admin would */
let grantsAfter = []
await step('setup-hunter-plan', async () => {
  await L.pick(s, 142)
  const n = await L.setAccess(s, 'Hunter', 149, 'plan', 'setup-hunter-plan-149')
  grantsAfter = await s.page.evaluate(() => Object.keys(localStorage).filter(k => /grant/i.test(k) || /grant/i.test(localStorage.getItem(k) || '')).map(k => k + ' = ' + (localStorage.getItem(k) || '').replace(/.*?(.{0,80}grant.{0,160}).*/s, '$1')))
  say('Hunter Plan', n, grantsAfter)
  L.row('setup: Saber gives Hunter (142 admin) Plan of 149 on Admin → Users', 'RECORD', { notes: n, grantRows: grantsAfter.slice(0, 6) })
})

/* ================= W11 before: Kestrel's lists on 149 before Hunter has the Scheduler tick */
let before = null
await step('W11-before', async () => {
  await L.as(s, 'ad9'); await L.edit(s)
  const n = await L.inView(s)
  before = { mon: await L.boxes(s, '#eWeek', 0), fri: await L.boxes(s, '#eWeek', 4) }
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(300)
  const pic = await L.shot(s, 'W11-kestrel-149-before-tick')
  say('W11 before', n, J(before.mon.map(b => b.k + '=' + b.opts.slice(1).join('|'))))
  const three = ['sked', 'plan', 'appr'].map(k => opts(before.mon, k))
  const bad = three.flat().filter(o => /^(Hunter|Ranger|Mako)/.test(o))
  L.check('W11 F-S40/A-S7 (before the tick): Hunter (no Scheduler tick), Ranger (member), Mako (150, no right in 149) not offered on 149; CUR CK 149 own only',
    n === '149' && !bad.length && opts(before.mon, 'cur').every(o => !/·/.test(o)) && opts(before.mon, 'cur').length > 0,
    { picked: n, cur: opts(before.mon, 'cur'), sked: three[0], plan: three[1], appr: three[2], unwanted: bad }, [pic])
})

/* ================= set-up: Saber ticks Hunter's Scheduler on 142's Quals (the app's own control) */
await step('setup-hunter-tick', async () => {
  await L.as(s, 'ad'); await L.pick(s, 142)
  const r = await L.schedTick(s, P.Hunter, true)
  const pic = await L.shot(s, 'setup-quals-hunter-tick')
  say('Hunter tick', r)
  if (!r.after) throw new Error('Hunter tick not set: ' + J(r))
  L.row('setup: Hunter (142 admin) given the Scheduler tick on Quals by Saber', 'RECORD', r, [pic])
})

/* ================= W11 after: the same lists — only Hunter added, as "Hunter · 142", CUR CK unchanged */
let after = null
await step('W11-after', async () => {
  await L.as(s, 'ad9'); await L.edit(s)
  after = { mon: await L.boxes(s, '#eWeek', 0), fri: await L.boxes(s, '#eWeek', 4) }
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(300)
  const pic = await L.shot(s, 'W11-kestrel-149-after-tick')
  const diff = {}
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const b = opts(before.mon, k), a = opts(after.mon, k)
    diff[k] = { added: a.filter(x => !b.includes(x)), gone: b.filter(x => !a.includes(x)), now: a }
  }
  const ok = ['sked', 'plan', 'appr'].every(k => J(diff[k].added) === J(['Hunter · 142']) && !diff[k].gone.length) && !diff.cur.added.length && !diff.cur.gone.length
  const order = ['sked', 'plan', 'appr'].map(k => diff[k].now)
  const ownFirst = order.every(l => { const i = l.findIndex(x => /·/.test(x)); return i < 0 || l.slice(i).every(x => /·/.test(x)) })
  L.check('W11 F-S40/A-S7 (after the tick): only "Hunter · 142" added to SKED CK, PLANNED BY, APPROVED BY; nothing gone; CUR CK unchanged; outsiders after the day\'s own',
    ok && ownFirst, { diff, ownFirst }, [pic])
})

/* ================= W11: a day outside Hunter's Plan — the dated right */
await step('W11-outside-plan', async () => {
  /* the week before (Jul 06) is before the day his Plan was given — the week strip's own button */
  await L.as(s, 'ad9'); await L.edit(s)
  const wk = async lbl => { const ok = await s.page.evaluate(l => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === l); if (!b) return false; document.querySelectorAll('[data-a283awk]').forEach(e => e.removeAttribute('data-a283awk')); b.setAttribute('data-a283awk', '1'); return true }, lbl); if (ok) await L.press(s, '[data-a283awk="1"]', null, 1500); return ok }
  const went = await wk('Jul 06')
  const head = await s.page.evaluate(() => (document.querySelector('#eWeek .day')?.textContent || '').replace(/\s+/g, ' ').slice(0, 40))
  const bx = await L.boxes(s, '#eWeek', 0)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"]')?.scrollIntoView({ block: 'start' })); await sleep(300)
  const pic = await L.shot(s, 'W11-kestrel-jul06-before-plan')
  await wk('Jul 13')
  if (went && bx && bx.length) {
    const three = ['sked', 'plan', 'appr'].map(k => opts(bx, k))
    L.check('W11 F-S40/A-S7: on a day before Hunter\'s Plan was given (the week of Jul 06), his name is not offered in any box',
      three.every(o => !o.some(x => /^Hunter/.test(x))), { head, sked: three[0], plan: three[1], appr: three[2], disabled: bx.map(b => b.disabled), rows: grantsAfter.slice(0, 4) }, [pic])
    return
  }
  L.row('W11 F-S40/A-S7: Hunter on a day before his Plan starts', 'NOT WALKED', { went, head, boxes: bx, pic })
  L.row('W11 F-S40/A-S7: Hunter on a day before his Plan starts (other doors)', 'NOT WALKED',
    { why: 'Admin → Users gives a right only from today (None / View / Plan, no start date); the week on screen is the week marked Today, so no day before his Plan is on any page the app reaches; Mako (150) not walked either — this demo has no squadron 150 (Admin → Users "From other squadrons 0", the picker lists 142 and 149)', rows: grantsAfter.slice(0, 6) })
})

/* ================= W12 F-S41: 142's own boxes — Hunter and Saber plain */
await step('W12', async () => {
  await L.as(s, 'ad2'); await L.pick(s, 142); await L.edit(s)
  const bx = await L.boxes(s, '#eWeek', 0)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(300)
  const pic = await L.shot(s, 'W12-hunter-142-boxes')
  const sk = opts(bx, 'sked'), pl = opts(bx, 'plan')
  L.check('W12 F-S41: on 142\'s own day SKED CK and PLANNED BY offer Hunter and Saber plain, no "· 142" anywhere',
    sk.includes('Hunter') && sk.includes('Saber') && pl.includes('Hunter') && pl.includes('Saber') && ![...sk, ...pl, ...opts(bx, 'appr'), ...opts(bx, 'cur')].some(o => /·/.test(o)),
    { picked: await L.inView(s), sked: sk, plan: pl }, [pic])
  /* and the closed box after a pick */
  await L.sign(s, '#eWeek', 0, 'plan', 'Hunter')
  const b2 = await L.boxes(s, '#eWeek', 0)
  const pic2 = await L.shot(s, 'W12-hunter-142-plan-chosen', '#eWeek .day[data-day="0"] .sgn')
  const cl = b2.find(b => b.k === 'plan').closed
  L.check('W12 F-S41: the closed PLANNED BY box on 142 reads "Hunter" plain', cl === 'Hunter', { closed: cl }, [pic2])
  await L.sign(s, '#eWeek', 0, 'plan', '— name —')
})

/* ================= W10 F-S39 / A-S6: Kestrel, 149 Friday — every option against its closed box */
await step('W10-desk', async () => {
  await L.as(s, 'ad9'); await L.edit(s)
  const di = 4
  const bx = await L.boxes(s, '#eWeek', di)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="4"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(300)
  const pic0 = await L.shot(s, 'W10-kestrel-fri-boxes-empty')
  L.row('W10 F-S39: every option of the four boxes (149 Friday, Kestrel)', 'RECORD', { cur: opts(bx, 'cur'), sked: opts(bx, 'sked'), plan: opts(bx, 'plan'), appr: opts(bx, 'appr'), tag: bx.map(b => b.selTag + ' opacity ' + b.selOpacity) }, [pic0])
  const three = ['sked', 'plan', 'appr']
  L.check('W10 F-S39: SKED CK, PLANNED BY, APPROVED BY list 149\'s own plain, then "Hunter · 142", "Saber · 142"; CUR CK 149\'s own only, no numbers; the list is the browser\'s own <select>',
    three.every(k => { const o = opts(bx, k); const i = o.indexOf('Hunter · 142'), j = o.indexOf('Saber · 142'); return i >= 0 && j >= 0 && o.slice(0, Math.min(i, j)).every(x => !/·/.test(x)) }) && opts(bx, 'cur').every(o => !/·/.test(o)) && bx.every(b => b.selTag === 'SELECT'),
    { sked: opts(bx, 'sked'), plan: opts(bx, 'plan'), appr: opts(bx, 'appr'), cur: opts(bx, 'cur') }, [pic0])
  for (const k of three) {
    const seen = []
    for (const w of ['Kestrel', 'Hunter · 142', 'Saber · 142']) {
      const r = await L.sign(s, '#eWeek', di, k, w)
      const b = (await L.boxes(s, '#eWeek', di)).find(b => b.k === k)
      const pic = await L.shot(s, `W10-${k}-${w.replace(/\W+/g, '')}`, `#eWeek .day[data-day="${di}"] .sgn:has(select[data-sign="${k}"])`)
      seen.push({ chose: w, closed: b.closed, chosen: b.chosen, color: b.vColor, bg: b.vBg, pic, wins: r.wins })
    }
    const colors = new Set(seen.map(x => x.color)), bgs = new Set(seen.map(x => x.bg))
    L.check(`W10 F-S39/A-S6 ${k}: the closed box reads the same words as the option chosen — local plain, "Hunter · 142" (Plan holder), "Saber · 142" (master admin); one colour, no box behind it`,
      seen.every(x => x.closed === x.chose && x.chosen === x.chose) && colors.size === 1 && [...bgs].every(b => b === 'rgba(0, 0, 0, 0)'),
      seen, seen.map(x => x.pic))
  }
  const cur = await L.sign(s, '#eWeek', di, 'cur', 'Merlin')
  const b = (await L.boxes(s, '#eWeek', di)).find(b => b.k === 'cur')
  L.check('W10 A-S6 CUR CK: a 149 man reads plain in the closed box; no outsider offered', b.closed === 'Merlin' && b.opts.every(o => !/·/.test(o)), { closed: b.closed, opts: b.opts.slice(1) })
  for (const k of ['cur', 'sked', 'plan', 'appr']) await L.sign(s, '#eWeek', di, k, '— name —')
})

/* ================= W7 F-S9: a mixed day — Kestrel signs 149's Wednesday: only Saber numbered */
await step('W7-FS9', async () => {
  await L.as(s, 'ad9'); await L.edit(s)
  await L.signAll(s, '#eWeek', 2, { cur: 'Merlin', sked: 'Kestrel', plan: 'Saber · 142', appr: 'Kestrel' })
  const pb = await L.publish(s, '#eWeek', 2, 'W7-wed-publish')
  const t = await L.threeScreens(s, 2, 'W7-wed')
  const ok = ['edit', 'board', 'view'].every(k => { const n = L.lineNames(t[k]); return n && J(n) === J(['Merlin', 'Kestrel', 'Saber · 142', 'Kestrel']) })
  L.check('W7 F-S9: 149 Wednesday signed CUR CK Merlin, SKED CK Kestrel, PLANNED BY Saber, APPROVED BY Kestrel — only Saber wears "· 142" on the edit week, the board and View-only Sched',
    pb.pressed && ok, { published: pb, edit: L.lineNames(t.edit), board: L.lineNames(t.board), view: L.lineNames(t.view) }, t.pics)
})

/* ================= W1 / W5 / F-S7: Saber signs and publishes 149's Monday; the three screens */
await step('W1-W5-mon-orig', async () => {
  await L.as(s, 'ad'); await L.pick(s, 149); await L.edit(s)
  await L.signAll(s, '#eWeek', 0, { cur: 'Kestrel', sked: 'Saber · 142', plan: 'Saber · 142', appr: 'Saber · 142' })
  const pre = await L.boxes(s, '#eWeek', 0)
  const pb = await L.publish(s, '#eWeek', 0, 'W1-mon-publish')
  const t = await L.threeScreens(s, 0, 'W1-mon-orig')
  const want = J(['Kestrel', 'Saber · 142', 'Saber · 142', 'Saber · 142'])
  const all = ['edit', 'board', 'view'].map(k => t[k])
  L.check('W1 F-S1/A-S3 (before any move): 149 Monday signed by Saber (142\'s master admin) reads "Saber · 142" in SKED CK, PLANNED, APPROVED on the edit week, the board and View-only Sched',
    pb.pressed && all.every(x => J(L.lineNames(x)) === want), { closedBoxes: pre.map(b => b.closed), edit: L.lineNames(t.edit), board: L.lineNames(t.board), view: L.lineNames(t.view) }, t.pics)
  const sab = all.flatMap(x => (x.names || []).filter(n => /Saber/.test(n.name)))
  const kes = all.flatMap(x => (x.names || []).filter(n => n.name === 'Kestrel'))
  L.check('W5 F-S7/A-S9 desktop: plain letters — the app\'s dot with a space each side ("Saber · 142", U+00B7), the outsider\'s name the same colour as the local name, no box behind it; the role word before each name ("PLANNED")',
    sab.length === 9 && sab.every(n => n.name === 'Saber' + DOT + '142' && n.bg === 'rgba(0, 0, 0, 0)' && n.color === kes[0]?.color) && all.every(x => (x.names || []).map(n => n.role).join('|') === 'CUR CK|SKED CK|PLANNED|APPROVED'),
    { codes: [...(sab[0]?.name || '')].map(c => c.charCodeAt(0).toString(16)), colors: [...new Set(sab.map(n => n.color + '/' + n.bg))], local: kes[0]?.color, roles: all.map(x => (x.names || []).map(n => n.role).join('|')) }, t.pics)
})

/* ================= W8 A-S5: working boxes beside the unchanged issued line (Kestrel, Monday) */
await step('W8-AS5', async () => {
  await L.as(s, 'ad9'); await L.edit(s)
  const area = await L.changeArea(s, '#eWeek', 0, 'WEST')
  await L.signAll(s, '#eWeek', 0, { cur: 'Kestrel', sked: 'Kestrel', plan: 'Kestrel', appr: 'Kestrel' })
  const bx = await L.boxes(s, '#eWeek', 0)
  const ed = await L.signedLine(s, '#eWeek .day[data-day="0"]')
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .signedln')?.scrollIntoView({ block: 'center' })); await sleep(300)
  const p1 = await L.shot(s, 'W8-AS5-mon-edit-working-boxes')
  await L.openBoard(s, 0); await sleep(300)
  const bd = await L.signedLine(s, '#schedBoard'); const bbx = await L.boxes(s, '#schedBoard', 0)
  const p2 = await L.shot(s, 'W8-AS5-mon-board-working-boxes')
  await L.closeBoard(s)
  const want = J(['Kestrel', 'Saber · 142', 'Saber · 142', 'Saber · 142'])
  L.check('W8 A-S5: with a change waiting and the boxes set to Kestrel (the next signing), the Signed line still reads the issued Original\'s "Saber · 142" on the edit week and the board',
    J(L.lineNames(ed)) === want && J(L.lineNames(bd)) === want && bx.every(b => b.closed === 'Kestrel'), { area, boxes: bx.map(b => b.closed), boardBoxes: (bbx || []).map(b => b.closed), editLine: L.lineNames(ed), editChip: ed.chip, boardLine: L.lineNames(bd), boardChip: bd.chip }, [p1, p2])
})

/* ================= W3 F-S3: AL1 signed again by Saber's three — keeps "Saber · 142" */
await step('W3-FS3', async () => {
  await L.edit(s)
  await L.signAll(s, '#eWeek', 0, { cur: 'Kestrel', sked: 'Saber · 142', plan: 'Saber · 142', appr: 'Saber · 142' })
  const pb = await L.publish(s, '#eWeek', 0, 'W3-mon-al1-publish')
  const t = await L.threeScreens(s, 0, 'W3-mon-al1')
  const want = J(['Kestrel', 'Saber · 142', 'Saber · 142', 'Saber · 142'])
  L.check('W3 F-S3: AL1 of 149 Monday (the boxes clear at each publish, so signed again by the same men) reads "Saber · 142" on the three screens, its chip AL1',
    pb.pressed && ['edit', 'board', 'view'].every(k => J(L.lineNames(t[k])) === want && /AL1/.test(t[k].chip || '')), { pb, chips: [t.edit.chip, t.board.chip, t.view.chip], edit: L.lineNames(t.edit), board: L.lineNames(t.board), view: L.lineNames(t.view), note: 'boxes clear at a publish — "without touching the boxes" cannot be done: AL1 must be signed' }, t.pics)
})

/* ================= W3 F-S5: AL2 re-signed by 149's own man drops the number */
await step('W3-FS5', async () => {
  await L.edit(s)
  await L.changeArea(s, '#eWeek', 0, 'EAST')
  await L.signAll(s, '#eWeek', 0, { cur: 'Kestrel', sked: 'Kestrel', plan: 'Kestrel', appr: 'Kestrel' })
  const pb = await L.publish(s, '#eWeek', 0, 'W3-mon-al2-publish')
  const t = await L.threeScreens(s, 0, 'W3-mon-al2')
  L.check('W3 F-S5: AL2 re-signed by Kestrel in SKED CK, PLANNED BY, APPROVED BY has no "· 142" anywhere on the three screens',
    pb.pressed && ['edit', 'board', 'view'].every(k => J(L.lineNames(t[k])) === J(['Kestrel', 'Kestrel', 'Kestrel', 'Kestrel']) && !has142(t[k].text) && /AL2/.test(t[k].chip || '')), { chips: [t.edit.chip, t.board.chip, t.view.chip], edit: L.lineNames(t.edit), board: L.lineNames(t.board), view: L.lineNames(t.view) }, t.pics)
})

/* ================= W9 A-S1 (and F-S5's "the original still reads"): the board's look at each issued version */
await step('W9-AS1', async () => {
  await L.openBoard(s, 0)
  const seen = []
  for (const v of ['ORIG', 'AL1', 'AL2', 'live']) {
    await L.press(s, '#schedBoard [data-planmenu="0"]', null, 600)
    const rows = await s.page.evaluate(() => [...document.querySelectorAll('[data-planpv], [data-plangolive]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.planpv ? 'pv:' + e.dataset.planpv : 'live') + '=' + e.textContent.replace(/\s+/g, ' ').trim()))
    const pm = await L.shot(s, `W9-plan-menu-${v}`)
    const ok = await s.page.evaluate(v => { const e = [...document.querySelectorAll(v === 'live' ? '[data-plangolive]' : '[data-planpv]')].find(e => e.getBoundingClientRect().width > 1 && (v === 'live' || e.textContent.trim().startsWith(v === 'ORIG' ? 'ORIG' : v) || (v === 'ORIG' && /Orig/i.test(e.textContent)))); if (!e) return false; document.querySelectorAll('[data-a283apv]').forEach(x => x.removeAttribute('data-a283apv')); e.setAttribute('data-a283apv', '1'); return true }, v)
    if (!ok) { seen.push({ v, rows, missing: true, pm }); await s.page.keyboard.press('Escape'); await sleep(300); continue }
    await L.press(s, '[data-a283apv="1"]', null, 900)
    await s.page.evaluate(() => document.querySelector('#schedBoard .signedln')?.scrollIntoView({ block: 'center' })); await sleep(300)
    const sl = await L.signedLine(s, '#schedBoard')
    const pic = await L.shot(s, `W9-board-look-${v}`)
    const picL = await L.shot(s, `W9-board-look-${v}-line`, '#schedBoard .signedln')
    seen.push({ v, rows, chip: sl.chip, names: L.lineNames(sl), pics: [pm, pic, picL] })
  }
  say('W9', seen)
  const by = Object.fromEntries(seen.map(x => [x.v, x]))
  const S = J(['Kestrel', 'Saber · 142', 'Saber · 142', 'Saber · 142']), K = J(['Kestrel', 'Kestrel', 'Kestrel', 'Kestrel'])
  L.check('W9 A-S1 + F-S5: the board\'s look at the Original reads "Saber · 142"; at AL1 "Saber · 142"; at AL2 Kestrel plain; back on the live copy the latest (AL2) line',
    J(by.ORIG?.names) === S && J(by.AL1?.names) === S && J(by.AL2?.names) === K && J(by.live?.names) === K,
    seen.map(x => ({ v: x.v, chip: x.chip, names: x.names, rows: x.rows, missing: x.missing })), seen.flatMap(x => x.pics || [x.pm]))
  await L.closeBoard(s)
})

/* ================= W3 A-S4: Hunter (Plan of 149, Scheduler tick) — Original local, AL1 with "Hunter · 142" */
await step('W3-AS4', async () => {
  await L.as(s, 'ad2'); await L.pick(s, 149); await L.edit(s)
  await L.signAll(s, '#eWeek', 1, { cur: 'Osprey', sked: 'Kestrel', plan: 'Kestrel', appr: 'Kestrel' })
  const p0 = await L.publish(s, '#eWeek', 1, 'W3-AS4-tue-orig-publish')
  await L.changeArea(s, '#eWeek', 1, 'WEST')
  await L.signAll(s, '#eWeek', 1, { cur: 'Osprey', sked: 'Kestrel', plan: 'Hunter · 142', appr: 'Kestrel' })
  const cb = (await L.boxes(s, '#eWeek', 1)).find(b => b.k === 'plan')
  const p1 = await L.publish(s, '#eWeek', 1, 'W3-AS4-tue-al1-publish')
  const t = await L.threeScreens(s, 1, 'W3-AS4-tue-al1')
  await L.openBoard(s, 1)
  await L.press(s, '#schedBoard [data-planmenu="1"]', null, 600)
  const ok = await s.page.evaluate(() => { const e = [...document.querySelectorAll('[data-planpv]')].find(e => e.getBoundingClientRect().width > 1 && /ORIG|Orig/.test(e.textContent)); if (!e) return false; e.setAttribute('data-a283apv2', '1'); return true })
  let orig = null; const pics = [...t.pics]
  if (ok) { await L.press(s, '[data-a283apv2="1"]', null, 900); orig = await L.signedLine(s, '#schedBoard'); pics.push(await L.shot(s, 'W3-AS4-tue-board-look-orig-line', '#schedBoard .signedln')) }
  await L.closeBoard(s)
  const al = J(['Osprey', 'Kestrel', 'Hunter · 142', 'Kestrel'])
  L.check('W3 A-S4: AL1 signed with the outside Plan holder reads "Hunter · 142" in PLANNED on the three screens; the Original keeps its local signers, plain',
    p0.pressed && p1.pressed && cb.closed === 'Hunter · 142' && ['edit', 'board', 'view'].every(k => J(L.lineNames(t[k])) === al) && J(L.lineNames(orig)) === J(['Osprey', 'Kestrel', 'Kestrel', 'Kestrel']),
    { closedBox: cb.closed, al1: { edit: L.lineNames(t.edit), board: L.lineNames(t.board), view: L.lineNames(t.view), chips: [t.edit.chip, t.board.chip, t.view.chip] }, original: { names: L.lineNames(orig), chip: orig?.chip } }, pics)
})

/* ================= W8 F-S11: Undo and Redo of a box pick, then of a publish (Saber, 149 Thursday) */
await step('W8-FS11', async () => {
  await L.as(s, 'ad'); await L.pick(s, 149); await L.edit(s)
  const di = 3
  await L.sign(s, '#eWeek', di, 'plan', 'Saber · 142')
  const c0 = (await L.boxes(s, '#eWeek', di)).find(b => b.k === 'plan').closed
  const pA = await L.shot(s, 'W8-FS11-thu-plan-picked', `#eWeek .day[data-day="${di}"] .sgn:has(select[data-sign="plan"])`)
  const u0 = await L.undoTitle(s)
  await L.undo(s, 'W8-FS11-undo-pick')
  const c1 = (await L.boxes(s, '#eWeek', di)).find(b => b.k === 'plan').closed
  await L.redo(s, 'W8-FS11-redo-pick')
  const c2 = (await L.boxes(s, '#eWeek', di)).find(b => b.k === 'plan').closed
  const pB = await L.shot(s, 'W8-FS11-thu-plan-after-redo', `#eWeek .day[data-day="${di}"] .sgn:has(select[data-sign="plan"])`)
  L.check('W8 F-S11 (box): PLANNED BY "Saber · 142" → Undo empties it → Redo brings back "Saber · 142" in the closed box',
    c0 === 'Saber · 142' && c1 !== 'Saber · 142' && c2 === 'Saber · 142', { picked: c0, afterUndo: c1, afterRedo: c2, undoTitle: u0 }, [pA, pB])
  await L.signAll(s, '#eWeek', di, { cur: 'Kestrel', sked: 'Kestrel', appr: 'Kestrel' })
  const pb = await L.publish(s, '#eWeek', di, 'W8-FS11-thu-publish')
  const want = J(['Kestrel', 'Kestrel', 'Saber · 142', 'Kestrel'])
  const l0 = await L.signedLine(s, `#eWeek .day[data-day="${di}"]`)
  const uT = await L.undoTitle(s)
  await L.undo(s, 'W8-FS11-undo-publish')
  const l1 = await L.signedLine(s, `#eWeek .day[data-day="${di}"]`); const st1 = await L.soState(s, '#eWeek', di); const bx1 = (await L.boxes(s, '#eWeek', di)).map(b => b.closed)
  const rT = await L.redoTitle(s)
  await L.redo(s, 'W8-FS11-redo-publish')
  const l2 = await L.signedLine(s, `#eWeek .day[data-day="${di}"]`)
  const pC = await L.shot(s, 'W8-FS11-thu-line-after-redo', `#eWeek .day[data-day="${di}"] .signedln`)
  await reloadIn('ad'); await L.pick(s, 149); await L.edit(s)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="3"] .signedln')?.scrollIntoView({ block: 'center' })); await sleep(300)
  const l3 = await L.signedLine(s, `#eWeek .day[data-day="${di}"]`)
  const pD = await L.shot(s, 'W8-FS11-thu-line-after-reload', `#eWeek .day[data-day="${di}"] .signedln`)
  L.check('W8 F-S11 (publish): the Signed line reads "Saber · 142" in PLANNED after the publish, after Undo + Redo of the publish, and after a reload',
    pb.pressed && J(L.lineNames(l0)) === want && J(L.lineNames(l2)) === want && J(L.lineNames(l3)) === want,
    { published: L.lineNames(l0), undoTitle: uT, afterUndo: { line: L.lineNames(l1) ?? l1.none, state: st1, boxes: bx1 }, redoTitle: rT, afterRedo: L.lineNames(l2) ?? l2.none, afterReload: L.lineNames(l3) ?? l3.none }, [pC, pD])
})

/* ================= W8 A-S10: on the working copy, SKED CK local → outside, Undo, Redo; the issued line never moves */
await step('W8-AS10', async () => {
  await L.as(s, 'ad9'); await L.edit(s)
  const di = 3
  await L.changeArea(s, '#eWeek', di, 'WEST')
  await L.sign(s, '#eWeek', di, 'sked', 'Kestrel')
  await L.sign(s, '#eWeek', di, 'sked', 'Saber · 142')
  const want = J(['Kestrel', 'Kestrel', 'Saber · 142', 'Kestrel'])
  const r = []
  const read = async tag => { const b = (await L.boxes(s, '#eWeek', di)).find(b => b.k === 'sked').closed; const l = await L.signedLine(s, `#eWeek .day[data-day="${di}"]`); const pic = await L.shot(s, 'W8-AS10-' + tag, `#eWeek .day[data-day="${di}"] .signedln`); r.push({ tag, box: b, line: L.lineNames(l), chip: l.chip, pic }) }
  await read('outside-picked')
  await L.undo(s, 'W8-AS10-undo'); await read('after-undo')
  await L.redo(s, 'W8-AS10-redo'); await read('after-redo')
  await L.openBoard(s, di); const bl = await L.signedLine(s, '#schedBoard'); const bpic = await L.shot(s, 'W8-AS10-board-line', '#schedBoard .signedln'); await L.closeBoard(s)
  L.check('W8 A-S10: SKED CK Kestrel → "Saber · 142" on the working copy; Undo gives back Kestrel, Redo "Saber · 142"; the issued Signed line unchanged throughout (edit week and board)',
    r[0].box === 'Saber · 142' && r[1].box === 'Kestrel' && r[2].box === 'Saber · 142' && r.every(x => J(x.line) === want) && J(L.lineNames(bl)) === want,
    { steps: r.map(x => ({ tag: x.tag, box: x.box, line: x.line, chip: x.chip })), board: L.lineNames(bl) }, [...r.map(x => x.pic), bpic])
})

/* ================= W9 F-S12: who looks does not change the line (149 Wednesday, PLANNED Saber) */
await step('W9-FS12', async () => {
  const want = J(['Merlin', 'Kestrel', 'Saber · 142', 'Kestrel'])
  const seen = []
  for (const u of ['ad', 'ad2', 'us9']) {
    await L.as(s, u)
    if (u !== 'us9') await L.pick(s, 149)
    const v = await L.viewOnly(s, 2, `W9-FS12-${u}-wed`)
    seen.push({ u, picked: await L.inView(s), names: L.lineNames(v.view), pics: v.pics })
  }
  L.check('W9 F-S12: Saber (142 master admin), Hunter (142 admin) and Osprey (149 member) all read "Saber · 142" on 149 Wednesday\'s View-only Sched',
    seen.every(x => J(x.names) === want), seen.map(x => ({ u: x.u, picked: x.picked, names: x.names })), seen.flatMap(x => x.pics))
})

/* ================= W5 A-S9: leave the week, the squadron, reload, Logout, sign in again — the three screens */
await step('W5-AS9', async () => {
  await L.as(s, 'ad'); await L.pick(s, 149); await L.viewsched(s)
  const wk = async lbl => { const ok = await s.page.evaluate(l => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === l); if (!b) return false; document.querySelectorAll('[data-a283awk]').forEach(e => e.removeAttribute('data-a283awk')); b.setAttribute('data-a283awk', '1'); return true }, lbl); if (ok) await L.press(s, '[data-a283awk="1"]', null, 1200); return ok }
  const went = await wk('Jul 20'); const head1 = await s.page.evaluate(() => (document.querySelector('#vWeek .day')?.textContent || '').replace(/\s+/g, ' ').slice(0, 30))
  const p1 = await L.shot(s, 'W5-AS9-next-week')
  const back = await wk('Jul 13')
  await L.pick(s, 142); await L.pick(s, 149)
  await reloadIn('ad'); await L.pick(s, 149)
  await L.signOut(s); await L.signIn(s, 'ad'); await L.pick(s, 149)
  const t = await L.threeScreens(s, 2, 'W5-AS9-wed-after')
  const want = J(['Merlin', 'Kestrel', 'Saber · 142', 'Kestrel'])
  L.check('W5 A-S9: after another week, another squadron, a reload, Logout and a new sign-in, 149 Wednesday still reads "Saber · 142" on the three screens',
    went && back && ['edit', 'board', 'view'].every(k => J(L.lineNames(t[k])) === want), { went, head1, back, edit: L.lineNames(t.edit), board: L.lineNames(t.board), view: L.lineNames(t.view) }, [p1, ...t.pics])
})

await L.finish()
