// p-g - walker P, U4, last, in a fresh copy of the base world: U14m, U39 (phone WebKit 402, touch). ONLY=U14m,U39
import { say, close, closeAll, sleep, tap, signIn, signOut, users, pick, openRow, rowSel, foldSel, foldUnit, lineBtn, PID, shot, dump, barSq, world, ORIGIN } from './p-lib.mjs'
import { open, tree, typeFind, clearX, shotU, pressU, pidByName, ck, rec, noteNow, setTicks, clearAllTicks, W } from './p-more.mjs'
say('p-g v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const NOMATCH = 'TOP | NOMATCH'
/* a stranger presses "Request access" on the sign-in screen (the phone's own screen) */
async function request(w, mail, pass, sqn, cs, ini, seat) {
  const p = w.page
  await p.goto(ORIGIN + '/'); await p.waitForSelector('#luser')
  await p.fill('#luser', mail); await p.fill('#lpass', pass); await tap(w, '#loginForm button[type=submit]', 1200)
  await p.waitForSelector('#accForm', { timeout: 15000 })
  await p.selectOption('#accSqn', { label: sqn }); await p.fill('#accCs', cs); await p.fill('#accIni', ini); await p.selectOption('#accSeat', { label: seat }); await sleep(200)
  const cats = await p.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(v => v)); if (cats.length) await p.selectOption('#accCat', cats[0])
  await tap(w, '#accSend', 900)
  const said = await p.evaluate(() => document.querySelector('#accessWaiting')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 160) ?? null)
  await tap(w, '#accOut', 900); await p.waitForSelector('#luser', { timeout: 15000 }); w.user = null
  return said
}

/* ---------------- U14m */
if (run('U14m')) {
  const w = await world({ state: W('world') })
  try {
    const said = await request(w, 'merl@mail', 'm1', '149', 'Merlin', 'ML', 'Pilot')
    await signIn(w, 'ad9'); await users(w)
    const t0 = await tree(w)
    const g = await w.page.evaluate(() => { const r = [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => r.querySelector('.acc-name')?.textContent.trim() === 'merl@mail'); return r ? `[data-approve="${r.querySelector('[data-approve]').getAttribute('data-approve')}"]` : null })
    const p1 = await pressU(w, g, 'U14m-1-give-merlin')
    const f = await w.page.evaluate(() => ({ roster: document.querySelector('#apvModeRoster')?.getAttribute('aria-pressed'), pid: document.querySelector('#apvPid')?.value, pidText: document.querySelector('#apvPid')?.selectedOptions?.[0]?.textContent.trim(), note: document.querySelector('#apvNote')?.textContent.trim() }))
    /* second run (v2): Give access pressed first with nothing picked, as the first run did; then Merlin picked */
    const p0 = await pressU(w, '#apvGo', 'U14m-1b-give-with-nothing-picked', 900); const n0 = await noteNow(w)
    rec('U14m Give access with nothing picked in "On the roster"', { note: n0, stillOpen: !!(await w.page.locator('#apvPid:visible').count()) }, p0)
    if (!(await w.page.locator('#apvPid:visible').count())) await tap(w, g, 600)
    await w.page.selectOption('#apvPid', 'mer9'); await sleep(300)
    await tap(w, '#apvGo', 1000); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 800)
    f.pidText = (f.pidText || '') + ' → picked by hand: Merlin'
    const n = await noteNow(w); const t1 = await tree(w); const p2 = await shotU(w, 'U14m-2-given')
    ck('U14m Give access opens on "On the roster" (Merlin picked by hand); Give access → "merl@mail can sign in now"; People · 10 unchanged', f.roster === 'true' && n === 'merl@mail can sign in now' && /HEAD:People · 10/.test(t1), { request: said, form: f, note: n, before: (t0.match(/HEAD:[^|]+/) || [])[0], after: (t1.match(/HEAD:[^|]+/) || [])[0] }, [...p1, p2])
    await signOut(w); await signIn(w, 'merl@mail', 'm1')
    const who = await w.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 200)); const bar = await barSq(w); const p3 = await shot(w, 'U14m-3-merlin-signed-in', { x: 0, y: 0, w: 386, h: 400 })
    rec('U14m signing in as merl@mail: who he is', { bar, who }, [p3])
    await signOut(w).catch(() => {})
  } finally { done(w); await close(w) }
}

/* ---------------- U39 */
if (run('U39')) {
  const w = await world({ state: W('world') })
  try {
    await signIn(w, 'ad'); await pick(w, 142); await users(w)
    await typeFind(w, 'Ranger'); await tap(w, rowSel(PID.us), 600); await w.page.locator('#accEdName').fill('zebra.quagga@mail'); await tap(w, '#accEdSave', 900); const n0 = await noteNow(w); await clearX(w)
    await typeFind(w, 'zebra'); const t1 = await tree(w); const p1 = await shotU(w, 'U39-1-142-zebra-positive')
    ck('U39 set-up and 1: Saber saves Ranger\'s sign-in zebra.quagga@mail; on 142 "zebra" → Ranger on People (the positive control)', /Saved/.test(n0) && t1 === 'TOP | HEAD:People · 61 | COLS | P[Ranger]', { n0, t1 }, [p1])
    await signOut(w); await signIn(w, 'ad2'); await pick(w, 142); await users(w); await typeFind(w, 'zebra'); const t1h = await tree(w); await clearX(w)
    ck('U39.1 Hunter on 142, "zebra" → Ranger', t1h === 'TOP | HEAD:People · 61 | COLS | P[Ranger]', t1h)
    await signOut(w)
    /* requests and Merlin archived, through the app */
    for (const [m, c, i, s] of [['nova@mail', 'Nova', 'NV', 'Pilot'], ['blaze@mail', 'Blaze', 'BZ', 'WSO']]) await request(w, m, m[0] + '1', '149', c, i, s)
    await signIn(w, 'ad9'); await users(w)
    const cmp = async (label, prep = async () => {}, unprep = async () => {}) => {
      await prep()
      const r = {}
      for (const q of ['zzqq', 'zebra', 'quagga', 'zebra.quagga@mail']) { await typeFind(w, q); r[q] = await tree(w) }
      await clearX(w); await unprep()
      return { label, same: r.zebra === r.zzqq && r.quagga === r.zzqq && r['zebra.quagga@mail'] === r.zzqq, zzqq: r.zzqq, diff: Object.entries(r).filter(([k, v]) => v !== r.zzqq).map(([k, v]) => k + ':' + v) }
    }
    await typeFind(w, 'Ranger'); const t2 = await tree(w); await clearX(w)
    ck('U39.2 on 149 "Ranger" → Ranger under ▾142', t2 === 'TOP | WAIT | R[nova@mail,blaze@mail] | RULE | FOLD:▾ 142 · 61 people | F[Ranger]', t2)
    const res = []
    res.push(await cmp('requests waiting'))
    res.push(await cmp('Pilots', () => setTicks(w, ['seat:Pilots']), () => clearAllTicks(w)))
    res.push(await cmp('Add filled', async () => { await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Walkz'); await w.page.locator('#accAddName').fill('walkz@mail') }, () => tap(w, '#accAddCancel', 400)))
    await typeFind(w, 'Merlin'); await tap(w, rowSel('mer9'), 600); await tap(w, '#accEdArchive', 900); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 800); await clearX(w)
    res.push(await cmp('Merlin archived'))
    res.push(await cmp('all together', async () => { await setTicks(w, ['seat:Pilots']); await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Walkz') }, async () => { await clearAllTicks(w); await tap(w, '#accAddCancel', 400) }))
    const u142 = await foldUnit(w, 142)
    res.push(await cmp('Ranger\'s unsaved short row held', async () => { await tap(w, foldSel(u142), 400); await tap(w, rowSel(PID.us, u142), 600); await tap(w, lineBtn(149, 'none'), 300) }, async () => { if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 300); await tap(w, foldSel(u142), 400) }))
    await typeFind(w, 'zebra'); const p4 = await shotU(w, 'U39-4-149-zebra-all'); await clearX(w)
    ck('U39.3-5 on 149 (Kestrel): "zebra", "quagga", "zebra.quagga@mail" each identical to "zzqq" — requests, Pilots, Add filled, Merlin archived, together, Ranger\'s held row', res.every(r => r.same), res, [p4])
    const res6 = []
    for (const [u, sq] of [['ad2', 149], ['ad', 149], ['ad', 150]]) { await signOut(w); await signIn(w, u); await pick(w, sq); await users(w); const r = await cmp(`${u} on ${sq}`); res6.push(r) }
    ck('U39.6 as Hunter and Saber on 149, Saber on 150: the same', res6.every(r => r.same), res6)
    await pick(w, 142); await users(w); await typeFind(w, 'Ranger'); await tap(w, rowSel(PID.us), 600); await w.page.locator('#accEdName').fill('us'); await tap(w, '#accEdSave', 900); const n7 = await noteNow(w); await clearX(w)
    ck('U39.7 clean up: Ranger\'s sign-in back to "us"', /Saved/.test(n7), n7)
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-g-results.json')
await closeAll()
