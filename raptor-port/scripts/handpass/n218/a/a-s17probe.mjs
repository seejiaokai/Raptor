// a-s17probe v1 - walker A: F-S17's FAIL read against the script's world - is the typing lost by LEAVING Admin (any page),
// or by Quals' opener itself? No move planted. Desktop and phone.
import * as L from './a-lib.mjs'
const { say, J, scen } = L
say('a-s17probe v1')
const W = await L.world()
for (const d of ['d', 'p']) {
  await scen('F-S17-leaveQuals-back', d, { state: W, move: null }, async s => {
    await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
    const f0 = await L.formNow(s)
    await L.go(s, 'quals'); await s.page.waitForTimeout(800)
    const mounted = await s.page.evaluate(() => ({ form: !!document.querySelector('#accAddBlock'), cs: document.querySelector('#accAddCs')?.value ?? null }))
    await L.go(s, 'admin'); await s.page.waitForTimeout(800)
    if (await L.vis(s, '#page-admin button.adm-cat').count() && !(await L.vis(s, '#accFind').count())) await L.adminCat(s, 'Users')
    const f1 = await L.formNow(s)
    const p = await L.shot(s, 'F-S17-leaveQuals-back')
    return { ok: null, pics: [p], saw: `typed ${J({ cs: f0.cs, seat: f0.seat, cat: f0.cat })}; on Quals the form element in the page: ${J(mounted)}; back on Admin -> Users by the top nav (no Quals opener): form ${J({ open: f1.open, cs: f1.cs, seat: f1.seat })}` }
  })
  await scen('F-S17', d, { state: W, move: null }, async s => {
    await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
    const f0 = await L.formNow(s)
    await L.go(s, 'quals'); await s.page.waitForTimeout(800)
    if (s.phone) await L.tapShot(s, '#qAddToggle', 'F-S17-quals-add', 900); else await L.hit(s, '#qAddToggle', 1000)
    const f1 = await L.formNow(s)
    const p = await L.shot(s, 'F-S17-again')
    const same = ['cs', 'ini', 'seat', 'cat', 'postIn'].every(k => f0[k] === f1[k])
    return { ok: f1.open && same, pics: [p].concat(s.phone ? ['F-S17-quals-add-press-p.png', 'F-S17-quals-add-p.png'] : []), saw: `before ${J(f0)}; after Quals' "+ Add person" ${J(f1)}` }
  })
}
L.dumpRows('rows-s17probe.json')
await L.closeAll()
