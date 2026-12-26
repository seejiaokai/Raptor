// g2-del v1 (chat 441 G2): F28 / A29 - Delete. Kestrel (149's admin) deletes a 149 man; desktop Condor, phone Falcon.
import { mk, done, closeAll, signIn, signOut, users, go, pick, hit, vis, sleep, say, J, shot, W, map, compact, rowTap, openRow, waitNote, curPage, badge, bellLines, foldTap, folds } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff, reload } from './g2-common.mjs'
say('g2-del v1')
const PHONE = process.env.PHONE === '1'; const T = PHONE ? 'p' : 'd'; const P0 = 'g2-del-' + T
const cs = PHONE ? 'Falcon' : 'Condor'
const s = await mk({ state: W('g2m'), phone: PHONE }); const id = `F28 ${cs} ${T}`
const sched = async tag => {
  await go(s, 'viewsched'); await sleep(900)
  const r = await s.page.evaluate(cs => [...document.querySelectorAll('#vWeek .day')].filter(d => d.getBoundingClientRect().width > 1).map(d => (d.querySelector('h2,h3,.dh')?.textContent || d.innerText.slice(0, 14)).replace(/\s+/g, ' ').slice(0, 20) + ': ' + d.querySelectorAll('.puck').length + ' pucks, ' + [...d.querySelectorAll('.puck .nm')].filter(n => n.textContent.trim() === cs).length + ' ' + cs + ' ids ' + [...d.querySelectorAll('.puck')].filter(p => p.querySelector('.nm')?.textContent.trim() === cs).map(p => p.dataset.person).join(',')), cs)
  say(id, 'schedule', tag, J(r)); await shot(s, `${P0}-sched-${tag}`)
}
try {
  await signIn(s, 'kestrel')
  await sched('before')
  await users(s); await sleep(500)
  const people0 = (await map(s)).toks.filter(k => k.startsWith('p:')).length
  await rowTap(s, cs); say(id, 'row', J((await openRow(s))?.btns))
  await hit(s, '#accEdDel', 500)
  say(id, '1st press: label', J(await vis(s, '#accEdDel').first().textContent()), 'words', J(await s.page.locator('#accEdDelNote').allTextContents())); await shot(s, `${P0}-first-press`)
  // tap away (Cancel), reload: still there
  await hit(s, '#accEdCancel', 400); await reload(s); await signIn(s, 'kestrel'); await users(s); await sleep(400)
  say(id, 'after Cancel + reload, row still listed?', (await map(s)).toks.some(k => k.startsWith('p:' + cs)))
  await rowTap(s, cs); await hit(s, '#accEdDel', 500)
  say(id, 'again: label', J(await vis(s, '#accEdDel').first().textContent()))
  await hit(s, '#accEdDel', 600); say(id, '2nd press note', J(await waitNote(s, 3000))); await sleep(800); await shot(s, `${P0}-deleted`)
  const m = await map(s); say(id, 'people after', (m.toks.filter(k => k.startsWith('p:')).length), 'was', people0, 'listed?', m.toks.some(k => k.startsWith('p:' + cs)), 'archived toggle', J(m.toks.filter(k => k.startsWith('ARCH'))))
  const ud = await s.page.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? { dis: b.disabled, title: b.title, text: b.textContent.trim(), ariadis: b.getAttribute('aria-disabled') } : 'no undo button' }); say(id, 'Undo button', J(ud))
  const u = vis(s, '#undoBtn').first(); if (await u.count()) { await u.click({ force: true }).catch(() => {}); say(id, 'Undo pressed -> toast', J(await waitNote(s, 2000))) }
  await reload(s); await signIn(s, 'kestrel'); await users(s); await sleep(400)
  say(id, 'after reload, listed?', (await map(s)).toks.some(k => k.startsWith('p:' + cs)))
  await sched('after')
  // the callsign is free: add a new man with it
  await users(s); await hit(s, '#accAddOpen', 500)
  await s.page.fill('#accAddCs', cs); await s.page.fill('#accAddIni', 'ZZ'); await s.page.selectOption('#accAddSeat', { label: 'Pilot' })
  const cats = await s.page.locator('#accAddCat option').allTextContents(); await s.page.selectOption('#accAddCat', { index: 1 })
  await shot(s, `${P0}-add-form`); await hit(s, '#accAdd', 600); say(id, 'add same callsign note', J(await waitNote(s, 3000)))
  await sleep(600); say(id, 'listed again?', (await map(s)).toks.some(k => k.startsWith('p:' + cs)))
  await sched('afteradd')
} catch (e) { say('ERROR', id, e.message.split('\n')[0].slice(0, 300)); await shot(s, `${P0}-error`).catch(() => {}) }
say(id, 'errs', J(s.errs)); await done(s); await closeAll()
