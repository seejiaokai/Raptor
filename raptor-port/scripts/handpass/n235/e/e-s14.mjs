// e-s14 v1 - walker E, his PC: J01 (the rest) - a request to 142 made at the sign-in screen (made-up "wknova@mail",
// Walknova, WN, the first seat and CAT offered), then Hunter on Users: "Give access" pressed -> its ways read and each
// opened and cancelled; "Add person and give access" by "New person" -> People and its jump rise together; the waiting
// list and the Users entry's line after. world. Every press at the part's middle.
import { open, signIn, signOut, users, jumps, jstr, map, compact, shot, say, J, closeAll, done, toTop, sleep, pressAt, boxOf, bringAndPress, noteNow, row, dump } from './e-lib.mjs'
say('e-s14 v1')
const s = await open('world'); const P = s.page
const markBtn = (re, m, scope = 'body') => P.evaluate(({ re, m, scope }) => { const b = [...document.querySelectorAll(scope + ' button, ' + scope + ' a')].find(b => b.getBoundingClientRect().width > 1 && new RegExp(re, 'i').test(b.textContent.replace(/\s+/g, ' ').trim())); if (!b) return false; document.querySelectorAll(`[data-ewk="${m}"]`).forEach(e => e.removeAttribute('data-ewk')); b.setAttribute('data-ewk', m); return true }, { re, m, scope })
const waitBlock = () => P.evaluate(() => { const h = document.getElementById('accWaitHead'); if (!h) return null; const box = h.parentElement; return box.innerText.replace(/\s+/g, ' ').trim().slice(0, 400) })
const noteOf = async () => { for (let i = 0; i < 8; i++) { const n = await noteNow(s); if (n) return n; await sleep(150) } return '' }
await P.fill('#luser', 'wknova@mail'); await P.fill('#lpass', 'x'); await pressAt(s, '#loginForm button[type=submit]', 1200)
await P.locator('#accSqn').selectOption({ label: '142' })
await pressAt(s, '#accCs', 100); await P.keyboard.type('Walknova', { delay: 20 }); await pressAt(s, '#accIni', 100); await P.keyboard.type('WN', { delay: 20 })
await P.locator('#accSeat').selectOption({ index: 1 }); await sleep(200); await P.locator('#accCat').selectOption({ index: 1 })
await pressAt(s, '#accSend', 1200); await pressAt(s, '#accOut', 1000)
await signIn(s, 'ad2'); await users(s)
const out = { before: { wait: await waitBlock(), jumps: jstr(await jumps(s)), entry: await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /Users/.test(b.textContent))?.textContent.replace(/\s+/g, ' ').trim()) } }
if (await markBtn('^Give access$', 'give', '#page-admin')) {
  await pressAt(s, '[data-ewk="give"]', 700)
  out.giveOpen = await waitBlock(); await shot(s, 'J01-5-give-access-open')
  for (const way of ['On the roster', 'New person']) {
    if (await markBtn('^' + way, 'way', '#page-admin')) {
      await pressAt(s, '[data-ewk="way"]', 600); out['way ' + way] = await waitBlock(); await shot(s, `J01-6-${way.replace(/\s+/g, '')}`)
    } else out['way ' + way] = 'not offered'
  }
  // the New person way: press its add button
  if (await markBtn('^Add person and give access', 'addgive', '#page-admin')) {
    await bringAndPress(s, '[data-ewk="addgive"]', 1200); out.addGiveNote = await noteOf()
    out.after = { wait: await waitBlock(), jumps: jstr(await jumps(s)), map: compact(await map(s)), entry: await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /Users/.test(b.textContent))?.textContent.replace(/\s+/g, ' ').trim()) }
    await shot(s, 'J01-7-after-add-and-give')
  }
}
// the applicant's next sign-in
await signOut(s); await signIn(s, 'wknova@mail', 'x'); out.applicantNext = await P.evaluate(() => ({ page: window.CURPAGE, badge: (document.getElementById('roleBadge')?.textContent || '').replace(/\s+/g, ' ').trim() })); await shot(s, 'J01-8-applicant-next-signin')
say('J01', J(out))
row('J01 (New person way, RECORD each note)', out.after ? 'RECORD' : 'NOT WALKED', out, ['J01-4-hunter-users.png', 'J01-5-give-access-open.png', 'J01-6-Ontheroster.png', 'J01-6-Newperson.png', 'J01-7-after-add-and-give.png', 'J01-8-applicant-next-signin.png'])
row('J01 (On the roster link; Refuse)', 'NOT WALKED', 'time (90-minute cap): the roster link and the refusal not pressed')
say('errs', s.errs); dump('s14.json'); await done(s); await closeAll()
