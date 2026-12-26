// q-u45 - U45 on the phone: requests answered on each page. Per page (142 Hunter, 149 Kestrel, 150 Mako; a fresh copy
// of the base world each): "+ Add a person" Walkroster (no sign-in); three requests to that squadron on the sign-in
// screen (as Walkroster, Walknew, Walkrefuse); the page's own admin answers. node scripts/handpass/n232/q/q-u45.mjs [idx]
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, lay, laySay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, press, rowIn, noteNow, vis, setFind, requestAccess, addPerson, pickDate } from './q-lib.mjs'
say('q-u45 v1')
folder('U45')
const RUNS = [['ad9', 149], ['ad2', 142], ['mako', 150]]
const ONLY = process.argv[2] ? process.argv[2].split(',').map(Number) : null
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && (i.g === 'PEO' || i.g.startsWith('F')))) })
for (const [ri, [u, n]] of RUNS.entries()) {
  if (ONLY && !ONLY.includes(ri)) continue
  const tag = `${n}`
  const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
  const p = w.page
  try {
    await signIn(w, u); if (u === 'ad2') await pick(w, n); await users(w)
    await addPerson(w, { cs: 'Walkroster', ini: 'WR', seat: 'Pilot', cat: 'C' })
    if (await p.locator('#accAddBlock').count()) await tap(w, '#accAddCancel', 500)
    const ppl0 = (await lay(w)).items.find(i => i.k === 'HEAD' && /^People/.test(i.t))?.t
    await signOut(w)
    const ra = []
    for (const [login, cs, ini] of [['wkroster@mail', 'Walkroster', 'WR'], ['wknew@mail', 'Walknew', 'WN'], ['wkrefuse@mail', 'Walkrefuse', 'WF']]) ra.push(await requestAccess(w, { login, cs, ini, sqn: String(n) }))
    if (n === 149) ra.push(await requestAccess(w, { login: 'wkother@mail', cs: 'Walkother', ini: 'WT', sqn: '150' }))
    await signIn(w, u); if (u === 'ad2') await pick(w, n); await users(w)
    // 1 zzqq + Personnel
    await setFind(w, 'zzqq')
    await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Personnel"]', 500); await tap(w, '#accFilter', 500)
    let L = await lay(w); laySay(`U45-${tag}-1`, L)
    const reqs = L.items.filter(i => i.k === 'REQ')
    const btns = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].map(r => [...r.querySelectorAll('button')].map(b => b.textContent.trim()).join('/')))
    const s1 = await shot(w, `U45-${tag}-1-zzqq-personnel`)
    row(`U45 ${tag} step 1 zzqq + Personnel: Waiting whole`, (reqs.length === 3 && L.items.filter(i => i.k === 'NOTE' && /Nobody matches/.test(i.t)).length === 1) ? 'PASS' : 'CHECK', { reqs: reqs.map(r => r.t), btns, page: short(L) }, [s1])
    await setFind(w, ''); await tap(w, '#accFilter', 500); await tap(w, '#accFilterClear', 500); await tap(w, '#accFilter', 500)
    // 2 Give access to the first: modes, picker, Cancel; re-open; link to Walkroster
    const reqId = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => /wkroster/.test(r.textContent))?.dataset.req)
    await tap(w, `[data-approve="${reqId}"]`, 700)
    const m0 = await p.evaluate(() => ({ roster: document.querySelector('#apvModeRoster')?.getAttribute('aria-pressed'), nw: document.querySelector('#apvModeNew')?.getAttribute('aria-pressed'), pid: document.querySelector('#apvPid')?.selectedOptions?.[0]?.textContent, note: document.querySelector('#apvNote')?.textContent }))
    const g2a = await shot(w, `U45-${tag}-2-give-open`)
    await tap(w, '#apvModeNew', 500); const g2b = await shot(w, `U45-${tag}-2-new-person`)
    await tap(w, '#apvModeRoster', 500)
    await tap(w, '#apvPid', 500).catch(() => {}); await p.keyboard.press('Escape').catch(() => {}); await sleep(300)
    const stillOpen = await p.locator('[data-approving]').count()
    await tap(w, '#apvCancel', 500)
    const closed = !(await p.locator('[data-approving]').count())
    await tap(w, `[data-approve="${reqId}"]`, 700)
    const wr = await p.evaluate(() => [...document.querySelector('#apvPid').options].find(o => /Walkroster/.test(o.textContent))?.value)
    if (wr) await p.selectOption('#apvPid', wr)
    const g2c = await press(w, '#apvGo', `U45-${tag}-2-linked`, 1200); const n2 = await noteNow(w)
    L = await lay(w)
    const wrs = L.items.filter(i => i.k === 'ROW' && i.name === 'Walkroster')
    row(`U45 ${tag} step 2 Give access: modes, picker, Cancel; linked to Walkroster`, (wrs.length === 1 && /wkroster/.test(wrs[0].sub || '') && closed) ? 'PASS' : 'CHECK', { opened: m0, formStayedAfterPicker: !!stillOpen, cancelClosed: closed, note: n2, walkrosterRows: wrs.map(r => r.g + ':' + r.sub) }, [g2a, g2b, g2c[0], g2c[1]])
    // 3 Walknew as New person, post in ahead
    const reqNew = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => /wknew/.test(r.textContent))?.dataset.req)
    await tap(w, `[data-approve="${reqNew}"]`, 700)
    await tap(w, '#apvModeNew', 500)
    const pk = await pickDate(w, '#apvPostIn', '2026-12-14')
    const g3 = await press(w, '#apvGo', `U45-${tag}-3-new-postin`, 1200); const n3 = await noteNow(w)
    L = await lay(w)
    const wn = L.items.filter(i => i.k === 'ROW' && i.name === 'Walknew')
    const ppl3 = L.items.find(i => i.k === 'HEAD' && /^People/.test(i.t))?.t
    row(`U45 ${tag} step 3 Walknew as New person, post in 14 Dec`, (wn.length === 1 && wn[0].g === 'IN' && ppl3 === ppl0) ? 'PASS' : 'CHECK', { picked: pk, note: n3, rows: wn.map(r => r.g + ':' + r.sub), people: [ppl0, ppl3], page: short(L) }, g3.slice(0, 2))
    // 4 Refuse the third
    const reqRef = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => /wkrefuse/.test(r.textContent))?.dataset.req)
    const g4 = await press(w, `[data-decline="${reqRef}"]`, `U45-${tag}-4-refuse`, 1000); const n4 = await noteNow(w)
    L = await lay(w)
    row(`U45 ${tag} step 4 Refuse the third`, (!L.items.some(i => i.k === 'REQ') && !L.items.some(i => i.name === 'Walkrefuse')) ? 'PASS' : 'CHECK', { note: n4, page: short(L) }, g4.slice(0, 2))
    row(`U45 ${tag} step 5 receipts`, 'RECORD', { requestScreen: ra[0]?.slice(0, 120), link: n2, newPerson: n3, refuse: n4 }, [])
    say('ERRS', tag, JSON.stringify(w.errs))
  } catch (e) { say('RUN FAILED', tag, String(e).slice(0, 300)); await shot(w, `U45-${tag}-FAILED`) } finally { await close(w) }
}
dump('q-u45.json')
await closeAll()
