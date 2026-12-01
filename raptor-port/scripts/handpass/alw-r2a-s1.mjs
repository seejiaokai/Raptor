/* [AL-LOOK] answers' walk, walker A — S1 (F1+A01), S3 (F3+A04..A07), S4 (F4+F5+A03), with F7's two-engine read.
   The busy Wednesday reopened (r2a-busy.json); read on Edit Schedule, View-only working + issued, the board working,
   the board looking back at AL1 / AL2 / Original, the week's eye looking back at AL1 / Original and back to live.
   ALW_SIZE=D|P  ALW_SCR=<scratch> node scripts/handpass/alw-r2a-s1.mjs */
import { L, readAll, aria } from './alw-r2a-lib.mjs'
import { writeFileSync } from 'node:fs'
const SIZE = process.env.ALW_SIZE || 'D', SCR = process.env.ALW_SCR
const DI = 2
const { b, p } = await L.world(SIZE, `${SCR}/r2a-busy.json`)
await L.signIn(p)
const st = await L.dayState(p, DI)
if (!(st.als.length === 2 && st.pend === 3)) { L.check('S1-' + SIZE, 'NOT WALKED', 'the saved world did not reopen', st); await b.close(); process.exit(0) }
L.log('reopened', st)
const R = {}
const ed = L.daySel(DI), vd = L.daySel(DI, 'v')
await L.go(p, 'editsched'); await L.weekDay(p, DI); await L.wait(p, 800)
R.edit = await readAll(p, ed, 'Edit Schedule live')
await L.pic(p, `S1-${SIZE}-edit-flying`, `${ed} .acrow`, 30)
await L.pic(p, `S3-${SIZE}-edit-desks`, `${ed} [data-fill="d:2.0.0.+"]`, 60)
/* View-only: working then issued */
await L.weekDay(p, DI, 'viewsched'); await L.wait(p, 600)
const vsel = `#vWeek select[data-vwork="${DI}"]`
const hasSel = await p.locator(vsel).count()
L.log('view-only face picker present:', hasSel)
if (hasSel) { await p.selectOption(vsel, 'working'); await L.wait(p, 600) }
R.viewWork = await readAll(p, vd, 'View-only working')
if (hasSel) { await p.selectOption(vsel, 'issued'); await L.wait(p, 600) }
R.viewIssued = await readAll(p, vd, 'View-only issued')
await L.pic(p, `S4-${SIZE}-view-issued-desks`, `${vd} .algone`, 80)
/* the board, working */
await L.go(p, 'editsched'); await L.weekDay(p, DI)
const up = await L.openBoard(p, DI); L.log('board up', up)
R.board = await readAll(p, '#schedBoard', 'Board working')
await L.pic(p, `S1-${SIZE}-board-top`, null)
/* the board looking back */
const looks = []
const openMenu = async root => { const m = p.locator(`${root} [data-planmenu="${DI}"]`).filter({ visible: true }).first(); if (!(await m.count())) return []; await m.click(); await L.wait(p, 400); return p.evaluate(() => [...document.querySelectorAll('[data-planpv]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-planpv') + '=' + e.textContent.trim().slice(0, 20))) }
let menu = await openMenu('#schedBoard'); L.log('board plans menu:', JSON.stringify(menu))
const pick = async v => { const e = p.locator(`[data-planpv="${v}"]`).filter({ visible: true }).first(); if (!(await e.count())) return false; await e.click(); await L.wait(p, 900); return true }
const vers = menu.map(x => x.split('=')[0])
const v1 = vers.find(v => /#1$/.test(v)), v2 = vers.find(v => /#2$/.test(v)), v0 = vers.find(v => /#0$|orig/i.test(v))
L.log('versions', v0, v1, v2)
for (const [tag, v] of [['AL1', v1], ['AL2', v2], ['ORIG', v0]]) {
  if (!v) { L.log('no menu item for', tag); continue }
  if (!(await p.locator('[data-planpv]').filter({ visible: true }).count())) await openMenu('#schedBoard')
  const ok = await pick(v); L.log('board look', tag, ok)
  R['boardLook' + tag] = await readAll(p, '#schedBoard', 'Board look back ' + tag)
  await L.pic(p, `S4-${SIZE}-board-look-${tag}`, null)
}
const gl = p.locator('#schedBoard [data-golive]').filter({ visible: true }).first()
if (await gl.count()) { await gl.click(); await L.wait(p, 700) }
R.boardBack = await readAll(p, '#schedBoard', 'Board back to live')
await L.closeBoard(p)
/* the week's eye */
await L.weekDay(p, DI)
menu = await openMenu('#eWeek'); L.log('week plans menu:', JSON.stringify(menu))
for (const [tag, v] of [['AL1', v1], ['ORIG', v0]]) {
  if (!v) continue
  if (!(await p.locator('[data-planpv]').filter({ visible: true }).count())) await openMenu('#eWeek')
  const ok = await pick(v); L.log('week look', tag, ok)
  R['weekLook' + tag] = await readAll(p, ed, 'Week look back ' + tag)
  await L.pic(p, `S4-${SIZE}-week-look-${tag}`, `${ed} .acrow`, 30)
}
const gw = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first()
if (await gw.count()) { await gw.click(); await L.wait(p, 700) }
R.weekBack = await readAll(p, ed, 'Week back to live')
writeFileSync(`${SCR}/r2a-s1-${SIZE}.json`, JSON.stringify(R, null, 1))
for (const [k, v] of Object.entries(R)) L.log(`== ${k}: drawn ${v.c && v.c.drawn} said ${v.c && v.c.said} live ${v.c && v.c.saidLive}; aria said ${v.ariaSaid.length}; aria bare nums ${JSON.stringify(v.ariaBare)}; ax said ${v.axSaid ? v.axSaid.length : '-'}; ax bare ${JSON.stringify(v.axBare)}`)
L.log('errors', JSON.stringify(p.errs))
await b.close()
