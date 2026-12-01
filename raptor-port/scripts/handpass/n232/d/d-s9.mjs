// n232 d-s9 v1 (chat 232, walker D, 2 Dec 26) - the two pieces s2/s3 left: U06.3's "+ Add a person" Role for Hunter (a
// sign-in typed first, so the Role box shows), and U11.5 (a request waiting, made on the sign-in screen; Give access
// opened beside Hunter's changed row). node scripts/handpass/n232/d/d-s9.mjs  (from raptor-port/)
import { sc, P, PE, PB, PV, M, rowInfo, say, sleep, J, row, hit, vis, users, pick, as, signIn, signOut, map, rowAt, tapRow, openRow, closeAll, lineBtn, noteNow, waitNote } from './d-sc.mjs'
import { STAGES } from './d-world.mjs'
say('n232 d-s9 v1')
const openNow = async s => { const o = await openRow(s); if (!o) return null; const m = await map(s); const k = m.toks.find(t => t.includes('{open')); return { who: o.name, at: k ? k.split(':')[0] : '?', on: o.lines?.[0]?.on ?? null } }

await sc('U06', 'world', 'ad2', 149, async s => {
  s.n = 10
  await hit(s, '#accAddOpen', 600)
  await s.page.fill('#accAddName', 'wkadd@mail'); await sleep(400)
  const role = await s.page.evaluate(() => { const r = document.querySelector('#accAddRole'); return r ? [...r.options].map(o => o.textContent.trim() + (o.disabled ? ':off' : '')) : null })
  const words = await s.page.evaluate(() => document.querySelector('#accAddBlock')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 600))
  const p = await PE(s, 'hunter-add-form-role-with-signin', '#accAddBlock')
  row('U06.3 (re-walked) Hunter\'s "+ Add a person" with a sign-in typed: Role "Admin" greyed, "Only 149\'s own admins or a master admin can make an admin of 149."', role?.includes('Admin:off') && /Only 149's own admins or a master admin can make an admin of 149\./.test(words) ? 'PASS' : 'FAIL', { role, words }, [p])
  await hit(s, '#accAddCancel', 400)
})

// a request waiting: Nova asks 149 from the sign-in screen
STAGES.nova = ['world', async s => {
  await signOut(s)
  await signIn(s, 'nova@mail', 'x')
  await s.page.waitForSelector('#accForm', { timeout: 10000 }).catch(() => {})
  const sq = await s.page.evaluate(() => { const e = document.querySelector('#accSqn'); return e ? [...e.options].find(o => o.textContent.trim() === '149')?.value : null })
  if (sq) await s.page.selectOption('#accSqn', sq)
  await s.page.fill('#accCs', 'Nova'); await s.page.fill('#accIni', 'NV')
  const seat = await s.page.evaluate(() => [...document.querySelector('#accSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await s.page.selectOption('#accSeat', seat); await sleep(200)
  const cat = await s.page.evaluate(() => [...document.querySelector('#accCat').options].find(o => o.value)?.value)
  await s.page.selectOption('#accCat', cat)
  await hit(s, '#accSend', 1200)
  const after = await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 200))
  await hit(s, '#accOut', 1000).catch(() => {})
  await s.page.waitForSelector('#luser', { timeout: 15000 }).catch(() => {})
  s.who = null
  await signIn(s, 'ad9')
  return { sq, after }
}, 'ad9']
await sc('U11', 'nova', 'ad9', 149, async s => {
  s.n = 20
  const m0 = await M(s, 'nova waiting')
  row('U11.5 set-up: Nova\'s request waiting on 149', /REQ:Nova/.test(m0.c) ? 'PASS (set-up)' : 'FAIL (set-up)', m0.c.slice(0, 200))
  await tapRow(s, 'Hunter', 'x'); await hit(s, s.page.locator(lineBtn(149, 'view')).first(), 300)
  const before = await openNow(s)
  const give = vis(s, '#admWaiting .acc-row.req button').filter({ hasText: /Give access/ }).first()
  const has = await give.count()
  if (has) await hit(s, give, 700)
  const n = await noteNow(s); const after = await openNow(s)
  const form = await s.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)))
  const p = await P(s, 'give-access-beside-changed-row')
  row('U11.5 RECORD: Hunter\'s row changed (View), a request\'s "Give access" opened — what closes and what it says', 'RECORD', { giveButton: !!has, before, after, note: n, waiting: form }, [p])
  // cancel Give access, re-open Hunter -> nothing saved
  const cancel = vis(s, '#admWaiting .acc-row.req button').filter({ hasText: /^Cancel$/ }).first()
  if (await cancel.count()) await hit(s, cancel, 400)
  const still = await openNow(s)
  if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 400)
  await tapRow(s, 'Hunter', 'x'); const o = await openNow(s); await hit(s, '#accEdCancel', 300)
  row('U11.5 RECORD: after Give access\'s Cancel, Hunter\'s row', 'RECORD', still)
  row('U11.5 re-open Hunter -> nothing saved (Plan lit)', o?.on === 'plan' ? 'PASS' : 'FAIL', o)
})
await closeAll()
