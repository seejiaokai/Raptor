/* [AL-LOOK] walker A — following four leads of the first run, each on the saved staging week (port 4839):
   L1 the member's View-only day picker (does a member reach the working draft?); L2 the emptied rear seat (wave 1, VL's
   second jet, Static taken off in AL1) on View-only's issued face and in a week look at AL1; L3 the board closed while a
   look is open, then the board's door; L4 the waiting request's words on Edit Schedule vs View-only's working draft. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
L.log('alw-a-leads v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean); const want = s => !ONLY.length || ONLY.includes(s)
const STATE = process.env.ALW_STATE
const rear = (root) => `${root} .puck[data-person="bane"]`
const rearRead = (p, root) => p.evaluate(root => {
  /* the second jet of wave 1's VL: its front-seat man is bane (Ranger); the next seat in its .pucks is the rear one */
  const fr = [...document.querySelectorAll(root + ' .puck[data-person="bane"]')].filter(e => e.getBoundingClientRect().width > 0)
  return fr.slice(0, 3).map(f => { const seat = f.closest('.seat, .sb-slot'); const box = seat && seat.parentElement; const sib = box ? [...box.children] : []
    return sib.map(s => { const r = s.getBoundingClientRect(), a = getComputedStyle(s, '::after'); return { cls: s.className, alc: s.getAttribute('data-alc'), alo: s.getAttribute('data-alo'), text: s.textContent.trim().slice(0, 20), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], after: a.content === 'none' ? null : { c: a.content, w: a.width, h: a.height, bg: a.backgroundColor, pos: a.position, top: a.top, right: a.right } } }) })
}, root)
if (want('L1')) {
  const { b, p } = await L.world('D', STATE); await L.signIn(p, 'us', 'us')
  await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
  const sel = '#vWeek select[data-vwork="0"]'
  const info = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { opts: [...e.options].map(o => o.value + ':' + o.textContent.trim()), val: e.value, box: [r.x, r.y, r.width, r.height], disp: getComputedStyle(e).display, vis: getComputedStyle(e).visibility } }, sel)
  L.log('member picker', JSON.stringify(info), 'role', await p.evaluate(() => document.getElementById('roleBadge').textContent))
  await L.pic(p, 'L1-D-member-dayhead', '#vWeek section.day[data-day="0"]', 0)
  if (info) {
    await p.selectOption(sel, 'working'); await L.wait(p, 700)
    const ms = await A.rd(p, '#vWeek section.day[data-day="0"]'); const kl = await L.keyLine(p, '#vWeek section.day[data-day="0"]')
    const waits = Object.entries(ms).filter(([, m]) => /^wait/.test(m.st)).map(([k]) => k)
    L.check('L1-member-working', waits.length === 0, 'a member choosing the working draft sees no waiting change', { waits, key: kl && kl.text, val: await p.evaluate(s => document.querySelector(s).value, sel) }, await L.pic(p, 'L1-D-member-working', '#vWeek section.day[data-day="0"]', 0))
  }
  L.log('errors', p.errs); await b.close()
}
if (want('L2')) {
  const { b, p } = await L.world('D', STATE); await L.signIn(p)
  await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
  L.log('VIEW issued: rear seat', JSON.stringify(await rearRead(p, '#vWeek section.day[data-day="0"]')))
  await L.pic(p, 'L2-D-view-issued-rear', rear('#vWeek section.day[data-day="0"]'), 50)
  await p.selectOption('#vWeek select[data-vwork="0"]', 'working'); await L.wait(p, 700)
  L.log('VIEW working: rear seat', JSON.stringify(await rearRead(p, '#vWeek section.day[data-day="0"]')))
  await L.pic(p, 'L2-D-view-working-rear', rear('#vWeek section.day[data-day="0"]'), 50)
  await L.weekDay(p, 0)
  L.log('EDIT live: rear seat', JSON.stringify(await rearRead(p, L.daySel(0))))
  await L.pic(p, 'L2-D-edit-live-rear', rear(L.daySel(0)), 50)
  await p.locator('#eWeek [data-planmenu="0"]').first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).first().click(); await L.wait(p, 800)
  L.log('EDIT look AL1: rear seat', JSON.stringify(await rearRead(p, L.daySel(0))))
  await L.pic(p, 'L2-D-edit-look-al1-rear', rear(L.daySel(0)), 50)
  await p.locator('#eWeek [data-planmenu="0"]').first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL2/ }).first().click(); await L.wait(p, 800)
  L.log('EDIT look AL2: rear seat', JSON.stringify(await rearRead(p, L.daySel(0))))
  await L.pic(p, 'L2-D-edit-look-al2-rear', rear(L.daySel(0)), 50)
  L.log('errors', p.errs); await b.close()
}
if (want('L3')) {
  const { b, p } = await L.world('D', STATE); await L.signIn(p)
  await L.openBoard(p, 0)
  await p.locator('#schedBoard [data-planmenu="0"]').first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).filter({ visible: true }).first().click(); await L.wait(p, 800)
  await L.closeBoard(p)
  L.log('board up after Done', await L.boardUp(p), 'page', await p.evaluate(() => window.CURPAGE))
  await L.weekDay(p, 0)
  const doors = await p.evaluate(() => [...document.querySelectorAll('[data-sbday]')].map(e => { const r = e.getBoundingClientRect(); return e.getAttribute('data-sbday') + ':' + e.tagName + ':' + Math.round(r.width) + 'x' + Math.round(r.height) + ':' + getComputedStyle(e).display + ':' + e.textContent.trim().slice(0, 20) + ':' + (e.closest('section.day') ? e.closest('section.day').className : '-') }))
  L.log('board doors', JSON.stringify(doors))
  L.log('Monday plans button', await p.evaluate(() => { const b = document.querySelector('#eWeek [data-planmenu="0"]'); return b && b.textContent.trim() }))
  await L.pic(p, 'L3-D-week-after-board-closed-in-look')
  const d1 = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="1"] [data-sbday]')].map(e => e.getBoundingClientRect().width))
  L.log('Tuesday door widths', JSON.stringify(d1))
  L.log('errors', p.errs); await b.close()
}
if (want('L4')) {
  const { b, p } = await L.world('D', STATE); await L.signIn(p)
  const rq = (root) => p.evaluate(root => [...document.querySelectorAll(root + ' [data-inpedit][data-aln], ' + root + ' [data-aln].inpedit, ' + root + ' .ntx[data-aln]')].filter(e => /^OL$/.test(e.textContent.trim())).map(e => { const cs = getComputedStyle(e); return { tag: e.tagName, cls: e.className, color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle + ' ' + cs.textDecorationColor, bg: cs.backgroundColor } }), root)
  await L.weekDay(p, 0)
  L.log('EDIT request', JSON.stringify(await rq(L.daySel(0))))
  await L.pic(p, 'L4-D-edit-request', `${L.daySel(0)} [data-inpedit][data-aln]`, 60)
  await L.go(p, 'viewsched'); await p.selectOption('#vWeek select[data-vwork="0"]', 'working'); await L.wait(p, 700)
  L.log('VIEW working request', JSON.stringify(await rq('#vWeek section.day[data-day="0"]')))
  await L.pic(p, 'L4-D-view-working-request', '#vWeek section.day[data-day="0"] [data-aln]', 60)
  await L.go(p, 'editsched'); await L.openBoard(p, 0)
  L.log('BOARD request', JSON.stringify(await rq('#schedBoard')))
  L.log('errors', p.errs); await b.close()
}
