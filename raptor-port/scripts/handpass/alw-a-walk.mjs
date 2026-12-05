/* [AL-LOOK] FULL walk — walker A (Group 1: faces and versions), desktop 1536×864 Chromium unless a section says otherwise.
   Each section opens a fresh browser on the saved staging week (alw-a-stage.mjs, port 4839) and makes every further state
   through the app's own controls. ONLY=<section,section> runs some. Settings: ALW_URL ALW_OUT ALW_TAG ALW_STATE ALW_RES.
   Run from raptor-port/: node scripts/handpass/alw-a-walk.mjs */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
L.log('alw-a-walk v1', L.URL_)
const STATE = process.env.ALW_STATE
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const want = s => !ONLY.length || ONLY.includes(s)
const SZ = process.env.SZ || 'D'
const allErrs = []

/* Monday's ruled reading on the live working copy (Edit Schedule, the working board, View-only's working draft) */
const MON_WEEK = {
  'ff:0.0.0.to': 'old1', 'fr:0.0.0.0': 'old1', 'fr:0.0.1.0': 'old1', 'ff:0.0.1.to': 'old2', 'dr:0.0.0.str': 'old2',
  'ff:0.1.0.to': 'new3', 'dr:0.1.0.str': 'new3', 'ff:0.1.1.to': 'wait4', 'ap:0.0.str': 'wait4', 'ap:0.2.str': 'wait4', 'fr:0.1.1.1': 'wait4',
  'a:0.1.1': 'old1', 'a:0.3.1': 'old2', 'a:0.4.1': 'new3', 'a:0.5.1': 'wait4', 'gone:0.0.0.1.w': 'old1',
  'gone:d:0.0.2.+': 'old1', 'gone:s:0.oft.3.+': 'old1', 'gone:d:0.1.2.+': 'wait4', 'air:0|0': 'old1', 'air:0|1': 'wait4', 'inp': 'wait4',
}
const KEY_LIVE = [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'new'], ['AL4 waiting', 'wait']]
const strip = (exp, drop) => Object.fromEntries(Object.entries(exp).filter(([k, v]) => !drop(k, v)))

async function face(p, id, root, exp, key, picName, extra = false) {
  const ms = await A.rd(p, root)
  const j = A.judgeAll(ms, exp, extra)
  const kl = await L.keyLine(p, root)
  const jk = A.judgeKey(kl, key)
  const pn = await L.pic(p, picName, root, 0)
  L.check(id + '-marks', j.ok, `${root} marks as ruled (${Object.keys(exp).length} named)`, j.ok ? j.good.length + ' good' : j.bad, pn)
  L.check(id + '-key', jk.ok, `${root} key line`, jk.why, pn)
  if (!j.ok) L.log('   all drawn:', JSON.stringify(ms))
  return { ms, kl, pn }
}
async function open(size = SZ, user = ['ad', 'a']) {
  const w = await L.world(size, STATE); await L.signIn(w.p, ...user)
  const st = await L.dayState(w.p, 0)
  L.check('fixture', JSON.stringify(st.als) === '[1,2,3]', 'the saved staging world reopened: Monday at AL3', st)
  return w
}
async function close(w) { allErrs.push(...w.p.errs); if (w.p.errs.length) L.log('page errors:', w.p.errs); await w.b.close() }
const boardRoot = '#schedBoard'
const sbKey = (k) => k.replace(/^gone:0\.0\.0\.1\.w$/, 'gone:0.0.0.1.w').replace(/^gone:s:0\.oft\.3\.\+$/, 'gone:s:0.oft.3.p')

/* ---------- W1: A3 + A02 + D3 + A13 — older, newest and waiting together; each day its own track ---------- */
if (want('W1')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 0)
  await face(p, 'W1-mon-week', L.daySel(0), MON_WEEK, KEY_LIVE, `W1-${SZ}-mon-week`)
  /* Tuesday at AL1, Wednesday Original, Thursday draft */
  await L.weekDay(p, 1)
  const tue = await A.rd(p, L.daySel(1)); L.log('Tue drawn', JSON.stringify(tue))
  const tueMan = Object.keys(tue).find(k => /^a:1\.0\./.test(k))
  await face(p, 'W1-tue-week', L.daySel(1), { 'ff:1.0.0.to': 'new1', [tueMan || 'a:1.0.?']: 'new1' }, [['AL1', 'new']], `W1-${SZ}-tue-week`)
  await L.weekDay(p, 2); await face(p, 'W1-wed-week', L.daySel(2), {}, null, `W1-${SZ}-wed-week`)
  await L.weekDay(p, 3); await face(p, 'W1-thu-week', L.daySel(3), {}, null, `W1-${SZ}-thu-week`)
  /* the whole week in one picture (Mon at AL3, Tue AL1, Wed Original side by side) */
  await L.weekDay(p, 0); await L.pic(p, `W1-${SZ}-week-three-keys`)
  /* the board, Monday, the same reading */
  await L.openBoard(p, 0)
  const bexp = Object.fromEntries(Object.entries(MON_WEEK).map(([k, v]) => [sbKey(k), v]))
  await face(p, 'W1-mon-board', boardRoot, bexp, KEY_LIVE, `W1-${SZ}-mon-board`, true)
  /* A02: edit an AL3 place again (wave 2 VL take-off 19:55 → 20:00), unpublished: its mark becomes the waiting one only */
  await L.closeBoard(p); await L.weekDay(p, 0)
  await L.typeKey(p, 'ff:0.1.0.to', '2000')
  let ms = await A.rd(p, L.daySel(0))
  L.check('W1-A02-reedit', A.judge(ms['ff:0.1.0.to'], 'wait4').ok, 'an AL3 time edited again shows only the waiting mark', ms['ff:0.1.0.to'], await L.pic(p, `W1-${SZ}-reedit-al3`, `${L.daySel(0)} [data-txt="ff:0.1.0.to"]`, 60))
  const k1 = await L.keyLine(p, L.daySel(0))
  L.check('W1-A02-key-still-al3', A.judgeKey(k1, KEY_LIVE).ok, 'AL3 keeps its solid line on the key while something waits', A.judgeKey(k1, KEY_LIVE).why)
  /* A5 + A11 (typed back): 20:00 → 19:55 gives back AL3's solid mint */
  const pend0 = (await L.dayState(p, 0)).pend
  await L.typeKey(p, 'ff:0.1.0.to', '1955')
  ms = await A.rd(p, L.daySel(0))
  L.check('W1-A11-typed-back', A.judge(ms['ff:0.1.0.to'], 'new3').ok, 'typed back to the issued value: AL3 solid mint again', ms['ff:0.1.0.to'], await L.pic(p, `W1-${SZ}-typed-back`, `${L.daySel(0)} [data-txt="ff:0.1.0.to"]`, 60))
  L.log('pending before / after typing back', pend0, (await L.dayState(p, 0)).pend)
  /* the board after the round trip */
  await L.openBoard(p, 0)
  ms = await A.rd(p, boardRoot)
  L.check('W1-A11-board', A.judge(ms['ff:0.1.0.to'] || ms[Object.keys(ms).find(k => /0\.1\.0.*to/.test(k))], 'new3').ok, 'the board after typing back: AL3 solid', Object.fromEntries(Object.entries(ms).filter(([k]) => /0\.1\.0/.test(k))))
  await close(w)
}

/* ---------- W3: A6 + A03 + A04 — the issued face never shows what waits; the working draft does ---------- */
if (want('W3')) {
  const w = await open(); const p = w.p
  /* A03: visit Edit Schedule and the board first */
  await L.weekDay(p, 0); await L.openBoard(p, 0); await L.closeBoard(p)
  await L.go(p, 'viewsched')
  const sel = `#vWeek select[data-vwork="0"]`
  const vroot = '#vWeek section.day[data-day="0"]'
  L.log('picker options', await p.evaluate(s => { const e = document.querySelector(s); return e ? [...e.options].map(o => o.value + ':' + o.textContent.trim()) + ' value=' + e.value : null }, sel))
  async function issued(tag) {
    const ms = await A.rd(p, vroot)
    const waits = Object.entries(ms).filter(([, m]) => /^wait/.test(m.st))
    const hollow = Object.entries(ms).filter(([, m]) => m.after && m.after.bd === 'dotted')
    const dotted = Object.entries(ms).filter(([, m]) => /dotted/.test(m.deco))
    const kl = await L.keyLine(p, vroot)
    /* the issued values by the boxes the waiting changes touched: SODB start 07:45 (not 07:50), FLIGHT SAFETY 08:40 marked AL3 (not 08:45) */
    const vals = await p.evaluate(r => { const d = document.querySelector(r); if (!d) return null; const t = [...d.querySelectorAll('*')].filter(e => e.children.length === 0).map(e => e.textContent.trim()); return [t.includes('07:45'), t.includes('07:50'), t.includes('08:40'), t.includes('08:45')].join('/') }, vroot)
    const pn = await L.pic(p, `W3-${SZ}-${tag}`, vroot, 0)
    L.check(`W3-${tag}-nowait`, waits.length === 0 && hollow.length === 0 && dotted.length === 0, 'issued face: no waiting state, no hollow number, no dotted line', { waits: waits.map(x => x[0]), hollow: hollow.map(x => x[0]), dotted: dotted.map(x => x[0]) }, pn)
    L.check(`W3-${tag}-key`, A.judgeKey(kl, [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'new']]).ok, 'issued face key: AL1 AL2 AL3, AL3 solid, no waiting', A.judgeKey(kl, [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'new']]).why, pn)
    const sts = Object.entries(ms).map(([k, m]) => k + '=' + m.st)
    const new3 = Object.values(ms).filter(m => m.st === 'new3'), olds = Object.values(ms).filter(m => /^old/.test(m.st))
    const bad = [...new3.map(m => A.judge(m, 'new3')), ...olds.map(m => A.judge(m, m.st))].filter(j => !j.ok)
    L.check(`W3-${tag}-al3`, new3.length >= 4 && bad.length === 0, 'issued face: AL3 changes solid mint (4: two times, a puck, ...), older colour only / dots', { n3: new3.length, olds: olds.length, bad, sts })
    L.check(`W3-${tag}-values`, vals === 'true/false/true/false', 'issued face shows the issued values (SODB 07:45, FLIGHT SAFETY 08:40), not the waiting ones (07:50, 08:45)', vals)
    return ms
  }
  async function working(tag) {
    const ms = await A.rd(p, vroot)
    const kl = await L.keyLine(p, vroot)
    const pn = await L.pic(p, `W3-${SZ}-${tag}`, vroot, 0)
    const w4 = Object.entries(ms).filter(([, m]) => m.st === 'wait4')
    const bad = w4.map(([k, m]) => [k, A.judge(m, 'wait4')]).filter(([, j]) => !j.ok)
    L.check(`W3-${tag}-wait`, w4.length >= 8 && bad.length === 0, 'working draft: the waiting changes dotted lilac / hollow 4 as on Edit Schedule (times, puck, emptied desk, deleted remark, Traffic, request)', { n: w4.length, keys: w4.map(x => x[0]), bad }, pn)
    L.check(`W3-${tag}-key`, A.judgeKey(kl, KEY_LIVE).ok, 'working draft key ends "AL4 waiting"', A.judgeKey(kl, KEY_LIVE).why, pn)
    const edit = await p.evaluate(r => document.querySelectorAll(r + ' [contenteditable=true], ' + r + ' input:not([type=hidden]), ' + r + ' textarea').length, vroot)
    L.check(`W3-${tag}-readonly`, edit === 0, 'working draft is not editable', edit)
    return ms
  }
  const v0 = await p.evaluate(s => document.querySelector(s) && document.querySelector(s).value, sel)
  L.log('View-only opens on', v0)
  await issued('issued-1')
  await p.selectOption(sel, 'working'); await L.wait(p, 700); await working('working-1')
  await p.selectOption(sel, 'issued'); await L.wait(p, 700); await issued('issued-2')
  await p.selectOption(sel, 'working'); await L.wait(p, 700); await working('working-2')
  await p.selectOption(sel, 'issued'); await L.wait(p, 700)
  /* away and back without publishing (A03) */
  await L.go(p, 'inputs'); await L.wait(p, 2200); await L.go(p, 'viewsched'); await issued('issued-after-away')
  /* the member */
  await A.as(p, 'us', 'us'); await L.go(p, 'viewsched').catch(() => {})
  L.log('member page', await p.evaluate(() => window.CURPAGE))
  await issued('member-issued')
  /* the issued / working picker is offered to every viewer by his 15 Aug 26 rule (ui-contracts); what its working draft shows a member is a reading */
  if (await p.locator(sel).filter({ visible: true }).count()) {
    await p.selectOption(sel, 'working'); await L.wait(p, 700)
    const mw = await A.rd(p, vroot); const kw = await L.keyLine(p, vroot)
    L.check('W3-member-working', 'READING', 'a member who picks "Working draft — not issued" sees the waiting marks and "AL4 waiting" on the key', { waits: Object.entries(mw).filter(([, m]) => /^wait/.test(m.st)).map(([k]) => k), key: kw && kw.text }, await L.pic(p, `W3-${SZ}-member-working`, vroot, 0))
    await p.selectOption(sel, 'issued'); await L.wait(p, 500)
  }
  L.check('W3-member-nolook', !(await p.locator(`#vWeek [data-planmenu="0"]`).filter({ visible: true }).count()), 'the member has no way into a look back (no plans menu)', await p.locator(`#vWeek [data-planmenu="0"]`).count())
  await close(w)
}

/* ---------- W4: B1 + A05 — a look back on the week ---------- */
if (want('W4')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 0)
  async function look(label) {
    await p.locator(`#eWeek [data-planmenu="0"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
    await p.locator('.wavemenu [data-planpv]').filter({ hasText: new RegExp('^' + label) }).first().click(); await L.wait(p, 800)
  }
  const ver = async () => p.evaluate(() => { const b = document.querySelector('#eWeek [data-planmenu="0"]'); return b ? b.textContent.trim() : '' })
  await look('AL2'); L.log('look:', await ver())
  /* in a look the boxes are read-only words: named by their words (w:), the pucks by their man */
  await face(p, 'W4-al2', L.daySel(0), {
    'w:12:50': 'old1', 'w:1B: BFM-7': 'old1', 'w:': 'old1', 'w:13:50': 'new2', 'w:07:10': 'new2', 'w:08:35': 'old1',
    'man:pike': 'old1', 'man:spanner': 'new2', 'gone:?': 'old1', "gone:?'": 'old1', 'air:0|0': 'old1',
  }, [['AL1', 'old'], ['AL2', 'new']], `W4-${SZ}-look-al2`, true)
  const all2 = await A.rd(p, L.daySel(0))
  const leak = Object.entries(all2).filter(([, m]) => /3$|4$/.test(m.st) || /dotted/.test(m.deco) || (m.after && m.after.bd === 'dotted'))
  L.check('W4-al2-noleak', leak.length === 0, 'at AL2: nothing mint, nothing lilac, nothing dotted', leak.map(([k, m]) => k + '=' + m.st))
  /* Tuesday in the same picture keeps its own live reading */
  const tue = await A.rd(p, L.daySel(1)); const tk = await L.keyLine(p, L.daySel(1))
  L.check('W4-tue-own', A.judge(tue['ff:1.0.0.to'], 'new1').ok && A.judgeKey(tk, [['AL1', 'new']]).ok, 'Tuesday beside the look keeps AL1 solid lemon', { t: tue['ff:1.0.0.to'], k: tk && tk.text })
  await L.pic(p, `W4-${SZ}-look-al2-with-tue`)
  await look('AL1'); L.log('look:', await ver())
  const a1 = await face(p, 'W4-al1', L.daySel(0), { 'w:12:50': 'new1', 'w:1B: BFM-7': 'new1', 'w:': 'new1', 'w:08:35': 'new1', 'man:pike': 'new1', 'air:0|0': 'new1' }, [['AL1', 'new']], `W4-${SZ}-look-al1`, true)
  const gones = Object.entries(a1.ms).filter(([, m]) => m.gone)
  L.check('W4-al1-gone', gones.length >= 2 && gones.every(([, m]) => A.judge(m, 'new1').ok), 'at AL1: the emptied desk and sim seat each a solid "1" on a small empty place (the rear seat: alw-a-rear.mjs)', gones.map(([k, m]) => k + ' ' + JSON.stringify(m.box) + ' ' + JSON.stringify(m.after)))
  await look('Original'); L.log('look:', await ver())
  await face(p, 'W4-orig', L.daySel(0), {}, null, `W4-${SZ}-look-orig`)
  await look('AL2'); L.log('look again:', await ver())
  const back = p.locator(`#eWeek [data-golive="0"]`).filter({ visible: true }).first(); await back.click(); await L.wait(p, 700)
  await face(p, 'W4-back-live', L.daySel(0), MON_WEEK, KEY_LIVE, `W4-${SZ}-back-live`)
  /* way out 2: change page while looking and come back */
  await look('AL1'); await L.go(p, 'viewsched'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
  L.log('after a page change the plans button reads', await ver())
  const after = await A.rd(p, L.daySel(0))
  const stillLook = /^AL1/.test(await ver())
  if (stillLook) { L.check('W4-pagechange', A.judge(after['w:12:50'], 'new1').ok, 'the look survives a page change and still reads AL1 newest', after['ff:0.0.0.to'], await L.pic(p, `W4-${SZ}-after-pagechange`, L.daySel(0), 0)); await p.locator(`#eWeek [data-golive="0"]`).first().click(); await L.wait(p, 600) }
  else await face(p, 'W4-pagechange', L.daySel(0), MON_WEEK, KEY_LIVE, `W4-${SZ}-after-pagechange`)
  /* way out 3: the live row of the plans menu */
  await look('AL2'); await p.locator(`#eWeek [data-planmenu="0"]`).first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-plangolive="0"]').first().click(); await L.wait(p, 700)
  await face(p, 'W4-menu-live', L.daySel(0), MON_WEEK, KEY_LIVE, `W4-${SZ}-menu-live`)
  await close(w)
}

/* ---------- W5: B2 + A06 — a look back on the Scheduler Board ---------- */
if (want('W5')) {
  const w = await open(); const p = w.p
  await L.openBoard(p, 0)
  const bver = () => p.evaluate(() => { const b = document.querySelector('#schedBoard [data-planmenu="0"]'); return b ? b.textContent.trim() : '' })
  async function blook(label) {
    await p.locator('#schedBoard [data-planmenu="0"]').filter({ visible: true }).first().click(); await L.wait(p, 500)
    const it = p.locator('.wavemenu [data-planpv]').filter({ hasText: new RegExp('^' + label) }).filter({ visible: true }).first()
    if (!(await it.count())) return false
    await it.click(); await L.wait(p, 800); return true
  }
  L.check('W5-door', await blook('AL1'), 'the board\'s own plans menu offers AL1', await bver())
  L.log('board look:', await bver(), 'board up', await L.boardUp(p))
  const ms = await A.rd(p, boardRoot)
  L.log('board AL1 drawn', JSON.stringify(ms))
  const kl = await L.keyLine(p, boardRoot)
  const pn = await L.pic(p, `W5-${SZ}-board-look-al1`)
  L.check('W5-al1-key', A.judgeKey(kl, [['AL1', 'new']]).ok, 'board strip key at AL1: "Changed in AL1" only, underlined, no waiting', A.judgeKey(kl, [['AL1', 'new']]).why, pn)
  const gones = Object.entries(ms).filter(([, m]) => m.gone)
  L.check('W5-al1-gone', gones.length >= 3 && gones.every(([, m]) => A.judge(m, 'new1').ok), 'at AL1 the emptied rear seat, desk and sim seat each a solid "1" on a small empty place', gones.map(([k, m]) => k + ' ' + m.text + ' ' + JSON.stringify(m.after)))
  const plusBoxes = await p.evaluate(() => [...document.querySelectorAll('#schedBoard .addz, #schedBoard [data-fill] .sb-slot.empty')].filter(e => e.getBoundingClientRect().width > 0 && /\+/.test(e.textContent)).length)
  L.check('W5-al1-noplus', plusBoxes === 0, 'a look is read-only: no "+" boxes on the board', plusBoxes)
  const traf = await p.evaluate(() => [...document.querySelectorAll('#schedBoard *')].filter(e => e.children.length === 0 && /^Traffic$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0).map(e => ({ tag: e.tagName, al: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), col: getComputedStyle(e).color, deco: getComputedStyle(e).textDecorationLine + ' ' + getComputedStyle(e).textDecorationStyle })))
  L.check('W5-al1-traffic', traf.some(t => t.tag !== 'BUTTON' && t.al === '1' && t.col === A.COL[1] && /underline solid/.test(t.deco)), 'wave 1\'s "Traffic" shown as a marked word (not a button), lemon solid', traf, await L.pic(p, `W5-${SZ}-board-al1-traffic`, '#schedBoard .sb-go-h', 30))
  const rmk = Object.entries(ms).filter(([k]) => /fr:0\.0\.[01]\.0|0\.0\.0\.0.*rmk|0\.0\.1\.0.*rmk/.test(k))
  L.log('board AL1 remarks', JSON.stringify(rmk))
  L.check('W5-al1-other', A.judge(ms['ff:0.0.0.to'] || ms[Object.keys(ms).find(k => /0\.0\.0.*to/.test(k))], 'new1').ok, 'at AL1 the changed wave-1 VL take-off is lemon solid', ms['ff:0.0.0.to'])
  const leak = Object.entries(ms).filter(([, m]) => !/1$/.test(m.st))
  L.check('W5-al1-noleak', leak.length === 0, 'at AL1 nothing of AL2, AL3 or waiting is drawn', leak.map(([k, m]) => k + '=' + m.st))
  /* AL2 */
  await blook('AL2'); L.log('board look:', await bver())
  const ms2 = await A.rd(p, boardRoot); const kl2 = await L.keyLine(p, boardRoot)
  const pn2 = await L.pic(p, `W5-${SZ}-board-look-al2`)
  L.check('W5-al2-key', A.judgeKey(kl2, [['AL1', 'old'], ['AL2', 'new']]).ok, 'board strip key at AL2', A.judgeKey(kl2, [['AL1', 'old'], ['AL2', 'new']]).why, pn2)
  const g2 = Object.entries(ms2).filter(([, m]) => m.gone)
  L.check('W5-al2-gone', g2.length >= 3 && g2.every(([, m]) => A.judge(m, 'old1').ok), 'at AL2 the AL1 emptied places are dots', g2.map(([k, m]) => k + ' ' + JSON.stringify(m.after)))
  const traf2 = await p.evaluate(() => [...document.querySelectorAll('#schedBoard *')].filter(e => e.children.length === 0 && /^Traffic$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0).map(e => ({ tag: e.tagName, al: e.getAttribute('data-alc'), col: getComputedStyle(e).color, deco: getComputedStyle(e).textDecorationLine })))
  L.check('W5-al2-traffic', traf2.some(t => t.al === '1' && t.col === A.COL[1] && t.deco === 'none'), 'at AL2 wave 1\'s Traffic word colour only', traf2)
  /* Original */
  await blook('Original'); const ms0 = await A.rd(p, boardRoot); const kl0 = await L.keyLine(p, boardRoot)
  L.check('W5-orig', Object.keys(ms0).length === 0 && !kl0, 'the Original on the board: no mark, no key line', { n: Object.keys(ms0).length, k: kl0 && kl0.text }, await L.pic(p, `W5-${SZ}-board-look-orig`))
  /* close the board in a look, reopen, return to live */
  /* (a day in a look on the week has no board door of its own: reopen by Tuesday's door, then the board's Mon tab) */
  await blook('AL1'); await L.closeBoard(p)
  L.log('week Monday after Done:', await p.evaluate(() => { const b = document.querySelector('#eWeek [data-planmenu="0"]'); return b && b.textContent.trim() }))
  await L.weekDay(p, 1); await p.locator('#eWeek [data-sbday="1"]').filter({ visible: true }).first().click(); await L.wait(p, 900)
  await p.locator('#schedBoard [data-sbtab="0"]').first().click(); await L.wait(p, 800)
  L.log('reopened board reads', await bver())
  const msR = await A.rd(p, boardRoot); const klR = await L.keyLine(p, boardRoot)
  L.log('reopened drawn', JSON.stringify(Object.fromEntries(Object.entries(msR).map(([k, m]) => [k, m.st]))), klR && klR.text)
  await L.pic(p, `W5-${SZ}-board-reopened`)
  const golive = p.locator('#schedBoard [data-golive="0"]').filter({ visible: true }).first()
  if (await golive.count()) { await golive.click(); await L.wait(p, 700) } else { await p.locator('#schedBoard [data-planmenu="0"]').first().click(); await L.wait(p, 400); await p.locator('.wavemenu [data-plangolive="0"]').filter({ visible: true }).first().click(); await L.wait(p, 700) }
  const bexp = Object.fromEntries(Object.entries(MON_WEEK).map(([k, v]) => [sbKey(k), v]))
  await face(p, 'W5-board-live', boardRoot, bexp, KEY_LIVE, `W5-${SZ}-board-back-live`, true)
  /* lesson 12: the look opened from the week's plans menu, then the board opened */
  await L.closeBoard(p); await L.weekDay(p, 0)
  await p.locator(`#eWeek [data-planmenu="0"]`).first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).first().click(); await L.wait(p, 700)
  await L.weekDay(p, 1); await p.locator(`#eWeek [data-sbday="1"]`).filter({ visible: true }).first().click(); await L.wait(p, 900)
  await p.locator('#schedBoard [data-sbtab="0"]').first().click(); await L.wait(p, 800)
  L.log('board opened (Tue door → Mon tab) from a week look reads', await bver())
  const msW = await A.rd(p, boardRoot); const klW = await L.keyLine(p, boardRoot)
  const pnW = await L.pic(p, `W5-${SZ}-board-from-week-look`)
  L.check('W5-from-week', /^AL1/.test(await bver()) ? A.judgeKey(klW, [['AL1', 'new']]).ok : A.judgeKey(klW, KEY_LIVE).ok, 'board opened from a week look: strip key matches what the board shows', { ver: await bver(), k: klW && klW.text, sts: Object.values(msW).map(m => m.st).join(' ') }, pnW)
  await close(w)
}

L.log('ALL PAGE ERRORS', allErrs)
L.saveResults(process.env.ALW_RES || 'alw-a-walk-results.json')
