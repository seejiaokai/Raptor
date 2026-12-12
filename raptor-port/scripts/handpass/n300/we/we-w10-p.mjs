import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, tapText, markText, pageHas } from './we-pcommon.mjs'
const KINDS = (process.env.KINDS || 'B,F,E,A').split(',')
const DOORS = (process.env.DOORS || 'pick149').split(',')   // pick149 pick150 member
const TAG = process.env.TAG || 'w10'
const J = JSON.stringify
const R = []
const tm = s => s.page.evaluate(() => [...document.querySelectorAll('.modal input.tm')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value).slice(0, 3))
async function setup(s, k) {
  const { page } = s
  if (k === 'A') {
    await P.go(s, 'inputs'); await sleep(800)
    await tapText(s, 'List', null, 0, 800)
    const ok = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^\+\s*Input/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-we', 'add'); return true })
    if (!ok) return 'NO + Input'
    await tapAt(s, 'button[data-we="add"]', null, 900)
    await tapAt(s, '#inpEditRmk', null, 400); await page.keyboard.type('Dentist we-p', { delay: 20 })
    return 'Input window with remarks typed (phone)'
  }
  if (k === 'B') {
    await P.users(s)
    const sel = await P.rowSel(s, 'Ranger'); if (!sel) return 'NO ROW'
    await P.bringAndTap(s, sel, null, 800)
    const tgt = await page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const bb = [...ed.querySelectorAll('button[aria-pressed="false"]')].filter(b => b.getBoundingClientRect().width > 1)[0]; if (!bb) return null; bb.setAttribute('data-we', 'chg'); return bb.textContent.replace(/\s+/g, ' ').trim() })
    if (tgt) await P.bringAndTap(s, 'button[data-we="chg"]', null, 600)
    const info = await P.openRowInfo(s)
    return 'Users row Ranger opened, ' + (tgt ? 'pressed ' + tgt : 'NO change control') + ' -> ' + J(info && info.pressed)
  }
  if (k === 'C') {
    await P.go(s, 'leavewar'); await sleep(4000)
    await tapAt(s, '[data-testid="open-chip"]', null, 1200)
    await tapAt(s, '[data-testid="od-month-2026-12"]', null, 600)
    return 'Leave War bidding sheet opened, a month box tapped (phone)'
  }
  if (k === 'T') {
    await P.go(s, 'tracker'); await sleep(4000)
    await tapAt(s, '#addStu', null, 900)
    return 'Tracker + Add window opened (phone)'
  }
  if (k === 'D') {
    await P.users(s)
    await tapAt(s, '#accAddOpen', null, 900)
    await page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin input')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'accFind' && b.type !== 'checkbox' && b.type !== 'radio')[0]; b.setAttribute('data-we', 'cs') })
    await tapAt(s, '[data-we="cs"]', null, 300); await page.keyboard.type('WeTestP', { delay: 30 })
    return 'Users + Add a person, callsign typed ' + J(await page.evaluate(() => document.getElementById('accAddCs')?.value))
  }
  if (k === 'E') {
    await P.adminCat(s, 'Squadron config'); await sleep(500)
    await tapAt(s, '#admDutyTpl', null, 900)
    await tapAt(s, '.modal input.tm', null, 300); await page.keyboard.type('0730', { delay: 40 })
    return 'Duty templates, start typed 0730 ' + J(await tm(s))
  }
  if (k === 'F') {
    await P.go(s, 'logic'); await page.waitForSelector('#lgEdit', { state: 'visible', timeout: 15000 }).catch(() => {}); await sleep(500)
    await tapAt(s, '#lgEdit', null, 1800)
    await page.evaluate(() => { const b = [...document.querySelectorAll('#page-logic input:not([type=checkbox])')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'lgSearch')[0]; b.setAttribute('data-wdb', '1') })
    await tapAt(s, '[data-wdb="1"]', null, 300); await page.keyboard.press('Meta+A'); await page.keyboard.type('11h', { delay: 40 })
    return 'Logic edit mode, 11h typed'
  }
}
async function door(s, d, name) {
  const burgerBox = await P.boxOf(s, '#burger')
  say('   burger reachable?', J(burgerBox), 'elementAt', J(burgerBox ? await s.page.evaluate(b => { const e = document.elementFromPoint(b.x + b.w / 2, b.y + b.h / 2); return e ? (e.id || e.className.toString().slice(0, 30) || e.tagName) : null }, burgerBox) : null))
  await P.openBurger(s); await sleep(500)
  if (!(await P.vis(s, '#drawerNav').count())) { say('   DRAWER DID NOT OPEN on first tap', J(await state(s))); await P.shot(s, `we-${TAG}-${name}-1b-nodrawer`); await P.openBurger(s); await sleep(500) }
  if (!(await P.vis(s, '#drawerNav').count())) return 'DRAWER UNREACHABLE'
  await P.shot(s, `we-${TAG}-${name}-1c-drawer`)
  if (d.startsWith('pick')) {
    const n = d.slice(4)
    if (await P.vis(s, '#drawerSqnBtn').count() && !(await P.vis(s, '#drawerSqnList').count())) await tapAt(s, '#drawerSqnBtn', null, 500)
    const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-pwalk', 'pick'); return true }, n)
    if (!ok) return 'NO ROW ' + n
    await tapAt(s, '.sqm-row[data-pwalk="pick"]', `we-${TAG}-${name}-2-door`, 1500)
  } else {
    await tapAt(s, '#drawerRole', `we-${TAG}-${name}-2-door`, 1500)
  }
  return 'ok'
}
for (const d of DOORS) for (const k of KINDS) {
  const s = await P.open('base'); const { page } = s
  await P.signIn(s, 'ad2')
  say(`=== ${TAG} kind ${k} door ${d}`)
  const what = await setup(s, k)
  say('set-up:', what, J(await state(s)))
  await P.shot(s, `we-${TAG}-${k}-${d}-1-open`)
  const name = `${k}-${d}`
  const r = await door(s, d, name)
  say('door result', r)
  const st = await state(s)
  say('AFTER', J(st))
  // the drawer stays open after a successful pick (D2384): record and close
  const drawerWas = st.drawer
  if (st.drawer) { await P.shot(s, `we-${TAG}-${name}-3-drawer-open`); for (let i = 0; i < 3 && await P.vis(s, '#drawerNav').count(); i++) { await s.page.touchscreen.tap(395, 700); await sleep(600) } }
  await sleep(800)
  const st2 = await state(s); await P.shot(s, `we-${TAG}-${name}-4-settled`)
  say('SETTLED', J(st2))
  const rec = { k, d, what, door: r, after: st, drawerOpenAfter: drawerWas, settled: st2 }
  if (d === 'member') {
    rec.memberDrawerText = await page.evaluate(() => document.querySelector('#drawerRole')?.textContent.trim() || null)
    rec.memberItems = null
    await P.openBurger(s); await sleep(500); rec.memberItems = await page.evaluate(() => [...document.querySelectorAll('#drawerNav a')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim())); rec.memberRoleLine = await page.evaluate(() => document.querySelector('#drawerRole')?.textContent.trim() || null)
    await tapAt(s, '#drawerRole', `we-${TAG}-${name}-6-back`, 1500)
    for (let i = 0; i < 3 && await P.vis(s, '#drawerNav').count(); i++) { await s.page.touchscreen.tap(395, 700); await sleep(600) }
    rec.backState = await state(s); say('BACK', J(rec.backState), J(rec.memberItems), rec.memberRoleLine)
    await P.shot(s, `we-${TAG}-${name}-7-backsettled`)
    rec.adminItemsBack = await page.evaluate(() => [...document.querySelectorAll('#roleBadge,#drawerRole')].map(b => b.textContent.trim()))
  }
  // verification of stores
  if (k === 'E') { await P.pick(s, 142); await sleep(800); await P.adminCat(s, 'Squadron config'); await tapAt(s, '#admDutyTpl', null, 900); rec.t142 = await tm(s); await P.shot(s, `we-${TAG}-${name}-5-142-tpl`) }
  if (k === 'F') { await P.pick(s, 142); await sleep(800); await P.go(s, 'logic'); await sleep(900); rec.has11h = await pageHas(s, '11h'); rec.editMode = await page.evaluate(() => { const d = document.getElementById('lgDone'); return !!d && d.getBoundingClientRect().width > 1 }) }
  if (k === 'B') { await P.pick(s, 142); await sleep(800); await P.users(s); const sel = await P.rowSel(s, 'Ranger'); await P.bringAndTap(s, sel, null, 800); rec.row142 = (await P.openRowInfo(s) || {}).pressed; await P.shot(s, `we-${TAG}-${name}-5-142-row`) }
  if (k === 'D') { if (d !== 'member') await P.pick(s, 142); await sleep(800); await P.users(s); rec.people142 = await page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.trim()); rec.has = await pageHas(s, 'WeTestP'); await tapAt(s, '#accAddOpen', null, 900); rec.formAgain = await page.evaluate(() => document.getElementById('accAddCs')?.value); await P.shot(s, `we-${TAG}-${name}-5-142-form`) }
  if (k === 'A') { await P.pick(s, 142); await sleep(800); await P.go(s, 'inputs'); await sleep(700); await tapText(s, 'List', null, 0, 800); rec.has142 = await pageHas(s, 'we-p') }
  say('REC', J(rec)); R.push(rec)
  say('errs', J(s.errs))
  await P.done(s)
}
await P.closeAll()
