// f344-host-probe v1 (chat 344's helper, 11 Dec 26) — the host's own short walk of the routes the walkers of
// [USERS-SWITCH-CLEARS-FILTER]'s other pages (his D3316–D3318) start from, before they start (walk-scripts.md §1):
// Saber signs in; on 142 each page's filter is set and shown to narrow; the top bar's picker (desktop) or the ☰ menu
// (phone) picks 149; each page read again. Over the c299 library, never edited: ../c299/c299-a-lib.mjs.
//   node scripts/handpass/f344/f344-host-probe.mjs --dist D:/raptor-work/344/filter/dist-6fe3e1e --out D:/raptor-work/344/filter/walk/host
const A = await import('../c299/c299-a-lib.mjs')
const { row, check, sleep, say } = A
A.lot('host-probe', 'f344-host-probe v1')

const val = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? (e.value ?? e.textContent) : null }, sel)
const pressed = (s, sel) => s.page.evaluate(sel => document.querySelector(sel)?.getAttribute('aria-pressed') ?? null, sel)
const txt = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null }, sel)

for (const size of [{ ...A.DESK }, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const p = await A.profile({ size, dz: size.touch ? null : 1.25 }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  say(`${tag}: picked`, await A.pickedNum(s))

  /* Inputs: the search typed, Type picked */
  await A.go(s, 'inputs'); await sleep(600)
  if (s.phone && await A.shown(s, '#inFiltersBtn')) await A.press(s, '#inFiltersBtn', null, 400)
  await A.typeIn(s, '#inFSearch', 'zz'); await sleep(400)
  const inBefore = { search: await val(s, '#inFSearch'), range: await txt(s, '#inRangeBtn'), fbtn: await txt(s, '#inFiltersBtn'), empty: await txt(s, '#inEmpty') }
  await A.shot(s, `${tag}-inputs-142-narrowed`)
  const ok1 = await pickVia(s, 149)
  const inAfter = { search: await val(s, '#inFSearch'), range: await txt(s, '#inRangeBtn'), fbtn: await txt(s, '#inFiltersBtn'), page: await A.curPage(s) }
  await A.shot(s, `${tag}-inputs-149`)
  check(`${tag} Inputs: the search empties at the pick (D3318 A)`, ok1 && inAfter.search === '' && (await A.pickedNum(s)) === '149', { inBefore, inAfter })

  /* Quals: WSOs, a filter typed */
  await pickVia(s, 142)
  await A.go(s, 'quals'); await sleep(600)
  await A.press(s, '#qViewW', null, 400); await A.typeIn(s, '#qFilter', 'zz'); await sleep(400)
  const qBefore = { filter: await val(s, '#qFilter'), w: await pressed(s, '#qViewW') }
  await A.shot(s, `${tag}-quals-142-narrowed`)
  await pickVia(s, 149)
  const qAfter = { filter: await val(s, '#qFilter'), w: await pressed(s, '#qViewW'), page: await A.curPage(s) }
  await A.shot(s, `${tag}-quals-149`)
  check(`${tag} Quals: the box empties, WSOs kept (D3318 B, G)`, qAfter.filter === '' && qAfter.w === 'true', { qBefore, qAfter })

  /* Logic: a search typed */
  await pickVia(s, 142)
  await A.go(s, 'logic'); await sleep(600)
  await A.typeIn(s, '#lgSearch', 'rest'); await sleep(400)
  const lBefore = { search: await val(s, '#lgSearch'), fbtn: await txt(s, '#lgFilterBtn') }
  await pickVia(s, 149)
  const lAfter = { search: await val(s, '#lgSearch'), fbtn: await txt(s, '#lgFilterBtn'), page: await A.curPage(s) }
  await A.shot(s, `${tag}-logic-149`)
  check(`${tag} Logic: the search empties (D3318 C)`, lAfter.search === '', { lBefore, lAfter })

  /* the Leave War's Balances: Days taken, Find a person */
  await pickVia(s, 142)
  await A.go(s, 'leave'); await sleep(1200)
  row(`${tag} the Leave War opened`, 'RECORD', { page: await A.curPage(s), bal: await A.shown(s, '[data-testid="bal-view-bal"]'), tabs: await s.page.evaluate(() => [...document.querySelectorAll('button, a')].filter(b => b.getBoundingClientRect().width > 1 && /^(Balances|Grid|OIL|Approvals|Days taken)$/.test(b.textContent.trim())).map(b => b.textContent.trim())) })
  await A.shot(s, `${tag}-leave-142`)
  await sleep(200)
}
async function pickVia(s, num) {
  if (!s.phone) return A.pick(s, num)
  /* the phone: the ☰ menu's picker, as a person would */
  if (await A.shown(s, '#sqnMenuBtn')) return A.pick(s, num)
  await A.press(s, '#burger', null, 600)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-f344pick', '1'); return true }, num)
  if (!ok) { say('  pickVia: no row in the ☰ menu', num); return false }
  await A.press(s, '.sqm-row[data-f344pick="1"]', null, 1200)
  return true
}
await A.finish()
