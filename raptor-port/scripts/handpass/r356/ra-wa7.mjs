// ra-wa7 v1 — WA7 a squadron where the war is not offered (Hunter view-only of 149/150); WA8 the member-view switch
const L = await import('./ra-lib.mjs')
const { sleep, say, shot, press, tabs, goTo, goLWFirst, check, row, leak } = L
L.lot('wa7', 'ra-wa7 v1')
const rights = s => s.page.evaluate(() => { const v = sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return !!e }
  return { apprTab: v('[data-testid="lw-tab-approvals"]'), grades: v('[data-testid="bal-grades"]'), lock: v('[data-testid="bal-lock"]'), locked: v('[data-testid="bal-locked"]'), boxes: [...document.querySelectorAll('[data-testid="balances-page"] input')].filter(n => n.getBoundingClientRect().width > 1).length, drawerRole: !!document.getElementById('drawerRole'), badge: document.getElementById('roleBadge')?.textContent || null } })
async function memberSwitch(s, name = null) {
  if (!s.phone) { await press(s, '#roleBadge', name, 1200); return }
  await press(s, '#burger', null, 700); await press(s, '#drawerRole', name, 1200)
  await s.page.waitForTimeout(300)
}
const pagesOn = s => s.page.evaluate(() => window.CURPAGE)
for (const [tag, size, dz] of [['d', L.DESK, 1.25], ['p', L.PHONE, null]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(1800)
  await L.newSquadron(s, 150, 'Kestrel · 149', { name: `${tag}-wa7-new150` })
  await L.pick(s, 142)
  const n1 = await L.setAccess(s, 'Hunter', 149, 'view'); const n2 = await L.setAccess(s, 'Hunter', 150, 'view'); say('access notes', JSON.stringify([n1, n2]))
  await L.signOut(s); await L.signIn(s, 'ad2')
  const order = await L.menuOrder(s); say('Hunter picker', JSON.stringify(order))
  await L.go(s, 'leavewar'); await sleep(1500)
  await L.balTab(s); await press(s, '[data-testid="bal-view-taken"]', null, 500); await L.search(s, 'Reaper', `${tag}-wa7-142-searched`)
  await L.pick(s, 149); await sleep(1200); const pg1 = await pagesOn(s); await shot(s, `${tag}-wa7-on149`)
  await goTo(s, 'help').catch(() => {}); await sleep(600)
  await L.pick(s, 150); await sleep(1200); await shot(s, `${tag}-wa7-on150`)
  await L.pick(s, 142); await sleep(1200)
  await goLWFirst(s, `${tag}-wa7-back142`)
  const st = await tabs(s)
  row(`WA7 ${tag}: 142 Balances searched -> 149 (page ${pg1}) -> Help -> 150 -> 142 -> Leave War: what Balances shows (question (e))`, 'RECORD', { st, picker: order }, [])
  // WA8 as Hunter? use Saber (master) for at-home
  await L.signOut(s); await L.signIn(s, 'ad'); await L.pick(s, 142); await sleep(800)
  for (const from of ['balances', 'grid', 'approvals']) {
    for (const where of ['onpage', 'away']) {
      for (const dir of ['toMember', 'roundTrip']) {
        await L.go(s, 'leavewar'); await sleep(600)
        if (!(await rights(s)).apprTab) { await memberSwitch(s); await L.go(s, 'leavewar'); await sleep(800) } // ensure admin view
        const id = `${tag}-wa8-${from}-${where}-${dir}`
        await press(s, `[data-testid="lw-tab-${from}"]`, null, 1000)
        if (from === 'balances') { await press(s, '[data-testid="bal-view-taken"]', null, 400); await L.search(s, 'Reaper') }
        const b4 = { st: await tabs(s), r: await rights(s) }
        if (where === 'onpage') { await memberSwitch(s, `${id}-switch`) } else { await goTo(s, 'help'); await sleep(500); await memberSwitch(s, `${id}-switch`); await sleep(400); await goLWFirst(s, `${id}-back`) }
        await sleep(600)
        const m = { st: await tabs(s), r: await rights(s) }; await shot(s, `${id}-member`)
        let a = null
        if (dir === 'roundTrip') {
          if (where === 'onpage') await memberSwitch(s, `${id}-switchback`); else { await goTo(s, 'help'); await sleep(500); await memberSwitch(s); await sleep(400); await goLWFirst(s, `${id}-backadmin`) }
          await sleep(600); a = { st: await tabs(s), r: await rights(s) }; await shot(s, `${id}-adminagain`)
        }
        const memOk = !m.r.apprTab && !m.r.grades && !m.r.lock
        check(`WA8 ${id}: member rights at once (no Approvals tab, no Grades, no lock switch)`, memOk, { b4, m })
        row(`WA8 ${id}: the words, view, tab after the switch (question (f))`, 'RECORD', { fromTab: b4.st.bal === 'true' ? 'balances' : b4.st.grid === 'true' ? 'grid' : 'approvals', member: { tab: m.st.grid === 'true' ? 'grid' : m.st.bal === 'true' ? 'balances' : m.st.appr === 'true' ? 'appr' : '?', view: m.st.view, q: m.st.q, open: m.st.searchOpen, rows: m.st.rows }, back: a && { tab: a.st.grid === 'true' ? 'grid' : a.st.bal === 'true' ? 'balances' : a.st.appr === 'true' ? 'appr' : '?', view: a.st.view, q: a.st.q, rights: a.r } }, [])
        if (dir === 'toMember') { await memberSwitch(s); await sleep(600) } // back to admin for the next
      }
    }
  }
  // away from home where he holds Plan only: Hunter, 149 plan
  await L.go(s, 'leavewar'); const r0 = await rights(s); if (!r0.apprTab) { await memberSwitch(s) }
  await L.pick(s, 142)
  await L.setAccess(s, 'Hunter', 149, 'plan')
  await L.signOut(s); await L.signIn(s, 'ad2'); await L.pick(s, 149); await sleep(1200)
  await shot(s, `${tag}-wa8-hunter149`)
  const hs = { page: await pagesOn(s), r: await rights(s), pickerOrder: await L.menuOrder(s) }
  say('hunter on 149', JSON.stringify(hs))
  await L.go(s, 'leavewar').catch(() => {}); await sleep(1200); await shot(s, `${tag}-wa8-hunter-lw149`)
  const hl = { page: await pagesOn(s), st: await tabs(s), r: await rights(s) }
  if (hs.r.badge || hs.r.drawerRole || hl.r.badge || hl.r.drawerRole) {
    await memberSwitch(s, `${tag}-wa8-hunter-switch`); await sleep(800)
    const hm = { page: await pagesOn(s), st: await tabs(s), r: await rights(s) }; await shot(s, `${tag}-wa8-hunter-member`)
    await memberSwitch(s); await sleep(800)
    const hb = { page: await pagesOn(s), st: await tabs(s), r: await rights(s) }; await shot(s, `${tag}-wa8-hunter-back`)
    row(`WA8 ${tag}: away from home with Plan only (Hunter on 149): switch to member and back`, 'RECORD', { hl, hm, hb }, [])
  } else row(`WA8 ${tag}: Hunter on 149 (Plan) — no switch offered`, 'RECORD', { hs, hl }, [])
}
await L.finish()
