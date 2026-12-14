// a-multi v1 - walker A (chat 218): more than one piece of open work when Saber's move lands - Ranger's row, Newface's
// Give access and the add form; at the wake (F-S18 / A-S10), in the gap at a press (F-S19 / A-S11), and rows swapped
// before (F-S31). Requests are made by strangers through the sign-in card's Request access; the move PLANTED (call 1).
import * as L from './a-lib.mjs'
const { say, J, scen } = L
say('a-multi v1')
const W = await L.world()

async function request(s, user, cs) {
  const { page } = s
  await page.fill('#luser', user); await page.fill('#lpass', 'x'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#accForm', { timeout: 15000 })
  await page.selectOption('#accSqn', 'u142')
  await page.fill('#accCs', cs); await page.fill('#accIni', cs.slice(0, 2).toUpperCase())
  await page.selectOption('#accSeat', 'FCP')
  const c = await page.evaluate(() => [...document.querySelector('#accCat').options].map(o => o.value).filter(Boolean)); await page.selectOption('#accCat', c[0])
  await page.click('#accSend'); await page.waitForTimeout(1200)
  const sent = (await page.locator('body').innerText()).replace(/\s+/g, ' ')
  const so = page.getByRole('button', { name: /sign out/i }).first()
  if (s.phone) await so.tap(); else await so.click()
  await page.waitForSelector('#luser', { timeout: 15000 }); await page.waitForTimeout(600)
  return /Waiting for an admin/i.test(sent)
}
const rowSelects = s => s.page.evaluate(() => {
  const ed = document.querySelector('#accEdSave')?.closest('.acc-row, .acc-ed, [data-person]') || document.querySelector('#accEdSave')?.parentElement?.parentElement
  return [...(ed?.querySelectorAll('select') || [])].map(x => ({ id: x.id, val: x.value, opts: [...x.options].map(o => o.value) }))
})
async function openRanger(s) {
  const r = s.page.locator('[data-person="bane"] .acc-tap').first(); await r.scrollIntoViewIfNeeded()
  if (s.phone) await r.tap(); else await r.click()
  await s.page.waitForSelector('#accEdSave', { timeout: 8000 }); await s.page.waitForTimeout(300)
  const sel = await rowSelects(s)
  const role = sel.find(x => x.opts.some(v => /admin/i.test(v)))
  if (!role) throw new Error('no role box in Ranger\'s row: ' + J(sel))
  const to = role.opts.find(v => v !== role.val && /admin/i.test(v)) || role.opts.find(v => v !== role.val)
  await s.page.selectOption('#' + role.id, to)
  return { role: role.id, from: role.val, to }
}
async function openGive(s, cs) {
  const b = s.page.locator('.acc-row.req').filter({ hasText: cs }).locator('[data-approve]').first()
  await b.scrollIntoViewIfNeeded(); if (s.phone) await b.tap(); else await b.click()
  await s.page.waitForSelector('#apvGo', { timeout: 8000 }); await s.page.waitForTimeout(300)
  const c = await s.page.evaluate(() => { const x = document.querySelector('#apvCat'); return x ? { val: x.value, opts: [...x.options].map(o => o.value).filter(Boolean) } : null })
  if (!c) throw new Error('no CAT box in Give access')
  const to = c.opts.find(v => v !== c.val)
  await s.page.selectOption('#apvCat', to)
  return { from: c.val, to }
}
async function threePieces(s, reqs = ['Newface']) {
  for (const [i, cs] of reqs.entries()) if (!(await request(s, 'newcomer' + i, cs))) throw new Error('request not sent: ' + cs)
  await L.signIn(s, 'ad', 'a')
  await L.adminCat(s, 'Users')
  const r = await openRanger(s)
  const g = await openGive(s, 'Newface')
  await L.openAdd(s)
  await L.fullForm(s, 'Bandit')
  const shown = await s.page.evaluate(() => ({ row: !!document.querySelector('#accEdSave'), give: !!document.querySelector('#apvGo'), add: !!document.querySelector('#accAddBlock') }))
  return { r, g, shown }
}
const state142 = async s => {
  if (await L.barSq(s) !== '142') await L.pick(s, '142')
  await L.adminCat(s, 'Users')
  return s.page.evaluate(() => ({
    ranger: document.querySelector('[data-person="bane"]')?.innerText.replace(/\s+/g, ' ').slice(0, 120),
    waiting: [...document.querySelectorAll('.acc-row.req')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 60)),
    bandit: [...document.querySelectorAll('.acc-row[data-person] .acc-name')].some(e => /^Bandit/.test(e.textContent.trim())),
  }))
}
const EXP3 = `${L.ROWN('Ranger')} · ${L.ROWN('Newface')} · ${L.N1()}`

/* F-S18 / A-S10 (visible) - three pieces on screen, midnight T: ONE line, in order */
for (const d of ['d', 'p']) await scen('F-S18', d, { state: W, user: null }, async s => {
  const pics = []
  const pre3 = await threePieces(s)
  pics.push(await L.shot(s, 'F-S18-before'))
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s)
  pics.push(await L.shot(s, 'F-S18-after')); if (nn.shown) pics.push(await L.shot(s, 'F-S18-note', nn.box))
  await s.page.waitForTimeout(14000)
  const log = (await L.noteLog(s)).slice(pre)
  const w = log.filter(e => (e.why === 'words' || e.why === 'made') && e.text)
  const gone = log.find(e => e.why === 'style' && e.op === '0' && w.length && e.at > w[0].at)
  const held = w.length && gone ? (Date.parse(gone.at) - Date.parse(w[0].at)) : null
  const st = await state142(s)
  const ok = nn.shown && nn.inside && nn.text === EXP3 && w.length === 1 && !/Admin/i.test(st.ranger || '') && st.waiting.some(x => /Newface/.test(x)) && !st.bandit
  return { ok, pics, saw: `set up ${J(pre3)}; first frame: note ${J(nn)}; said ${J(L.saidAny(log))}; held on screen ${held} ms (page clock); 142 after: ${J(st)}` }
})

/* A-S10 (hidden) - the same three pieces, Users hidden behind Squadrons at the wake: record what is said */
await scen('A-S10-hidden', 'd', { state: W, user: null }, async s => {
  const pics = []
  const pre3 = await threePieces(s)
  await L.hit(s, L.vis(s, '#page-admin button.adm-cat').filter({ hasText: /^Squadrons/ }).first(), 800)
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s)
  pics.push(await L.shot(s, 'A-S10-hidden-after')); if (nn.shown) pics.push(await L.shot(s, 'A-S10-hidden-note', nn.box))
  await s.page.waitForTimeout(12000)
  const log = (await L.noteLog(s)).slice(pre)
  await L.adminCat(s, 'Users'); const back = await s.page.evaluate(() => ({ row: !!document.querySelector('#accEdSave'), give: !!document.querySelector('#apvGo'), add: !!document.querySelector('#accAddBlock') }))
  const hasAdd = nn.text.includes(L.N1())
  return { ok: hasAdd && L.saidAny(log).length === 1 ? null : false, pics, saw: `set up ${J(pre3)}; Users hidden; first frame: note ${J(nn)}; said ${J(L.saidAny(log))}; back on Users open pieces ${J(back)} (the add sentence owed under decision (g); row/Give rules recorded)` }
})

/* F-S19 / A-S11 - in the gap, one press each: Ranger's Save, Give access, Refuse of a second request */
for (const press of ['rowSave', 'give', 'refuse']) await scen(`F-S19-${press}`, 'd', { state: W, user: null }, async s => {
  const pics = []
  const pre3 = await threePieces(s, ['Newface', 'Twofer'])
  pics.push(await L.shot(s, `F-S19-${press}-before`))
  const pre = (await L.noteLog(s)).length
  await L.gapAt(s)
  const sel = press === 'rowSave' ? '#accEdSave' : press === 'give' ? '#apvGo' : null
  if (sel) await L.hit(s, sel, 300)
  else { const b = s.page.locator('.acc-row.req').filter({ hasText: 'Twofer' }).locator('[data-decline]').first(); await b.scrollIntoViewIfNeeded(); await b.click(); await s.page.waitForTimeout(300) }
  const nn = await L.noteNow(s)
  pics.push(await L.shot(s, `F-S19-${press}-afterpress`)); if (nn.shown) pics.push(await L.shot(s, `F-S19-${press}-note`, nn.box))
  const atPress = L.saidAny((await L.noteLog(s)).slice(pre))
  await s.page.clock.resume(); await s.page.clock.runFor(900); await s.page.waitForTimeout(100)
  const nWake = await L.noteNow(s)
  pics.push(await L.shot(s, `F-S19-${press}-afterwake`))
  await s.page.clock.runFor(1600); await s.page.waitForTimeout(400)
  await s.page.waitForTimeout(12000)
  const log = (await L.noteLog(s)).slice(pre)
  const on150 = await s.page.evaluate(() => ({ bar: null, rows: [...document.querySelectorAll('.acc-row[data-person] .acc-name')].map(e => e.textContent.trim().split(/\s/)[0]), waiting: [...document.querySelectorAll('.acc-row.req')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 40)) }))
  on150.bar = await L.barSq(s)
  const st = await state142(s)
  const last = nn.text.split(' · ').pop()
  const ok = nn.shown && nn.text.includes(L.N1()) && last === L.N1() && L.saidAny(log).length === 1 && !on150.rows.includes('Bandit') && !on150.rows.includes('Newface') && !st.bandit
  return { ok, pics, saw: `142 after: ${J(st)}; note just after the 00:00:01 wake: ${J(nWake.text)}; press ${press} at ${await L.clockNow(s)}; note right after the press ${J(nn)}; said at press ${J(atPress)}; whole log ${J(L.saidAny(log))}; on ${on150.bar} after: ${J(on150)}; 142 after: ${J(st)}` }
})

/* F-S31 - Bandit typed; Ranger's row opened and changed, then another row opened over it (no refusal, D2821); then midnight */
await scen('F-S31', 'd', { state: W }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  const f0 = await L.formNow(s)
  const r = await openRanger(s)
  const f1 = await L.formNow(s)
  const other = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].map(e => ({ pid: e.dataset.person, cs: e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() })).find(x => x.cs && !/^(Saber|Ranger)$/.test(x.cs)))
  const nb = (await L.noteLog(s)).length
  const t = s.page.locator(`[data-person="${other.pid}"] .acc-tap`).first(); await t.scrollIntoViewIfNeeded(); await t.click(); await s.page.waitForTimeout(600)
  const saidOpen = L.saidAny((await L.noteLog(s)).slice(nb))
  const f2 = await L.formNow(s)
  const edWho = await s.page.evaluate(() => document.querySelector('#accEdSave')?.closest('[data-person]')?.dataset.person || null)
  pics.push(await L.shot(s, 'F-S31-before'))
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s)
  pics.push(await L.shot(s, 'F-S31-after')); if (nn.shown) pics.push(await L.shot(s, 'F-S31-note', nn.box))
  await s.page.waitForTimeout(12000)
  const log = (await L.noteLog(s)).slice(pre)
  const exp = `${L.ROWN(other.cs)} · ${L.N1()}`
  const same = (a, b) => ['cs', 'ini', 'seat', 'cat', 'postIn'].every(k => a[k] === b[k])
  const ok = same(f0, f1) && same(f0, f2) && saidOpen.length === 0 && nn.text === exp && L.saidAny(log).length === 1
  return { ok, pics, saw: `form typed ${J(f0)}; Ranger's role ${J(r)}; add form after opening Ranger ${same(f0, f1) ? 'same' : J(f1)}; another row ${J(other)} opened (open row now ${edWho}), said at that open ${J(saidOpen)}, add form ${same(f0, f2) ? 'same' : J(f2)}; at midnight: note ${J(nn)}; log ${J(L.saidAny(log))} (expected "${exp}")` }
})
L.dumpRows('rows-multi.json')
await L.closeAll()
