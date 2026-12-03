/* [AL-LOOK] his answers' build — walker B (r2b), the late request's colours: R1 (F14+A14), R3 (F16+A15), R5 (F18),
   R8 (F21), R7 part (F20). Desktop Chromium, or phone WebKit with ALW_SIZE=P (week pages only + tap pictures).
   Every state by the app's controls: Publish (four sign-offs + button), the member files OL on the Inputs page, a typed
   CP start time, the plans menu's look, the board's door. Reads by computed style.
   ALW_URL=http://localhost:4839/ ALW_OUT=<pics> ALW_TAG=r2b ALW_SCR=<scratch> node scripts/handpass/alw-r2b-req.mjs */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const SZ = process.env.ALW_SIZE || 'D'
const DI = 2, DAY = L.daySel(DI), VDAY = L.daySel(DI, 'v')
L.log('alw-r2b-req', SZ, L.URL_)
if (process.env.ALW_DPR) L.SIZES[SZ].opts = { ...L.SIZES[SZ].opts, deviceScaleFactor: +process.env.ALW_DPR }
const { b, ctx, p } = await L.world(SZ)
const OUTS = {}
const dump = () => writeFileSync(path.join(SCR, `r2b-req-${SZ}.json`), JSON.stringify(OUTS, null, 1))

/* every drawn element carrying a request's label inside root: the week's button / board pill / View-only span */
const req = (root) => p.evaluate(root => {
  const R = document.querySelector(root); if (!R) return { none: root }
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
  const out = []
  for (const e of R.querySelectorAll('*')) {
    if (!vis(e)) continue
    const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()
    if (own !== 'OL') continue
    const cs = getComputedStyle(e), r = e.getBoundingClientRect()
    const row = e.closest('.urow, tr, li, .sbi, [class*=row]')
    out.push({
      tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 60), inp: e.getAttribute('data-inpedit') || '',
      alc: e.getAttribute('data-alc'), aln: e.getAttribute('data-aln'), alo: e.getAttribute('data-alo'),
      color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle, decoColor: cs.textDecorationColor, thick: cs.textDecorationThickness, off: cs.textUnderlineOffset,
      bg: cs.backgroundColor, border: cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor, shadow: cs.boxShadow === 'none' ? '' : cs.boxShadow.slice(0, 60),
      box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
      row: row ? row.innerText.replace(/\s+/g, ' ').trim().slice(0, 70) : '',
    })
  }
  return out
}, root)
const late = rs => Array.isArray(rs) ? rs.filter(x => x.alc || x.aln) : []
/* a pill of the same kind with no mark, for "own colours" */
const plainOL = rs => Array.isArray(rs) ? rs.filter(x => !x.alc && !x.aln) : []
const lateSel = root => `${root} [data-inpedit][data-alc], ${root} [data-inpedit][data-aln]`
async function aria(sel) {
  const l = p.locator(sel).filter({ visible: true }).first()
  if (!(await l.count())) return null
  const own = await l.ariaSnapshot().catch(e => 'ERR ' + e.message)
  const row = await l.locator('xpath=ancestor::*[self::tr or contains(@class,"urow") or contains(@class,"sbi")][1]').ariaSnapshot().catch(() => null)
  const par = await l.locator('xpath=../..').ariaSnapshot().catch(e => 'ERR ' + e.message)
  return { own, row, par: par && par.slice(0, 600) }
}

/* read the request on Edit Schedule, View-only (both faces), the board; hover + focus on the week and board */
async function readAll(state) {
  const o = {}
  await L.go(p, 'editsched'); await L.weekDay(p, DI)
  o.edit = await req(DAY); o.editKey = (await L.keyLine(p, DAY))?.text
  const ls = lateSel(DAY)
  o.editPic = await L.pic(p, `${state}-${SZ}-edit-OL`, (await p.locator(ls).count()) ? ls : `${DAY} [data-inpedit]`, 50)
  if (await p.locator(ls).count()) {
    o.editAria = await aria(ls)
    if (SZ === 'D') {
      await p.locator(ls).first().hover(); await L.wait(p, 250)
      o.editHover = (await req(DAY)).filter(x => x.alc || x.aln)
      o.editHoverPic = await L.pic(p, `${state}-${SZ}-edit-OL-hover`, ls, 30)
      await p.mouse.move(5, 5)
      /* the Tab key: Shift+Tab from the request lands on the control before it, Tab comes back to it */
      await p.locator(ls).first().focus(); await p.keyboard.press('Shift+Tab'); await L.wait(p, 100); await p.keyboard.press('Tab'); await L.wait(p, 200)
      o.editFocusOn = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + a.className + ' ' + (a.textContent || '').trim().slice(0, 10) : null })
      o.editFocus = (await req(DAY)).filter(x => x.alc || x.aln)
      o.editFocusRing = await p.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor + ' | shadow ' + cs.boxShadow.slice(0, 50) })
      o.editFocusPic = await L.pic(p, `${state}-${SZ}-edit-OL-focus`, ls, 30)
      await p.evaluate(() => document.activeElement && document.activeElement.blur())
    } else {
      /* a phone tap picture: the tap opens the input window — take the pictures, then close it by its Close */
      o.tapPics = await L.tapPic(p, ls, `${state}-${SZ}-edit-OL`)
      o.afterTapWin = await p.evaluate(() => [...document.querySelectorAll('[role=dialog]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.innerText.slice(0, 60)))
      const cl = p.getByRole('button', { name: /^(Close|Cancel)$/ }).filter({ visible: true }).first()
      if (await cl.count()) { await cl.click(); await L.wait(p, 500) } else { await p.keyboard.press('Escape'); await L.wait(p, 400) }
      o.afterTapClosed = (await req(DAY)).filter(x => x.alc || x.aln)
    }
  }
  /* View-only: both faces */
  await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
  const vsel = `#vWeek select[data-vwork="${DI}"]`
  o.viewPicker = await p.evaluate(s => { const e = document.querySelector(s); return e ? e.value + ' of ' + [...e.options].map(o => o.value).join('/') : null }, vsel)
  for (const face of ['working', 'issued']) {
    if (o.viewPicker) { await p.selectOption(vsel, face).catch(() => {}); await L.wait(p, 600) }
    o['view_' + face] = await req(VDAY); o['view_' + face + 'Key'] = (await L.keyLine(p, VDAY))?.text
    const vl = (await p.locator(`${VDAY} [data-alc], ${VDAY} [data-aln]`).filter({ hasText: /^OL$/ }).count()) ? `${VDAY} :is([data-alc],[data-aln])` : null
    const lo = late(o['view_' + face])
    o['view_' + face + 'Pic'] = await L.pic(p, `${state}-${SZ}-view-${face}-OL`, lo.length ? `${VDAY} .nm` : VDAY, 60).catch(e => 'ERR ' + e.message)
    if (lo.length) {
      /* frame the picture round the marked words exactly */
      const box = lo[0].box; const file = path.join(L.OUT, `${L.TAG}-${state}-${SZ}-view-${face}-OL-crop.png`)
      await p.evaluate(y => window.scrollBy(0, 0), 0)
      await p.locator(`${VDAY} :is([data-alc],[data-aln])`).filter({ hasText: /^OL$/ }).first().scrollIntoViewIfNeeded().catch(() => {})
      const bb = await p.locator(`${VDAY} :is([data-alc],[data-aln])`).filter({ hasText: /^OL$/ }).first().boundingBox().catch(() => null)
      if (bb) { await p.screenshot({ path: file, clip: { x: Math.max(0, bb.x - 120), y: Math.max(0, bb.y - 25), width: 320, height: bb.height + 50 } }); o['view_' + face + 'Crop'] = path.basename(file) }
      o['view_' + face + 'Aria'] = await aria(`${VDAY} :is([data-alc],[data-aln])`)
    }
    void vl
  }
  if (o.viewPicker) await p.selectOption(vsel, o.viewPicker.split(' ')[0]).catch(() => {})
  await L.go(p, 'editsched'); await L.weekDay(p, DI)
  if (SZ === 'D') {
    await L.openBoard(p, DI)
    o.board = await req('#schedBoard'); o.boardKey = (await L.keyLine(p, '#schedBoard'))?.text
    const bs = `#schedBoard .sbi-ty:is([data-alc],[data-aln])`
    if (await p.locator(bs).count()) {
      o.boardPic = await L.pic(p, `${state}-${SZ}-board-OL`, bs, 40)
      o.boardAria = await aria(bs)
      await p.locator(bs).first().hover(); await L.wait(p, 250)
      o.boardHover = (await req('#schedBoard')).filter(x => x.alc || x.aln)
      o.boardHoverPic = await L.pic(p, `${state}-${SZ}-board-OL-hover`, bs, 30)
      await p.mouse.move(5, 5)
      await p.locator(bs).first().focus().catch(() => {}); await p.keyboard.press('Shift+Tab'); await L.wait(p, 100); await p.keyboard.press('Tab'); await L.wait(p, 200)
      o.boardFocus = (await req('#schedBoard')).filter(x => x.alc || x.aln)
      o.boardFocusOn = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + String(a.className).slice(0, 40) + ' ' + (a.textContent || '').trim().slice(0, 10) : null })
      o.boardFocusPic = await L.pic(p, `${state}-${SZ}-board-OL-focus`, bs, 30)
      await p.evaluate(() => document.activeElement && document.activeElement.blur())
    } else o.boardPic = await L.pic(p, `${state}-${SZ}-board-nomark`, '#schedBoard .sbi-ty', 80)
    await L.closeBoard(p)
  }
  OUTS[state] = o; dump()
  const s = x => (x || []).map(r => `${r.tag}.${r.cls.split(' ').slice(0, 3).join('.')} al=${r.alc || ''}${r.aln ? ' n' + r.aln : ''}${r.alo ? ' old' : ''} ${r.color} ${r.deco} ${r.thick} bg=${r.bg} bd=${r.border}`).join(' || ')
  L.log(`READ ${state}\n  edit: ${s(o.edit)}\n  key: ${o.editKey}\n  hover: ${s(o.editHover)}\n  focus(${o.editFocusOn}): ${s(o.editFocus)} ring ${o.editFocusRing}\n  view working: ${s(o.view_working)} key ${o.view_workingKey}\n  view issued: ${s(o.view_issued)} key ${o.view_issuedKey}\n  board: ${s(o.board)} key ${o.boardKey}\n  board hover: ${s(o.boardHover)}\n  board focus(${o.boardFocusOn}): ${s(o.boardFocus)}`)
  return o
}

await L.signIn(p)
await L.weekDay(p, DI)
const pub = await L.publishDay(p, DI)
L.check('R-ORIG', pub.st.orig === true, 'Wednesday published (Original)', pub)
await A.as(p, 'us', 'us')
L.log('member files OL for Wed 15 Jul:', await A.fileRequest(p, '2026-07-15', 'OL'))
await A.as(p, 'ad', 'a')
await L.weekDay(p, DI)
/* one seat-free typed change waiting alongside: the Common Programme's start */
await L.typeKey(p, 'ap:2.0.str', '0750', { root: DAY })
L.log('state w', JSON.stringify(await L.dayState(p, DI)))
const w = await readAll('S1wait')
await ctx.storageState({ path: path.join(SCR, `r2b-state-S1-${SZ}.json`) })
const a1 = await L.publishAL(p, DI)
L.check('R-AL1', a1.st.als.length === 1, 'AL1 out', a1)
await readAll('S2new')
await ctx.storageState({ path: path.join(SCR, `r2b-state-S2-${SZ}.json`) })
await L.typeKey(p, 'ap:2.0.str', '0745', { root: DAY })
const a2 = await L.publishAL(p, DI)
L.check('R-AL2', a2.st.als.length === 2, 'AL2 out (an unrelated CP start)', a2)
await readAll('S3old')
await ctx.storageState({ path: path.join(SCR, `r2b-state-S3-${SZ}.json`) })

/* R5: a look back at AL1, then the Original, then back */
if (SZ === 'D') {
  for (const want of ['AL1', 'O']) {
    await L.weekDay(p, DI)
    await p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
    const looks = await p.evaluate(() => [...document.querySelectorAll('.wavemenu [data-planpv]')].map(b => b.getAttribute('data-planpv') + ':' + b.textContent.trim().slice(0, 30)))
    L.log('looks', looks.join(' | '))
    const row = p.locator('.wavemenu [data-planpv]').filter({ hasText: want === 'AL1' ? /AL1/ : /Orig|ORIG|Original|^O\b/ }).first()
    if (!(await row.count())) { L.log('no look row for', want); await p.keyboard.press('Escape'); continue }
    await row.click(); await L.wait(p, 800)
    const o = { edit: await req(DAY), key: (await L.keyLine(p, DAY))?.text }
    o.pic = await L.pic(p, `look-${want}-${SZ}-edit`, (await p.locator(lateSel(DAY)).count()) ? lateSel(DAY) : `${DAY} [data-inpedit], ${DAY} .nm`, 60)
    await p.locator(`#eWeek [data-sbday="${DI}"]`).filter({ visible: true }).first().click().catch(e => L.log('board door in look', e.message)); await L.wait(p, 900)
    if (await L.boardUp(p)) {
      o.board = await req('#schedBoard'); o.boardKey = (await L.keyLine(p, '#schedBoard'))?.text
      const bs = '#schedBoard .sbi-ty:is([data-alc],[data-aln])'
      o.boardPic = await L.pic(p, `look-${want}-${SZ}-board`, (await p.locator(bs).count()) ? bs : '#schedBoard .sbi-ty', 50)
      if (await p.locator(bs).count()) o.boardAria = await aria(bs)
      await L.closeBoard(p)
    }
    const back = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await back.count()) { await back.click(); await L.wait(p, 600) }
    OUTS['look' + want] = o; dump()
    L.log('LOOK', want, JSON.stringify(o))
  }
  /* after closing: older again */
  OUTS.afterLook = { edit: await req(DAY) }; L.log('after look', JSON.stringify(OUTS.afterLook))
}
L.log('errors', JSON.stringify(p.errs)); OUTS.errs = p.errs; dump()
await b.close()
