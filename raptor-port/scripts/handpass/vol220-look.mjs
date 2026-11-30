/* Chat 220 — his D2617 look (29 Nov 26): View-only Sched's face of a PUBLISHED day after the Inputs late cut-off changes.
   D2617: a changed late cut-off moves the LATE marks at once on every day, published ones too; the mark is never part of
   what is signed, so nothing reads pending, no sign-off falls, no amendment is needed.
   Every gesture is the app's own control: the day head opens the Scheduler Board, its four sign-off boxes, its Publish
   button; the Inputs calendar's gear, its "weeks before" box and Save. window.* is used only to READ.
   WALK_DIR (frozen build) and R3W_OUT (pictures) as r3w-lib. */
import { open, go, pic, check, record, summary, freshOut, PHONE, DESK } from './r3w-lib.mjs'
import { boardOn, boardOff, sleep } from './r3w-a-lib.mjs'
console.log('vol220-look v3')
freshOut()
const TUE = 1
const h = await open({})
const p = h.page

/* what a day's card shows: the LATE tags (who, hover words), the pending chip, the signed line, the version tag */
async function face(wk, di) {
  return p.evaluate(([w, i]) => {
    const vis = e => e.getBoundingClientRect().width > 0
    const d = document.querySelector(`${w} section.day[data-day="${i}"]`) || document.querySelector(`${w} .day[data-day="${i}"]`)
    if (!d) return { err: 'no day card' }
    const late = [...d.querySelectorAll('.latetag')].filter(vis).map(t => {
      const row = t.closest('[data-person], tr, li, .pi-row, .row') || t.parentElement
      return { row: (row.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 70), title: t.getAttribute('title') }
    })
    const txt = (d.innerText || '').replace(/\s+/g, ' ')
    const pend = (txt.match(/(\d+)\s*pending/i) || [])[1] || '0'
    const k = txt.toUpperCase().indexOf('SIGNED')
    return { late, pend: +pend, signed: k >= 0 ? txt.slice(k, k + 110) : '', notPub: /Not yet published/i.test(txt), notSigned: /Not yet signed/i.test(txt), ver: (txt.match(/\b(ORIG|AL\d+)\b/) || [])[1] || '', newOnce: /new once signed/i.test(txt) }
  }, [wk, di])
}
const world = () => p.evaluate(i => ({ approved: window.dayApproved(i), pendAll: window.pendCount(), alDays: (window.alDays && window.alDays()) || null, pendDays: window.pendDays() }), TUE)
const lateIns = () => p.evaluate(() => (window.INPUTS || []).filter(r => r && /Jul 14/.test(String(r.from || r.date || '')) || (r && r.to && /Jul 1[0-4]/.test(String(r.to)))).map(r => `${r.person}:${r.type}:mod ${r.mod}:due ${window.inputOwnDueISO(r)}:${window.isLateInput(r) ? 'LATE' : '-'}`))
async function dayPic(wk, di, name) {
  const loc = p.locator(`${wk} section.day[data-day="${di}"], ${wk} .day[data-day="${di}"]`).first()
  await loc.evaluate(e => e.scrollIntoView({ block: 'start', inline: 'center' })).catch(() => {}); await sleep(300)
  const full = await pic(p, name + '-screen')
  /* v3: one picture framing the three rows that can carry LATE (found by their words, never by the tag), however many
     tags show, so a mark gone is seen gone; and one of the day's head with its signed line */
  const PH = ['Dental appt', 'Local leave', 'OIL — CO approved']
  const box = async () => p.evaluate(([w, i, ph]) => {
    const d = document.querySelector(`${w} .day[data-day="${i}"]`); if (!d) return null
    const has = e => ph.some(t => (e.textContent || '').includes(t))
    const leaves = [...d.querySelectorAll('*')].filter(e => e.getBoundingClientRect().width > 0 && has(e) && ![...e.children].some(has))
    const cap = Math.min(400, d.getBoundingClientRect().width * 0.8)
    const rows = leaves.map(e => { let r = e; while (r.parentElement && r.parentElement !== d && r.getBoundingClientRect().width < cap) r = r.parentElement; return r })
    if (!rows.length) return null
    rows[0].scrollIntoView({ block: 'center', inline: 'nearest' })
    const bs = rows.map(r => r.getBoundingClientRect()), db = d.getBoundingClientRect()
    const top = Math.min(...bs.map(b => b.y))
    return { x: db.x, y: top, w: db.width, h: Math.max(...bs.map(b => b.bottom)) - top, n: rows.length }
  }, [wk, di, PH])
  await box(); await sleep(300)
  const b = await box(), vpz = p.viewportSize()
  let close = null
  if (b) {
    const y = Math.max(0, b.y - 40), x = Math.max(0, b.x)
    close = full.replace('-screen.png', '-input-rows.png')
    await p.screenshot({ path: close, clip: { x, y, width: Math.min(vpz.width - x, b.w), height: Math.min(vpz.height - y, b.h + 80) } })
  }
  await loc.evaluate(e => e.scrollIntoView({ block: 'start', inline: 'nearest' })).catch(() => {}); await sleep(300)
  const db = await loc.boundingBox()
  let head = null
  if (db) {
    head = full.replace('-screen.png', '-head.png')
    const x = Math.max(0, db.x), y = Math.max(0, db.y)
    await p.screenshot({ path: head, clip: { x, y, width: Math.min(vpz.width - x, db.width), height: Math.min(170, vpz.height - y) } })
  }
  return { full, close, head }
}
async function look(tag) {
  await go(p, 'viewsched'); await sleep(400)
  const v = await face('#vWeek', TUE); const vp = await dayPic('#vWeek', TUE, tag + '-view')
  await go(p, 'editsched'); await sleep(400)
  const e = await face('#eWeek', TUE); const ep = await dayPic('#eWeek', TUE, tag + '-edit')
  const w = await world()
  return { v, e, w, vp, ep }
}
/* the Inputs calendar's gear: "weeks before" set to n, saved */
async function setWeeks(n) {
  await go(p, 'inputs'); await sleep(500)
  await p.locator('#inGear').click(); await sleep(700)
  const T = id => p.locator(`[data-testid="${id}"]`)
  /* v2: the shape it opens with is read BEFORE anything is pressed (v1 switched it first, and "put back" set a
     different date); n = 'days:14' puts the "days before" shape back with that number */
  const daysOn = await T('iset-mode-days').getAttribute('aria-pressed')
  const before = daysOn === 'true' ? { mode: 'days', lead: await T('iset-lead').inputValue() } : { mode: 'weekday', wd: await T('iset-wd').inputValue(), weeks: await T('iset-weeks').inputValue() }
  if (String(n).startsWith('days:')) {
    if (daysOn !== 'true') { await T('iset-mode-days').click(); await sleep(250) }
    const i = T('iset-lead'); await i.click(); await i.fill(String(n).slice(5)); await sleep(300)
  } else {
    if ((await T('iset-mode-wd').getAttribute('aria-pressed')) !== 'true') { await T('iset-mode-wd').click(); await sleep(250) }
    await T('iset-weeks').selectOption(String(n)); await sleep(300)
  }
  const ex = await T('iset-example').innerText().catch(() => '')
  const shot = await pic(p, `gear-${String(n).replace(':', '-')}`, p.locator('[data-testid="iset-save"]').locator('xpath=ancestor::*[contains(@class,"win") or @role="dialog"][1]'), 16)
  await T('iset-save').click(); await sleep(700)
  const closed = (await T('iset-weeks').count()) === 0
  return { before, ex: ex.replace(/\s+/g, ' '), closed, shot }
}

/* ---- the fixture: Tuesday 14 Jul signed by four and published, through the board ---- */
record('F0', 'Tuesday\'s inputs before anything: ' + JSON.stringify(await lateIns()))
await go(p, 'editsched'); await sleep(400)
const bo = await boardOn(p, TUE)
const roles = ['cur', 'sked', 'plan', 'appr'], nth = [0, 0, 1, 2]
for (let i = 0; i < 4; i++) {
  const sel = p.locator(`#schedBoard .sb-sign select[data-sign="${roles[i]}"]:visible`).first()
  const v = await sel.locator('option').evaluateAll((os, k) => os.map(o => o.value).filter(Boolean)[k], nth[i])
  await sel.selectOption(v); await sleep(300)
  const later = p.locator('[data-testid="win-oilday"] button', { hasText: 'Later' })
  if (await later.count() && await later.first().isVisible()) { await later.first().click(); await sleep(300) }
}
const beak = p.locator(`#schedBoard [data-beak="${TUE}"]:visible`).first()
const beakTxt = (await beak.count()) ? (await beak.innerText()).trim() : '(no Publish button)'
await pic(p, 'F1-board-signed-before-publish')
if (await beak.count()) { await beak.click(); await sleep(1200) }
await pic(p, 'F1-board-after-publish')
await boardOff(p)
const w0 = await world()
check('F1', w0.approved && w0.pendAll === 0, `board opened ${JSON.stringify(bo)}; pressed "${beakTxt}"; ${JSON.stringify(w0)}`)

/* ---- A: as published, at two weeks before ---- */
const a = await look('A-2wk')
record('A', `View-only: ${JSON.stringify(a.v)} || Edit: ${JSON.stringify(a.e)} || ${JSON.stringify(a.w)}`)
check('A1', a.v.late.length >= 2 && !a.v.notPub && a.v.pend === 0, `View-only shows ${a.v.late.length} LATE tag(s), published, nothing pending`)

/* ---- B: the cut-off made later (one week before): Nasty's and Shrek's marks should go ---- */
const g1 = await setWeeks(1)
record('B0', `gear: ${JSON.stringify(g1)}; Tuesday now ${JSON.stringify(await lateIns())}`)
const b = await look('B-1wk')
record('B', `View-only: ${JSON.stringify(b.v)} || Edit: ${JSON.stringify(b.e)} || ${JSON.stringify(b.w)}`)
check('B1', b.v.late.length < a.v.late.length, `View-only's LATE tags ${a.v.late.length} → ${b.v.late.length} at once`)
check('B2', b.v.pend === 0 && b.e.pend === 0 && b.w.pendAll === 0, `nothing reads pending (View-only ${b.v.pend}, Edit ${b.e.pend}, whole week ${b.w.pendAll})`)
check('B3', b.w.approved && b.v.signed === a.v.signed && !b.v.notSigned, `sign-offs stand: "${b.v.signed}"`)
check('B4', b.v.ver === a.v.ver && !b.e.newOnce, `no amendment: version ${a.v.ver} → ${b.v.ver}; Edit's "new once signed" ${b.e.newOnce}`)
check('B5', JSON.stringify(b.v.late.map(x => x.row)) === JSON.stringify(b.e.late.map(x => x.row)), `View-only and Edit Schedule show the same LATE rows`)

/* ---- C: the cut-off made earlier (three weeks before): marks should come in ---- */
const g3 = await setWeeks(3)
record('C0', `gear: ${JSON.stringify(g3)}; Tuesday now ${JSON.stringify(await lateIns())}`)
const c = await look('C-3wk')
record('C', `View-only: ${JSON.stringify(c.v)} || Edit: ${JSON.stringify(c.e)} || ${JSON.stringify(c.w)}`)
check('C1', c.v.late.length > b.v.late.length, `View-only's LATE tags ${b.v.late.length} → ${c.v.late.length} at once`)
check('C2', c.v.pend === 0 && c.e.pend === 0 && c.w.pendAll === 0 && c.w.approved && c.v.ver === a.v.ver, `still nothing pending, signed, version ${c.v.ver}`)

/* ---- D: the member's View-only at three weeks, then the phone ---- */
await p.locator('#burger').isVisible().then(async v => { if (v) { await p.locator('#burger').click(); await sleep(400); await p.locator('#drawerLogout').click() } else await p.locator('#logout').click() }).catch(() => {})
await sleep(600)
const conf = p.getByRole('button', { name: /^(Logout|Sign out|Yes|Confirm|OK)/ })
if (!(await p.locator('#luser').isVisible().catch(() => false)) && await conf.count()) { await conf.first().click(); await sleep(500) }
await p.fill('#luser', 'us'); await p.fill('#lpass', 'us'); await p.click('#loginForm button[type=submit]')
await p.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(600)
await go(p, 'viewsched'); await sleep(400)
const m = await face('#vWeek', TUE); const mp = await dayPic('#vWeek', TUE, 'D-member-3wk-view')
record('D', `member's View-only: ${JSON.stringify(m)}`)
check('D1', JSON.stringify(m.late.map(x => x.row)) === JSON.stringify(c.v.late.map(x => x.row)) && m.pend === 0 && !m.notPub, `the member sees the admin's ${c.v.late.length} LATE tags, nothing pending`)
await p.setViewportSize(PHONE); await sleep(700)
const mph = await face('#vWeek', TUE); await dayPic('#vWeek', TUE, 'D-member-3wk-phone')
check('D2', mph.late.length === m.late.length && mph.pend === 0, `phone width: ${mph.late.length} LATE tags, ${mph.pend} pending`)
await p.setViewportSize(DESK); await sleep(500)

/* ---- E: back as admin, the cut-off put back as it opened (14 days before, read at B0) ---- */
await p.locator('#logout').click().catch(async () => { await p.locator('#burger').click(); await sleep(400); await p.locator('#drawerLogout').click() })
await sleep(600)
if (!(await p.locator('#luser').isVisible().catch(() => false)) && await conf.count()) { await conf.first().click(); await sleep(500) }
await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
await p.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(600)
const g2 = await setWeeks('days:14')
const e = await look('E-2wk-again')
record('E', `gear: ${JSON.stringify(g2)} || View-only: ${JSON.stringify(e.v)} || ${JSON.stringify(e.w)}`)
check('E1', JSON.stringify(e.v.late.map(x => x.row)) === JSON.stringify(a.v.late.map(x => x.row)) && e.w.pendAll === 0 && e.w.approved, `put back: the first ${a.v.late.length} LATE tags return, nothing pending, still signed`)
await p.setViewportSize(PHONE); await sleep(700)
await go(p, 'viewsched'); await sleep(400); await dayPic('#vWeek', TUE, 'E-admin-2wk-phone')
await p.setViewportSize(DESK)

record('ERR', h.errors.length ? h.errors.join(' | ').slice(0, 600) : 'no console errors')
summary()
await h.browser.close()
