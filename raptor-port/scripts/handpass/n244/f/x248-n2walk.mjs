// x248-n2walk v1 - chat 248 night: the walk of Fable's N2 by presses, on the frozen build of 3803b958d (F_DIST /
// F_BUNDLE). `cards`, his PC. Each case run twice, each run a fresh world (a bell line, once tapped, is read).
// Case A: the bell line made by presses as walker F's A33 (f-s7.mjs): Saber gives Kestrel Plan of 142 from 142's 149 fold;
//   Hunter signs in, goes to Users, scrolls to its foot, opens the bell and taps the line - the ring lands on Kestrel; then,
//   inside the ring's six seconds, 149 is picked by hand from the squadron button. Expected: 149's Users at its top
//   (scrollY 0), "People" lit.
// Case B (the pin): Saber picks 149, opens Hunter's row under "From other squadrons" and presses "Edit on 142 →" - the
//   landing that comes WITH the pick. Expected: 142 in view, Hunter's row open and ringed, in sight - NOT the top.
//   (Hunter's own row on 149 is never opened - "you", s2-37 - so the press is Saber's, as the unit test's pin.)
import * as L from './f-lib.mjs'
const { say, J, sleep } = L
say('x248-n2walk v1', L.DIST, L.BUNDLE)
const unitNum = s => s.page.evaluate(() => (document.querySelector('#sqnMenuBtn')?.textContent || '').replace(/\s+/g, ' ').trim())
const ringOf = s => s.page.evaluate(() => {
  const r = document.querySelector('#page-admin .acc-row.acc-ring'); if (!r) return null
  const b = r.getBoundingClientRect()
  return { name: r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(b.top), bottom: Math.round(b.bottom), open: !!r.querySelector('.acc-edit'), vh: innerHeight }
})
const y = s => s.page.evaluate(() => Math.round(scrollY))

async function caseA(run) {
  const s = await L.open('cards')
  try {
    await L.signIn(s, 'ad'); await L.users(s); await L.assertWhole(s)
    const f = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); b?.setAttribute('data-fw', 'f149'); return b?.getAttribute('aria-expanded') })
    if (f !== 'true') await L.bringAndPress(s, '[data-fw="f149"]', 600)
    await L.bringAndPress(s, await L.rowSel(s, 'Kestrel', '[data-testid="acc-folds"]'), 700)
    const plan = '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="plan"]'
    const pl = await L.boxOf(s, plan)
    if (pl) await L.bringAndPress(s, plan, 400)
    const sv = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save$/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-fw', 'save'); return true })
    if (sv) await L.bringAndPress(s, '[data-fw="save"]', 900)
    say(`A${run} staged: plan`, !!pl, 'saved', sv)
    await L.as(s, 'ad2'); await L.users(s)
    await L.toFoot(s)
    const before = { y: await y(s), unit: await unitNum(s), lit: await L.lit(s) }
    await L.pressAt(s, '.bellbtn, #notifyBell', 700)
    const mk = await s.page.evaluate(() => { const l = [...document.querySelectorAll('.bl-line')].find(e => e.getBoundingClientRect().height > 1 && /Kestrel/.test(e.textContent)); if (!l) return null; l.setAttribute('data-fw', 'line'); return l.textContent.replace(/\s+/g, ' ').trim().slice(0, 110) })
    await L.shot(s, `A${run}-1-bell-open`)
    if (!mk) { L.row(`N2 case A run ${run}`, 'FAIL', { before, why: 'no bell line naming Kestrel' }, [`A${run}-1-bell-open.png`]); return }
    const t0 = Date.now()
    await L.pressAt(s, '[data-fw="line"]', 0)
    await L.settle(s)
    const landed = { ms: Date.now() - t0, y: await y(s), unit: await unitNum(s), lit: await L.lit(s), ring: await ringOf(s) }
    await L.shot(s, `A${run}-2-landed-ring-on`)
    // 149 picked by hand from the squadron button, inside the ring's six seconds
    const tPick = Date.now() - t0
    await L.pick(s, 149)
    await L.settle(s)
    const after = { pickedAtMs: tPick, doneMs: Date.now() - t0, y: await y(s), unit: await unitNum(s), lit: await L.lit(s), ring: await ringOf(s), head: await s.page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()) }
    await L.shot(s, `A${run}-3-149-picked`)
    await sleep(600); after.yLater = await y(s)
    const ok = landed.ring?.name === 'Kestrel' && landed.y > 0 && tPick < 6000 && /149/.test(after.unit) && after.y === 0 && after.yLater === 0 && J(after.lit) === J(['people'])
    L.row(`N2 case A run ${run}`, ok ? 'PASS' : 'FAIL', { line: mk, before, landed, after, errs: s.errs }, [`A${run}-1-bell-open.png`, `A${run}-2-landed-ring-on.png`, `A${run}-3-149-picked.png`])
  } finally { await L.done(s) }
}

async function caseB(run) {
  const s = await L.open('cards')
  try {
    await L.signIn(s, 'ad'); await L.users(s); await L.assertWhole(s)
    await L.pick(s, 149); await L.settle(s)
    const sel = await L.rowSel(s, 'Hunter', '#accOtherList')
    if (!sel) { L.row(`N2 case B run ${run}`, 'FAIL', { why: 'Hunter not under From other squadrons on 149', unit: await unitNum(s) }); return }
    await L.bringAndPress(s, sel, 700)
    const link = '#accOtherList .acc-edit #accEdEditOn'
    const lb = await L.boxOf(s, link)
    if (!lb) { L.row(`N2 case B run ${run}`, 'FAIL', { why: 'no "Edit on 142 →"', open: await L.openRowInfo(s) }); return }
    const pressed = { y: await y(s), unit: await unitNum(s) }
    await L.bringAndPress(s, link, 0)
    await L.settle(s); await sleep(300)
    const after = { y: await y(s), unit: await unitNum(s), lit: await L.lit(s), ring: await ringOf(s), open: (await L.openRowInfo(s))?.name ?? null }
    await L.shot(s, `B${run}-1-edit-on-142-landed`)
    await sleep(600); after.yLater = await y(s)
    const r = after.ring
    const ok = /142/.test(after.unit) && r?.name === 'Hunter' && r.open && r.top >= 0 && r.top < r.vh && after.y > 0 && after.yLater === after.y
    L.row(`N2 case B run ${run}`, ok ? 'PASS' : 'FAIL', { pressed, after, errs: s.errs }, [`B${run}-1-edit-on-142-landed.png`])
  } finally { await L.done(s) }
}

try {
  for (const run of [1, 2]) { await caseA(run); await caseB(run) }
} finally { await L.closeAll() }
L.dump('x248-n2walk-rows.json')
