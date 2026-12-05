// e-02 v1 - walker E, a lead from E1 (S3, F45, A15): 142's count reads 59 on Admin → Squadrons and on 149's "▸ 142"
// while 142's own page shows People · 59 AND Outgoing · 1 (Cinch, 4 Jan, ahead). Read every place 142's count stands, in
// the world as copied (`cards`) and after Harrier (`harrier`): 142's own page (rows counted), the fold "▸ 142" on 149's
// and 150's pages (opened, parts read), Admin → Squadrons, the Users jumps.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, adminCat, sleep, say, shot, sgToday, openFold, foldRead, ownRead, heads, lit, pick, rest, TMP } from './e-lib.mjs'
say('e-02 v1')
const facts = {}
for (const w of ['cards']) {
  const s = await open(w)
  try {
    await signIn(s, 'ad'); await users(s); await sleep(800)
    facts[w + ':142own'] = { heads: await heads(s), lit: await lit(s), own: await ownRead(s) }
    facts[w + ':142own'].names = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].map(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() + '|' + (r.querySelector('.acc-sub')?.textContent || '').replace(/\s+/g, ' ')))
    await pick(s, 149); await rest(s)
    const u = await openFold(s, 142)
    facts[w + ':142fold-on149'] = await foldRead(s, u)
    if (facts[w + ':142fold-on149']) { const f = facts[w + ':142fold-on149']; facts[w + ':142fold-on149'] = { button: f.button, parts: (f.parts || []).map(p => ({ head: p.head, n: p.rows.length, rows: p.rows.length < 5 ? p.rows : undefined })), flatN: f.flat?.length } }
    await s.page.evaluate(u => document.querySelector(`#page-admin [data-fold="${u}"]`).scrollIntoView({ block: 'start' }), u); await s.page.evaluate(() => window.scrollBy(0, -140)); await rest(s)
    await shot(s, 'E1-5-fold142-on149-saber')
    await adminCat(s, 'Squadrons'); await sleep(600)
    facts[w + ':squadrons'] = (await s.page.locator('#page-admin').innerText()).split('\n').filter(x => /people|person/.test(x))
    facts.errs = s.errs
  } finally { await done(s) }
}
await closeAll()
writeFileSync(resolve(TMP, 'e-02.json'), JSON.stringify(facts, null, 1))
say(JSON.stringify(facts, null, 1))
