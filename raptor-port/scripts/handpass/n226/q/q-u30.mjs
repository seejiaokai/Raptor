// q-u30 - U30, Delete: the first press, backing out, the result; on the phone (walker Q, U4's walk, chat 226).
// World wait.json (Nova, Blaze waiting on 149). Kestrel adds Walkdl (live, Pilot CAT B) and Walkda (archived, WSO CAT C).
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, noteNow, go, order, pidOf, boxOf, toTop, TAPMS } from './q-lib.mjs'
say('q-u30 v1')
const w = await world({ state: resolve(TMP, 'wait.json') })
const p = w.page
const P = (t, n, s = 900) => press(w, t, n, s)
const archRow = pid => `#accArchList .acc-row[data-person="${pid}"] .acc-tap`
const counts = async () => { const r = await usersRead(w); return { head: r.head, arch: r.arch?.words ?? null } }
const delState = () => p.evaluate(() => { const b = document.querySelector('#accEdDel, #accArDel'); const n = document.querySelector('#accEdDelNote, #accArDelNote'); return b ? { btn: b.textContent.trim(), armed: b.classList.contains('del-armed'), note: n ? n.textContent.trim() : null } : null })
async function addMan(cs, ini, seat, cat) {
  await toTop(w); await tap(w, '#accAddOpen', 800)
  await p.fill('#accAddCs', cs); await p.fill('#accAddIni', ini)
  await p.selectOption('#accAddSeat', await p.evaluate(s => [...document.querySelector('#accAddSeat').options].find(o => o.textContent.trim().startsWith(s))?.value, seat)); await sleep(200)
  await p.selectOption('#accAddCat', cat); await tap(w, '#accAdd', 1000); const n = await noteNow(w); await tap(w, '#accAddCancel', 500); return n
}
async function openArch(pid) { if (!(await p.locator('#accArchList:visible').count())) await tap(w, '#accArchToggle', 600); await tap(w, archRow(pid), 700) }
const rosterChoices = async () => {
  const id = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row[data-req]')].find(r => /nova@mail/.test(r.textContent))?.dataset.req)
  await tap(w, `[data-approve="${id}"]`, 700)
  if (await p.locator('#apvModeRoster:visible').count()) await tap(w, '#apvModeRoster', 500)
  const opts = await p.evaluate(() => [...(document.querySelector('#apvPid')?.options || [])].map(o => o.textContent.trim()))
  await tap(w, '#apvCancel', 500)
  return opts.filter(o => /Walk/.test(o)).concat([`(${opts.length} choices)`])
}
try {
  await signIn(w, 'ad9'); await users(w)
  FACT('U30.add', [await addMan('Walkdl', 'WD', 'Pilot', 'B'), await addMan('Walkda', 'WA', 'WSO', 'C')])
  const dl = await pidOf(w, 'Walkdl'), da = await pidOf(w, 'Walkda')
  await tap(w, rowSel(da), 700); await tap(w, '#accEdArchive', 900); FACT('U30.archived', await noteNow(w))
  FACT('U30.start', await counts())
  FACT('U30.rosterBefore', await rosterChoices())
  for (const [kind, pid, open, cancel] of [['live', dl, () => tap(w, rowSel(dl), 700), '#accEdCancel'], ['arch', da, () => openArch(da), '#accArCancel']]) {
    const del = kind === 'live' ? '#accEdDel' : '#accArDel'
    const rowTap = kind === 'live' ? rowSel(pid) : archRow(pid)
    /* 1. first press */
    await open(); await P(del, `U30-${kind}-1-armed`); FACT(`U30.${kind}.1`, await delState())
    await shot(w, `U30-${kind}-1b-armed-crop`, await boxOf(w, '#page-admin .acc-edit'))
    /* 2a. Cancel, reopen */
    await P(cancel, `U30-${kind}-2a-cancel`); await open(); FACT(`U30.${kind}.2a`, await delState())
    /* 2b. close by a row press, reopen */
    await tap(w, del, 500); await P(rowTap, `U30-${kind}-2b-rowclose`); FACT(`U30.${kind}.2b.closed`, await openRow(w)); await open(); FACT(`U30.${kind}.2b`, await delState())
    /* 2c. open another row (Osprey), back */
    await tap(w, del, 500); await P(rowSel('osp9'), `U30-${kind}-2c-other`); FACT(`U30.${kind}.2c.other`, (await openRow(w))?.pid)
    await tap(w, '#accEdCancel', 500); await open(); FACT(`U30.${kind}.2c`, await delState())
    /* 3. armed, hidden by the search, cleared */
    await tap(w, del, 500); FACT(`U30.${kind}.3.armedBefore`, await delState())
    await p.fill('#accFind', 'zzqq'); await sleep(600); FACT(`U30.${kind}.3.hidden`, await order(w)); await shot(w, `U30-${kind}-3a-hidden`)
    await p.fill('#accFind', ''); await sleep(700); FACT(`U30.${kind}.3`, { open: (await openRow(w))?.pid ?? null, del: await delState() }); await shot(w, `U30-${kind}-3b-cleared`)
    if (await openRow(w)) await tap(w, cancel, 500)
  }
  /* 5-7. two presses, with the callsign typed, on each */
  for (const [kind, pid, cs] of [['live', dl, 'Walkdl'], ['arch', da, 'Walkda']]) {
    await p.fill('#accFind', cs); await sleep(600)
    if (kind === 'live') await tap(w, rowSel(pid), 700); else await openArch(pid)
    const del = kind === 'live' ? '#accEdDel' : '#accArDel'
    await tap(w, del, 500); await P(del, `U30-${kind}-5-deleted`, 1000)
    FACT(`U30.${kind}.5`, { note: await noteNow(w), order: await order(w) })
    FACT(`U30.${kind}.6`, await p.evaluate(() => [...document.querySelectorAll('#accNoMatch')].filter(e => e.getBoundingClientRect().height > 0).length))
    FACT(`U30.${kind}.8`, { undoOff: await p.$eval('#undoBtn', b => b.disabled), undoTitle: await p.getAttribute('#undoBtn', 'title'), restore: await p.locator('#accArRestore:visible').count() })
    await shot(w, `U30-${kind}-6-nobody`)
    await p.fill('#accFind', ''); await sleep(600); FACT(`U30.${kind}.7`, { ...(await counts()), order: await order(w) })
  }
  await toTop(w); await shot(w, 'U30-7-cleared')
  const ub = await boxOf(w, '#undoBtn'); await p.touchscreen.tap(ub.x + ub.w / 2, ub.y + ub.h / 2); await sleep(30); await shot(w, 'U30-8-undo-tap'); await sleep(700); FACT('U30.8.afterUndoTap', { note: await noteNow(w), counts: await counts() })
  FACT('U30.rosterAfter', await rosterChoices())
  await go(w, 'quals'); await tap(w, '#qViewA', 800).catch(() => {}); FACT('U30.quals', await p.evaluate(() => [...document.querySelectorAll('#page-quals tr')].filter(r => /Walkd/.test(r.textContent)).length))
  await go(w, 'leavewar'); await sleep(1200); FACT('U30.lw', await p.evaluate(() => /Walkd/.test(document.querySelector('#page-leavewar')?.innerText || '')))
} finally { say('errs', JSON.stringify(w.errs)); FACT('tapms', TAPMS); await close(w); await closeAll() }
