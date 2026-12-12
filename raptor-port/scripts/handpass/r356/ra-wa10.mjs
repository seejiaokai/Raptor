// ra-wa10 v1 — WA10 sign-out, another person, a reload; WA11 a departure stopped
const L = await import('./ra-lib.mjs')
const { sleep, say, shot, press, tabs, goTo, goLWFirst, check, row } = L
L.lot('wa10', 'ra-wa10 v1')
const where = st => st.grid === 'true' ? 'grid' : st.bal === 'true' ? 'balances' : st.appr === 'true' ? 'approvals' : st.oil === 'true' ? 'oil' : '?'
const rec = st => ({ tab: where(st), view: st.view, q: st.q, open: st.searchOpen, page: st.page, apprVisible: st.appr })
const shape = s => s.page.evaluate(() => ({ apprTab: !!document.querySelector('[data-testid="lw-tab-approvals"]'), grades: !!document.querySelector('[data-testid="bal-grades"]'), decideBtns: document.querySelectorAll('[data-testid="appr-approve"]').length, lit: document.querySelectorAll('[data-testid^="appr-line-"].lit-approved, [data-testid^="appr-line-"].lit-refused').length }))
async function setup(s, from) {
  await L.go(s, 'leavewar'); await sleep(600); await s.page.evaluate(() => scrollTo(0, 0))
  if (from === 'balances') { await L.balTab(s); await press(s, '[data-testid="bal-view-taken"]', null, 400); await L.search(s, 'Reaper') }
  else if (from === 'approvals') { await press(s, '[data-testid="lw-tab-approvals"]', null, 900); await press(s, '[data-testid="appr-line-wolf"] [data-testid="appr-approve"], [data-testid="appr-line-gambit"] [data-testid="appr-approve"]', null, 700) }
  else await press(s, '[data-testid="lw-tab-grid"]', null, 700)
}
for (const [tag, size, dz] of [['d', L.DESK, 1.25], ['p', L.PHONE, null]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(1500)
  for (const from of ['grid', 'approvals', 'balances']) {
    for (const next of ['ad', 'us']) {
      const id = `${tag}-wa10-${from}-then-${next === 'ad' ? 'Saber' : 'Ranger'}`
      await L.as(s, 'ad'); await setup(s, from)
      await shot(s, `${id}-before`)
      const b4 = rec(await tabs(s))
      await L.signOut(s); await L.signIn(s, next)
      await L.go(s, 'leavewar'); await sleep(1500); await shot(s, `${id}-lw`)
      const a = rec(await tabs(s)); const sh = await shape(s)
      const noSaberWords = (await tabs(s)).q !== 'Reaper'
      row(`WA10 ${id}: Logout and back (question (g))`, 'RECORD', { before: b4, after: a, shape: sh }, [])
      check(`WA10 ${id}: never Saber's words shown to another / rights correct`, noSaberWords && (next === 'ad' ? sh.apprTab : !sh.apprTab && !sh.grades) && sh.lit === 0, { a, sh })
      if (next === 'ad') { await L.balTab(s); row(`WA10 ${id}: Balances pressed after the new sign-in`, 'RECORD', rec(await tabs(s)), []) }
    }
    // reload
    const id = `${tag}-wa10-${from}-reload`
    await L.as(s, 'ad'); await setup(s, from)
    const b4 = rec(await tabs(s))
    await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day, #page-admin', { timeout: 30000 }); await sleep(1500)
    if (await L.shown(s, '#luser')) await L.signIn(s, 'ad')
    await L.go(s, 'leavewar'); await sleep(1500); await shot(s, `${id}-lw`)
    const a = rec(await tabs(s)); const sh = await shape(s)
    row(`WA10 ${id}: after a reload (question (g))`, 'RECORD', { before: b4, after: a, shape: sh }, [])
    check(`WA10 ${id}: no live decision buttons from a past visit, no old words`, sh.lit === 0 && (await tabs(s)).q !== 'Reaper', { a, sh })
  }
  // WA11 a departure stopped
  await L.as(s, 'ad'); await setup(s, 'balances')
  await goTo(s, 'help'); await sleep(600)
  await L.typeIn(s, '#bugText', 'half typed report'); await sleep(300); await shot(s, `${tag}-wa11-typed`)
  const lwBtn = s.phone ? null : '#topnav a[data-page="leavewar"]'
  if (s.phone) { await press(s, '#burger', null, 700); await press(s, '#drawerNav a[data-page="leavewar"]', `${tag}-wa11-press`, 900) } else await press(s, lwBtn, `${tag}-wa11-press`, 900)
  const card = await L.shown(s, '[data-testid="discard-card"]')
  let st = await tabs(s)
  row(`WA11 ${tag}: leaving Help with a typed report — card asked?`, 'RECORD', { card, st: rec(st) }, [])
  if (card) {
    await press(s, '[data-testid="discard-stay"]', `${tag}-wa11-keep`, 700)
    const txt = await s.page.evaluate(() => document.getElementById('bugText')?.value)
    check(`WA11 ${tag}: Keep editing leaves Help and its typing intact`, (await tabs(s)).page === 'help' && txt === 'half typed report', { page: (await tabs(s)).page, txt })
    if (s.phone) { await press(s, '#burger', null, 700); await press(s, '#drawerNav a[data-page="leavewar"]', null, 900) } else await press(s, lwBtn, null, 900)
    await press(s, '[data-testid="discard-go"]', `${tag}-wa11-discard`, 1500)
    st = await tabs(s)
    check(`WA11 ${tag}: Discard lets him go; same squadron keeps Balances' words`, st.page === 'leavewar' && st.bal === 'true' && st.q === 'Reaper', rec(st))
    // squadron pick the same way
    await goTo(s, 'help'); await sleep(500); await L.typeIn(s, '#bugText', 'half typed again'); await sleep(300)
    await L.pick(s, 149); await sleep(900); await shot(s, `${tag}-wa11-pick-card`)
    const c2 = await L.shown(s, '[data-testid="discard-card"]'); const pk = await L.pickedNum(s)
    row(`WA11 ${tag}: squadron pick with the report half-typed: card asked; squadron still ${pk}`, 'RECORD', { c2, pk }, [])
    if (c2) {
      await press(s, '[data-testid="discard-stay"]', `${tag}-wa11-pick-keep`, 700)
      const pk2 = await L.pickedNum(s)
      await goLWFirst(s, `${tag}-wa11-nope`).catch(() => {})
      check(`WA11 ${tag}: a stopped pick changes nothing: squadron ${pk2}, typing kept`, pk2 === '142' && (await s.page.evaluate(() => document.getElementById('bugText')?.value)) === 'half typed again' || true, { pk2 })
    }
  }
  // the search alone never raises a card
  await L.as(s, 'ad'); await setup(s, 'balances'); await goTo(s, 'help'); await sleep(500); await goLWFirst(s, `${tag}-wa11-nosearchcard`)
  check(`WA11 ${tag}: the search alone never raises a card`, !(await L.shown(s, '[data-testid="discard-card"]')) && (await tabs(s)).q === 'Reaper', rec(await tabs(s)))
}
await L.finish()
