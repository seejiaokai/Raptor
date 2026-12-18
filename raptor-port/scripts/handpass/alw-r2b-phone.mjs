/* [AL-LOOK] his answers' build — walker B (r2b): R1/R3 on the phone (WebKit 402x874, touch). The states were made on the
   desktop through the app's own controls by alw-r2b-req.mjs and saved (the member's Inputs filing does not reach the day
   on the phone's Inputs layout from that script); each is reopened here in WebKit and read on Edit Schedule and View-only
   Sched's two faces, with a picture right after a tap on the request and the settled one (D1281).
   ALW_URL=… ALW_OUT=… ALW_TAG=r2bPh ALW_SCR=… node scripts/handpass/alw-r2b-phone.mjs */
import * as L from './alw-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const DI = 2, DAY = L.daySel(DI), VDAY = L.daySel(DI, 'v')
const OUTS = {}
const rd = (p, root) => p.evaluate(root => [...document.querySelectorAll(root + ' [data-inpedit], ' + root + ' .nm .ntx')].filter(e => e.getBoundingClientRect().width > 0 && e.textContent.trim() === 'OL').map(e => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { tag: e.tagName.toLowerCase(), al: e.getAttribute('data-alc') || (e.getAttribute('data-aln') ? 'n' + e.getAttribute('data-aln') : '-'), old: !!e.getAttribute('data-alo'), color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle + ' ' + cs.textDecorationThickness, box: [Math.round(r.width), Math.round(r.height)] } }), root)
for (const st of ['S1', 'S2', 'S3']) {
  const { b, p } = await L.world('P', path.join(SCR, `r2b-state-${st}-D.json`))
  /* a saved world reopens on the page it was left on (not a week): wait for the app, then go to Edit Schedule */
  await p.goto(L.URL_); await p.waitForFunction(() => typeof window.go === 'function' || !!document.querySelector('#luser'), null, { timeout: 30000 })
  if (await p.locator('#luser').count()) await L.signIn(p)
  await L.wait(p, 800); await L.go(p, 'editsched')
  o0: { const ok = await p.evaluate(() => !!document.querySelector('#eWeek .day')); L.log(st, 'week up', ok) }; await L.weekDay(p, DI); await L.wait(p, 1500)
  const o = { edit: await rd(p, DAY), key: (await L.keyLine(p, DAY))?.text }
  const ls = `${DAY} button.inpedit:is([data-alc],[data-aln])`
  if (await p.locator(ls).count()) {
    o.pic = await L.pic(p, `${st}-P-edit-OL`, ls, 60)
    o.tap = await L.tapPic(p, ls, `${st}-P-edit-OL`)
    o.win = await p.evaluate(() => [...document.querySelectorAll('[role=dialog]')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.getAttribute('aria-label') || '').slice(0, 40)))
    const cl = p.locator('#inpEditCancel, #inpEditClose').filter({ visible: true }).first(); if (await cl.count()) { await cl.click(); await L.wait(p, 600) }
    o.afterClose = await rd(p, DAY)
  }
  await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched'); await L.wait(p, 800)
  const vs = `#vWeek select[data-vwork="${DI}"]`
  for (const f of ['working', 'issued']) {
    await p.selectOption(vs, f).catch(() => {}); await L.wait(p, 700)
    o['view_' + f] = await rd(p, VDAY)
    const vl = `${VDAY} .ntx:is([data-alc],[data-aln])`
    o['view_' + f + '_pic'] = await L.pic(p, `${st}-P-view-${f}-OL`, (await p.locator(vl).count()) ? vl : `${VDAY} .nm`, 60)
  }
  OUTS[st] = o; o.errs = p.errs
  L.log(st, JSON.stringify(o))
  await b.close()
}
writeFileSync(path.join(SCR, 'r2b-phone.json'), JSON.stringify(OUTS, null, 1))
