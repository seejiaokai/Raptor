// k-84probe - read only: on worlds `cards` and `jump142`, Hunter (142's admin) on 142's Users and Kestrel (149's admin)
// on 149's Users - every heading, every row's words and tag, the markup of the group headings and folds, so card 84's
// and card 80 A's drawings clone the app's own parts. No press but signing in, opening pages and opening folds.
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-84probe.mjs [world]   (via k-run.sh)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, pick, press, sleep, say, heads, foldUnit, TMP } from './k-lib.mjs'
const WN = process.argv[2] || 'cards'
const dump = s => s.page.evaluate(() => {
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const vis = e => e.getBoundingClientRect().height > 1
  const out = { heads: [], rows: [], foldHtml: [], groupsHtml: null, jumps: [] }
  for (const e of document.querySelectorAll('#page-admin h4.adm-sub, #page-admin [data-fold]')) if (vis(e)) out.heads.push({ text: t(e), tag: e.tagName, cls: e.className, fold: e.dataset.fold || null, html: e.outerHTML.slice(0, 600), parent: e.parentElement?.className })
  for (const r of document.querySelectorAll('#page-admin .acc-row[data-person]')) if (vis(r)) {
    const grp = r.closest('[data-unit],[data-group],[data-testid]')
    out.rows.push({ pid: r.dataset.person, cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), sub: t(r.querySelector('.od-ssub, .acc-sub')), tags: [...r.querySelectorAll('.od-po, .acc-tag')].map(t), in: grp ? (grp.dataset.unit || grp.dataset.group || grp.dataset.testid) : null, y: Math.round(r.getBoundingClientRect().top + scrollY) })
  }
  const g = document.querySelector('#page-admin [data-testid="acc-groups"]')
  out.groupsSkeleton = g ? [...g.children].map(c => c.tagName + '.' + c.className + ' [' + (c.dataset.group || c.dataset.unit || '') + '] ' + t(c).slice(0, 80)) : null
  const f = document.querySelector('#page-admin [data-testid="acc-folds"]')
  out.foldsSkeleton = f ? [...f.querySelectorAll(':scope > *, :scope > * > *')].slice(0, 30).map(c => c.tagName + '.' + c.className + ' [' + (c.dataset.unit || c.dataset.fold || '') + '] ' + t(c).slice(0, 60)) : null
  out.jumps = [...document.querySelectorAll('.adm-jump, .od-jump')].filter(vis).map(b => ({ j: b.dataset.jump, t: t(b), cls: b.className, html: b.outerHTML.slice(0, 300) }))
  return out
})
const out = {}
const s = await open(WN, { size: 'desk', clock: new Date() })
try {
  await signIn(s, 'ad2'); await users(s); await sleep(1000)
  for (const num of [149, 150]) { const u = await foldUnit(s, num); if (u) { await press(s, `#page-admin [data-fold="${u}"]`, 900) } }
  out.hunter142 = await dump(s)
  /* the first heading of each kind, whole */
  out.hunterHtml = await s.page.evaluate(() => {
    const g = document.querySelector('#page-admin [data-testid="acc-groups"]')
    const f = document.querySelector('#page-admin [data-testid="acc-folds"]')
    return { groups: g ? g.outerHTML.replace(/(<div class="acc-row[^]*?<\/div>\s*){3,}/g, '').slice(0, 6000) : null, folds: f ? f.outerHTML.slice(0, 5000) : null }
  })
  await signOut(s)
  await signIn(s, 'ad9'); await pick(s, 149).catch(() => {}); await users(s); await sleep(1000)
  out.kestrel149 = await dump(s)
} finally { await done(s) }
await closeAll()
writeFileSync(resolve(TMP, `probe84-${WN}.json`), JSON.stringify(out, null, 1))
say('probe written', resolve(TMP, `probe84-${WN}.json`))
for (const k of ['hunter142', 'kestrel149']) {
  say('==', k, JSON.stringify(out[k].heads.map(h => h.text)))
  for (const r of out[k].rows) if (r.tags.length || /149|150|142/.test(r.in || '')) say('  ', r.in, r.cs, '|', r.sub, '|', JSON.stringify(r.tags))
}
