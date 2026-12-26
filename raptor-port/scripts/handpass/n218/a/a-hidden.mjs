// a-hidden v1 - walker A (chat 218): the form out of sight at his move, and the routes in (Quals).
// F-S13 (+b, +c), A-S05 (hidden halves), A-S08, F-S15, F-S16, F-S17 / A-S12 (Quals' opener).
// Saber's move 142 -> 150 from Thu 16 Jul PLANTED before sign-in (host's call 1).
import * as L from './a-lib.mjs'
const { say, J, scen } = L
say('a-hidden v1')
const W = await L.world()

async function hide(s, how) {
  if (how === 'phoneCats') { await L.tapShot(s, '.adm-back', `${s.id}-back`); return }
  if (how.startsWith('cat:')) {
    const label = how.slice(4)
    if (s.phone) await L.hit(s, '.adm-back', 500)
    await L.hit(s, L.vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^' + label) }).first(), 800); return
  }
  if (how === 'sched') { await L.go(s, 'viewsched'); return }
}
const prep = {
  cs: async s => L.fullForm(s, 'Bandit'),
  none: async () => {},
  seat: async s => s.page.selectOption('#accAddSeat', 'RCP'),
  ini: async s => L.vis(s, '#accAddIni').first().fill('BD'),
}
async function hiddenRun(s, { what, how, exp }) {
  const pics = []
  await L.adminCat(s, 'Users')
  await L.openAdd(s, s.phone ? `${s.id}-open` : null)
  await prep[what](s)
  await hide(s, how)
  const where0 = { page: await L.curPage(s), cats: await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .adm-cat[aria-current], #page-admin .adm-cat.on, #page-admin .adm-cat.is-on')].map(e => e.textContent.trim().slice(0, 20))), formShown: (await L.formNow(s)).open }
  pics.push(await L.shot(s, `${s.id}-hidden`))
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s), bar = await L.barSq(s)
  pics.push(await L.shot(s, `${s.id}-after`)); if (nn.shown) pics.push(await L.shot(s, `${s.id}-note`, nn.box))
  await s.page.waitForTimeout(3000)
  await L.adminCat(s, 'Users')
  const fr = await L.formNow(s)
  pics.push(await L.shot(s, `${s.id}-back-on-users`))
  await s.page.waitForTimeout(5000)
  const log = (await L.noteLog(s)).slice(pre), said = L.saidAny(log)
  const wf = what === 'cs' ? await L.whereFound(s, 'Bandit', ['150', '142']) : null
  const ok = (exp ? (nn.shown && nn.text === exp && L.saidCount(log, exp) === 1 && said.length === 1) : said.length === 0) && !fr.open && fr.opener && bar === '150' && (!wf || (wf['150'] === 0 && wf['142'] === 0))
  return { ok, pics, saw: `hidden by ${how}: ${J(where0)}; first frame after wake: note ${J(nn)}, bar ${bar}, page ${await L.curPage(s)}; back on Users: form ${J({ open: fr.open, opener: fr.opener, cs: fr.cs })}; whole log ${J(said)}${wf ? '; Bandit ' + J(wf) : ''}` }
}
const S = (id, dev, o) => scen(id, dev, { state: W }, s => hiddenRun(s, o))
await S('F-S13-squadrons', 'd', { what: 'cs', how: 'cat:Squadrons', exp: L.N1() })
await S('F-S13-config', 'd', { what: 'cs', how: 'cat:Squadron config', exp: L.N1() })
await S('F-S13-cards', 'p', { what: 'cs', how: 'phoneCats', exp: L.N1() })
await S('F-S13b', 'd', { what: 'none', how: 'cat:Squadrons', exp: null })
await S('A-S05-cards', 'p', { what: 'none', how: 'phoneCats', exp: null })
await S('A-S05-config', 'd', { what: 'none', how: 'cat:Squadron config', exp: null })
await S('F-S13c', 'd', { what: 'seat', how: 'cat:Data', exp: L.N2() })
await S('A-S08-cs-data', 'd', { what: 'cs', how: 'cat:Data', exp: L.N1() })
await S('A-S08-ini-cards', 'p', { what: 'ini', how: 'phoneCats', exp: L.N2() })
await S('A-S08-cs-config', 'p', { what: 'cs', how: 'cat:Squadron config', exp: L.N1() })

/* F-S15 - leave Admin for Sched: run 1 comes back before midnight; run 2 stays on Sched across midnight */
for (const d of ['d', 'p']) {
  let kept = null
  await scen('F-S15-run1', d, { state: W }, async s => {
    await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
    await L.go(s, 'viewsched'); await s.page.waitForTimeout(800)
    await L.adminCat(s, 'Users')
    const f = await L.formNow(s); kept = f.open && f.cs === 'Bandit'
    const p = await L.shot(s, 'F-S15-run1-back')
    return { ok: null, pics: [p], saw: `left for View-only Sched and came back before midnight: form ${J(f)} -> typing ${kept ? 'KEPT' : 'DROPPED'}` }
  })
  await scen('F-S15-run2', d, { state: W }, async s => {
    const pics = []
    await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
    await L.go(s, 'viewsched'); await s.page.waitForTimeout(800)
    const pre = (await L.noteLog(s)).length
    await L.midT(s)
    const nn = await L.noteNow(s)
    pics.push(await L.shot(s, 'F-S15-run2-after')); if (nn.shown) pics.push(await L.shot(s, 'F-S15-run2-note', nn.box))
    await s.page.waitForTimeout(6000)
    const log = (await L.noteLog(s)).slice(pre), said = L.saidAny(log)
    await L.adminCat(s, 'Users'); const fr = await L.formNow(s)
    const wf = await L.whereFound(s, 'Bandit', ['150', '142'])
    const agree = kept ? (nn.text === L.N1() && L.saidCount(log, L.N1()) === 1 && said.length === 1) : said.length === 0
    const ok = kept === null ? 'NE' : agree && !fr.open && wf['150'] === 0 && wf['142'] === 0
    return { ok, pics, saw: `run 1 said typing ${kept ? 'kept' : 'dropped'}; on Sched across midnight: first frame note ${J(nn)}; log ${J(said)}; back on Users form ${J({ open: fr.open, cs: fr.cs })}; Bandit ${J(wf)}` }
  })
}

/* F-S16 / A-S12 - the form opened from Quals' "+ Add person", then his move */
for (const d of ['d', 'p']) await scen('F-S16', d, { state: W }, async s => {
  const pics = []
  await L.go(s, 'quals'); await s.page.waitForTimeout(900)
  if (s.phone) { await L.tapShot(s, '#qAddToggle', 'F-S16-quals-add', 900); pics.push('F-S16-quals-add-press-p.png', 'F-S16-quals-add-p.png') }
  else await L.hit(s, '#qAddToggle', 1000)
  const vb = await L.boxOf(s, '#accAddCs'), vp = s.page.viewportSize()
  const inSight = !!vb && vb.y >= 0 && vb.y + vb.h <= vp.height
  pics.push(await L.shot(s, 'F-S16-landed'))
  await L.fullForm(s, 'Bandit')
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s), f1 = await L.formNow(s)
  pics.push(await L.shot(s, 'F-S16-after')); if (nn.shown) pics.push(await L.shot(s, 'F-S16-note', nn.box))
  await s.page.waitForTimeout(6000)
  const log = (await L.noteLog(s)).slice(pre)
  const ok = inSight && nn.text === L.N1() && L.saidCount(log, L.N1()) === 1 && L.saidAny(log).length === 1 && !f1.open
  return { ok, pics, saw: `Quals' + Add person landed on ${await L.curPage(s)}: callsign box ${J(vb)} in sight ${inSight} before typing; first frame after wake: note ${J(nn)}, form open ${f1.open}; log ${J(L.saidAny(log))}` }
})

/* F-S17 / A-S12 - Quals' opener pressed again while the form is typed: the form as left, one form, one opener */
await scen('F-S17', 'd', { state: W, move: null }, async s => {
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  const f0 = await L.formNow(s)
  await L.go(s, 'quals'); await s.page.waitForTimeout(800)
  await L.hit(s, '#qAddToggle', 1000)
  const f1 = await L.formNow(s)
  const n = await s.page.evaluate(() => ({ forms: [...document.querySelectorAll('#accAddBlock')].filter(e => e.getBoundingClientRect().height > 0).length, openers: [...document.querySelectorAll('#accAddOpen')].filter(e => e.getBoundingClientRect().height > 0).length }))
  const p = await L.shot(s, 'F-S17-again')
  const same = ['cs', 'ini', 'seat', 'cat', 'postIn'].every(k => f0[k] === f1[k])
  return { ok: f1.open && same && n.forms === 1 && n.openers === 0, pics: [p], saw: `before ${J(f0)}; after Quals' opener again ${J(f1)}; drawn: ${J(n)}` }
})
L.dumpRows('rows-hidden.json')
await L.closeAll()
