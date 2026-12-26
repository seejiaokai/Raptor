// rd-probe v1 - reads the page (no change): CAT options of the add form, the CATs every live man holds per page,
// the Admin categories, and the markup of a short row's line. Signed in as Saber.
import * as L from './rd-lib.mjs'
import * as H from './rd-help.mjs'
const { say, J } = L
const s = await H.fresh('saber')
const P = s.page
const cats = async () => P.evaluate(() => {
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const out = {}
  for (const r of document.querySelectorAll('#page-admin .acc-row[data-person]')) {
    const m = t(r).match(/CAT (\S+)/); const k = m ? m[1] : '(none)'
    const where = r.closest('[data-testid="acc-folds"]') ? 'fold ' + (r.closest('.acc-list')?.dataset.unit || '') : r.closest('#accArchList') ? 'archived' : 'people'
    out[where + ':' + k] = (out[where + ':' + k] || 0) + 1
  }
  return out
})
for (const n of ['142', '149', '150']) {
  await H.users(s, n)
  for (const f of ['142', '149', '150']) { if (f !== n) await H.pressFold(s, f).catch(() => {}) }
  say(n, 'CAT counts', J(await cats()))
  await H.openFilter(s); say(n, 'filter', J((await H.filterNow(s)).groups)); await H.closeFilterBtn(s)
}
await L.hit(s, '#accAddOpen', 600)
say('add CAT options', J(await P.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value + '=' + o.text))))
await L.hit(s, '#accAddCancel', 300)
say('admin cats', J(await P.evaluate(() => { document.querySelector('.adm-back')?.click(); return null })))
await P.waitForTimeout(500)
say('admin cats', J(await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))))
await H.users(s, '149'); await H.pressFold(s, '142')
say('short row html', await P.evaluate(() => { const r = [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row')].find(x => /Hunter/.test(x.textContent)); return r ? r.outerHTML.slice(0, 1500) : null }))
await s.ctx.close(); await L.closeAll()
