// d-s6b v1 (chat 226, walker D) - U22 step 6 again with a read of Ranger's own row (d-s6's read took the first open
// editor on the page, which was Give access's form): the Add form filled, Nova's Give access open with a change, Ranger's
// short row under 142 with None picked; "zzqq"; clear.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, users, hit, vis, sleep, say, J, map, compact, find, clearFind, rowTap, foldTap, lineBtn, pShot, shotEl, row, TMP } from './d-lib.mjs'
import { vals } from './d-ops.mjs'
say('d-s6b v1')
const s = await mk({ state: JSON.parse(readFileSync(resolve(TMP, 'wait.json'), 'utf8')) })
const ranger = () => s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-folds"] .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Ranger'); const ed = r?.querySelector('.acc-edit'); return { drawn: !!r, open: !!ed, line149: ed ? [...ed.querySelectorAll('[aria-label="Access to 149"] button[data-line]')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line : null } })
try {
  await signIn(s, 'kestrel'); await users(s)
  await hit(s, '#accAddOpen', 300); await vis(s, '#accAddCs').first().fill('Walkadd'); await vis(s, '#accAddIni').first().fill('WA')
  await hit(s, '#admWaiting [data-approve]:first-of-type', 400); await vis(s, '#apvIni').first().fill('NQ')
  await foldTap(s, 142); await rowTap(s, 'Ranger', 142); await hit(s, lineBtn(149, 'none'), 300)
  const a = { add: await vals(s, ['accAddCs', 'accAddIni']), give: await vals(s, ['apvCs', 'apvIni']), ranger: await ranger() }
  const p0 = await shotEl(s, 'U22-6b-ranger-before', vis(s, '#page-admin [data-testid="acc-folds"] .acc-row[data-person]').filter({ hasText: /^Ranger/ }).first(), 8)
  await find(s, 'zzqq'); const m = await map(s); const p1 = await pShot(s, 'U22-6b-zzqq', { from: 'bar', maxH: 1200 })
  await clearFind(s)
  const b = { add: await vals(s, ['accAddCs', 'accAddIni']), give: await vals(s, ['apvCs', 'apvIni']), ranger: await ranger() }
  const p2 = await shotEl(s, 'U22-6b-ranger-after', vis(s, '#page-admin [data-testid="acc-folds"] .acc-row[data-person]').filter({ hasText: /^Ranger/ }).first(), 8)
  row('U22.6 Add form, Give access and Ranger\'s held short row, through "zzqq" and the clear', a.ranger.open && a.ranger.line149 === 'none' && J(a) === J(b) ? 'PASS' : 'FAIL', `before ${J(a)}; zzqq ${compact(m)}; after ${J(b)}`, [p0, p1, p2])
  row('U22.6 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
} finally { await done(s); await closeAll() }
