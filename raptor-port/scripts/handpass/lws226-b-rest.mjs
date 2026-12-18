// lws226-b-rest.mjs — walker B, scenarios B9 (set hours that are not leave), B10 (every kind of leave, OIL taken), B11 (one
// day holding five entries: lists measured, words read), B12 (every kind of row), and the Away-line figure checked against
// every other place for a set-hours leave wholly in one half (08:00–12:00) — on the desktop as Saber.
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-rest.mjs <part…>   parts: b9 b10 b11 b12 agree
import path from 'node:path'
const PARTS = process.argv.slice(2)
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'rest-' + PARTS.join('-')}`)
const B = await import('./lws226-b-lib.mjs')
const { L, T, sleep, note, shot } = B
console.log('version: lws226-b-rest 1, port', L.PORT, 'parts', PARTS.join(','), 'out', L.OUT)
const S = await L.world('desktop', `B-${PARTS.join('')}`)
const P = S.P
const n = v => parseFloat(String(v ?? '').replace('−', '-'))
await L.proveBundle(S)
await L.signIn(S)
const R = 'bane'

async function formControls() {
  return P.evaluate(() => [...document.querySelectorAll('[data-testid="win-inputedit"] select, [data-testid="win-inputedit"] input, [data-testid="win-inputedit"] button')].filter(e => e.getBoundingClientRect().width > 1).map(e => `${e.tagName}#${e.id}[${e.dataset.testid || e.dataset.span || ''}] "${(e.tagName === 'SELECT' ? [...e.options].map(o => o.value).join('/') : e.textContent || e.value || '').trim().slice(0, 60)}"`))
}

/* ---------- B9: set hours that are not leave ---------- */
if (PARTS.includes('b9')) {
  /* what the form offers for an Other (Unavailable / Ground Programme) */
  await P.evaluate(() => window.go('inputs')); await sleep(700)
  await P.locator('#inListBtn').click(); await sleep(200)
  await P.locator('#inNew').click(); await P.waitForSelector('#inpEditSave')
  await P.selectOption('#inpEditType', 'Other'); await sleep(300)
  note(S, `form for Other: ${JSON.stringify(await formControls())}`)
  await shot(S, 'b9-form-other')
  await P.locator('#inpEditCancel').click(); await sleep(300)
  const cases = [
    { id: 'b9-Other-1000-1400', pid: 'taipan', iso: '2026-12-02', type: 'Other', start: '10:00', end: '14:00' },
    { id: 'b9-Attach-1300-1930', pid: 'beams', iso: '2026-12-03', type: 'Attach', start: '13:00', end: '19:30' },
    { id: 'b9-Training-1000-1400', pid: 'boosh', iso: '2026-12-04', type: 'Training', start: '10:00', end: '14:00' },
    { id: 'b9-CSE-allday', pid: 'split', iso: '2026-12-07', type: 'CSE', span: 'all' },
    { id: 'b9-OD-allday', pid: 'prowler', iso: '2026-12-08', type: 'OD', span: 'all' },
  ]
  for (const c of cases) {
    try {
      // eslint-disable-next-line react-doctor/async-await-in-loop -- one after another
      const r = await B.kase(S, { ...c, span: c.span ?? 'custom', form: true })
      note(S, B.fmt(r))
      const av = r.delta.availp ?? r.delta.availw
      L.check(S, c.id, r.filed.length === 1 && (r.shape === 'WHOLE' || r.shape === 'EMPTY') && (av === -1 || av === undefined), `${c.type} ${c.start ?? 'all day'}–${c.end ?? ''}: cell ${r.shape} "${r.cellText}", Available Δ ${av}, LVE Δ ${r.delta.lve}, Away "${(r.away || '').split('⟨')[0]}" — EXPECTED whole box, out the whole day (Attach / Other / Training touching both halves)`)
    } catch (e) { L.check(S, `${c.id}-crash`, false, String(e).slice(0, 300)); await L.toWar(S).catch(() => {}) }
  }
}

/* ---------- B10: every kind of leave, OIL taken ---------- */
if (PARTS.includes('b10')) {
  const oils = await (async () => { await L.toWar(S); await P.locator(T('lw-tab-balances')).click(); await sleep(500); return P.evaluate(() => [...document.querySelectorAll('[data-testid^="bal-oil-"]')].map(b => b.dataset.testid.slice(8) + '=' + b.textContent.trim())) })()
  note(S, `OIL on Balances: ${JSON.stringify(oils)}`)
  const b0 = await B.balRow(S, R, 'b10-start')
  note(S, `Ranger at the start: ${JSON.stringify(b0.bal)}`)
  const kinds = [['OL', '2026-12-02', '09:00', '13:00', 0.5, 'bal-LVE'], ['CCL', '2026-12-03', '09:00', '13:00', 0.5, 'bal-CCL'], ['FCL', '2026-12-04', '09:00', '13:00', 0.5, 'bal-FCL'],
    ['PL', '2026-12-07', '09:00', '13:00', 0.5, 'bal-PL'], ['EL', '2026-12-08', '09:00', '13:00', 0.5, 'bal-EL'], ['CL', '2026-12-09', '09:00', '13:00', 0.5, 'bal-CL'],
    ['OIL', '2026-12-10', '09:00', '13:00', 0.5, 'bal-oil'], ['OL', '2026-12-14', '07:00', '13:01', 1, 'bal-LVE'], ['CCL', '2026-12-15', '07:00', '13:01', 1, 'bal-CCL']]
  for (const [k, iso, s, e, cnt, fig] of kinds) {
    try {
      const a = (await B.balRow(S, R)).bal
      // eslint-disable-next-line react-doctor/async-await-in-loop -- one after another
      const r = await B.kase(S, { id: `b10-${k}-${s.replace(':', '')}-${e.replace(':', '')}`, pid: R, iso, type: k, start: s, end: e })
      note(S, B.fmt(r))
      const bl = await B.balRow(S, R, `b10-${k}-${s.replace(':', '')}`)
      const b = bl.bal
      const moved = Object.keys(b).filter(x => x.startsWith('bal-') && a[x] !== b[x]).map(x => `${x} ${a[x]}→${b[x]}`)
      const own = fig === 'bal-oil' ? +(n(b[fig]) - n(a[fig])).toFixed(2) : +(n(b[fig]) - n(a[fig])).toFixed(2)
      const pend = fig.startsWith('bal-') && fig !== 'bal-LVE' && fig !== 'bal-oil' ? `pending/war of ${k}: ${b['bal-opd-' + k] ?? '-'}` : ''
      L.check(S, `b10-${k}-${cnt}`, r.filed.length === 1 && own === -cnt && (fig === 'bal-LVE' ? true : !moved.some(m => m.startsWith('bal-LVE '))), `${k} ${s}–${e}: ${fig} moved ${own} (expected −${cnt}); every figure that moved: ${moved.join(', ') || 'none'}; ${pend}; cell ${r.shape} "${r.cellText}" ${JSON.stringify((r.boxes || []).map(x => x.bg))}; Away "${(r.away || '').split('⟨')[0]}"`)
      if (k === 'OIL') {
        const pw = await B.personWin(S, R, 'b10-OIL-person')
        note(S, `person window after OIL: ${pw?.text}`)
        /* the OIL tracker from the OIL figure */
        await L.toWar(S); await P.locator(T('lw-tab-balances')).click(); await sleep(400)
        await P.locator(T(`bal-oil-${R}`)).click(); await sleep(800)
        const ot = await P.evaluate(() => [...document.querySelectorAll('[role="dialog"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.testid || '') + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 700)))
        await shot(S, 'b10-OIL-tracker')
        note(S, `OIL tracker: ${JSON.stringify(ot)}`)
        await P.keyboard.press('Escape'); await sleep(300)
      }
    } catch (e) { L.check(S, `b10-${k}-crash`, false, String(e).slice(0, 300)); await L.toWar(S).catch(() => {}) }
  }
}

/* ---------- B11: one day, five entries; lists measured; words read ---------- */
if (PARTS.includes('b11')) {
  const D = '2026-12-21'
  const fl = [
    { id: 'b11-cutter-wholeLL', pid: 'psy', iso: D, span: 'all' },
    { id: 'b11-ranger-0900-1300', pid: R, iso: D, start: '09:00', end: '13:00' },
    { id: 'b11-hex-PMpreset', pid: 'rocky', iso: D, span: 'pm' },
    { id: 'b11-glass-OML-allday', pid: 'glass', iso: D, type: 'OML', span: 'all' },
  ]
  for (const c of fl) { const r = await B.kase(S, { ...c, span: c.span ?? 'custom', day: false }); note(S, B.fmt(r)) }
  /* the pending AM bid by another man: the admin's bid window with Auto-approve switched off */
  const who = 'freak'
  await B.toCell(S, who, D)
  await P.locator(T(`cell-${who}-${D}`)).click(); await sleep(700)
  const aa = await P.evaluate(() => { const w = document.querySelector('[data-testid="bid-picker"]'); if (!w) return null; return [...w.querySelectorAll('button, label, input')].filter(e => e.getBoundingClientRect().width > 1 && /auto/i.test(e.textContent + (e.getAttribute('aria-label') || '') + (e.title || ''))).map(e => (e.dataset.testid || e.tagName) + ':' + e.textContent.trim() + ':' + (e.getAttribute('aria-pressed') ?? e.checked ?? '')) })
  note(S, `bid window's Auto-approve controls: ${JSON.stringify(aa)}`)
  await shot(S, 'b11-bid-window-auto')
  const auto = P.locator(`${T('bid-picker')} button`, { hasText: /auto/i }).first()
  if (await auto.count()) { await auto.click(); await sleep(400) }
  await shot(S, 'b11-bid-window-auto-pressed')
  note(S, `after pressing Auto-approve: ${await P.evaluate(() => document.querySelector('[data-testid="bid-picker"]')?.innerText.replace(/\s+/g, ' ').slice(0, 300))}`)
  await P.locator(`${T('bid-picker')} .bp-dur button`, { hasText: /^AM/ }).first().click(); await sleep(300)
  await P.locator(`${T('bid-picker')} ${T('bid-LL')}`).first().click(); await sleep(700)
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { note(S, 'bid window still open: ' + await P.evaluate(() => document.querySelector('[data-testid="bid-picker"]')?.innerText.replace(/\s+/g, ' ').slice(0, 300))); await P.locator(`${T('bid-picker')} ${T('bid-LL')}`).first().click(); await sleep(700) }
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(300) }
  const fc = await B.readCell(P, who, D)
  note(S, `${who}'s AM bid on ${D}: cell ${JSON.stringify(fc)}`)
  /* the day panel */
  const dp = await B.dayPanel(S, D, 'b11-daypanel', [])
  note(S, `B11 day panel: ${JSON.stringify(dp)}`)
  await B.shotCell(S, R, D, 'b11-grid')
  /* Approvals: its lines, the figures' right edges measured */
  await P.locator(T('lw-tab-approvals')).click(); await sleep(800)
  const ap = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-line-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => {
    const kids = [...e.querySelectorAll('*')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1 && k.textContent.trim())
    const figs = kids.filter(k => /^[−-]?\d+(\.\d)?$|^½$|^\.5$/.test(k.textContent.trim())).map(k => { const r = k.getBoundingClientRect(); return k.textContent.trim() + '@L' + Math.round(r.left) + 'R' + Math.round(r.right) + (k.className ? '.' + String(k.className).split(' ')[0] : '') })
    return e.dataset.testid.slice(10) + ' :: ' + kids.map(k => k.textContent.trim()).join(' · ') + ' :: figs ' + figs.join(' ')
  }))
  const head = await P.evaluate(() => [...document.querySelectorAll('.appr-head *, [data-testid="appr-head"] *, .appr-cols *')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1).map(k => { const r = k.getBoundingClientRect(); return k.textContent.trim() + '@L' + Math.round(r.left) + 'R' + Math.round(r.right) }))
  await P.evaluate(() => document.querySelector('[data-testid="appr-line-freak"]')?.scrollIntoView({ block: 'center' })); await sleep(300)
  await shot(S, 'b11-approvals')
  note(S, `Approvals heading: ${JSON.stringify(head)}`)
  for (const a of ap) note(S, `  Approvals line ${a}`)
  /* Ranger's person window lines */
  const pw = await B.personWin(S, R, 'b11-ranger-person')
  note(S, `Ranger's person window lines: ${JSON.stringify(pw?.lines)}`)
  const pwf = await B.personWin(S, who, 'b11-freak-person')
  note(S, `${who}'s person window lines: ${JSON.stringify(pwf?.lines)}`)
  /* the day's list: the cell tapped (admin) — Ranger's cell */
  await B.toCell(S, R, D)
  await P.locator(T(`cell-${R}-${D}`)).click(); await sleep(800)
  const dl = await P.evaluate(() => [...document.querySelectorAll('[role="dialog"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.testid || e.className) + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 500)))
  await shot(S, 'b11-ranger-cell-tapped')
  note(S, `Ranger's cell tapped (admin): ${JSON.stringify(dl)}`)
  await P.keyboard.press('Escape'); await sleep(300)
}

/* ---------- B12: every kind of row ---------- */
if (PARTS.includes('b12')) {
  const D = '2026-12-22'
  /* a SANS man: posted to SANS from 2 Dec through the bid window's ⋯ → Post out, then "+ SANS" on */
  const sansMan = 'xray', outMan = 'sufa'
  async function postOut(pid, iso, sans, label) {
    await B.toCell(S, pid, iso)
    await P.locator(T(`cell-${pid}-${iso}`)).click(); await sleep(700)
    await P.locator('[data-testid="bid-more"]:visible').click(); await sleep(400)
    await P.locator('[data-testid="bid-postout"]:visible').click(); await sleep(600)
    const sheet = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="po-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + ':' + e.textContent.trim().slice(0, 60)))
    note(S, `post-out sheet for ${pid}: ${JSON.stringify(sheet)}`)
    if (sans) await P.locator('[data-testid="po-sans"]:visible').click().catch(e => note(S, 'no po-sans ' + e))
    await sleep(300)
    await shot(S, `${label}-postout-sheet`)
    await P.locator('[data-testid="po-confirm"]:visible').click(); await sleep(1000)
    return P.evaluate(id => JSON.stringify(window.PEOPLE[id]).slice(0, 300), pid)
  }
  note(S, `SANS posting: ${await postOut(sansMan, '2026-12-02', true, 'b12-sans').catch(e => 'FAILED ' + e)}`)
  note(S, `posting out later this month: ${await postOut(outMan, '2026-12-28', false, 'b12-out').catch(e => 'FAILED ' + e)}`)
  /* "+ SANS" on in the war's settings */
  await B.grid(S)
  await P.locator(T('settings-open')).first().click(); await P.waitForSelector(T('settings-sheet')); await sleep(400)
  if (!(await P.locator(T('grow-SANS')).count())) await P.locator(T('gadd-SANS')).first().click().catch(e => note(S, 'no gadd-SANS ' + e))
  await sleep(500); await shot(S, 'b12-settings-sans')
  await P.locator(T('settings-close')).first().click().catch(() => {}); await sleep(400)
  if (await P.locator(T('settings-sheet')).count()) { await P.locator(T('settings-close')).first().click().catch(() => {}); await sleep(400) }
  note(S, `SANS group row drawn: ${await P.locator('tr[data-testid="group-SANS"]').count()}`)
  const sansNeed = async () => { await P.evaluate(() => window.go('inputs')); await sleep(600); await P.locator('#inCalBtn').click(); await sleep(300); if ((await P.locator('#inSansMode').getAttribute('aria-pressed')) !== 'true') await P.locator('#inSansMode').click(); await sleep(500); const r = await P.evaluate(d => document.querySelector(`[data-icday="${d}"]`)?.getAttribute('aria-label'), D); await P.locator('#inMemberMode').click(); await sleep(300); return r }
  const rows = [['pilot', R], ['WSO', 'psy'], ['SANS man', sansMan], ['ground man', 'torque'], ['posted out on 28 Dec', outMan]]
  for (const [what, pid] of rows) {
    try {
      const sn0 = what === 'SANS man' ? await sansNeed() : null
      // eslint-disable-next-line react-doctor/async-await-in-loop -- one after another
      const r = await B.kase(S, { id: `b12-${what.replace(/\W/g, '')}`, pid, iso: D, start: '09:00', end: '13:00' })
      note(S, B.fmt(r))
      const man = await B.manning(S, D)
      const sn1 = what === 'SANS man' ? await sansNeed() : null
      if (sn0) note(S, `SANS calendar 22 Dec: before "${sn0}" → after "${sn1}"`)
      await B.toCell(S, pid, D); await sleep(200)
      await B.shotCell(S, pid, D, `b12-${what.replace(/\W/g, '')}-row`)
      L.check(S, `b12-${what}`, r.filed.length === 1 && r.shape.startsWith('TOP') && (r.delta.lve === -0.5 || isNaN(r.delta.lve)), `${what} (${pid}): cell ${r.shape} "${r.cellText}" ${JSON.stringify(r.boxes?.map(b => b.t + '@' + b.top + '/' + b.h))}; LVE Δ ${r.delta.lve}; figures moved ${JSON.stringify(r.delta)}; Manning ${JSON.stringify(man)}; cell class "${r.post.cell?.cls}"`)
    } catch (e) { L.check(S, `b12-${what}-crash`, false, String(e).slice(0, 300)); await L.toWar(S).catch(() => {}) }
  }
}

/* ---------- the Away line's figure against every place, for a leave wholly in one half (Ranger 08:00–12:00) ---------- */
if (PARTS.includes('agree')) {
  for (const [iso, s, e] of [['2026-12-02', '08:00', '12:00'], ['2026-12-03', '18:00', '23:59'], ['2026-12-04', '09:00', '13:00']]) {
    const a = await B.balRow(S, R)
    const r = await B.kase(S, { id: `agree-${s.replace(':', '')}-${e.replace(':', '')}`, pid: R, iso, start: s, end: e })
    note(S, B.fmt(r))
    const b = await B.balRow(S, R, `agree-${s.replace(':', '')}`)
    const pw = await B.personWin(S, R, `agree-${s.replace(':', '')}-person`)
    const line = (pw?.lines || []).find(l => l.includes(String(+iso.slice(8)) + ' Dec'))
    const away = (r.away || '').split('⟨')[0]
    const awayN = (away.match(/· (\d+(?:\.5)?) ·/) || [])[1]
    L.check(S, `agree-${s}-${e}`, awayN === '0.5' && /0\.5/.test(line || '') && r.delta.lve === -0.5, `${s}–${e} on ${iso}: Away line "${away}" (figure ${awayN}); person window line "${line}"; LVE Δ ${r.delta.lve}; Official ${a.bal['bal-LVE']} → ${b.bal['bal-LVE']}; Days taken LL ${a.taken['bal-taken-LL']} → ${b.taken['bal-taken-LL']}; cell ${r.shape}`)
  }
}

L.check(S, `B-${PARTS.join('')}-err`, S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
