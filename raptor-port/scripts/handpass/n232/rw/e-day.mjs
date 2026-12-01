// e-day - the posting day, each case in a fresh copy of the base world: U30 (the page left open across the day), U31 (the
// day lands with his row open), U32 (Kestrel posts himself out), U33 (the last admin's day comes), desktop, walker E of U5.
// A DAY PASSING is a stand-in: the TEST BROWSER's clock (Playwright, installed at the real time when the context opens) is
// set to 00:00:01 of T+1 (Singapore) while another tab is in front, then the page is brought to the front - the app's own
// wake. Never the PC's clock. node scripts/handpass/n232/e/e-day.mjs [u30,u31,u32,u33]
import { world, signIn, signOut, users, pick, go, tap, sleep, say, FACT, row, dump, close, closeAll, openRow, noteNow, lineBtn, PID, ORIGIN, foldUnit, foldSel } from './e-lib.mjs'
import { st, layout, layoutText, groups, G, setG, foldG, rowIn, pidByName, crop, panelPic, vis, postOut, sgDay, archiveRestore, addPerson, openPosting, undoPosting, mouseAt, TT } from './e-more.mjs'
say('e-day v1')
const ONLY = (process.argv[2] || 'u30,u31,u32,u33').split(',')
const IMG = 'docs/img/handpass/2026-12-02-msq-s2-u5/rw/d/'
const T1 = sgDay(1)
const D1 = (() => { const d = new Date(T1 + 'T12:00:00+08:00'); return `${d.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]}` })()
say('T+1', T1, D1)
const head = w => w.page.evaluate(() => document.querySelector('#page-admin .od-head h4')?.textContent.trim() ?? null)
const arch = w => w.page.evaluate(() => document.querySelector('#accArchToggle')?.textContent.trim() ?? null)
const top = w => w.page.evaluate(() => scrollTo(0, 0))
const ppl = async w => (await layout(w)).filter(x => x.k === 'row' && x.g === 'acc-groups').map(x => x.words)
/* midnight by the page's clock: another tab in front, the clock set, the page brought back to the front */
async function midnight(w, { front = true } = {}) {
  /* the set-up's own notes first run out (their hold timers, on the page's clock), then every note shown from here is
     logged as it shows (a watcher that only reads) */
  await w.ctx.clock.runFor(13000).catch(() => {}); await sleep(400)
  /* (host, fix round 1: the note box may not exist yet here — the observer below then never ran; a poll by id every 50 ms
     reads a box made later too) */
  await w.page.evaluate(() => { window.__notes = []; setInterval(() => { const t = document.getElementById('toastEl'); if (t && t.style.opacity === '1') { const s = t.textContent.replace(/\s+/g, ' ').trim(); if (window.__notes[window.__notes.length - 1] !== s) window.__notes.push(s) } }, 50) })
  if (false) await w.page.evaluate(() => { const t = document.getElementById('toastEl'); window.__notes = []; if (!t) return; new MutationObserver(() => { if (t.style.opacity === '1') { const s = t.textContent.replace(/\s+/g, ' ').trim(); if (window.__notes[window.__notes.length - 1] !== s) window.__notes.push(s) } }).observe(t, { attributes: true, childList: true, characterData: true, subtree: true }) })
  const other = await w.ctx.newPage(); await other.goto('about:blank'); await other.bringToFront(); await sleep(300)
  const hid = await w.page.evaluate(() => document.visibilityState)
  let note = '', shown = hid, how
  if (front) {
    /* the headless test browser never reports the page hidden (probed: e-probe2.mjs), so the wake is the app's OTHER own
       road: its midnight timer. The page's clock is run forward to 00:00:01 of T+1, firing that timer once. */
    const ms = await w.page.evaluate(t => new Date(t).getTime() - Date.now(), T1 + 'T00:00:01+08:00')
    await w.ctx.clock.fastForward(Math.max(1000, ms)); how = `page clock run forward ${Math.round(ms / 60000)} min to 00:00:01, the app's midnight timer`
    await w.page.bringToFront(); await sleep(60); note = await noteNow(w); shown = await w.page.evaluate(() => document.visibilityState); await sleep(900); if (!note) note = await noteNow(w)
  } else { await w.ctx.clock.setSystemTime(new Date(T1 + 'T00:00:01+08:00')); how = 'page clock set to 00:00:01 with no timer fired and nothing brought to the front' }
  await other.close().catch(() => {})
  const now = await w.page.evaluate(() => new Date().toString().slice(0, 24))
  const notes = await w.page.evaluate(() => window.__notes || [])
  note = notes.join(' / ')
  FACT("midnight", { how, now, note, staleAtStart: hid })
  return { how, now, note }
}
const fresh = async (state = 'world') => world({ phone: false, state: st(state), clock: true })
const run = async (id, fn) => { try { await fn() } catch (e) { row(id, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 400)) } }

if (ONLY.includes('u30')) {
  /* the set-up once: Harrier none, Raven Overseas, Merlin Delete, Shrike SANS from T+1; Heron restored post-in T+1 */
  const setup = async w => {
    await postOut(w, 'Harrier', null, T1); await postOut(w, 'Raven', 'overseas', T1); await postOut(w, 'Merlin', 'delete', T1); await postOut(w, 'Shrike', 'sans', T1)
    await archiveRestore(w, 'Heron', T1)
  }
  const read = async w => { const g = await groups(w); return { head: await head(w), out: g.out?.words ?? null, inc: g.inc?.words ?? null, arch: await arch(w), people: await ppl(w), oth: g.oth?.words, merlin: (await pidByName(w, 'Merlin')) } }
  await run('U30-1', async () => {
    const w = await fresh(); try {
      await signIn(w, 'ad9'); await setup(w); await users(w); await top(w)
      const before = await read(w); const p0 = await panelPic(w, 'U30-1-before-midnight')
      const m = await midnight(w)
      const after = await read(w); const p1 = await panelPic(w, 'U30-1-after-midnight')
      const shr = after.people.find(x => x.startsWith('Shrike')), har = after.people.find(x => x.startsWith('Harrier')), her = after.people.find(x => x.startsWith('Heron'))
      const ok = /People · 5/.test(before.head) && /Outgoing · 4/.test(before.out) && !after.out && !after.inc && /People · 8/.test(after.head) && /Archived · 1/.test(after.arch || '') && !after.merlin && har && new RegExp('posted out ' + D1).test(har) && her && !/tag:/.test(her)
      row('U30-1', ok ? 'PASS' : 'FAIL', { midnight: m, before, after: { ...after, shrikeTag: shr } }, [p0, p1])
      await w.page.reload(); await sleep(2500); if (await w.page.locator('#luser:visible').count()) await signIn(w, 'ad9'); await users(w); await top(w)
      const rl = await read(w)
      await signOut(w); await signIn(w, 'ad2'); await pick(w, 149); await users(w); await top(w)
      const hu = await read(w); const p2 = await panelPic(w, 'U30-2-hunter')
      row('U30-2', JSON.stringify(rl) === JSON.stringify(after) && rl.head === hu.head && rl.arch === hu.arch && !hu.out && !hu.inc ? 'PASS' : 'FAIL', { reload: rl, hunter: hu }, [p2])
      await w.ctx.storageState({ path: '.tmp/n232-rw/d/u30-pre.json' }).catch(() => {})
    } finally { await close(w) }
  })
  await run('U30-3', async () => {
    const w = await fresh(); try {
      await signIn(w, 'ad9'); await setup(w); await go(w, 'leavewar'); await sleep(1000)
      const m = await midnight(w)
      await users(w); await top(w); const a = await read(w); const p = await panelPic(w, 'U30-3-from-leavewar')
      row('U30-3', !a.out && !a.inc && /People · 8/.test(a.head) && /Archived · 1/.test(a.arch || '') && !a.merlin ? 'PASS' : 'FAIL', { midnight: m, after: a }, [p])
    } finally { await close(w) }
  })
  await run('U30-4', async () => {
    const w = await fresh(); try {
      await signIn(w, 'ad9'); await setup(w); await users(w); await top(w); await setG(w, G.out, false)
      const m = await midnight(w)
      const a = await read(w); const p = await panelPic(w, 'U30-4-after-midnight-folded')
      await postOut(w, 'Condor', null, '2027-01-25'); await users(w); await top(w)
      const g = await groups(w); const p2 = await panelPic(w, 'U30-4-condor-new-outgoing')
      row('U30-4', !a.out ? 'RECORD' : 'FAIL', { midnight: m, leftoverHeading: a.out, newOutgoing: g.out ? { words: g.out.words, open: g.out.open } : null }, [p, p2])
    } finally { await close(w) }
  })
}

if (ONLY.includes('u31')) {
  const S = async (id, setup, act, judge) => run(id, async () => {
    const w = await fresh(); try {
      await signIn(w, 'ad9'); await setup(w); await users(w); await top(w)
      const ctx = await act(w)
      const p0 = await panelPic(w, `${id}-before`)
      const m = await midnight(w, ctx?.midnight)
      await judge(w, m, p0, ctx)
    } finally { await close(w) }
  })
  // 1 Osprey none, row open under Outgoing, Role changed
  await S('U31-1', w => postOut(w, 'Osprey', null, T1), async w => { await tap(w, rowIn('osp9', 'out'), 700); await w.page.selectOption('#accEdRole', 'admin') }, async (w, m, p0) => {
    const o = await openRow(w); const g = await groups(w); const role = await w.page.inputValue('#accEdRole').catch(() => null); const onPeople = !!(await w.page.locator(rowIn('osp9', 'people')).count())
    const p1 = await panelPic(w, 'U31-1-after')
    await tap(w, '#accEdCancel', 400); await tap(w, rowIn('osp9', 'people'), 700); const role2 = await w.page.inputValue('#accEdRole').catch(() => null)
    row('U31-1', o?.pid === 'osp9' && onPeople && role === 'admin' && !m.note && !g.out && role2 === 'main' ? 'PASS' : 'FAIL', { midnight: m, open: o?.pid, onPeople, roleKept: role, out: g.out?.words ?? null, afterCancelRole: role2 }, [p0, p1])
  })
  // 2 Shrike SANS, sign-in typed
  await S('U31-2', w => postOut(w, 'Shrike', 'sans', T1), async w => { const id = await pidByName(w, 'Shrike'); await tap(w, rowIn(id, 'out'), 700); await w.page.fill('#accGiveName', 'wkshrike@mail'); return { id } }, async (w, m, p0, c) => {
    const o = await openRow(w); const typed = await w.page.inputValue('#accGiveName').catch(() => null); const g = await groups(w)
    const tag = await w.page.evaluate(id => document.querySelector(`#page-admin .acc-row[data-person="${id}"] .acc-sub`)?.textContent.trim(), c.id)
    const p1 = await panelPic(w, 'U31-2-after')
    row('U31-2', o?.pid === c.id && typed === 'wkshrike@mail' && !g.out ? 'PASS' : 'FAIL', { midnight: m, open: o?.pid, typed, shrikeLine: tag, out: g.out?.words ?? null }, [p0, p1])
  })
  // 3 Raven with a sign-in, Overseas; row open with a change
  await S('U31-3', async w => { await users(w); await tap(w, rowIn('rav9', 'people'), 700); await w.page.fill('#accGiveName', 'wkraven@mail'); await tap(w, '#accGive', 900); await postOut(w, 'Raven', 'overseas', T1) },
    async w => { await tap(w, rowIn('rav9', 'out'), 700); await w.page.selectOption('#accEdRole', 'admin') }, async (w, m, p0) => {
      const o = await openRow(w); const a = await arch(w); const p1 = await panelPic(w, 'U31-3-after')
      await w.page.screenshot({ path: IMG + 'U31-3-note-viewport.png' })
      if ((await w.page.getAttribute('#accArchToggle', 'aria-expanded').catch(() => null)) === 'false') await tap(w, '#accArchToggle', 600)
      const rv = await w.page.evaluate(() => document.querySelector('#accArchList .acc-row[data-person="rav9"]')?.textContent.replace(/\s+/g, ' ').trim() ?? null)
      row('U31-3', !o && /Archived · 1/.test(a || '') && /Raven’s row changed while it was open, so nothing was saved\. Open it again\./.test(m.note) ? 'SHOW HIM' : 'FAIL', { midnight: m, openAfter: o?.pid ?? null, arch: a, ravenArchivedRow: rv }, [p0, p1, 'U31-3-note-viewport.png'])
    })
  // 4 Walkone with a sign-in, Delete; row open
  await S('U31-4', async w => { await users(w); await addPerson(w, { cs: 'Walkone', ini: 'W1', seat: 'Pilot', cat: 'C', name: 'wkone@mail', role: 'Member' }); if (await vis(w, '#accAddCancel').count()) await tap(w, '#accAddCancel', 400); await postOut(w, 'Walkone', 'delete', T1) },
    async w => { const id = await pidByName(w, 'Walkone'); await tap(w, rowIn(id, 'out'), 700); return { id } }, async (w, m, p0, c) => {
      const o = await openRow(w); const any = await w.page.evaluate(id => !!document.querySelector(`#page-admin .acc-row[data-person="${id}"]`), c.id); const p1 = await panelPic(w, 'U31-4-after')
      await signOut(w); await w.page.fill('#luser', 'wkone@mail'); await w.page.fill('#lpass', 'x'); await w.page.click('#loginForm button[type=submit]'); await sleep(2000)
      const s = (await w.page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200)
      await w.page.screenshot({ path: IMG + 'U31-4-his-signin.png' })
      row('U31-4', !o && !any && !m.note ? 'SHOW HIM' : 'FAIL', { midnight: m, openAfter: o?.pid ?? null, stillListed: any, hisSignIn: s }, [p0, p1, 'U31-4-his-signin.png'])
    })
  // 5 Heron arriving T+1, row open under Incoming
  await S('U31-5', w => archiveRestore(w, 'Heron', T1), async w => { await tap(w, rowIn('her9', 'inc'), 700); await w.page.fill('#accGiveName', 'wkheron@mail') }, async (w, m, p0) => {
    const o = await openRow(w); const g = await groups(w); const sub = await w.page.evaluate(() => document.querySelector('#page-admin [data-testid="acc-groups"] .acc-row[data-person="her9"] .acc-sub')?.textContent.trim() ?? null)
    const p1 = await panelPic(w, 'U31-5-after')
    row('U31-5', o?.pid === 'her9' && sub && !/posting in/.test(sub) && !m.note && !g.inc ? 'PASS' : 'FAIL', { midnight: m, open: o?.pid, heronLine: sub, inc: g.inc?.words ?? null, typedKept: await w.page.inputValue('#accGiveName').catch(() => null) }, [p0, p1])
  })
  // 6 Osprey none, row open with a change; the clock set with no wake, Save at once
  await S('U31-6', w => postOut(w, 'Osprey', null, T1), async w => { await tap(w, rowIn('osp9', 'out'), 700); await w.page.selectOption('#accEdRole', 'admin'); return { midnight: { front: false } } }, async (w, m, p0) => {
    const g0 = await groups(w); const stillOut = !!g0.out
    await w.page.click('#accEdSave', { timeout: 4000 }).catch(() => {}); await sleep(80); const note = await noteNow(w); await sleep(800)
    const g = await groups(w); const badge = await w.page.evaluate(() => document.querySelector('#page-admin .acc-row[data-person="osp9"] .ub')?.textContent.trim())
    const p1 = await panelPic(w, 'U31-6-after-save')
    row('U31-6', 'RECORD', { midnight: m, beforeSave: { outShown: stillOut, out: g0.out?.words ?? null }, saveNote: note, after: { out: g.out?.words ?? null, ospreyBadge: badge }, judged: stillOut && /Saved/.test(note) ? 'a Save wrote while the screen showed him under Outgoing: FINDING' : 'see fields' }, [p0, p1])
  })
  // 7 Hunter's row open in 149's block; Saber posts Hunter out of 142 Overseas from T+1
  await run('U31-7', async () => {
    const w = await fresh(); try {
      await signIn(w, 'ad'); await postOut(w, 'Hunter', 'overseas', T1); await signOut(w)
      await signIn(w, 'ad9'); await users(w); await top(w); await tap(w, rowIn(PID.ad2, 'oth'), 700); await w.page.locator(lineBtn(149, 'view')).first().click(); await sleep(300)
      const p0 = await panelPic(w, 'U31-7-before')
      const m = await midnight(w)
      const o = await openRow(w); const g = await groups(w); const f142 = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent.trim()))
      const p1 = await panelPic(w, 'U31-7-after')
      await tap(w, '#bellBtn', 800).catch(() => {})
      const bell = await w.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => !e.children.length && /Plan of 149/.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).slice(0, 4))
      await w.page.screenshot({ path: IMG + 'U31-7-bell.png' })
      row('U31-7', !o && !g.oth?.rows.some(r => r.pid === PID.ad2) && /· 2/.test(g.oth?.words || '') && f142.some(x => /142 · 60 people/.test(x)) && /Hunter’s row changed while it was open/.test(m.note) ? 'PASS' : 'FAIL', { midnight: m, open: o?.pid ?? null, block: g.oth?.words, named: g.oth?.rows.map(r => r.name), folds: f142, bell }, [p0, p1, 'U31-7-bell.png'])
    } finally { await close(w) }
  })
  // 8 step 1 with the row closed, and with "osprey" typed
  await S('U31-8a', w => postOut(w, 'Osprey', null, T1), async () => {}, async (w, m, p0) => {
    const g = await groups(w); const onP = !!(await w.page.locator(rowIn('osp9', 'people')).count()); const p1 = await panelPic(w, 'U31-8a-after')
    row('U31-8a', !g.out && onP && !m.note ? 'PASS' : 'FAIL', { midnight: m, out: g.out?.words ?? null, onPeople: onP }, [p0, p1])
  })
  await S('U31-8b', w => postOut(w, 'Osprey', null, T1), async w => { await tap(w, rowIn('osp9', 'out'), 700); await w.page.selectOption('#accEdRole', 'admin'); await w.page.fill('#accFind', 'osprey'); await sleep(500) }, async (w, m, p0) => {
    const L = layoutText(await layout(w)); const o = await openRow(w); const role = await w.page.inputValue('#accEdRole').catch(() => null); const p1 = await panelPic(w, 'U31-8b-after')
    row('U31-8b', o?.pid === 'osp9' && role === 'admin' && /People ·/.test(L) && !/Outgoing/.test(L) && !m.note ? 'PASS' : 'FAIL', { midnight: m, page: L, open: o?.pid, role }, [p0, p1])
  })
}

if (ONLY.includes('u32')) {
  await run('U32', async () => {
    const w = await fresh(); const p = w.page; try {
      await signIn(w, 'ad9')
      // 1 no outcome, 18 Jan 27
      const r1 = await postOut(w, 'Kestrel', null, '2027-01-18', 'U32-1-sheet')
      row('U32-1', /On 18 Jan: off the manpower, nothing else\./.test(r1.line) && !/last admin/.test(r1.sheetText) ? 'PASS' : 'FAIL', { line: r1.line, sheet: r1.sheetText, note: r1.note }, ['U32-1-sheet.png'])
      // 2 Users
      await users(w); await top(w)
      const g = await groups(w); const k = g.out?.rows[0]
      const sel = rowIn(PID.ad9, 'out'); await p.locator(sel).first().hover(); const title = await p.locator(sel).first().getAttribute('title'); await mouseAt(w, sel, 500)
      const opened = !!(await openRow(w))
      const p2 = await panelPic(w, 'U32-2-users')
      row('U32-2', /People · 9/.test(await head(w)) && g.out?.words === '▾ Outgoing · 1' && k?.name === 'Kestrel' && /ad9/.test(k.sub) && k.badge === 'Admin' && k.you && /posting out 18 Jan/.test(k.tag) && !opened && title === 'Your own account — another admin can change it' ? 'PASS' : 'FAIL', { head: await head(w), row: k, opened, title }, [p2])
      // 3 the posting sheet's own Undo; again with Overseas
      const o3 = await openPosting(w, 'Kestrel', '2027-01-18'); const u3 = o3.ok ? await undoPosting(w) : null
      const r3 = await postOut(w, 'Kestrel', 'overseas', '2027-01-18', 'U32-3-sheet-overseas')
      await users(w); await top(w); const g3 = await groups(w)
      const extra = await p.evaluate(() => [...document.querySelectorAll('#accOutList .acc-row[data-person="kes9"] *')].filter(e => !e.children.length && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).filter(Boolean))
      const p3 = await crop(w, 'U32-3-outgoing-overseas', ['#accOutgoing'])
      row('U32-3', /Kestrel is 149's last admin\. The posting waits until 149 has another admin\./.test(r3.sheetText) ? 'PASS' : 'FAIL', { undoFirst: { sheet: o3, undo: u3 }, line: r3.line, sheet: r3.sheetText, saved: g3.out?.rows.map(r => r.name + ' / ' + r.tag), rowWords: extra }, ['U32-3-sheet-overseas.png', p3])
      // 4 undo; again with Delete
      const o4 = await openPosting(w, 'Kestrel', '2027-01-18'); const u4 = o4.ok ? await undoPosting(w) : null
      const r4 = await postOut(w, 'Kestrel', 'delete', '2027-01-18', 'U32-4-sheet-delete')
      row('U32-4', 'RECORD', { undoFirst: u4, line: r4.line, sheet: r4.sheetText, deleteCard: r4.delCard, note: r4.note }, ['U32-4-sheet-delete.png'])
      // 5 Hunter opens Kestrel's row under Outgoing
      await signOut(w); await signIn(w, 'ad2'); await pick(w, 149); await users(w); await top(w)
      await tap(w, rowIn(PID.ad9, 'out'), 700); const h5 = await openRow(w)
      const roleNote = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .adm-note, #page-admin .acc-edit .acc-note')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
      await p.selectOption('#accEdRole', 'main').catch(() => {}); await tap(w, '#accEdSave', 800); const n5 = await noteNow(w)
      const p5 = await crop(w, 'U32-5-hunter-opens-kestrel', ['#accOutgoing'])
      if (await vis(w, '#accEdCancel').count()) await tap(w, '#accEdCancel', 400)
      row('U32-5', [n5, ...roleNote].some(s => /Kestrel is 149's last admin\. Only 149's own admins or a master admin can make another\./.test(s)) ? 'PASS' : 'FAIL', { btns: h5?.btns, inputs: h5?.inputs, notes: roleNote, saveMember: n5 }, [p5])
      // 6 Saber
      await signOut(w); await signIn(w, 'ad'); await pick(w, 149); await users(w); await top(w)
      await tap(w, rowIn(PID.ad9, 'out'), 700)
      const roleNote6 = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .adm-note, #page-admin .acc-edit .acc-note')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
      await p.selectOption('#accEdRole', 'main').catch(() => {}); await tap(w, '#accEdSave', 800); const n6 = await noteNow(w)
      const p6 = await crop(w, 'U32-6-saber-opens-kestrel', ['#accOutgoing'])
      row('U32-6', [n6, ...roleNote6].some(s => /Kestrel is 149's last admin\. Make another admin of 149 first\./.test(s)) ? 'PASS' : 'FAIL', { notes: roleNote6, saveMember: n6 }, [p6])
      row('U32-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
    } finally { await close(w) }
  })
}

if (ONLY.includes('u33')) {
  const K = async (id, outcome, fn) => run(id, async () => {
    const w = await fresh(); try { await signIn(w, 'ad9'); const r = await postOut(w, 'Kestrel', outcome, T1); await users(w); await top(w); await fn(w, r) } finally { await close(w) }
  })
  const makeOspreyAdmin = async w => { await signOut(w); await signIn(w, 'ad'); await pick(w, 149); await users(w); await tap(w, rowIn('osp9', 'people'), 700); await w.page.selectOption('#accEdRole', 'admin'); await tap(w, '#accEdSave', 900); return noteNow(w) }
  const kState = async w => w.page.evaluate(() => { const t = e => e?.textContent.replace(/\s+/g, ' ').trim() ?? null; const r = document.querySelector('#page-admin .acc-row[data-person="kes9"]'); return { where: r ? (r.closest('#accArchList') ? 'archived' : r.closest('#accOutList') ? 'outgoing' : r.closest('[data-testid="acc-groups"]') ? 'people' : 'other') : 'gone', text: t(r), head: t(document.querySelector('#page-admin .od-head h4')), arch: t(document.querySelector('#accArchToggle')) } })
  await K('U33-1', 'overseas', async (w, r) => {
    const m = await midnight(w)
    const g = await groups(w); const ks = await kState(w); const signedIn = !(await w.page.locator('#luser:visible').count())
    const p1 = await panelPic(w, 'U33-1-after')
    row('U33-1', ks.where === 'people' && !g.out && signedIn && /Kestrel is 149's last admin\. The posting waits until 149 has another admin\./.test(ks.text || '') ? 'SHOW HIM' : 'FAIL', { sheet: r.line, midnight: m, kestrel: ks, out: g.out?.words ?? null, signedIn }, [p1])
    // 2 Saber makes Osprey an admin of 149
    const n = await makeOspreyAdmin(w); await sleep(1500)
    if ((await w.page.getAttribute('#accArchToggle', 'aria-expanded').catch(() => null)) === 'false') await tap(w, '#accArchToggle', 600)
    const ks2 = await kState(w); const p2 = await panelPic(w, 'U33-2-after-osprey-admin')
    await signOut(w); await w.page.fill('#luser', 'ad9'); await w.page.fill('#lpass', 'a9'); await w.page.click('#loginForm button[type=submit]'); await sleep(2000)
    const kSign = (await w.page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160)
    await w.page.screenshot({ path: IMG + 'U33-2-kestrel-signin.png' })
    row('U33-2', 'RECORD', { saveNote: n, kestrelAtOnce: ks2, kestrelSignsIn: kSign }, [p2, 'U33-2-kestrel-signin.png'])
  })
  await K('U33-3', 'delete', async (w, r) => {
    const m = await midnight(w); const ks = await kState(w)
    const n = await makeOspreyAdmin(w); await sleep(1500); const ks2 = await kState(w)
    const p = await panelPic(w, 'U33-3-after-osprey-admin')
    row('U33-3', 'RECORD', { sheet: r.line, deleteCard: r.delCard, midnight: m, kestrelAtMidnight: ks, saveNote: n, kestrelAfter: ks2 }, [p])
  })
  await K('U33-4', null, async (w, r) => {
    const m = await midnight(w); const ks = await kState(w); const signedIn = !(await w.page.locator('#luser:visible').count())
    const p = await panelPic(w, 'U33-4-after')
    row('U33-4', ks.where === 'people' && new RegExp('posted out ' + D1).test(ks.text || '') && /Admin/.test(ks.text || '') && signedIn ? 'PASS' : 'FAIL', { sheet: r.line, midnight: m, kestrel: ks, signedIn }, [p])
  })
}
dump('res-day.json'); await closeAll()
