// q-u23 - U23 on the phone: an Outgoing or Incoming row opens with every control. Before it, Osprey's opened row on
// People (the base world); then the u23 copy (Raven out Overseas Sqn 4 Jan 27; Osprey out SANS 11 Jan 27; Heron
// arriving 14 Dec 26). Signed in: Kestrel on 149. node scripts/handpass/n232/q/q-u23.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, lay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, press, rowIn, noteNow, setFind, vis } from './q-lib.mjs'
say('q-u23 v1')
folder('U23')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const ctl = async w => {
  const o = await openRow(w)
  const sum = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit summary')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
  return o ? { g: o.g, c: (o.btns || []).map(b => b.split('|')[1] + (b.endsWith('|off') ? '(off)' : '')).join(','), inputs: o.inputs, sum, notes: o.notes, lines: o.lines } : null
}
const sig = c => c ? c.c + ' / ' + (c.inputs || []).map(i => i.split('=')[0].replace(/^acc(Ed|Give)/, '')).join(',') + ' / ' + (c.sum || []).join(',') : null
const dots = (w, pid) => w.page.evaluate(pid => ['signin', 'roster'].map(k => { const d = document.querySelector(`[data-testid="dot-${k}-${pid}"]`); return d ? d.getAttribute('aria-label') + ':' + (d.querySelector('i')?.className || '') : null }), pid)
const rowTxt = async (w, pid) => (await lay(w)).items.find(i => i.k === 'ROW' && i.pid === pid)
const counts = L => L.items.filter(i => ['HEAD', 'GHEAD'].includes(i.k)).map(i => i.t).join(' | ')
// before: Osprey on People, base world
{
  const w = await world({ phone: true, state: st('world') })
  try {
    await signIn(w, 'ad9'); await users(w)
    const r = await press(w, rowIn('osp9', 'PEO'), 'U23-0-osprey-people-open', 900)
    const c = await ctl(w)
    FACT('osprey.people', c)
    row('U23 step 0 Osprey opened on People (base world)', 'RECORD', { sig: sig(c), inputs: c?.inputs, notes: c?.notes }, r.slice(0, 2))
    w.osp = sig(c)
    globalThis.OSP = sig(c)
  } finally { await close(w) }
}
const w = await world({ phone: true, state: st('u23') })
const p = w.page
try {
  await signIn(w, 'ad9'); await users(w)
  let L = await lay(w)
  const pid = cs => L.items.find(i => i.k === 'ROW' && i.name === cs)?.pid
  const raven = pid('Raven'), gannet = pid('Gannet'), heron = pid('Heron'), osp = 'osp9'
  const c0 = counts(L)
  // 1
  const a = await press(w, rowIn(gannet, 'PEO'), 'U23-1-gannet-open', 900); const cg = await ctl(w)
  const b = await press(w, rowIn(raven, 'OUT'), 'U23-1-raven-open', 900); const cr = await ctl(w)
  const gOpen = (await rowTxt(w, gannet))?.open
  row('U23 step 1 Gannet then Raven: the same controls', sig(cg) === sig(cr) && cr?.g === 'OUT' && !gOpen ? 'PASS' : 'CHECK', { gannet: sig(cg), raven: sig(cr), ravenG: cr?.g, gannetStillOpen: gOpen }, [a[0], a[1], b[0], b[1]])
  await tap(w, '#accEdCancel', 600)
  // 2
  const c2 = await press(w, rowIn(osp, 'OUT'), 'U23-2-osprey-outgoing-open', 900); const co = await ctl(w)
  row('U23 step 2 Osprey under Outgoing: his People controls', sig(co) === globalThis.OSP && co?.g === 'OUT' ? 'PASS' : 'CHECK', { outgoing: sig(co), people: globalThis.OSP, inputs: co?.inputs }, c2.slice(0, 2))
  // 3 Suspend / Enable
  const d0 = await dots(w, osp)
  const s3 = await press(w, '#accEdOnOff', 'U23-3-suspend', 1000); const n3 = await noteNow(w)
  L = await lay(w); const d1 = await dots(w, osp); const r3 = await rowTxt(w, osp)
  const s3b = await shot(w, 'U23-3-suspended-row')
  const sameCounts3 = counts(L) === c0
  if (!(await openRow(w))) await tap(w, rowIn(osp, 'OUT'), 800)
  const s3c = await press(w, '#accEdOnOff', 'U23-3-enable', 1000); const n3b = await noteNow(w)
  const d2 = await dots(w, osp)
  row('U23 step 3 Suspend then Enable under Outgoing', (r3?.g === 'OUT' && /off|r$/.test(d1[0] || '') && sameCounts3) ? 'PASS' : 'CHECK', { dotsBefore: d0, dotsSuspended: d1, dotsEnabled: d2, g: r3?.g, noteSuspend: n3, noteEnable: n3b, counts: counts(L), sameCounts: sameCounts3 }, [s3[0], s3[1], s3b, s3c[1]])
  // 4 Role Admin -> Save; back to Member
  if (!(await openRow(w))) await tap(w, rowIn(osp, 'OUT'), 800)
  await p.selectOption('#accEdRole', { label: 'Admin' }).catch(e => say('  role select', String(e).slice(0, 120)))
  await sleep(300)
  const s4 = await press(w, '#accEdSave', 'U23-4-admin-save', 1000); const n4 = await noteNow(w)
  const r4 = await rowTxt(w, osp)
  if (!(await openRow(w))) await tap(w, rowIn(osp, 'OUT'), 800)
  await p.selectOption('#accEdRole', { label: 'Member' }).catch(() => {}); await sleep(300)
  await tap(w, '#accEdSave', 1000); const n4b = await noteNow(w)
  const r4b = await rowTxt(w, osp)
  row('U23 step 4 Role Admin under Outgoing, back to Member', (r4?.g === 'OUT' && /Admin/.test(r4?.sub || '') && /Saved/.test(n4)) ? 'PASS' : 'CHECK', { note: n4, row: r4?.sub, g: r4?.g, back: r4b?.sub, noteBack: n4b }, s4.slice(0, 2))
  // 7 search between actions
  await setFind(w, 'us9'); L = await lay(w); const q1 = layShort(L); const q1p = await shot(w, 'U23-7-search-us9')
  await setFind(w, '')
  // 5 Raven Give sign-in
  const g5 = await press(w, rowIn(raven, 'OUT'), 'U23-5-raven-open', 900)
  await p.fill('#accGiveName', 'wkraven@mail'); await sleep(300)
  const roleOpts = await p.evaluate(() => [...(document.querySelector('#accGiveRole')?.options || [])].map(o => o.textContent))
  await p.selectOption('#accGiveRole', { label: 'Member' }).catch(() => {})
  const g5b = await press(w, '#accGive', 'U23-5-give-signin', 1000); const n5 = await noteNow(w)
  const r5 = await rowTxt(w, raven); const d5 = await dots(w, raven)
  row('U23 step 5 Raven given a sign-in under Outgoing', (r5?.g === 'OUT' && /wkraven/.test(r5?.sub || '') && /g$/.test(d5[0] || '')) ? 'PASS' : 'CHECK', { note: n5, sub: r5?.sub, g: r5?.g, dots: d5, roleOpts }, [g5[1], g5b[0], g5b[1]])
  if (await openRow(w)) await tap(w, '#accEdCancel', 500)
  await setFind(w, 'rav'); L = await lay(w); const q2 = layShort(L); const q2p = await shot(w, 'U23-7-search-rav'); await setFind(w, '')
  // 6 Heron under Incoming; sign-in and back to none
  const h6 = await press(w, rowIn(heron, 'IN'), 'U23-6-heron-open', 900); const ch = await ctl(w)
  await p.fill('#accGiveName', 'wkheron@mail'); await sleep(200)
  await tap(w, '#accGive', 1000); const n6 = await noteNow(w)
  const r6 = await rowTxt(w, heron)
  if (!(await openRow(w))) await tap(w, rowIn(heron, 'IN'), 800)
  const ch2 = await ctl(w)
  const h6b = await shot(w, 'U23-6-heron-with-signin-open')
  // a way back to no sign-in?
  const backTo = ch2?.c
  await tap(w, '#accEdCancel', 500)
  await setFind(w, 'heron'); L = await lay(w); const q3 = layShort(L); const q3p = await shot(w, 'U23-7-search-heron'); await setFind(w, '')
  row('U23 step 6 Heron under Incoming', sig(ch) === sig(cg) && ch?.g === 'IN' ? 'PASS' : 'CHECK', { heron: sig(ch), gannet: sig(cg), giveNote: n6, afterGive: r6?.sub, g: r6?.g, controlsWithSignin: backTo }, [h6[0], h6[1], h6b])
  row('U23 step 6b back to no sign-in', 'RECORD', { offered: /no sign-in|remove/i.test(backTo || '') ? 'yes' : 'no control to take a sign-in away; Delete/Archive/Suspend only', controls: backTo }, [h6b])
  row('U23 step 7 search between actions', 'CHECK', { us9: q1, rav: q2, heron: q3 }, [q1p, q2p, q3p])
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u23.json')
} finally { await close(w); await closeAll() }
