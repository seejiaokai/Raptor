/* [AL-LOOK] FULL walk, walker B — the main staging run on Wednesday (day 2), desktop Chromium.
   Every state by the app's own controls: typed boxes, right-click take-off, arm + crew-list press, store chips, Traffic
   window, the four sign-offs and Publish. States read and pictured: waiting (AL1 waiting) → AL1 out (newest) → an
   unrelated AL2 out (AL1 older) → a look back at AL1 (week and board). Each state's store is saved for the phone run.
   ALW_URL=http://127.0.0.1:4840/ ALW_OUT=<pictures> ALW_TAG=b ALW_SCR=<scratch> node scripts/handpass/alw-b-stage.mjs */
import * as L from './alw-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const DI = 2, DAY = L.daySel(DI)
L.log('alw-b-stage v1', L.URL_)
const { b, ctx, p } = await L.world('D')
await L.signIn(p)
await L.weekDay(p, DI)
const dump = (name, obj) => writeFileSync(path.join(SCR, 'b-' + name + '.json'), JSON.stringify(obj, null, 1))
const seats = (root = '#eWeek') => p.evaluate(([root, di]) => { const o = {}; for (const e of document.querySelectorAll(`${root} .seat[data-slot]`)) { const s = e.getAttribute('data-slot'); if (!(s.startsWith(di + '.') || s.includes(':' + di + '.'))) continue; if (e.getBoundingClientRect().width === 0) continue; const q = e.querySelector('[data-person]'); o[s] = q ? q.getAttribute('data-person') : '' } return o }, [root, DI])
const txtOf = key => p.evaluate(([k, d]) => { const e = document.querySelector(`${d} [data-txt="${k}"]`); return e ? (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.innerText).trim() : null }, [key, DAY])
const elTxt = sel => p.evaluate(s => { const e = document.querySelector(s); return e ? (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.innerText).replace(/\s+/g, ' ').trim() : null }, sel)
async function step(id, fn) { try { const r = await fn(); L.log('STEP', id, typeof r === 'string' ? r : JSON.stringify(r)); return r } catch (e) { L.log('STEP-ERR', id, e.message.split('\n')[0]); return 'ERR ' + e.message.split('\n')[0] } }
async function tk(key, val) { const before = await txtOf(key); await L.typeKey(p, key, val, { root: DAY }); const after = await txtOf(key); return `${key}: "${before}" -> "${after}"` }
async function ts(sel, val) { const before = await elTxt(sel); await L.typeSel(p, sel, val); await p.mouse.click(3, 500); await L.wait(p, 250); const after = await elTxt(sel); return `${sel}: "${before}" -> "${after}"` }
const roster = await p.evaluate(() => [...document.querySelectorAll('#eRoster .rpuck[data-person]')].map(e => e.getAttribute('data-person') + ':' + e.innerText.trim().split('\n')[0]))
L.log('ROSTER', roster.join(' '))
const onWed = new Set(Object.values(await seats()))
const free = roster.map(r => r.split(':')[0]).filter(id => !onWed.has(id) && !/^(all|allav)/i.test(id))
L.log('FREE', free.join(' '))
let fi = 0
const nextFree = () => free[fi++]
/* add one man by arming a place and pressing him in the crew list; the result read from the seats' difference */
async function add(armSel, pid, root = '#eWeek') {
  const s0 = await seats(root)
  const arm = p.locator(`${root === '#eWeek' ? DAY : root} ${armSel}`).filter({ visible: true }).first()
  if (!(await arm.count())) return 'FAILED no arm ' + armSel
  await arm.scrollIntoViewIfNeeded(); await arm.click(); await L.wait(p, 300)
  const r = p.locator(`${root === '#eWeek' ? '#eRoster' : '#sbRoster'} .rpuck[data-person="${pid}"]`).filter({ visible: true }).first()
  if (!(await r.count())) return 'FAILED not in crew list ' + pid
  await r.scrollIntoViewIfNeeded(); await r.click(); await L.wait(p, 500)
  const s1 = await seats(root)
  const diff = Object.keys(s1).filter(k => s1[k] !== s0[k]).map(k => `${k}:${s0[k] || '-'}→${s1[k] || '-'}`)
  return diff.length ? diff.join(' ') : `FAILED nothing changed after ${armSel} + ${pid}`
}
async function off(slot) { const s0 = await seats(); const n = await L.takeOff(p, slot); const s1 = await seats(); return `${slot} (${s0[slot]}) → note "${n}" · now ${slot}=${s1[slot] === undefined ? '(gone)' : s1[slot] || '(empty)'}` }

/* ---- the Original: four people on Common Programme row 1, a second man on SDO desk ---- */
for (let i = 0; i < 4; i++) await step('orig-cp-add' + i, () => add('[data-fill="a:2.0.+"]', nextFree()))
await step('orig-desk2', () => add('[data-fill="d:2.0.0.+"]', nextFree()))
dump('seats-orig-draft', await seats())
const pub = await L.publishDay(p, DI)
L.check('B-ORIG', pub.st.orig === true, 'Wednesday published (Original)', pub)
await L.weekDay(p, DI)
const S0 = await seats(); dump('seats-orig', S0); L.log('SEATS ORIG', JSON.stringify(S0))

/* ---- AL1 waiting: one of every kind, by the controls ---- */
const W = {}
W.prog = await step('E1 programme name', () => tk('ap:2.0.prog', 'SODB2'))
W.cpTime = await step('E1 CP start', () => tk('ap:2.0.str', '0750'))
W.wave = await step('E1 wave label', () => tk('wl:2.0', 'WAVE 1A'))
W.blk = await step('E1 block label', () => tk('dl:2.0', '1ST WAVE X'))
W.cs = await step('E1 callsign', () => tk('ff:2.0.0.cs', 'VX'))
W.msn = await step('E1 mission', () => tk('ff:2.0.0.msn', 'DCA'))
W.rl = await step('E1 R', () => tk('ff:2.0.0.rl', '0730'))
W.br = await step('E1 B', () => tk('ff:2.0.0.br', '0810'))
W.to = await step('E1 TO', () => tk('ff:2.0.0.to', '1040'))
W.ld = await step('E1 LD', () => tk('ff:2.0.0.ld', '1205'))
W.duty = await step('E1 duty time', () => tk('dr:2.0.0.str', '0815'))
W.sim = await step('E1 sim time', () => tk('sr:2.oft.0.str', '0915'))
W.gname = await step('E1 ground name', () => tk('gr:2.0.prog', 'MAINT CONF'))
W.gtime = await step('E1 ground time', () => tk('gr:2.0.str', '1405'))
W.area = await step('E1 area', () => ts(`${DAY} [data-area="2.0.0"]`, 'WEST'))
W.atime = await step('E1 area time', () => ts(`${DAY} [data-atime="2.0.1"]`, '1040-1200'))
W.itl = await step('E1 in-time line', () => ts(`${DAY} [data-itline="2|0|0"]`, '07:40H: FIRST WAVE VL IN TIME'))
W.rmk = await step('E1 remark', () => tk('fr:2.0.1.0', 'RED AIR CHECK FUEL'))
W.pn = await step('E1 scheduler note', () => tk('pn:2', 'BRING NVGS'))
/* pucks changed: front, rear, desk, sim seat, ground row */
for (const s of ['2.1.0.1.p', '2.1.0.1.w', 'd:2.0.2', 's:2.oft.1.p', 'g:2.1']) {
  W['chg ' + s] = await step('E3 off ' + s, () => off(s))
  const r1 = await step('E3 put ' + s, () => add(`.seat[data-slot="${s}"]`, nextFree()))
  if (String(r1).startsWith('FAILED')) W['chg ' + s] += ' | put via fill: ' + await step('E3 put-fill ' + s, () => add(`[data-fill="${s}.+"]`, free[fi - 1]))
  else W['chg ' + s] += ' | ' + r1
}
/* emptied: rear seat, front seat, SXO desk, sim pax middle, sim back seat, CP last + middle, SDO desk's second man */
for (const s of ['2.0.1.1.w', '2.1.1.1.p', 'd:2.0.1', 's:2.oft.0.pax.1', 's:2.oft.1.w']) W['off ' + s] = await step('F off ' + s, () => off(s))
const cpSlots = Object.keys(S0).filter(k => k.startsWith('a:2.0.')).sort()
L.log('CP slots', cpSlots.join(' '))
if (cpSlots.length >= 4) { W['off cp last'] = await step('F3 CP last', () => off(cpSlots[3])); W['off cp mid'] = await step('F3 CP middle', () => off(cpSlots[1])) }
const deskSlots = Object.keys(S0).filter(k => k.startsWith('d:2.0.0')).sort()
L.log('SDO desk slots', deskSlots.join(' '))
if (deskSlots.length >= 2) W['off desk2'] = await step('F3 SDO second', () => off(deskSlots[deskSlots.length - 1]))
/* emptied typed boxes: remark, area, area time, a blank sim row's start, a label, a callsign */
W.rmkDel = await step('F5 remark deleted', () => tk('fr:2.1.1.0', ''))
W.areaClr = await step('F5 area cleared', () => ts(`${DAY} [data-area="2.1.0"]`, ''))
W.atimeClr = await step('F5 area time cleared', () => ts(`${DAY} [data-atime="2.1.1"]`, ''))
W.simStr = await step('F6 blank sim start', () => tk('sr:2.amt.0.str', ''))
W.simLbl = await step('F6 label emptied', () => tk('sr:2.amt.1.label', ''))
W.csClr = await step('F6 callsign emptied', () => tk('ff:2.0.1.cs', ''))
/* stores: one taken off (one left), all taken off (remark stays), all taken off + remark deleted */
const chip = async st => { const c = p.locator(`${DAY} [data-store="${st}"]`).first(); if (!(await c.count())) return 'FAILED no chip ' + st; await c.scrollIntoViewIfNeeded(); await c.click(); await L.wait(p, 400); return `${st} pressed; now ${await p.locator(`${DAY} [data-store="${st}"]`).count()} on screen` }
const chipsOf = line => p.evaluate(([d, l]) => [...document.querySelectorAll(`${d} [data-store^="${l}."]`)].map(e => e.getAttribute('data-store') + (e.classList.contains('on') ? '+' : '')), [DAY, line])
L.log('stores before', JSON.stringify({ a: await chipsOf('2.0.0.0'), b: await chipsOf('2.0.0.1'), c: await chipsOf('2.0.1.1') }))
W.st1 = await step('E4a one store off', () => chip('2.0.0.0.tpod'))
W.st2 = await step('E4c all stores off, remark stays', () => chip('2.0.0.1.tk2'))
W.st3 = await step('E4d all stores off', () => chip('2.0.1.1.tk2'))
W.st3r = await step('E4d remark deleted too', () => tk('fr:2.0.1.1', ''))
L.log('stores after', JSON.stringify({ a: await chipsOf('2.0.0.0'), b: await chipsOf('2.0.0.1'), c: await chipsOf('2.0.1.1') }))
/* Traffic on wave 2: add a row in its window, Done */
W.air = await step('E5 traffic', async () => {
  await p.locator(`${DAY} [data-air="2|1"]`).click(); await L.wait(p, 600)
  await p.click('#airAdd'); await L.wait(p, 500)
  const fields = await p.evaluate(() => [...document.querySelectorAll('#airpop input, #airpop textarea, #airpop select')].map(e => e.tagName + '.' + e.className + '[' + (e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.name || '') + ']=' + e.value))
  L.log('air fields', fields.join(' | '))
  const ins = p.locator('#airpop input, #airpop textarea').filter({ visible: true })
  const nIn = await ins.count()
  for (let i = 0; i < nIn; i++) { const ph = await ins.nth(i).getAttribute('placeholder') || ''; const t = await ins.nth(i).getAttribute('type') || ''; await ins.nth(i).click(); await ins.nth(i).fill(t === 'time' ? '13:00' : /time|hh|:/i.test(ph) ? '1300' : 'VIPER'); await L.wait(p, 120) }
  await L.pic(p, 'E5-D-traffic-window-filled', '#airpop', 10)
  await p.click('#airDone'); await L.wait(p, 600)
  return 'fields ' + fields.length + ' · button now "' + await elTxt(`${DAY} [data-air="2|1"]`) + '"'
})

/* ---- the board: a time, a callsign, a short remark, a long remark, the day note ---- */
await L.openBoard(p, DI)
const bt = async (fld, val) => { const sel = `#schedBoard [data-bfld="${fld}"]`; const e = p.locator(sel).filter({ visible: true }).first(); if (!(await e.count())) return 'FAILED no board box ' + fld; const before = await e.inputValue(); await e.scrollIntoViewIfNeeded(); await e.click(); await p.keyboard.press('Control+A'); if (val === '') await p.keyboard.press('Delete'); else await p.keyboard.type(val, { delay: 5 }); await p.locator('#schedBoard .sb-head, #schedBoard header').first().click({ position: { x: 5, y: 5 } }).catch(async () => { await p.evaluate(() => document.activeElement && document.activeElement.blur()) }); await L.wait(p, 400); return `${fld}: "${before}" -> "${await e.inputValue()}"` }
W.bTime = await step('E2 board time', () => bt('ff:2.1.1.to', '1305'))
W.bCs = await step('E2 board callsign', () => bt('ff:2.1.1.cs', 'RX'))
W.bShort = await step('E2 board short remark', () => bt('fr:2.1.1.1', 'CHECK FUEL'))
W.bLong = await step('E2 board long remark', () => bt('fr:2.1.0.0', '1B: BFM-4 // TIGHT TURN THEN HIGH ASPECT RECOVERY AND GUNS'))
W.bNote = await step('E2 board day note', () => bt('dn:2.0', 'ORDERS: FLYING ORDERS SECTION 3'))
await L.closeBoard(p)
dump('waiting-steps', W)
L.log('pending after staging', JSON.stringify(await L.dayState(p, DI)))

/* ---- the reader: every page in one state ---- */
async function readAll(state) {
  const out = {}
  await L.weekDay(p, DI)
  out.edit = await L.marks(p, DAY); out.editKey = await L.keyLine(p, DAY)
  await p.locator(DAY).screenshot({ path: path.join(L.OUT, `b-${state}-D-edit-day.png`) }).catch(e => L.log('day shot', e.message))
  out.seats = await seats()
  await L.openBoard(p, DI)
  out.board = await L.marks(p, '#schedBoard'); out.boardKey = await L.keyLine(p, '#schedBoard')
  await p.screenshot({ path: path.join(L.OUT, `b-${state}-D-board-1.png`) })
  await p.evaluate(() => { const s = document.querySelector('#schedBoard .sb-body, #schedBoard .sbscroll, #schedBoard [class*=scroll]'); const all = [...document.querySelectorAll('#schedBoard *')].filter(e => e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible'); const t = all[0] || s; if (t) t.scrollTop = t.clientHeight * 0.85 })
  await L.wait(p, 300); await p.screenshot({ path: path.join(L.OUT, `b-${state}-D-board-2.png`) })
  await p.evaluate(() => { const all = [...document.querySelectorAll('#schedBoard *')].filter(e => e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible'); const t = all[0]; if (t) t.scrollTop = t.clientHeight * 1.7 })
  await L.wait(p, 300); await p.screenshot({ path: path.join(L.OUT, `b-${state}-D-board-3.png`) })
  await p.evaluate(() => { const all = [...document.querySelectorAll('#schedBoard *')].filter(e => e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible'); const t = all[0]; if (t) t.scrollTop = 0 })
  await L.closeBoard(p)
  await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
  const vsel = `#vWeek select[data-vwork="${DI}"]`
  out.viewPicker = await p.evaluate(s => { const e = document.querySelector(s); return e ? e.value + ' of ' + [...e.options].map(o => o.value).join('/') : null }, vsel)
  out.viewDefault = await L.marks(p, L.daySel(DI, 'v')); out.viewDefaultKey = await L.keyLine(p, L.daySel(DI, 'v'))
  await p.locator(L.daySel(DI, 'v')).screenshot({ path: path.join(L.OUT, `b-${state}-D-view-${(out.viewPicker || 'x').split(' ')[0]}.png`) }).catch(e => L.log('vshot', e.message))
  if (out.viewPicker) {
    const other = out.viewPicker.startsWith('issued') ? 'working' : 'issued'
    await p.selectOption(vsel, other); await L.wait(p, 700)
    out.viewOther = await L.marks(p, L.daySel(DI, 'v')); out.viewOtherKey = await L.keyLine(p, L.daySel(DI, 'v')); out.viewOtherName = other
    await p.locator(L.daySel(DI, 'v')).screenshot({ path: path.join(L.OUT, `b-${state}-D-view-${other}.png`) }).catch(e => L.log('vshot', e.message))
    await p.selectOption(vsel, out.viewPicker.split(' ')[0]); await L.wait(p, 500)
  }
  await L.go(p, 'editsched'); await L.weekDay(p, DI)
  dump('read-' + state, out)
  L.log('READ', state, 'edit marks', out.edit.length, 'board', out.board.length, 'view', (out.viewDefault || []).length, '/', (out.viewOther || []).length, 'key', out.editKey && out.editKey.text)
  return out
}
await readAll('w1')
await ctx.storageState({ path: path.join(SCR, 'b-state-w1.json') })
/* ---- AL1 out ---- */
const a1 = await L.publishAL(p, DI)
L.check('B-AL1', a1.st.als.length === 1, 'AL1 went out on Wednesday', a1)
await readAll('al1')
await ctx.storageState({ path: path.join(SCR, 'b-state-al1.json') })
/* ---- AL2: one unrelated change (the second ground row's start) ---- */
L.log('AL2 change', await tk('gr:2.1.str', '1410'))
const a2 = await L.publishAL(p, DI)
L.check('B-AL2', a2.st.als.length === 2, 'AL2 went out on Wednesday', a2)
await readAll('al2')
await ctx.storageState({ path: path.join(SCR, 'b-state-al2.json') })
/* ---- a look back at AL1: the week's plans menu, then the board's ---- */
await L.weekDay(p, DI)
await p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
const looks = await p.evaluate(() => [...document.querySelectorAll('.wavemenu [data-planpv]')].map(b => b.getAttribute('data-planpv') + ':' + b.textContent.trim().slice(0, 30)))
L.log('looks', looks.join(' | '))
const al1row = p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1|AL1/ }).first()
if (await al1row.count()) {
  await al1row.click(); await L.wait(p, 800)
  const lk = { edit: await L.marks(p, DAY), editKey: await L.keyLine(p, DAY) }
  await p.locator(DAY).screenshot({ path: path.join(L.OUT, 'b-look1-D-edit-day.png') }).catch(() => {})
  await p.locator(`#eWeek [data-sbday="${DI}"]`).filter({ visible: true }).first().click().catch(e => L.log('board door in look', e.message)); await L.wait(p, 900)
  lk.boardUp = await L.boardUp(p)
  if (lk.boardUp) {
    lk.board = await L.marks(p, '#schedBoard'); lk.boardKey = await L.keyLine(p, '#schedBoard')
    await p.screenshot({ path: path.join(L.OUT, 'b-look1-D-board-1.png') })
    await p.evaluate(() => { const all = [...document.querySelectorAll('#schedBoard *')].filter(e => e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible'); const t = all[0]; if (t) t.scrollTop = t.clientHeight * 0.85 })
    await L.wait(p, 300); await p.screenshot({ path: path.join(L.OUT, 'b-look1-D-board-2.png') })
    await p.evaluate(() => { const all = [...document.querySelectorAll('#schedBoard *')].filter(e => e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible'); const t = all[0]; if (t) t.scrollTop = t.clientHeight * 1.7 })
    await L.wait(p, 300); await p.screenshot({ path: path.join(L.OUT, 'b-look1-D-board-3.png') })
    await L.closeBoard(p)
  }
  dump('read-look1', lk)
  L.log('LOOK1 edit marks', lk.edit.length, 'board', (lk.board || []).length, 'key', lk.editKey && lk.editKey.text, '| board key', lk.boardKey && lk.boardKey.text)
  const back = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await back.count()) { await back.click(); await L.wait(p, 600) }
}
L.log('errors', JSON.stringify(p.errs))
L.saveResults(path.join(SCR, 'b-stage-results.json'))
await b.close()
