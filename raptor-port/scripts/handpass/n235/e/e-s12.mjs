// e-s12 v1 - walker E, his PC: the day passing (Playwright's clock installed at the real now, then moved, the page left
// open - a stand-in, named). J24's E part (how far the column's entries move when a jump leaves, with no press of his on
// the column) read when Incoming leaves on 14 Dec; J25 steps 3-4 and J56's new day on cards (Saber: Admin -> Squadrons and
// 149's Users without a reload, then on reopening); J55's 4 Jan (Saber picks 150; 142's "150" heading).
import { open, signIn, signOut, users, adminCat, pick, jumps, jstr, lit, map, compact, shot, say, J, closeAll, done, toTop, sleep, pressAt, row, dump } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'COL,CARDS,JAN').split(',')
say('e-s12 v1', ONLY)
const colEntries = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat, #page-admin .adm-jumps button.adm-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.jump || b.textContent.replace(/\s+/g, ' ').trim().slice(0, 12)) + '@' + Math.round(b.getBoundingClientRect().top)))
const sqCounts = s => s.page.evaluate(() => (document.querySelector('#page-admin .adm-pane, #page-admin main, #page-admin') .innerText.match(/\b\d{3}\s*·\s*\d+\s*(people|person)\b/g) || []))
const newDay = async (s, iso) => { await s.ctx.clock.setSystemTime(new Date(iso)); await s.ctx.clock.runFor(70000); await s.page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')) }); await s.ctx.clock.runFor(5000); await sleep(800) }
const D14 = '2026-12-13T16:00:01Z', J4 = '2027-01-03T16:00:01Z'

if (ONLY.includes('COL')) {
  const s = await open('jump142', { clock: new Date() }); const P = s.page
  await signIn(s, 'ad2'); await users(s); await toTop(s)
  const a = await colEntries(s); await shot(s, 'J24-col-1-before-14dec', { x: 400, y: 60, w: 330, h: 520 })
  await newDay(s, D14)
  const b = await colEntries(s); await shot(s, 'J24-col-2-after-14dec', { x: 400, y: 60, w: 330, h: 520 })
  const top = l => Object.fromEntries(l.map(x => x.split('@')).map(([k, v]) => [k, +v]))
  const ta = top(a), tb = top(b); const moved = Object.keys(tb).map(k => k + ' ' + (ta[k] ?? '?') + '->' + tb[k])
  say('COL', J({ a, b, moved }))
  row('J24 (E part) the column when a jump leaves (SHOW HIM)', 'SHOW HIM', { before: a, after: b, moved, how: 'Incoming left at 14 Dec (the clock stand-in) - no press on the column' }, ['J24-col-1-before-14dec.png', 'J24-col-2-after-14dec.png'])
  await done(s)
}

if (ONLY.includes('CARDS')) {
  const s = await open('cards', { clock: new Date() }); const P = s.page
  await signIn(s, 'ad'); await users(s); await adminCat(s, 'Squadrons'); await sleep(300)
  const a = { squadrons: await sqCounts(s) }; await shot(s, 'J25-3-squadrons-before')
  await newDay(s, D14)
  a.squadronsAfter = await sqCounts(s); await shot(s, 'J25-3-squadrons-after-14dec')
  await pick(s, 149); await adminCat(s, 'Users'); await sleep(300)
  a.u149 = { map: compact(await map(s)), jumps: jstr(await jumps(s)) }; await shot(s, 'J25-3-149-after-14dec')
  await pick(s, 142); await adminCat(s, 'Users'); await sleep(300)
  a.u142 = compact(await map(s))
  // on reopening: a reload with the clock still past
  await P.reload(); await P.waitForSelector('#luser, #page-admin, #vWeek .day, #page-viewsched', { state: 'attached', timeout: 20000 }).catch(() => {}); await sleep(1500)
  if (await P.evaluate(() => !!document.querySelector('#luser') && document.querySelector('#luser').getBoundingClientRect().width > 1)) await signIn(s, 'ad')
  await users(s); await adminCat(s, 'Squadrons'); await sleep(300); a.reopened = await sqCounts(s)
  say('CARDS', J(a))
  const ok = a.squadronsAfter.some(x => /149\s*·\s*10/.test(x)) && /10/.test(a.u149.jumps) && !/incoming/.test(a.u149.jumps)
  row('J25 3 / J56 new day (cards, Saber, the clock stand-in)', ok ? 'PASS' : 'FAIL', a, ['J25-3-squadrons-before.png', 'J25-3-squadrons-after-14dec.png', 'J25-3-149-after-14dec.png'])
  await done(s)
}

if (ONLY.includes('JAN')) {
  const s = await open('cards', { clock: new Date() }); const P = s.page
  await signIn(s, 'ad'); await users(s)
  await newDay(s, J4)
  const r = { u142: compact(await map(s)), j142: jstr(await jumps(s)) }
  await shot(s, 'J55-4-142-after-4jan')
  await pick(s, 150); await adminCat(s, 'Users'); await sleep(400)
  r.u150 = compact(await map(s)); r.j150 = jstr(await jumps(s)); await shot(s, 'J55-4-150-after-4jan')
  await adminCat(s, 'Squadrons'); await sleep(300); r.squadrons = await sqCounts(s)
  say('JAN', J(r))
  row('J25 4 / J55 past 4 Jan (Mako posted out; RECORD, settlement S4)', 'RECORD', r, ['J55-4-142-after-4jan.png', 'J55-4-150-after-4jan.png'])
  await done(s)
}
dump('s12.json'); await closeAll()
