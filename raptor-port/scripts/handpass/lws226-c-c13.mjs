// lws226-c-c13.mjs — walker C, C13: the Leave War's Balances left open (hidden) while Ranger's 09:00–13:00 is changed on the
// Inputs page to 08:00–14:01 and back; back by the top bar's tab and by My leave after more than 2 s; the first frame read at
// once. Saber desktop; then Ranger on the phone (WebKit) on his own leave. Then C12(b) tried: Cutter deleted from Admin → Users.
//   PORT=4226 ATTEMPT=c13-run1 node scripts/handpass/lws226-c-c13.mjs [desktop] [phone] [c12b]
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c13-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, C, T, sleep, note, shot } = X
const ONLY = process.argv.slice(2)
console.log('version: lws226-c-c13 1, port', L.PORT, 'out', L.OUT)
const D = '2026-12-01'
/* the Balances row as drawn right now — no waiting, no scrolling help beyond bringing it into view */
const now = (P, pid) => P.evaluate(p => { const r = document.querySelector(`[data-testid="bal-row-${p}"]`); const tab = document.querySelector('[data-testid="balances-page"]'); return { balancesShown: !!tab && tab.getBoundingClientRect().width > 0, official: r?.querySelector(`[data-testid="bal-LVE-${p}"]`)?.value ?? null, war: r?.querySelector(`[data-testid="bal-war-${p}"]`)?.textContent.trim() ?? null } }, pid)

async function round(S, who, label) {
  const P = S.P
  const goInputs = async () => { await P.evaluate(() => window.go('inputs')); await sleep(800) }
  const out = []
  for (const [to, s, e, want] of [['08:00–14:01', '08:00', '14:01', '19'], ['09:00–13:00', '09:00', '13:00', '19.5']]) {
    const iid = (await P.evaluate(() => window.INPUTS.filter(r => JSON.stringify(r).includes('"bane"') && r.date === 'Dec 1').map(r => String(r.iid))))[0]
    await goInputs()
    const ed = await B.editInput(S, iid, { span: 'custom', start: s, end: e }, `${label}-edit-${s.replace(':', '')}`)
    await sleep(2500)
    /* back by the top bar's tab (desktop) or the menu's (phone) */
    if (S.phone) { await P.evaluate(() => window.go('leavewar')) } else await P.locator('nav >> text=Leave War').first().click().catch(async () => P.evaluate(() => window.go('leavewar')))
    const lveGrid = await P.evaluate(p => document.querySelector(`[data-testid="bal-${p}"] .fb`)?.textContent.trim() ?? null, R)
    const tabAt = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="lw-tab-"]')].filter(e => e.getAttribute('aria-selected') === 'true' || /on|active|sel/.test(e.className)).map(e => e.dataset.testid))
    note(S, `${label} came back on ${JSON.stringify(tabAt)}; LVE beside his name at once ${lveGrid}`)
    if (!(await now(P, R)).balancesShown) { const bt = P.locator(T('lw-tab-balances')); if (S.phone) await bt.tap(); else await bt.click(); await sleep(60) }
    const f0 = await now(P, R)
    const p0 = await shot(S, `${label}-back-${s.replace(':', '')}-first-frame`)
    await sleep(800)
    const f1 = await now(P, R)
    out.push({ to, edit: ed.ok, first: f0, settled: f1, pic: p0 })
    note(S, `${label} ${to}: first frame ${JSON.stringify(f0)} settled ${JSON.stringify(f1)} (want Official ${want}) ${p0}`)
    L.check(S, `C13-${label}-${s}`, f0.balancesShown && f0.official === want && f1.official === want, `${who}: back on Balances after ${to}: first frame ${JSON.stringify(f0)}; settled ${JSON.stringify(f1)}`)
  }
  /* back by My leave after a visit to the Inputs page */
  await goInputs(); await sleep(2500)
  if (S.phone) await P.evaluate(() => window.go('leavewar')); else await P.locator('nav >> text=Leave War').first().click().catch(() => P.evaluate(() => window.go('leavewar')))
  const ml = P.locator(T('my-leave')); if (S.phone) await ml.tap(); else await ml.click(); await sleep(150)
  const pwFirst = await P.evaluate(() => document.querySelector('[data-testid="person-window"]')?.innerText.replace(/\s+/g, ' ').slice(0, 300) ?? null)
  await shot(S, `${label}-myleave-first`)
  note(S, `${label} My leave first frame: ${pwFirst}`)
  await P.keyboard.press('Escape'); await sleep(300)
  const plus = await P.evaluate(() => [...document.querySelectorAll('[data-testid="war-picker"] option')].map(o => o.textContent))
  note(S, `${label} period list options: ${JSON.stringify(plus)}`)
  return { out, pwFirst, plus }
}

if (!ONLY.length || ONLY.includes('desktop')) {
  const S = await L.world('desktop', 'C13d')
  const P = S.P
  await X.prove(S)
  await L.signIn(S)
  await B.setOfficial(S, R, 20)
  await B.file(S, { type: 'LL', person: R, iso: D, span: 'custom', start: '09:00', end: '13:00' })
  await L.toWar(S); await P.locator(T('lw-tab-balances')).click(); await sleep(600)
  note(S, `Balances before: ${JSON.stringify(await now(P, R))}`)
  await round(S, 'Saber', 'd')
  L.check(S, 'C13d-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
if (!ONLY.length || ONLY.includes('phone')) {
  const S = await L.world('phone', 'C13p')
  const P = S.P
  await X.prove(S)
  await L.signIn(S)
  await B.setOfficial(S, R, 20)
  await L.switchUser(S, 'us', 'us')
  await B.file(S, { type: 'LL', iso: D, span: 'custom', start: '09:00', end: '13:00' })
  await L.toWar(S); await P.locator(T('lw-tab-balances')).tap(); await sleep(600)
  note(S, `Ranger's Balances before: ${JSON.stringify(await now(P, R))}`)
  const r = await round(S, 'Ranger (phone)', 'p')
  L.check(S, 'C13p-no-new-period', !r.plus.some(o => /New period/i.test(o)), `Ranger's period list: ${JSON.stringify(r.plus)}`)
  L.check(S, 'C13p-err', S.errs.filter(e => !/storage may be full|IndexedDB|Blob/i.test(e)).length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
if (!ONLY.length || ONLY.includes('c12b')) {
  const S = await L.world('desktop', 'C12b')
  const P = S.P
  await X.prove(S)
  await L.signIn(S)
  const f = await B.file(S, { type: 'LL', person: C, iso: '2026-12-02', span: 'custom', start: '09:00', end: '13:00' })
  await P.evaluate(() => window.go('admin')); await sleep(1200)
  const tabs = await P.evaluate(() => [...document.querySelectorAll('button, [role=tab], a')].filter(e => e.getBoundingClientRect().width && /^Users$|Users/.test(e.textContent.trim()) && e.textContent.trim().length < 20).map(e => e.textContent.trim()))
  note(S, `admin page: users controls ${JSON.stringify(tabs)}; heading ${await P.evaluate(() => document.querySelector('h1, h2')?.textContent)}`)
  if (tabs.length) { await P.locator('button:visible, [role=tab]:visible', { hasText: /^Users$/ }).first().click().catch(() => {}); await sleep(900) }
  const row = await P.evaluate(() => { const e = [...document.querySelectorAll('tr, li, [data-pid], .user-row')].filter(e => e.getBoundingClientRect().width && /Cutter/.test(e.innerText) && e.innerText.length < 400)[0]; return e ? { text: e.innerText.replace(/\s+/g, ' ').slice(0, 300), btns: [...e.querySelectorAll('button')].map(b => (b.dataset.testid || b.id || '') + '=' + (b.textContent.trim() || b.getAttribute('aria-label'))) } : null })
  await shot(S, 'c12b-admin-users')
  note(S, `Cutter's row: ${JSON.stringify(row)}`)
  L.check(S, 'C12b', false, `NOT WALKED by script — the Delete route needs the host's recipe: ${JSON.stringify(row)} (filed ${f.made.length})`)
  await L.done(S)
}
L.summary()
