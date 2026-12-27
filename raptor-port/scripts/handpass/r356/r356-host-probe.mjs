// r356-host-probe v1 (chat 356, 11 Dec 26) — the host's own short walk of [LW-RETURN-KEEPS-SEARCH] (his D3605, D3606)
// before the walkers start (walk-scripts.md §1): Saber on 142's Balances, Days taken, "Reaper" typed (the phone: the
// magnifier first); Help; Leave War — the page, the view and the words read; then a half-typed figure left on the way
// out (the question the walk must settle). Over the c299 library, never edited.
//   node scripts/handpass/r356/r356-host-probe.mjs --dist D:/raptor-work/356/dist-55ef90f --out D:/raptor-work/356/walk/host
const A = await import('../c299/c299-a-lib.mjs')
const { row, check, sleep, say } = A
A.lot('host-probe', 'r356-host-probe v2')
/* v2: on the phone the library's go() presses Escape first when the drawer link is not on top — Escape inside Balances'
   search box is the phone's clear-and-fold key, so v1's phone read was the script's own doing. A finger opens ☰ instead.
   And "drawn over Help" now asks what is on top at each box's middle, not only that a box has a size (the dozing page
   keeps its boxes, hidden by content-visibility). */
async function goTo(s, name) {
  if (!s.phone) return A.go(s, name)
  await A.press(s, '#burger', null, 700)
  await A.press(s, `#drawerNav a[data-page="${name}"]`, null, 900)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  goTo: CURPAGE never', name))
}

const val = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? (e.value ?? e.textContent) : null }, sel)
const attr = (s, sel, a) => s.page.evaluate(([sel, a]) => document.querySelector(sel)?.getAttribute(a) ?? null, [sel, a])
const gridShown = s => s.page.evaluate(() => { const g = document.querySelector('#page-leavewar .lw-gridhost'); return g ? !g.hidden && g.getBoundingClientRect().height > 1 : null })

for (const size of [{ ...A.DESK }, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const p = await A.profile({ size, dz: size.touch ? null : 1.25 }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  await A.go(s, 'leavewar'); await sleep(1500)
  await A.press(s, '[data-testid="lw-tab-balances"]', `${tag}-01-balances`, 800)
  await A.press(s, '[data-testid="bal-view-taken"]', null, 500)
  if (s.phone) await A.press(s, '[data-testid="bal-search-open"]', null, 400)
  await A.typeIn(s, '[data-testid="bal-search"]', 'Reaper'); await sleep(500)
  await A.shot(s, `${tag}-02-typed`)
  const before = { q: await val(s, '[data-testid="bal-search"]'), taken: await attr(s, '[data-testid="bal-view-taken"]', 'aria-pressed'), tab: await attr(s, '[data-testid="lw-tab-balances"]', 'aria-selected') }
  await goTo(s, 'help'); await sleep(800)
  await A.shot(s, `${tag}-03-help`)
  const leak = await s.page.evaluate(() => { const hits = new Set(); for (let y = 2; y < innerHeight; y += 40) for (let x = 2; x < innerWidth; x += 40) { const h = document.elementFromPoint(x, y); if (h?.closest('#page-leavewar')) hits.add(`${x},${y}`) } return [...hits].slice(0, 5) })
  check(`${tag} away: nothing of the Leave War on top anywhere over Help`, leak.length === 0, { leak })
  await goTo(s, 'leavewar'); await sleep(1200)
  await A.shot(s, `${tag}-04-back`)
  const after = { q: await val(s, '[data-testid="bal-search"]'), taken: await attr(s, '[data-testid="bal-view-taken"]', 'aria-pressed'), tab: await attr(s, '[data-testid="lw-tab-balances"]', 'aria-selected'), grid: await gridShown(s), y: await s.page.evaluate(() => window.scrollY) }
  check(`${tag} back on Balances, Days taken, "Reaper" kept, the grid hidden, the window at its top (D3606)`, after.q === 'Reaper' && after.taken === 'true' && after.tab === 'true' && after.grid === false && after.y === 0, { before, after })
  await sleep(200)
}
await A.finish()
