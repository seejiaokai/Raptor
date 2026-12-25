
// the window's lines with their headings, and whether each can be pressed
export const linesOf = p => p.evaluate(() => { const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; return [...document.querySelectorAll('.chgwin .cw-body .cw-l')].map((l, i) => { const g = l.closest('.cw-g'), h = g && g.querySelector('.cw-gh .cw-ghname'); return { i, head: T(l.querySelector('.cw-what')) || T(h), txt: T(l.querySelector('.cw-txt')), press: l.tagName === 'BUTTON' } }) })
// press the i-th line and say where the page lit up, and whether that place is on screen and not under the window
export async function landOf(p, i, pname) {
  await p.evaluate(() => { window.__hit = []; window.__mo?.disconnect(); window.__mo = new MutationObserver(m => m.forEach(x => { const e = x.target; if (typeof e.className === 'string' && e.classList.contains('chgflash') && !window.__hit.includes(e)) window.__hit.push(e) })); window.__mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }) })
  const l = p.locator('.chgwin .cw-body .cw-l').nth(i); await l.scrollIntoViewIfNeeded(); await press(p, l); await sleep(900); const pc = pname ? await pic(p, pname) : ''
  const r = await p.evaluate(() => {
    const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : ''
    const h = [...new Set([...window.__hit, ...document.querySelectorAll('.chgflash')])].filter(e => e.isConnected && e.getClientRects().length)
    const w = document.querySelector('.chgwin'), wr = w && !w.hidden && w.getClientRects().length ? w.getBoundingClientRect() : null
    return h.map(e => {
      const r = e.getBoundingClientRect(); let row = e; for (let n = 0; n < 5 && row.parentElement && T(row.parentElement).length < 260; n++) row = row.parentElement
      const x = r.left + Math.min(r.width, 60) / 2, y = r.top + Math.min(r.height, 40) / 2
      const under = wr && x > wr.left && x < wr.right && y > wr.top && y < wr.bottom
      return { at: [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name + '=' + a.value).join(' ') || e.className, own: T(e).slice(0, 80), row: (T(row) + ' ' + [...row.querySelectorAll('input')].map(x => x.value).join(' ')).slice(0, 200), seen: r.top >= 0 && r.top + 8 < innerHeight && r.left >= 0 && r.left < innerWidth && (!under || row.getBoundingClientRect().left < wr.left - 60), box: [r.left, r.top, r.width, r.height].map(Math.round).join(',') }
    })
  })
  return { lit: r, note: await toast(p), pic: pc }
}
const openAll = async (p, d) => { await go(p, 'editsched'); await openWin(p); await winDay(p, d); await winTab(p, 'All changes'); const v = p.locator('.chgwin .cw-view button').nth(1); if (await v.count()) await press(p, v) }
export { openAll }
// step 2's question, for every cancelled (or restored) item: its own name, the reason, a press that lands on it
export async function cxCheck(p, tag, { restored = false, only = Object.keys(CXS), gone = [], d = 1 } = {}) {
  await closeAll(p); await go(p, 'editsched'); await openAll(p, d)
  let all = await linesOf(p); const pc = await pic(p, `s2-${tag}-list`); say(`   ${tag} lines:`, all.map(l => `${l.head} | ${l.txt}${l.press ? '' : ' (no press)'}`))
  for (const k of only) {
    const [, name, , why] = CXS[k], named = l => k === 'input' ? /Input|APPOINTMENT/i.test(l.head) : name.test(l.head)
    const find = () => restored ? all.find(l => /restored|→ not cancelled/i.test(l.txt) && named(l)) || all.find(l => /restored this/i.test(l.txt)) : all.find(l => l.txt.includes(why) && !/not cancelled$/.test(l.txt))
    let l = find(); if (!l) { ok(`2 ${tag} ${k}: a line of its own name`, false, 'no such line'); continue }
    ok(`2 ${tag} ${k}: stands under its own name${restored ? '' : ' with its reason'}`, named(l), `${l.head} | ${l.txt}`, pc + '.png'.slice(4))
    const r = await landOf(p, l.i, `s2-${tag}-${k}`), hit = r.lit.find(x => k === 'input' ? /APPOINTMENT/i.test(x.row) : name.test(x.row))
    if (gone.includes(k)) say(`   ${tag} ${k} (its row is gone): can be pressed ${l.press} →`, r)
    else ok(`2 ${tag} ${k}: the press lands on its row`, !!hit && hit.seen, { canPress: l.press, lit: r.lit.slice(0, 3), note: r.note }, r.pic)
    if (!(await vis(p, '.chgwin .cw-body .cw-l').count())) { const b = vis(p, '.chgwin.bar .cw-barbtn, .chgwin .cw-barbtn'); if (await b.count()) await press(p, b); if (!(await vis(p, '.chgwin .cw-body .cw-l').count())) { await closeAll(p); await go(p, 'editsched'); await openAll(p, d) } }
    all = await linesOf(p)
  }
  await closeAll(p)
}
