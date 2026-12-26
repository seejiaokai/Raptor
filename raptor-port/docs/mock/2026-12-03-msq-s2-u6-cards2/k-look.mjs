// k-look - read only: the shape of 142's Users (the groups' tree, the list under Users, the phone's jump row) on the
// worlds `cards` and `world`, with pictures to .tmp - what card 80 A and card 84 A clone. Signing in and opening pages only.
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-look.mjs   (via k-run.sh)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, users, sleep, say, shot, TMP } from './k-lib.mjs'
const tree = s => s.page.evaluate(() => {
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const walk = (e, d) => {
    if (d > 5 || e.classList?.contains('acc-row')) return e.classList?.contains('acc-row') ? 'ROW ' + (e.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() || '') : ''
    const me = e.tagName + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.replace(/\s+/g, '.') : '') + Object.entries(e.dataset || {}).map(([k, v]) => `[${k}=${v}]`).join('')
    const kids = [...e.children].map(c => walk(c, d + 1)).filter(Boolean)
    const rows = kids.filter(k => typeof k === 'string' && k.startsWith('ROW '))
    const rest = kids.filter(k => !(typeof k === 'string' && k.startsWith('ROW ')))
    return { me, text: e.children.length ? undefined : t(e).slice(0, 60), rows: rows.length ? rows.length + ' rows: ' + rows.slice(0, 3).map(r => r.slice(4)).join(',') + (rows.length > 3 ? '…' + rows[rows.length - 1].slice(4) : '') : undefined, kids: rest.length ? rest : undefined }
  }
  const g = document.querySelector('#page-admin [data-testid="acc-groups"]')
  const panel = g?.closest('.adm-panel') || g?.parentElement
  return {
    panel: panel ? walk(panel, 0) : null,
    jumpsHtml: document.querySelector('#page-admin .adm-jumps')?.outerHTML || null,
    odJumpsHtml: document.querySelector('#page-admin .od-jumps')?.outerHTML || null,
    outGrp: document.getElementById('accOutHead')?.closest('.od-grp')?.outerHTML.slice(0, 4000) || null,
    peopleHeadCtx: document.getElementById('accPeopleHead')?.parentElement?.outerHTML.slice(0, 2000) || null,
  }
})
const out = {}
for (const [wn, size] of [['cards', 'desk'], ['world', 'desk'], ['cards', 'phone'], ['world', 'phone']]) {
  const s = await open(wn, { size, clock: new Date() })
  try {
    await signIn(s, 'ad2'); await users(s); await sleep(1000)
    out[wn + '-' + size] = await tree(s)
    if (size === 'desk') {
      await s.page.evaluate(() => document.getElementById('accOutHead')?.scrollIntoView({ block: 'center' })); await sleep(600)
      await shot(s, `../../../.tmp/u6-cards2/look-${wn}-out-d`)
    }
  } finally { await done(s) }
}
await closeAll()
writeFileSync(resolve(TMP, 'look.json'), JSON.stringify(out, null, 1))
say('written', resolve(TMP, 'look.json'))
