// k-count v1 - the coordinator's extra card (142's own "People · n" against Admin -> Squadrons' "142 · n people"): first a
// probe - what each number counts on the worlds as laid (no press but signing in and opening pages); then, with `draw`,
// the card's pictures: world `world` as laid, Hunter (142's admin). The probe found the one man behind 61 against 60:
// Torch (142), posted out on 13 Jan with no outcome in the demo data, still on 142's roster and listed under People with
// his "posted out 13 Jan" tag - People counts him, Squadrons (as of today, fix round 3) does not. So no posting is made:
// Admin -> Squadrons with both numbers on one screen (the list under Users and 142's line), and Torch's row on Users.
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-count.mjs [probe|draw]   (from raptor-port/, under the checks lock)
import { open, done, closeAll, signIn, signOut, users, adminCat, pick, sleep, say, fact, ring, unmark, shot, boxOf, heads, postOut, sgToday, vis } from './k-lib.mjs'
const MODE = process.argv[2] || 'probe'
const TODAY = sgToday()
const read = s => s.page.evaluate(() => {
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const grp = document.querySelector('#page-admin [data-testid="acc-groups"]')
  const rows = grp ? [...grp.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1) : []
  return {
    rows: rows.length,
    tagged: rows.map(r => ({ cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), tag: t(r.querySelector('.od-po')) })).filter(x => x.tag),
  }
})
const sq142 = s => s.page.evaluate(() => (document.querySelector('#sqList')?.innerText || '').replace(/\n+/g, ' | '))

if (MODE === 'probe') {
  const out = {}
  for (const wn of ['world', 'jump142', 'cards']) {
    const s = await open(wn, { size: 'desk' })
    try {
      await signIn(s, 'ad'); await adminCat(s, 'Squadrons'); await sleep(700)
      const sq = await sq142(s)
      await pick(s, 142); await users(s); await sleep(900)
      out[wn] = { squadrons: sq, heads: await heads(s), people: await read(s) }
      say(' ', wn, JSON.stringify(out[wn]))
    } finally { await done(s) }
  }
  fact('k-count-probe', out)
}

if (MODE === 'draw') {
  const s = await open('world', { size: 'desk' })
  try {
    await signIn(s, 'ad2')
    await adminCat(s, 'Squadrons'); await sleep(700)
    const before = await sq142(s)
    const po = 'none pressed: Torch (142) has stood posted out since 13 Jan with no outcome in the demo data, as laid'
    await users(s); await sleep(1000)
    const h = await heads(s), p = await read(s)
    /* 1: the page's own number, the list under Users and the heading, and Nomad's row with its tag */
    const head = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#page-admin h4.adm-sub')].find(e => /^People/.test(e.textContent.trim()) && e.getBoundingClientRect().height > 1); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height } })
    const jump = await boxOf(s, '.adm-jump[data-jump="people"]')
    await ring(s, jump); if (head) await ring(s, head)
    await shot(s, 'c82-users-d', { x: 300, y: 64, w: 1180, h: 300 }, 0)
    await unmark(s)
    const torch = await s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() === 'Torch'); if (!r) return null; r.scrollIntoView({ block: 'center' }); return true })
    await sleep(700)
    const nb = await s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() === 'Torch'); const b = r.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height } })
    await ring(s, nb)
    await shot(s, 'c82-torch-d', { x: nb.x - 20, y: nb.y - 70, w: nb.w + 40, h: nb.h + 140 })
    await unmark(s)
    /* 2: Admin -> Squadrons' 142 line */
    await adminCat(s, 'Squadrons'); await sleep(800)
    const after = await sq142(s)
    const line = await s.page.evaluate(() => {
      const es = [...document.querySelectorAll('#sqList *')].filter(e => { const t = e.textContent.trim(); return t.startsWith('142') && /people|person/.test(t) && e.getBoundingClientRect().height > 20 })
      es.sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height)
      const e = es[0]; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }
    })
    const col = await boxOf(s, '.adm-jump[data-jump="people"]')
    if (line) await ring(s, line)
    if (col) await ring(s, col)
    await shot(s, 'c82-squadrons-d', { x: 300, y: 64, w: 1180, h: 360 }, 0)
    await unmark(s)
    fact('c82', { world: 'world', who: 'Hunter', posting: po, squadronsBefore: before, squadronsAfter: after, heads: h, people: p, errs: s.errs })
  } finally { await done(s) }
}
await closeAll()
