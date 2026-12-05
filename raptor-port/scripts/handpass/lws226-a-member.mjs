// lws226-a-member.mjs — walker A of chat 226's FULL check (PR 875): A5 — a member's period list, the role switch in one tab
// with no reload, a reload as the member, and a person awaiting access. Desktop then phone.
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-a-member.mjs [desktop phone]
import * as L from './lws226-a-lib.mjs'
const { T, sleep, check, note, shot } = L
const ONLY = process.argv.slice(2)
console.log('version: lws226-a-member 1, port', L.PORT, 'out', L.OUT)
const opts = l => l ? l.opts.map(o => o.t).join(' | ') : '(no list)'
const blankFirst = l => l && (l.opts[0]?.t.trim() === '' || l.opts.some(o => !o.t.trim()))

async function listPic(S, name) {
  await S.P.evaluate(() => {
    const s = document.querySelector('[data-testid="war-picker"]'); if (!s) return
    const r = s.getBoundingClientRect()
    const d = document.createElement('div'); d.id = '__walkList'
    d.style.cssText = `position:fixed;left:${Math.min(r.left, innerWidth - 260)}px;top:${r.bottom + 4}px;z-index:99999;background:#fff;color:#000;font:13px Arial;border:2px solid #f0f;padding:4px;min-width:200px;pointer-events:none`
    d.innerHTML = '<div style="font:10px Arial;color:#a0a">walk: the options read from the control, in order</div>' +
      [...s.options].map((o, i) => `<div style="padding:2px 4px;${o.selected ? 'background:#cde' : ''}">${i}. ${o.textContent || '(empty)'}${o.selected ? '  ← chosen' : ''}</div>`).join('')
    document.body.appendChild(d)
  })
  const f = await shot(S, name)
  await S.P.evaluate(() => document.getElementById('__walkList')?.remove())
  return f
}

async function walk(size) {
  const S = await L.world(size, `A5-${size}`)
  const P = S.P
  /* Ranger signs in on his own */
  await L.signIn(S, 'us', 'us')
  let l = await L.readList(P)
  await listPic(S, 'member-list')
  check(S, 'A5.member', l && l.opts.length === 2 && !l.opts.some(o => o.v === 'NEW') && !blankFirst(l), `Ranger (member) signed in: ${opts(l)}; face "${l?.face}"`)
  await L.choose(S, 'y2027'); await sleep(800)
  let st = await L.stateWar(P)
  await shot(S, 'member-chose-2027')
  check(S, 'A5.member-choose', st.period === 'y2027' && st.face === 'JAN - DEC 27' && !(await L.sheetUp(P)), `the member chooses JAN - DEC 27: period ${st.period}, face "${st.face}"`)
  await L.choose(S, 'y2026'); await sleep(600)
  /* in ONE tab, no reload: Ranger out, Saber in → the line back first; Saber out, Ranger in → gone */
  const navs0 = await P.evaluate(() => performance.getEntriesByType('navigation').length)
  await L.switchUser(S, 'ad', 'a')
  l = await L.readList(P)
  await listPic(S, 'saber-after-switch')
  check(S, 'A5.saber-in', l && l.opts[0]?.v === 'NEW' && l.opts.filter(o => o.v === 'NEW').length === 1, `Ranger out, Saber in (same tab): ${opts(l)}`)
  await L.switchUser(S, 'us', 'us')
  l = await L.readList(P)
  await listPic(S, 'ranger-after-switch')
  check(S, 'A5.ranger-in', l && !l.opts.some(o => o.v === 'NEW') && !blankFirst(l), `Saber out, Ranger in (same tab): ${opts(l)}`)
  const navs1 = await P.evaluate(() => performance.getEntriesByType('navigation').length)
  note(S, `navigations in the tab: ${navs0} → ${navs1} (no reload between the switches)`)
  /* reload as Ranger */
  await P.reload(); await P.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 60000 }); await sleep(800)
  if (await P.locator('#luser').isVisible().catch(() => false)) { note(S, 'the reload asked for a sign-in again'); await P.fill('#luser', 'us'); await P.fill('#lpass', 'us'); await P.click('#loginForm button[type=submit]'); await P.waitForSelector('#vWeek .day', { state: 'attached' }) }
  await L.toWar(S)
  l = await L.readList(P)
  const who = await P.evaluate(() => document.querySelector('#roleBadge')?.textContent.trim())
  await listPic(S, 'ranger-after-reload')
  check(S, 'A5.reload', l && !l.opts.some(o => o.v === 'NEW') && /Ranger/i.test(who || ''), `after a reload, signed in as "${who}": ${opts(l)}`)
  /* the name badge's own switch to the member view (D292), as Saber */
  await L.switchUser(S, 'ad', 'a')
  if (S.phone) note(S, 'the badge switch is walked on the desktop only (on the phone it sits in the menu)')
  else {
  await P.locator('#roleBadge').click(); await sleep(900)
  const mv = await P.evaluate(() => ({ badge: document.querySelector('#roleBadge')?.textContent.trim(), appr: !!document.querySelector('[data-testid="lw-tab-approvals"]') }))
  l = await L.readList(P)
  await listPic(S, 'saber-member-view')
  check(S, 'A5.badge', !mv.appr && l && !l.opts.some(o => o.v === 'NEW'), `Saber's badge switched to the member view (badge "${mv.badge}", Approvals tab ${mv.appr ? 'still there' : 'gone'}): ${opts(l)}`)
  await P.locator('#roleBadge').click(); await sleep(900)
  l = await L.readList(P)
  check(S, 'A5.badge-back', l && l.opts[0]?.v === 'NEW', `badge back to admin: ${opts(l)}`)
  }
  /* a person awaiting access */
  await L.logout(S)
  await P.fill('#luser', 'walker226a'); await P.fill('#lpass', 'x'); await P.click('#loginForm button[type=submit]'); await sleep(1200)
  const req = await P.evaluate(() => ({ form: !!document.querySelector('#accForm'), h: document.querySelector('.acc-h')?.textContent }))
  await shot(S, 'request-access')
  note(S, `unknown sign-in lands on: ${JSON.stringify(req)}`)
  if (req.form) {
    await P.fill('#accCs', 'Walkera'); await P.selectOption('#accSeat', { index: 1 }); await sleep(200)
    if (await P.locator('#accCat').count()) await P.selectOption('#accCat', { index: 1 })
    await P.click('#accSend'); await sleep(1200)
  }
  const w = await P.evaluate(() => ({
    text: document.body.innerText.slice(0, 300).replace(/\s+/g, ' '),
    nav: [...document.querySelectorAll('a, button')].filter(e => e.getBoundingClientRect().width && /leave war/i.test(e.textContent)).length,
    list: !!document.querySelector('[data-testid="war-picker"]'), war: !!document.querySelector('[data-testid="month-strip"], td[data-testid^="cell-"]'),
  }))
  await shot(S, 'awaiting-access')
  check(S, 'A5.guest', !w.nav && !w.list, `a person awaiting access sees: "${w.text.slice(0, 160)}"; Leave War links ${w.nav}; period list ${w.list ? 'DRAWN' : 'none'}`)
  check(S, 'A5-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
for (const size of ['desktop', 'phone']) {
  if (ONLY.length && !ONLY.includes(size)) continue
  // eslint-disable-next-line react-doctor/async-await-in-loop -- one size after another
  try { await walk(size) } catch (e) { check(null, `A5-${size}-crash`, false, String(e).slice(0, 400)) }
}
L.summary()
