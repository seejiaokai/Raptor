// q-u43 - U43 on the phone: requests waiting, the Add form, and "Nobody matches.". Set-up: four-out; first no request,
// then Nova's request (nova@mail, Nova, NV, Pilot, asking 149). Signed in: Kestrel on 149. node scripts/handpass/n232/q/q-u43.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, lay, laySay, layShort, close, closeAll, TMP, shot, folder, row, dump, press, noteNow, setFind, requestAccess, firstGap, vis } from './q-lib.mjs'
say('q-u43 v1')
folder('U43')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'fourout.json'), 'utf8')) })
const p = w.page
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) })
const nm = L => L.items.filter(i => i.k === 'NOTE' && /Nobody matches/.test(i.t)).length
try {
  await signIn(w, 'ad9'); await users(w)
  // 1 no request: zzqq; then the Add form
  await setFind(w, 'zzqq'); let L = await lay(w); laySay('U43-1', L)
  const s1 = await shot(w, 'U43-1-zzqq')
  const g1 = firstGap(L)
  const a1 = await press(w, '#accAddOpen', 'U43-1-zzqq-add-open', 900)
  const L1b = await lay(w)
  row('U43 step 1 zzqq: one "Nobody matches."; the Add form above it', (short(L) === 'Nobody matches.' && nm(L1b) === 1 && L1b.items.some(i => i.k === 'ADDFORM')) ? 'PASS' : 'CHECK', { page: short(L), gap: g1, withForm: short(L1b), nobodyLines: nm(L1b) }, [s1, a1[0], a1[1]])
  await tap(w, '#accAddCancel', 500); await setFind(w, '')
  // Nova's request
  await signOut(w)
  await requestAccess(w, { login: 'nova@mail', cs: 'Nova', ini: 'NV', seat: 'Pilot', cat: 'C', sqn: '149' })
  await signIn(w, 'ad9'); await users(w)
  L = await lay(w); laySay('U43-2', L)
  const s2 = await shot(w, 'U43-2-nova-waiting')
  row('U43 step 2 Nova waiting, no search', 'CHECK', { page: short(L), req: L.items.filter(i => i.k === 'REQ').map(i => i.t) }, [s2])
  // 3 rav
  await setFind(w, 'rav'); L = await lay(w); laySay('U43-3', L)
  const s3 = await shot(w, 'U43-3-rav')
  row('U43 step 3 rav with Nova waiting', 'CHECK', { page: short(L) }, [s3])
  // 4 zzqq, nova
  await setFind(w, 'zzqq'); L = await lay(w)
  const s4 = await shot(w, 'U43-4-zzqq')
  const z = short(L)
  await setFind(w, 'nova'); const L4 = await lay(w)
  const s4b = await shot(w, 'U43-4-nova')
  row('U43 step 4 zzqq and nova with a request waiting', 'CHECK', { zzqq: z, nobodyLines: nm(L), nova: short(L4), nobodyNova: nm(L4) }, [s4, s4b])
  await setFind(w, '')
  // 5 Add form, a callsign typed, then hun
  await tap(w, '#accAddOpen', 700)
  await p.fill('#accAddCs', 'Walkalpha'); await sleep(200)
  await setFind(w, 'hun')
  L = await lay(w); laySay('U43-5', L)
  const kept = await p.inputValue('#accAddCs').catch(() => null)
  const s5 = await shot(w, 'U43-5-form-and-hun')
  row('U43 step 5 the Add form keeps its typing; the block with Hunter under it', (kept === 'Walkalpha' && /OTH\[Hunter\]/.test(short(L))) ? 'PASS' : 'CHECK', { kept, page: short(L) }, [s5])
  // 6 Cancel; Refuse Nova
  await setFind(w, ''); await tap(w, '#accAddCancel', 500)
  const rq = await p.locator('#admWaiting [data-decline]').first()
  const s6 = await press(w, rq, 'U43-6-refuse', 1000)
  const n6 = await noteNow(w)
  L = await lay(w)
  row('U43 step 6 Refuse Nova', (!L.items.some(i => i.k === 'REQ') && /People · 5/.test(short(L))) ? 'PASS' : 'CHECK', { note: n6, page: short(L) }, s6.slice(0, 2))
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u43.json')
} finally { await close(w); await closeAll() }
