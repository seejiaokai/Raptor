// WB11 — two quick picks (149 then at once 150; 149 then at once 142): the last squadron whole, 142's filter gone after its round trip.
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb11', 'fb-wb11 v1')
async function quick(s, nums, name) {
  const seq = []
  for (const n of nums) {
    if (s.phone && !(await L.shown(s, '#sqnMenuBtn'))) {
      await A.press(s, '#burger', null, 0); await sleep(250)
    } else await A.press(s, '#sqnMenuBtn', null, 0), await sleep(150)
    const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; document.querySelectorAll('[data-f344pick]').forEach(e => e.removeAttribute('data-f344pick')); r.setAttribute('data-f344pick', '1'); return true }, n)
    seq.push([n, ok])
    if (ok) await A.press(s, '.sqm-row[data-f344pick="1"]', null, 0)
    await sleep(120)
  }
  await sleep(1500)
  if (name) await shot(s, name)
  return seq
}
const lit = s => s.page.evaluate(() => document.querySelectorAll('.puck.hl').length)
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'w150')
  await A.signIn(s, 'ad')
  for (const [pg, nums] of [['editsched', [149, 150]], ['editsched', [149, 142]], ['balances', [149, 150]], ['balances', [149, 142]]]) {
    const t = `${tag}-${pg}-${nums.join('-')}`
    await P.setFilter(s, pg)
    const was = pg === 'balances' ? (await L.bal(s)).box : await L.val(s, '#searchE')
    await shot(s, `${t}-1-142-filtered`)
    const seq = await quick(s, nums, `${t}-2-after-quick`)
    const bar = await L.barNum(s); const w = await A.where(s)
    const now = pg === 'balances' ? await L.bal(s) : { box: await L.val(s, '#searchE'), hl: await lit(s) }
    const want = String(nums[nums.length - 1])
    const empty = (now.box ?? '') === '' && !now.hl
    /* a round trip home: pick 142 (if not there) and read the filter on 142 */
    let backHome = null
    if (want !== '142') { await L.pickVia(s, 142); await sleep(800) }
    if (pg === 'balances') { const b = await L.bal(s); backHome = { box: b.box, people: b.people } } else backHome = { box: await L.val(s, '#searchE'), hl: await lit(s) }
    await shot(s, `${t}-3-home`)
    check(`${t} WB11: quick picks ${nums.join('→')} (${JSON.stringify(seq)}): final bar ${want}, box empty, 142's word gone after the round trip`, bar === want && empty && (backHome.box ?? '') === '' && !backHome.hl, { was, bar, landed: w, now, backHome }, [])
    if (want === '142') {}
  }
  await A.signOut(s)
}
await A.finish()
