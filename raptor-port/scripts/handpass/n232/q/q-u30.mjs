// q-u30 - U30 on the phone: the page left open across the day (clock stand-in, last in its world). Set-up "dayset",
// staged here from the base world by Kestrel's presses: from T+1 Harrier no outcome, Raven Overseas Sqn, Merlin Delete,
// Shrike SANS; Heron archived and restored with Post in T+1. Then each run a fresh copy with the test browser's clock
// installed (running). Also stages "u31" (Osprey no outcome from T+1) for q-u31. node scripts/handpass/n232/q/q-u30.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, go, tap, sleep, say, FACT, lay, laySay, layShort, close, closeAll, TMP, shot, folder, row, dump, postOut, archiveRestore, GH } from './q-lib.mjs'
import { midnight, T1 } from './q-day.mjs'
say('q-u30 v1', 'T1', T1)
folder('U30')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) })
const ppl = L => L.items.filter(i => i.k === 'ROW' && i.g === 'PEO').map(i => i.name + (i.tag ? '{' + i.tag + '}' : ''))
if (!existsSync(resolve(TMP, 'dayset.json'))) {
  const w = await world({ phone: true, state: st('world') })
  try {
    await signIn(w, 'ad9')
    const lines = []
    lines.push(await postOut(w, 'Harrier', null, T1))
    lines.push(await postOut(w, 'Raven', 'overseas', T1))
    lines.push(await postOut(w, 'Merlin', 'delete', T1))
    lines.push(await postOut(w, 'Shrike', 'sans', T1))
    await archiveRestore(w, 'Heron', T1)
    await users(w); FACT('dayset', short(await lay(w)))
    FACT('dayset.lines', lines.map(l => `${l.cs}: ${l.line} ${l.ok}`))
    await signOut(w)
    writeFileSync(resolve(TMP, 'dayset.json'), JSON.stringify(await w.ctx.storageState()))
  } finally { await close(w) }
}
if (!existsSync(resolve(TMP, 'u31.json'))) {
  const w = await world({ phone: true, state: st('world') })
  try {
    await signIn(w, 'ad9'); const l = await postOut(w, 'Osprey', null, T1); FACT('u31', l)
    await signOut(w); writeFileSync(resolve(TMP, 'u31.json'), JSON.stringify(await w.ctx.storageState()))
  } finally { await close(w) }
}
const page1 = async (w, tag) => { await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200); return shot(w, tag) }
// steps 1 and 2
{
  const w = await world({ phone: true, state: st('dayset'), clock: Date.now() })
  try {
    await signIn(w, 'ad9'); await users(w)
    let L = await lay(w); const b0 = short(L)
    const s0 = await page1(w, 'U30-1-before-midnight')
    const m = await midnight(w)
    L = await lay(w); laySay('U30-1 after', L)
    const s1 = await page1(w, 'U30-1-after-midnight')
    const s1b = await w.page.screenshot({ path: resolve(TMP, 'x.png') }).then(() => null)
    await w.page.locator('#accOthers').evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(200)
    const s1c = await shot(w, 'U30-1-after-midnight-block')
    const merlin = L.items.some(i => i.name === 'Merlin')
    const okish = !/Outgoing|Incoming/.test(short(L)) && /People · 8/.test(short(L)) && /Archived · 1/.test(short(L)) && !merlin
    row('U30 step 1 midnight, page brought to the front, no reload', okish ? 'PASS' : 'FAIL', { before: b0, clock: m.after, after: short(L), people: ppl(L), merlinAnywhere: merlin }, [s0, s1, s1c])
    await w.page.reload(); await w.page.waitForSelector('#accTop, #luser', { timeout: 20000 }).catch(() => {}); await sleep(1500)
    await shot(w, 'U30-2-after-reload-raw')
    FACT('reload.screen', (await w.page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300))
    if (await w.page.locator('#luser:visible').count()) { w.user = null; await signIn(w, 'ad9') }
    if (!(await w.page.locator('#accTop:visible').count())) await users(w)
    const L2 = await lay(w); const s2 = await page1(w, 'U30-2-after-reload')
    await signOut(w); await signIn(w, 'ad2'); const { pick } = await import('./q-lib.mjs'); await pick(w, 149); await users(w)
    const L3 = await lay(w); const s3 = await page1(w, 'U30-2-hunter')
    row('U30 step 2 reload; Hunter on 149', (short(L2) === short(L) && short(L3).replace(/OTH\[[^\]]*\]/, '') === short(L).replace(/OTH\[[^\]]*\]/, '')) ? 'PASS' : 'CHECK', { reload: short(L2), hunter: short(L3), people: ppl(L3) }, [s2, s3])
    say('ERRS', JSON.stringify(w.errs))
  } finally { await close(w) }
}
// step 3: left on the Leave War over midnight
{
  const w = await world({ phone: true, state: st('dayset'), clock: Date.now() })
  try {
    await signIn(w, 'ad9'); await users(w); await go(w, 'leavewar'); await sleep(1000)
    await midnight(w)
    await users(w)
    const L = await lay(w); const s = await page1(w, 'U30-3-from-leavewar')
    row('U30 step 3 left on the Leave War over midnight; Users opened after', (!/Outgoing|Incoming/.test(short(L)) && /People · 8/.test(short(L))) ? 'PASS' : 'FAIL', { after: short(L), people: ppl(L) }, [s])
    say('ERRS', JSON.stringify(w.errs))
  } finally { await close(w) }
}
// step 4: Outgoing folded by hand before midnight; then Condor posted out for a later day
{
  const w = await world({ phone: true, state: st('dayset'), clock: Date.now() })
  try {
    await signIn(w, 'ad9'); await users(w)
    await tap(w, GH.OUT, 500)
    const f0 = short(await lay(w))
    await midnight(w)
    const L = await lay(w); const s = await page1(w, 'U30-4-after-midnight-folded')
    const po = await postOut(w, 'Condor', null, '2026-12-20')
    await users(w)
    const L2 = await lay(w); const h = L2.items.find(i => i.k === 'GHEAD' && i.grp === 'outgoing')
    const s2 = await page1(w, 'U30-4-new-outgoing')
    row('U30 step 4 Outgoing folded before midnight: no leftover heading; a new Outgoing', !/Outgoing|Incoming/.test(short(L)) ? 'PASS' : 'FAIL', { before: f0, after: short(L), newOutgoing: h?.t, open: h?.open, sheet: po.line }, [s, s2])
    row('U30 step 4b the new Outgoing comes up folded or open', 'RECORD', { heading: h?.t, open: h?.open }, [s2])
    say('ERRS', JSON.stringify(w.errs))
  } finally { await close(w) }
}
dump('q-u30.json')
await closeAll()
