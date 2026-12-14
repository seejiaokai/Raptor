// a-core v1 - walker A (chat 218): Saber's own move 142 -> 150 from Thu 16 Jul, the add form on 142's Users, midnight by
// the TIMER (Fable's T). Scenarios: F-S1, F-S1b, F-S5, F-S5b, F-S6, A-S01, A-S05 (visible), A-S06, A-S07.
// The move is PLANTED in the saved data before sign-in (host's call 1); everything else is pressed.
//   node scripts/handpass/n218/a/a-core.mjs          (ONLY=F-S1-d,F-S6-p,...  to run some)
import * as L from './a-lib.mjs'
const { say, row } = L
say('a-core v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const want = k => !ONLY.length || ONLY.includes(k)
const W = await L.world()

async function qualsHas(s, cs) {
  await L.go(s, 'quals'); await s.page.waitForTimeout(900)
  return s.page.evaluate(cs => [...document.querySelectorAll('#page-quals *')].some(e => e.children.length === 0 && e.textContent.trim() === cs && e.getBoundingClientRect().width > 0), cs)
}
async function rosters(s, id, cs = 'Bandit') {
  const out = {}
  await L.adminCat(s, 'Users')
  out.bar1 = await L.barSq(s)
  out['users' + out.bar1] = await L.findUsers(s, cs)
  out['quals' + out.bar1] = await qualsHas(s, cs)
  for (const n of ['142', '150']) {
    if (n === out.bar1) continue
    await L.pick(s, n); out['bar' + n] = await L.barSq(s)
    await L.adminCat(s, 'Users')
    out['users' + n] = await L.findUsers(s, cs)
    await L.shot(s, `${id}-list${n}`)
    out['quals' + n] = await qualsHas(s, cs)
  }
  return out
}

/* one scenario: Saber, his move planted, 142's Users, the form opened and `prep` typed, midnight T */
async function one(id, dev, prep, exp, { checkRosters = false, longWatch = false, cs = 'Bandit' } = {}) {
  if (!want(`${id}-${dev}`)) return
  const s = await L.mk({ phone: dev === 'p', state: W, move: { pid: 'stiff', to: '150' } })
  const pics = []
  try {
    await L.signIn(s, 'ad', 'a')
    await L.adminCat(s, 'Users')
    const b0 = await L.barSq(s)
    await L.openAdd(s, s.phone ? `${id}-open` : null)
    await prep(s)
    const before = await L.formNow(s)
    pics.push(await L.shot(s, `${id}-before`))
    const pre = await L.noteLog(s)
    await L.midT(s)
    const nn = await L.noteNow(s)
    pics.push(await L.shot(s, `${id}-after`))
    if (nn.shown) pics.push(await L.shot(s, `${id}-note`, nn.box))
    const f1 = await L.formNow(s), bar = await L.barSq(s), pg = await L.curPage(s), bd = await L.badge(s)
    const head = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin h2, #page-admin .adm-sub, #page-admin .od-head')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 3))
    // later events: focus, a search keystroke, and a wait past the note's life
    await L.focusNow(s)
    if (await L.vis(s, '#accFind').count()) { await L.vis(s, '#accFind').first().fill('z'); await s.page.waitForTimeout(300); await L.vis(s, '#accFind').first().fill('') }
    await s.page.waitForTimeout(longWatch ? 15000 : 6000)
    const log = await L.noteLog(s)
    const said = L.saidAny(log.slice(pre.length))
    const nAfterOpen = await L.formNow(s)
    const want1 = exp === 'silent' ? null : exp
    const cnt = want1 ? L.saidCount(log.slice(pre.length), want1) : 0
    const anySaid = said.length
    let ok, why = []
    if (want1) {
      ok = nn.shown && nn.text === want1 && nn.inside && cnt === 1 && anySaid === 1
      if (!nn.shown) why.push('note not drawn at first frame'); else if (nn.text !== want1) why.push('words differ')
      if (cnt !== 1) why.push(`said ${cnt}x`)
    } else { ok = anySaid === 0; if (anySaid) why.push('something was said') }
    if (f1.open) { ok = false; why.push('form still open') }
    if (!f1.opener) { ok = false; why.push('opener not back') }
    if (bar !== '150') { ok = false; why.push('bar ' + bar) }
    let r = null
    if (checkRosters) {
      r = await rosters(s, id)
      const found = Object.entries(r).filter(([k, v]) => (k.startsWith('users') && v.rows.length) || (k.startsWith('quals') && v === true))
      if (found.length) { ok = false; why.push('Bandit found: ' + found.map(x => x[0]).join(',')) }
    }
    row(id, dev, ok ? 'PASS' : 'FAIL', `before: bar ${b0}, form ${JSON.stringify(before)}; first frame after wake: note ${JSON.stringify(nn)}; form ${JSON.stringify({ open: f1.open, opener: f1.opener })}; bar ${bar}, page ${pg}, badge ${bd}, heads ${JSON.stringify(head)}; said over the whole wake + focus + keystroke + ${longWatch ? 15 : 6}s: ${JSON.stringify(said)}; form after: open ${nAfterOpen.open}${r ? '; rosters ' + JSON.stringify(r) : ''}${why.length ? ' | WHY: ' + why.join('; ') : ''}; errs ${JSON.stringify(s.errs)}`, pics)
  } catch (e) {
    row(id, dev, 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 300), pics)
    await s.page.screenshot({ path: `${L.TMP}/${id}-${dev}-error.png` }).catch(() => {})
  } finally { await s.ctx.close().catch(() => {}) }
}

const typed = async s => { await L.fullForm(s, 'Bandit') }
for (const d of ['d', 'p']) await one('F-S1', d, typed, L.N1(), { checkRosters: true, longWatch: true })
await one('F-S1b', 'd', async s => { await L.fullForm(s, 'Bandit'); await L.pickDay(s, '2026-07-18') }, L.N1())
for (const d of ['d', 'p']) await one('F-S5', d, async s => { await L.setSeatCat(s, 'RCP', 'B') }, L.N2())
await one('F-S5b-signin', 'd', async s => { await L.vis(s, '#accAddName').first().fill('newguy') }, L.N2())
await one('F-S5b-date', 'd', async s => { await L.pickDay(s, '2026-07-18') }, L.N2())
for (const d of ['d', 'p']) await one('F-S6', d, async () => {}, 'silent', { longWatch: true })
// Astra S06: each other box alone (Saber's half)
await one('A-S06-ini', 'd', async s => { await L.vis(s, '#accAddIni').first().fill('BD') }, L.N2())
await one('A-S06-seat', 'd', async s => { await s.page.selectOption('#accAddSeat', 'RCP') }, L.N2())
await one('A-S06-seatcat', 'p', async s => { await L.setSeatCat(s, 'FCP', 'C') }, L.N2())
await one('A-S06-signin', 'p', async s => { await L.vis(s, '#accAddName').first().fill('newguy') }, L.N2())
await one('A-S06-signinrole', 'd', async s => { await L.vis(s, '#accAddName').first().fill('newguy'); await s.page.waitForTimeout(300); const o = await s.page.evaluate(() => [...document.querySelector('#accAddRole').options].map(o => o.value)); await s.page.selectOption('#accAddRole', o.find(v => /admin/i.test(v)) || o[o.length - 1]) }, L.N2())
// Astra S07: a date alone counts - the shown 15 Jul, 18 Jul, 18 then 15
await one('A-S07-15', 'd', async s => { await L.pickDay(s, '2026-07-15') }, L.N2())
await one('A-S07-15', 'p', async s => { await L.pickDay(s, '2026-07-15', 'A-S07-15-cal') }, L.N2())
await one('A-S07-18', 'd', async s => { await L.pickDay(s, '2026-07-18') }, L.N2())
await one('A-S07-18to15', 'd', async s => { await L.pickDay(s, '2026-07-18'); await L.pickDay(s, '2026-07-15') }, L.N2())
L.dumpRows('rows-core.json')
await L.closeAll()
