// d-s5 v1 (chat 226, walker D) - U20 (the full combination round) and U21 (archive, restore, delete while a search is
// typed). U20: every combination of Filter (none/Pilots) x Waiting (none/two requests) x Merlin (live/archived) x Add
// (shut/open, every field filled) x open row (none / Osprey unchanged / Osprey with an unsaved sign-in) x folds before the
// search (closed/open) x Archived before the search (closed/open, where present), each set up through the app's own
// controls in one context per world, then the eight searches of the table, the hand folds, a new search, the clear.
// Then the access-sensitive rows as Hunter and Saber. node scripts/handpass/n226/d/d-s5.mjs [ONLY=u20,u20who,u21]
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, as, users, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  filterOpen, filterClose, tick, clearTicks, rowTap, foldTap, archTap, openRow, pShot, waitNote, pickDate, row, want, TMP } from './d-lib.mjs'
import { selLabel, vals, ADDIDS, addPerson, delWhole, delArchived } from './d-ops.mjs'
say('d-s5 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const seq = m => m.toks.map(k => k.replace(/^([pfa]):.*/, '$1')).filter((k, i, a) => !(/^[pfa]$/.test(k) && a[i - 1] === k))
const FOLD_STATE = s => s.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#page-admin [data-fold], #accArchToggle')].filter(b => b.getBoundingClientRect().height > 1).map(b => [b.id === 'accArchToggle' ? 'arch' : b.textContent.match(/\d{3}/)[0], b.getAttribute('aria-expanded') === 'true'])))
async function setOpen(s, key, open) { const st = await FOLD_STATE(s); if (st[key] === undefined || st[key] === open) return; if (key === 'arch') await archTap(s, 250); else await foldTap(s, key, 250) }
const PIL = { live: ['Condor', 'Harrier', 'Hunter', 'Kestrel', 'Merlin', 'Osprey'] }
const ER149 = ['Harrier', 'Heron', 'Hunter', 'Merlin'], ER142 = ['Basher', 'Cinder', 'Cotter', 'Cutter', 'Drifter', 'Hunter', 'Jester', 'Ledger', 'Otter', 'Ranger', 'Reaper', 'Ryder', 'Saber', 'Sidewinder'], ER142P = ['Drifter', 'Hunter', 'Jester', 'Ranger', 'Reaper', 'Saber', 'Sidewinder']
const isP = n => !['Falcon', 'Gannet', 'Heron', 'Raven', 'Shrike'].includes(n)
/* the expected page for a search: [tokens, {p,f,a rows}] */
function expect(q, c) {
  const t = [`TOP[${q}|${c.pil ? 'Filter · 1*' : 'Filter'}|${c.add ? 'noadd' : 'add'}]`]
  if (c.add) t.push('ADDFORM', 'RULE')
  if (c.req) t.push('WAITING', 'REQ:nova@mail', 'REQ:blaze@mail', 'RULE')
  else if (!q) t.push('WAITING', 'NOWAIT', 'RULE')
  const N = c.arch ? 9 : 10
  const people = () => { t.push(`HEAD:People · ${N}`); if (c.pil) t.push('SHOWING'); t.push('COLS', 'p') }
  const archOpen = () => t.push('ARCH:▾ Archived · 1', 'COLS', 'a')
  const rows = {}
  if (!q) {
    people()
    if (c.arch) { if (c.archOpen) archOpen(); else t.push('ARCH:▸ Archived · 1') }
    t.push('RULE')
    if (c.folds) t.push('FOLD:▾ 142 · 61 people', 'f', 'FOLD:▾ 150 · 1 person', 'f'); else t.push('FOLD:▸ 142 · 61 people', 'FOLD:▸ 150 · 1 person')
    return { t, rows }
  }
  if (q === 'Osprey') { people(); rows.p = ['Osprey'] }
  if (q === 'Ranger') { t.push('FOLD:▾ 142 · 61 people', 'f'); rows.f = ['Ranger'] }
  if (q === 'Merlin') { if (c.arch) { archOpen(); rows.a = ['Merlin'] } else { people(); rows.p = ['Merlin'] } }
  if (q === 'Hunter') { people(); t.push('RULE', 'FOLD:▾ 142 · 61 people', 'f'); rows.p = ['Hunter']; rows.f = ['Hunter'] }
  if (q === 'Mako') { t.push('FOLD:▾ 150 · 1 person', 'f'); rows.f = ['Mako'] }
  if (q === 'er') {
    people(); rows.p = ER149.filter(n => !(c.arch && n === 'Merlin')).filter(n => !c.pil || isP(n))
    if (c.arch) { archOpen(); rows.a = ['Merlin'] }
    t.push('RULE', 'FOLD:▾ 142 · 61 people', 'f'); rows.f = c.pil ? ER142P : ER142
  }
  if (q === 'zzqq') t.push('NOMATCH')
  return { t, rows }
}
const fixSeq = m => seq(m).map(k => k.startsWith('SHOWING') ? 'SHOWING' : k)
const SEARCHES = ['Osprey', 'Ranger', 'Merlin', 'Hunter', 'Mako', 'er', 'zzqq']
let fails = 0, total = 0
async function combo(s, c, label) {
  /* reset through the app: search, ticks, Add, open row */
  await clearFind(s, 250); await clearTicks(s)
  if (await vis(s, '#accAddCancel').count()) await hit(s, '#accAddCancel', 250)
  if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 250)
  if (await vis(s, '#accArCancel').count()) await hit(s, '#accArCancel', 250)
  /* folds and Archived as wanted, before the search */
  await setOpen(s, '142', c.folds); await setOpen(s, '150', c.folds); if (c.arch) await setOpen(s, 'arch', c.archOpen)
  if (c.pil) await tick(s, 'seat', 'Pilots')
  if (c.add) {
    await hit(s, '#accAddOpen', 300)
    await vis(s, '#accAddCs').first().fill('Walkcombo'); await vis(s, '#accAddIni').first().fill('WC')
    await selLabel(s, '#accAddSeat', /^Pilot/); await vis(s, '#accAddCat').first().selectOption('B')
    await vis(s, '#accAddName').first().fill('walkc@mail'); await sleep(150); await selLabel(s, '#accAddRole', /^Member/)
    await pickDate(s, '#accAddPostIn', '2026-12-09')
  }
  if (c.row !== 'none') { await rowTap(s, 'Osprey', 'p'); if (c.row === 'changed') { await vis(s, '#accEdName').first().fill('walk9@mail'); await sleep(150) } }
  const pre = await map(s); const addPre = c.add ? await vals(s, ADDIDS) : null
  const rowPre = c.row !== 'none' ? await s.page.inputValue('#accEdName').catch(() => null) : null
  const bad = []
  const e0 = expect('', c); if (J(fixSeq(pre)) !== J(e0.t)) bad.push('pre: ' + C(pre) + ' WANT ' + e0.t.join(' / '))
  for (const q of SEARCHES) {
    await find(s, q, 350); const m = await map(s); total++
    const e = expect(q, c)
    let ok = J(fixSeq(m)) === J(e.t)
    for (const w of ['p', 'f', 'a']) if (e.rows[w] && J(rowsIn(m, w)) !== J(e.rows[w])) ok = false
    if (!ok) { fails++; bad.push(`${q}: ${C(m)} WANT ${e.t.join(' / ')} ${J(e.rows)}`) }
    if (c.add) { const v = await vals(s, ADDIDS); if (J(v) !== J(addPre)) bad.push(`${q}: add form changed ${J(v)}`) }
    if (q === 'er') {
      /* fold every open group by hand: heading and count stay, never "Nobody matches."; a new search reopens them */
      const before = m.toks.filter(k => /^(FOLD|ARCH):▾/.test(k))
      for (const k of before) { if (k.startsWith('ARCH')) await archTap(s, 250); else await foldTap(s, k.match(/\d{3}/)[0], 250) }
      const mf = await map(s); const after = mf.toks.filter(k => /^(FOLD|ARCH):/.test(k))
      if (J(after) !== J(before.map(k => k.replace('▾', '▸'))) || has(mf, /NOMATCH/) || !has(mf, /^HEAD:People/)) bad.push(`er folded by hand: ${C(mf)}`)
      await find(s, 'e', 250); await find(s, 'er', 350); const mr = await map(s)
      if (J(mr.toks.filter(k => /^(FOLD|ARCH):/.test(k))) !== J(before)) bad.push(`er after a new search: ${C(mr)}`)
      if (c.pil) { await clearTicks(s); const kept = await s.page.inputValue('#accFind'); if (kept !== 'er') bad.push('Clear all dropped the search: ' + kept); await tick(s, 'seat', 'Pilots') }
    }
  }
  await clearFind(s, 400); const post = await map(s)
  const rowPost = c.row !== 'none' ? await s.page.inputValue('#accEdName').catch(() => null) : null
  if (C(post) !== C(pre)) bad.push('after clear: ' + C(post) + ' WAS ' + C(pre))
  if (rowPre !== rowPost) bad.push(`open row typing ${rowPre} -> ${rowPost}`)
  if (c.add) { const v = await vals(s, ADDIDS); if (J(v) !== J(addPre)) bad.push(`add form after clear ${J(v)}`) }
  return bad
}

if (want('u20')) {
  const summary = []
  for (const wf of ['world.json', 'wait.json', 'arch.json', 'both.json']) {
    const s = await mk({ state: W(wf) })
    try {
      await signIn(s, 'kestrel'); await users(s)
      const req = /wait|both/.test(wf), arch = /arch|both/.test(wf)
      let n = 0, nb = 0; const bads = []
      for (const pil of [false, true]) for (const add of [false, true]) for (const rw of ['none', 'unchanged', 'changed']) for (const folds of [false, true]) for (const archOpen of (arch ? [false, true] : [false])) {
        const c = { pil, add, row: rw, folds, arch, archOpen, req }
        const label = `${wf.replace('.json', '')} pil=${+pil} add=${+add} row=${rw} folds=${+folds}${arch ? ' arch=' + +archOpen : ''}`
        const bad = await combo(s, c, label); n++
        if (bad.length) { nb++; bads.push(label + ' :: ' + bad.join(' || ')); say('  BAD', label, bad.join(' || ').slice(0, 900)) } else say('  ok', label)
        if (n === 1 || (pil && add && rw === 'changed' && folds && (!arch || archOpen))) { await find(s, 'er', 300); summary.push(await pShot(s, `U20-${wf.replace('.json', '')}-${n}-er${pil ? '-pil' : ''}${add ? '-add' : ''}`, { from: 'bar', maxH: 1400 })); await clearFind(s, 300) }
      }
      row(`U20 ${wf}: ${n} combinations x 8 searches`, nb ? 'FAIL' : 'PASS', nb ? bads.join(' ## ').slice(0, 5000) : `${n} combinations, every search as the table; folds by hand, new search, clear, Clear all, Add form, open row checked`, summary.splice(0))
      row(`U20 ${wf} errors`, s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
    } finally { await done(s) }
  }
  say('  U20 searches judged', total, 'failed', fails)
}
if (want('u20who')) {
  for (const who of ['hunter', 'saber']) {
    const s = await mk({ state: W('both.json') })
    try {
      await signIn(s, who); await pick(s, 149); await users(s)
      const bads = []; let n = 0
      for (const pil of [false, true]) for (const add of [false, true]) {
        const c = { pil, add, row: 'none', folds: false, arch: true, archOpen: false, req: true }
        const bad = await combo(s, c); n++
        if (bad.length) bads.push(`pil=${+pil} add=${+add} :: ` + bad.join(' || '))
      }
      await find(s, 'er', 300); const p = await pShot(s, `U20-${who}-149-er`, { from: 'bar', maxH: 1400 })
      row(`U20 as ${who} on 149 (requests, Merlin archived; Filter x Add)`, bads.length ? 'FAIL' : 'PASS', bads.length ? bads.join(' ## ').slice(0, 4000) : `${n} combinations x 8 searches as the table`, p)
      row(`U20 ${who} errors`, s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
    } finally { await done(s) }
  }
}

/* ---------------- U21 ---------------- */
if (want('u21')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    await find(s, 'Merlin'); await rowTap(s, 'Merlin', 'p'); await hit(s, '#accEdArchive', 200); if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 200)
    const n1 = await waitNote(s); await sleep(500); const m1 = await map(s); const p1 = await pShot(s, 'U21-1-archived-in-search', { from: 'bar' })
    row('U21.1 archive under "Merlin": Archived open on him under the top row', J(seq(m1)) === J(['TOP[Merlin|Filter|add]', 'ARCH:▾ Archived · 1', 'COLS', 'a']) ? 'PASS' : 'FAIL', `note "${n1}"; ${C(m1)}`, p1)
    await rowTap(s, 'Merlin', 'a'); await pickDate(s, '#accArPostIn'); await hit(s, '#accArRestore', 200); const n2 = await waitNote(s); await sleep(500); const m2 = await map(s)
    row('U21.2 restore under "Merlin": Archived goes, People · 10 with Merlin', J(seq(m2)) === J(['TOP[Merlin|Filter|add]', 'HEAD:People · 10', 'COLS', 'p']) && J(rowsIn(m2, 'p')) === J(['Merlin']) ? 'PASS' : 'FAIL', `note "${n2}"; ${C(m2)}`, await pShot(s, 'U21-2-restored-in-search'))
    await clearFind(s); const na = await addPerson(s, { cs: 'Walkdel', ini: 'WD', seat: /^WSO/ }); await hit(s, '#accAddCancel', 300).catch(() => {})
    await find(s, 'Walkdel'); await rowTap(s, 'Walkdel', 'p'); await hit(s, '#accEdArchive', 200); if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 200); await waitNote(s); await sleep(500)
    const m3a = await map(s)
    await rowTap(s, 'Walkdel', 'a'); await hit(s, '#accArDel', 300); const armed = await vis(s, '#accArDel').first().textContent(); await hit(s, '#accArDel', 200); const n3 = await waitNote(s); await sleep(500); const m3 = await map(s)
    row('U21.3 Walkdel archived then deleted under his name: "Nobody matches." alone', /Walkdel deleted/.test(n3) && J(seq(m3)) === J(['TOP[Walkdel|Filter|add]', 'NOMATCH']) ? 'PASS' : 'FAIL', `add "${na}"; archived: ${C(m3a)}; armed "${armed}"; note "${n3}"; ${C(m3)}`, await pShot(s, 'U21-3-deleted-in-search', { from: 'bar' }))
    await clearFind(s); const m4 = await map(s)
    row('U21.4 cleared: People · 10, no Archived', has(m4, /^HEAD:People · 10$/) && !has(m4, /^ARCH/) ? 'PASS' : 'FAIL', C(m4))
    row('U21 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
