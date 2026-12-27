// a283-c-probe v1 (walker C, chat A283, 5 Dec 26) — reads the demo world on the BL3+BL4 build before the walk: the
// squadrons each person can pick, the badge, the ☰ menu's account block, and Hunter's rights. Read only.
//   cd raptor-port && node scripts/handpass/a283/a283-c-probe.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c
import * as L from './a283-lib.mjs'
const { say, row, J } = L
L.lot('probe', 'a283-c-probe v1')
const p = await L.profile()
const s = await L.win(p)
for (const u of ['ad', 'ad2', 'ad9', 'us', 'us9']) {
  await L.as(s, u)
  const info = await s.page.evaluate(() => ({
    badge: document.getElementById('roleBadge')?.textContent.trim(),
    badgeTag: document.getElementById('roleBadge')?.tagName,
    picker: document.getElementById('sqnMenuBtn')?.textContent.trim() ?? null,
    mark: document.querySelector('.topbar .mark')?.textContent.replace(/\s+/g, ' ').trim(),
    page: window.CURPAGE,
  }))
  const menu = info.picker ? await L.menuOrder(s) : null
  row('world ' + u, 'RECORD', { ...info, menu })
}
await L.as(s, 'ad')
await L.users(s)
const rows = await s.page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)))
row('Saber Users rows', 'RECORD', { n: rows.length, rows: rows.slice(0, 60) })
await L.openRow(s, 'Hunter')
await L.shot(s, 'hunter-row')
const hr = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-sq"]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()))
row('Hunter access lines', 'RECORD', { hr })
await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
await L.finish()
