// g3-t10 v1 — G3-35 plain-user round (R files leave in the Inputs window and closes it every way; S looks at every surface; Undo/Redo on each page). Both sizes (--phone).
import * as G from './g3-world.mjs'
import { writeFileSync } from 'node:fs'
const { sleep, say, press, T } = G
console.log('g3-t10 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t10-' + d, 'g3-t10 v1')
const OUT = `D:/raptor-work/435/walks/g3/t10-${d}/`
const DOC = OUT + 'tiny.png'
writeFileSync(DOC, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64'))
const p = await G.mkP(phone); const s = await G.win(p)
const pic = async n => OUT + await G.shot(s, `${d}-${n}`)
const short = i => (i || '').replace(/\{[^}]*\}/g, m => '{' + ((/s-(\w)/.exec(m) || [])[1] || '') + ((/whole|top|bot/.exec(m) || [''])[0]) + '}')
const sec = async (name, fn) => { try { await fn() } catch (e) { say('  SECTION FAILED', name, String(e).slice(0, 300)); G.row(`${d}-${name}`, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 200)) } }
const layers = async () => ({ page: await G.curPage(s), inputWin: await G.shown(s, '#inpEditSave'), dayPop: await G.shown(s, T('win-inputsday')), discard: await G.shown(s, 'body') && !!(await G.boxByText(s, 'body', /unsaved changes/, 'div, p, h2, h3, span')), floatwins: await s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(w => w.getBoundingClientRect().width > 1).length) })
const pid = await G.worldList(s, [{ iso: '2026-02-10', remark: 'Wedding' }])
await G.signIn(s, 'us')
const DAY = '2026-02-26'
async function openNew() {
  await G.inputsMonth(s, DAY)
  if (!(await G.shown(s, T('win-inputsday')))) await press(s, `[data-icday="${DAY}"]`, null, 700)
  await press(s, '#icPopAdd', null, 800)
  return G.shown(s, '#inpEditSave')
}
const closeDay = async () => { if (await G.shown(s, T('win-inputsday-x'))) await press(s, T('win-inputsday-x'), null, 400) }
// 1-2 file: open, type, attach, Save
await sec('R files', async () => {
  const o = await openNew(); const L0 = await layers()
  await G.selectIn(s, '#inpEditType', 'OL')
  await s.page.locator('#inpEditRmk').fill('plain round'); await sleep(200)
  await G.pressText(s, '.floatwin.inpedwin', 'Document', null, 600)
  let att = false; try { await s.page.setInputFiles('input[type=file]', DOC); att = true } catch {}
  await sleep(800); const pc1 = await pic('01-typed-attached')
  const m = await G.notesMark(s)
  await G.pressSafe(s, '#inpEditSave', `${d}-02-save`, 1000)
  const nb = await G.boxByText(s, 'body', 'No document', 'button'); if (nb) await press(s, nb, null, 800)
  const L1 = await layers()
  G.row(`${d}-G3-35 R: Inputs window opened, typed, document attached, saved`, 'RECORD', { opened: o, layersOpen: L0, attached: att, notes: await G.notesSince(s, m), layersAfterSave: L1 }, [pc1])
  await closeDay()
})
let rmkNow = null
await sec('R edit + Cancel', async () => {
  await G.inputsMonth(s, DAY); await press(s, `[data-icday="${DAY}"]`, null, 700)
  const row = await s.page.evaluate(() => { const e = document.querySelector('[data-testid^="idy-row-"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
  if (!row) throw new Error('no saved input row on the day')
  await press(s, row, null, 800)
  rmkNow = await s.page.locator('#inpEditRmk').inputValue()
  await s.page.locator('#inpEditRmk').fill('changed then cancelled'); await sleep(200)
  await G.pressSafe(s, '#inpEditCancel', `${d}-03-cancel`, 800)
  const Lc = await layers()
  await press(s, row, null, 700).catch(() => {})
  await closeDay()
  // reopen to see the stored remark
  await press(s, `[data-icday="${DAY}"]`, null, 700)
  const row2 = await s.page.evaluate(() => { const e = document.querySelector('[data-testid^="idy-row-"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
  if (row2) await press(s, row2, null, 800)
  const stored = (await G.shown(s, '#inpEditRmk')) ? await s.page.locator('#inpEditRmk').inputValue() : null
  G.check(`${d}-G3-35 R: edit then Cancel leaves the saved remark as it was`, stored === rmkNow && !!stored, { remarkBefore: rmkNow, typedThenCancelled: 'changed then cancelled', remarkAfterCancel: stored, layersAfterCancel: Lc }, [await pic('03-reopened')])
})
// close the open window by each way, with typed words
for (const way of ['x', 'escape', 'outside']) await sec('R close ' + way, async () => {
  if (!(await G.shown(s, '#inpEditSave'))) { await G.inputsMonth(s, DAY); await closeDay(); await press(s, `[data-icday="${DAY}"]`, null, 700); const rw = await s.page.evaluate(() => { const e = document.querySelector('[data-testid^="idy-row-"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }); if (rw) await press(s, rw, null, 800) }
  await s.page.locator('#inpEditRmk').fill('typed ' + way); await sleep(200)
  const before = await layers()
  if (way === 'x') await press(s, T('win-inputedit-x'), `${d}-04-x`, 800)
  else if (way === 'escape') { await s.page.keyboard.press('Escape'); await sleep(800); await pic('05-escape') }
  else { await s.page.mouse.click(phone ? 200 : 700, phone ? 60 : 30); await sleep(800); await pic('06-outside') }
  const after = await layers()
  const ask = await s.page.evaluate(() => { const e = [...document.querySelectorAll('div, p, h2, h3')].find(n => /unsaved changes/.test(n.textContent) && n.children.length < 4 && n.getBoundingClientRect().width > 1); return e ? (e.closest('[role=dialog], .modal, .floatwin, div')?.textContent || '').replace(/\s+/g, ' ').slice(0, 160) : null })
  const askBtns = ask ? await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /Discard|Keep/i.test(b.textContent)).map(b => b.textContent.trim())) : []
  G.row(`${d}-G3-35 R: close the Inputs window by ${way} with typed words`, 'RECORD', { before, after, discardAsk: ask, askButtons: askBtns }, [await pic(`04-${way}-after`)])
  if (ask) {
    // answer: keep typing first (stay), then close again and discard
    const keep = await G.boxByText(s, 'body', /^Keep editing/i, 'button')
    if (keep) { await press(s, keep, `${d}-04-${way}-keep`, 700); G.row(`${d}-G3-35 R: "Discard what you typed?" answered by keeping (${way})`, 'RECORD', { layers: await layers(), remark: (await G.shown(s, '#inpEditRmk')) ? await s.page.locator('#inpEditRmk').inputValue() : null }, [await pic(`04-${way}-kept`)]) }
    await press(s, T('win-inputedit-x'), null, 700)
    const dis = await G.boxByText(s, 'body', /^Discard and close/i, 'button')
    if (dis) { await press(s, dis, `${d}-04-${way}-discard`, 800); G.row(`${d}-G3-35 R: "Discard what you typed?" answered by discarding (${way})`, 'RECORD', { layers: await layers() }, [await pic(`04-${way}-discarded`)]) }
  }
  if (await G.shown(s, '#inpEditSave')) { await press(s, '#inpEditCancel', null, 600) }
  await closeDay()
})
await sec('R sees it', async () => {
  await G.inputsMonth(s, DAY); const bars = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="ib-bar-"]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  const pc = await pic('07-calendar')
  await G.lw(s, DAY); const c = short(await G.cellInfo(s, pid, DAY)); const pw = await pic('07-war')
  G.row(`${d}-G3-35 R sees the new input on the Inputs calendar and the war`, 'RECORD', { calendarBars: bars, warCell: c }, [pc, pw])
})
// S side
await sec('S surfaces', async () => {
  await G.swap(s, 'ad'); await G.lw(s, DAY)
  const rows = {}
  await press(s, T('person-' + pid), `${d}-08-person`, 900); rows.personWindow = await G.shown(s, T('person-window')); await press(s, T('pw-close'), null, 600); rows.personClosed = !(await G.shown(s, T('person-window')))
  const bl = await G.bellLines(s, `${d}-08-bell`); rows.bell = bl.lines.slice(0, 4)
  rows.balancesTab = await (async () => { await press(s, T('lw-tab-balances'), `${d}-08-balances`, 1000); const t = await G.shown(s, T('lw-tab-balances')); await press(s, T('lw-tab-grid'), null, 800); return t })()
  G.row(`${d}-G3-35 S: person window, bell, Balances open and close`, 'RECORD', rows, [await pic('08-end')])
  // Undo / Redo on each page
  await G.lw(s, '2026-02-27'); const placed = await G.bid(s, pid, '2026-02-27', { code: 'OL' }); say('  S placed OL for R on 27 Feb to have something to undo:', placed)
  const pages = []
  for (const pg of ['leavewar', 'inputs', 'viewsched']) {
    await G.goTo(s, pg); await sleep(900)
    const u0 = await G.undoTitle(s)
    await G.undo(s, `${d}-09-undo-${pg}`); const nu = await G.note(s)
    await G.redo(s, `${d}-09-redo-${pg}`); const nr = await G.note(s)
    pages.push({ pg, undoBtn: u0, undoNote: nu, redoNote: nr, pageAfter: await G.curPage(s) })
  }
  G.row(`${d}-G3-35 S: Undo and Redo from the top bar on each page`, 'RECORD', { pages }, [await pic('09-end')])
  await G.signOut(s); const out = await G.shown(s, '#luser')
  await G.signIn(s, 'us'); const back = (await G.curPage(s))
  G.row(`${d}-G3-35 S signs out; R signs in`, 'RECORD', { signInCardShown: out, pageAfterRSignIn: back, badge: await s.page.evaluate(() => document.getElementById('roleBadge')?.textContent || document.body.innerText.slice(0, 0)) }, [await pic('10-R-back')])
})
await G.finish()
