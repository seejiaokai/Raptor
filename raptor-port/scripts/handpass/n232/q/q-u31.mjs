// q-u31 - U31 step 1 on the phone: the day lands with his row open. Set-up: u31 (Osprey posted out, no outcome, from
// T+1); a fresh copy with the test browser's clock installed. Signed in: Kestrel on 149. node scripts/handpass/n232/q/q-u31.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, lay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, rowIn, noteNow } from './q-lib.mjs'
import { midnight, T1 } from './q-day.mjs'
say('q-u31 v1', T1)
folder('U31')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'u31.json'), 'utf8')), clock: Date.now() })
const p = w.page
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO' && !i.open)) })
const notes = []
try {
  await signIn(w, 'ad9'); await users(w)
  await p.exposeFunction('qNote', t => notes.push(t)).catch(() => {})
  await p.evaluate(() => { const t = document.getElementById('toastEl'); if (t) new MutationObserver(() => window.qNote(t.textContent.trim())).observe(t, { childList: true, subtree: true, characterData: true }) })
  await tap(w, rowIn('osp9', 'OUT'), 800)
  await p.selectOption('#accEdRole', { label: 'Admin' }); await sleep(300)
  const o0 = await openRow(w)
  await p.locator('#page-admin .acc-edit').scrollIntoViewIfNeeded()
  const s0 = await shot(w, 'U31-1-before-midnight-row-open')
  const L0 = await lay(w)
  await midnight(w)
  const L = await lay(w)
  const o1 = await openRow(w)
  if (o1) await p.locator('#page-admin .acc-edit').scrollIntoViewIfNeeded()
  const s1 = await shot(w, 'U31-1-after-midnight')
  const role1 = await p.inputValue('#accEdRole').catch(() => null)
  const n1 = await noteNow(w)
  await tap(w, '#accEdCancel', 500).catch(() => {})
  await tap(w, rowIn('osp9', (await lay(w)).items.find(i => i.pid === 'osp9')?.g || 'PEO'), 800)
  const role2 = await p.inputValue('#accEdRole').catch(() => null)
  const s2 = await shot(w, 'U31-1-reopened')
  const ok = o1?.g === 'PEO' && role1 === 'admin' && !notes.length && !n1 && !/Outgoing/.test(short(L)) && role2 !== 'admin'
  row('U31 step 1 the day lands with Osprey\'s row open under Outgoing', ok ? 'PASS' : 'FAIL', { before: { g: o0?.g, page: short(L0) }, after: { g: o1?.g, role: role1, page: short(L) }, notesSeen: notes, noteNow: n1, reopenedRole: role2 }, [s0, s1, s2])
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u31.json')
} finally { await close(w); await closeAll() }
