/* [AL-LOOK] FULL walk — walker A, part 2 (desktop 1536×864 Chromium): W2 publish follows at once (A1+A02+A13, B3),
   W6 Unpublish (C1+A09), W7 Undo / Redo of a publish (C2+A10), W8 a draft day (B5+A08), W9 load an older version (B6),
   W10 two faces side by side (A7), W11 reload / week change (H6+A38), W12 the newest left nothing to line (A2+A12).
   Every state through the app's controls, on the saved staging week. ONLY=W2,... */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
L.log('alw-a-walk2 v1', L.URL_)
const STATE = process.env.ALW_STATE
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean); const want = s => !ONLY.length || ONLY.includes(s)
const SZ = 'D'; const allErrs = []
async function open() { const w = await L.world('D', STATE); await L.signIn(w.p); const st = await L.dayState(w.p, 0); L.check('fixture', JSON.stringify(st.als) === '[1,2,3]', 'staging world reopened: Monday at AL3', st); return w }
async function close(w) { allErrs.push(...w.p.errs); if (w.p.errs.length) L.log('page errors:', w.p.errs); await w.b.close() }
const sbKey = (k) => k.replace(/^gone:s:0\.oft\.3\.\+$/, 'gone:s:0.oft.3.p')
async function face(p, id, root, exp, key, picName, extra = false) {
  const ms = await A.rd(p, root); const j = A.judgeAll(ms, exp, extra); const kl = await L.keyLine(p, root); const jk = A.judgeKey(kl, key)
  const pn = await L.pic(p, picName, root, 0)
  L.check(id + '-marks', j.ok, `${root} marks as ruled (${Object.keys(exp).length} named)`, j.ok ? j.good.length + ' good' : j.bad, pn)
  L.check(id + '-key', jk.ok, `${root} key line`, jk.why, pn)
  if (!j.ok) L.log('   all drawn:', JSON.stringify(Object.fromEntries(Object.entries(ms).map(([k, m]) => [k, m.st + ' ' + m.color + ' ' + m.deco + (m.after ? ' ' + JSON.stringify(m.after) : '')]))))
  return { ms, kl, pn }
}
const val = (p, key) => p.evaluate(k => { const e = document.querySelector(`#eWeek [data-txt="${k}"]`); return e ? e.textContent.trim() : null }, key)
/* a confirmation is answered only INSIDE a window that opened for it (never a day's own buttons: a first version pressed
   another day's "Unpublish" — the script's fault, its runs set aside) */
async function dialogs(p) { return p.evaluate(() => [...document.querySelectorAll('[role=dialog], [role=alertdialog], .modal, .win, .confirm, .sheet')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300))) }
async function confirmAny(p, re = /^(Load|Load onto working copy|Yes|Replace|Discard.*|OK|Continue|Delete|Remove)$/) {
  const ds = await dialogs(p); L.log('   windows open:', JSON.stringify(ds))
  const b = p.locator('[role=dialog] button, [role=alertdialog] button, .modal button, .win button, .confirm button').filter({ visible: true }).filter({ hasText: re })
  if (await b.count()) { const t = await b.last().textContent(); await b.last().click(); await L.wait(p, 900); return t } return null }
/* "Load onto working copy" asks in place, on the look's own bar: "Discard N edits & load — confirm" / "Keep editing" */
async function inlineLoad(p) { const c = p.getByRole('button', { name: /Discard .*load/ }).filter({ visible: true }).first(); const t = (await c.count()) ? (await c.textContent()).trim() : null; if (t) { await c.click(); await L.wait(p, 1000) } L.log('inline confirm pressed:', t, 'note', await L.note(p)); return t }
/* Unpublish pressed on the day's own button only; a confirmation answered inside its own window */
async function unpub(p, di) {
  await L.weekDay(p, di); await p.locator(`#eWeek [data-unpub="${di}"]`).first().click(); await L.wait(p, 800)
  const c = await confirmAny(p, /^(Unpublish|Withdraw|Yes|Confirm)/)
  return { st: await L.dayState(p, di), note: await L.note(p), confirm: c }
}

/* ---------- W2: A1 + A02 + A13 + B3 — the newest follows a publish at once, on every page, each day its own track ---------- */
if (want('W2')) {
  const w = await open(); const p = w.p
  await L.go(p, 'viewsched'); await L.go(p, 'editsched') /* View-only visited before, so it is a hidden page during the publish */
  const r = await L.publishAL(p, 0); L.check('W2-pub', JSON.stringify(r.st.als) === '[1,2,3,4]', 'Monday AL4 out', r)
  const MON_AL4 = {
    'ff:0.0.0.to': 'old1', 'fr:0.0.0.0': 'old1', 'fr:0.0.1.0': 'old1', 'ff:0.0.1.to': 'old2', 'dr:0.0.0.str': 'old2',
    'ff:0.1.0.to': 'old3', 'dr:0.1.0.str': 'old3', 'ff:0.1.1.to': 'new4', 'ap:0.0.str': 'new4', 'ap:0.2.str': 'new4', 'fr:0.1.1.1': 'new4',
    'a:0.1.1': 'old1', 'a:0.3.1': 'old2', 'a:0.4.1': 'old3', 'a:0.5.1': 'new4', 'gone:0.0.0.1.w': 'old1',
    'gone:d:0.0.2.+': 'old1', 'gone:s:0.oft.3.+': 'old1', 'gone:d:0.1.2.+': 'new4', 'air:0|0': 'old1', 'air:0|1': 'new4', 'inp': 'new4',
  }
  const KEY4 = [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'old'], ['AL4', 'new']]
  await L.weekDay(p, 0)
  await face(p, 'W2-edit', L.daySel(0), MON_AL4, KEY4, `W2-${SZ}-edit-after-al4`)
  /* View-only, no reload: the issued face is now AL4 */
  await L.go(p, 'viewsched'); const vroot = '#vWeek section.day[data-day="0"]'
  const vm = await A.rd(p, vroot); const vk = await L.keyLine(p, vroot)
  const by = s => Object.entries(vm).filter(([, m]) => m.st === s)
  const bad = Object.entries(vm).map(([k, m]) => [k, A.judge(m, m.st)]).filter(([, j]) => !j.ok)
  L.check('W2-view', by('new4').length >= 8 && by('old3').length >= 3 && !Object.values(vm).some(m => /^wait|^new[123]/.test(m.st)) && bad.length === 0, 'View-only at once: AL4 solid lilac (8 places), AL3 now colour only, nothing waiting', { new4: by('new4').map(x => x[0]), old3: by('old3').map(x => x[0]), bad }, await L.pic(p, `W2-${SZ}-view-after-al4`, vroot, 0))
  L.check('W2-view-key', A.judgeKey(vk, KEY4).ok, 'View-only key: AL4 underlined, no waiting', A.judgeKey(vk, KEY4).why)
  /* the board */
  await L.go(p, 'editsched'); await L.openBoard(p, 0)
  await face(p, 'W2-board', '#schedBoard', Object.fromEntries(Object.entries(MON_AL4).map(([k, v]) => [sbKey(k), v])), KEY4, `W2-${SZ}-board-after-al4`, true)
  /* the board's day arrows: Tue then back to Mon */
  await p.locator('#schedBoard [data-sbtab="1"]').first().click(); await L.wait(p, 700)
  const bt = await A.rd(p, '#schedBoard'); const btk = await L.keyLine(p, '#schedBoard')
  L.check('W2-board-tue', Object.values(bt).every(m => m.st === 'new1') && A.judgeKey(btk, [['AL1', 'new']]).ok, 'the board on Tuesday: its own AL1 solid, no Monday mark', { sts: Object.entries(bt).map(([k, m]) => k + '=' + m.st), k: btk && btk.text }, await L.pic(p, `W2-${SZ}-board-tue`))
  await p.locator('#schedBoard [data-sbtab="0"]').first().click(); await L.wait(p, 700)
  L.check('W2-board-back', A.judgeKey(await L.keyLine(p, '#schedBoard'), KEY4).ok, 'back on Monday the board key still AL4 newest', (await L.keyLine(p, '#schedBoard')).text)
  await L.closeBoard(p)
  /* B3: the late request out in AL4 — lilac solid on the live day; absent in a look at AL3 */
  await L.weekDay(p, 0)
  const rqEl = async (root) => p.evaluate(root => [...document.querySelectorAll(root + ' *')].filter(e => e.children.length === 0 && e.textContent.trim() === 'OL' && e.getBoundingClientRect().width > 0).map(e => { const m = e.closest('[data-alc],[data-aln]'); const cs = getComputedStyle(m || e); return { al: m ? (m.getAttribute('data-alc') || 'n' + m.getAttribute('data-aln')) : null, alo: m && m.getAttribute('data-alo'), color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle } }), root)
  const rq = await rqEl(L.daySel(0))
  L.check('W2-B3-request-out', rq.length > 0 && rq.every(x => x.al === '4' && !x.alo && x.color === A.COL[4] && /underline solid/.test(x.deco)), 'the late request, out in AL4, is lilac with the solid line like the other AL4 changes (D3013)', rq, await L.pic(p, `W2-${SZ}-request-out`, `${L.daySel(0)} [data-inpedit][data-alc]`, 60))
  await p.locator('#eWeek [data-planmenu="0"]').first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL3/ }).first().click(); await L.wait(p, 800)
  const rq3 = await rqEl(L.daySel(0)); const m3 = await A.rd(p, L.daySel(0))
  L.check('W2-B3-look-al3', rq3.length === 0 && !Object.values(m3).some(m => /4$/.test(m.st)) && Object.values(m3).some(m => m.st === 'new3'), 'a look at AL3: no request row, nothing of AL4, AL3 solid again', { rq3, sts: Object.entries(m3).map(([k, m]) => k + '=' + m.st) }, await L.pic(p, `W2-${SZ}-look-al3`, L.daySel(0), 0))
  /* A13: a look at Monday's AL1, then Tuesday */
  await p.locator('#eWeek [data-planmenu="0"]').first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).first().click(); await L.wait(p, 800)
  await L.weekDay(p, 1)
  const tm = await A.rd(p, L.daySel(1)); const tk = await L.keyLine(p, L.daySel(1))
  L.check('W2-A13-tue', Object.values(tm).length === 2 && Object.values(tm).every(m => A.judge(m, 'new1').ok) && A.judgeKey(tk, [['AL1', 'new']]).ok, 'Tuesday beside Monday\'s look at AL1: its own AL1 solid lemon, numbered 1', { sts: Object.entries(tm).map(([k, m]) => k + '=' + m.st + ' ' + (m.after ? m.after.c : m.deco)), k: tk && tk.text }, await L.pic(p, `W2-${SZ}-tue-beside-look`, L.daySel(1), 0))
  const wm = await A.rd(p, L.daySel(2)); const th = await A.rd(p, L.daySel(3))
  L.check('W2-A13-wed-thu', !Object.keys(wm).length && !Object.keys(th).length && !(await L.keyLine(p, L.daySel(2))) && !(await L.keyLine(p, L.daySel(3))), 'Wednesday (Original) and Thursday (draft) gain no mark', { wed: Object.keys(wm), thu: Object.keys(th) })
  await L.weekDay(p, 0); await p.locator('#eWeek [data-golive="0"]').first().click(); await L.wait(p, 600)
  /* reload: the same reading */
  await p.reload(); await p.waitForSelector('#luser, #vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 }); await L.wait(p, 900)
  if (await p.locator('#luser').count()) await L.signIn(p)
  await L.weekDay(p, 0)
  await face(p, 'W2-reload', L.daySel(0), MON_AL4, KEY4, `W2-${SZ}-after-reload`)
  await close(w)
}

/* ---------- W6: C1 + A09 — Unpublish steps back; the withdrawn changes wait ---------- */
if (want('W6')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 1)
  /* Tuesday's AL2: take Static (wolf) off the wave-2 VL rear seat and put Pixel (badger) on it; clear a remark */
  const n1 = await L.takeOff(p, '1.1.0.0.w'); const put = await L.put(p, '.seat[data-slot="1.1.0.0.w"]', ['badger'])
  const rmk0 = await val(p, 'fr:1.0.0.0'); await L.typeKey(p, 'fr:1.0.0.0', '')
  L.log('AL2 set-up:', n1, put, 'remark was', rmk0, 'now', await val(p, 'fr:1.0.0.0'))
  let r = await L.publishAL(p, 1); L.check('W6-al2', JSON.stringify(r.st.als) === '[1,2]', 'Tuesday AL2 out', r)
  const T2 = { 'ff:1.0.0.to': 'old1', 'fr:1.0.0.0': 'new2', '1.1.0.0.w': 'new2' }
  const tueMan = Object.keys(await A.rd(p, L.daySel(1))).find(k => /^a:1\.0\./.test(k))
  T2[tueMan] = 'old1'
  await face(p, 'W6-at-al2', L.daySel(1), T2, [['AL1', 'old'], ['AL2', 'new']], `W6-${SZ}-tue-al2`)
  r = await unpub(p, 1); L.log('unpublish note:', r.note)
  L.check('W6-unpub', JSON.stringify(r.st.als) === '[1]', 'Unpublish took AL2 back: Tuesday at AL1', r)
  const TU = { 'ff:1.0.0.to': 'new1', [tueMan]: 'new1', 'fr:1.0.0.0': 'wait2', '1.1.0.0.w': 'wait2' }
  await face(p, 'W6-after-unpub', L.daySel(1), TU, [['AL1', 'new'], ['AL2 waiting', 'wait']], `W6-${SZ}-tue-after-unpub`)
  /* View-only issued: AL1 only */
  await L.go(p, 'viewsched'); const vroot = '#vWeek section.day[data-day="1"]'; await L.weekDay(p, 1, 'viewsched')
  const vm = await A.rd(p, vroot); const vk = await L.keyLine(p, vroot)
  L.check('W6-view', Object.values(vm).length === 2 && Object.values(vm).every(m => A.judge(m, 'new1').ok) && A.judgeKey(vk, [['AL1', 'new']]).ok, 'View-only issued face after Unpublish: AL1 only, solid', { sts: Object.entries(vm).map(([k, m]) => k + '=' + m.st), k: vk && vk.text }, await L.pic(p, `W6-${SZ}-view-after-unpub`, vroot, 0))
  /* the board */
  await L.go(p, 'editsched'); await L.openBoard(p, 1)
  const bm = await A.rd(p, '#schedBoard'); const bk = await L.keyLine(p, '#schedBoard')
  L.check('W6-board', A.judgeKey(bk, [['AL1', 'new'], ['AL2 waiting', 'wait']]).ok && Object.values(bm).filter(m => m.st === 'wait2').length >= 2 && Object.values(bm).filter(m => m.st === 'new1').length >= 2, 'the board after Unpublish: AL1 solid, AL2 waiting', { sts: Object.entries(bm).map(([k, m]) => k + '=' + m.st), k: bk && bk.text }, await L.pic(p, `W6-${SZ}-board-after-unpub`))
  await L.closeBoard(p)
  /* publish again: AL2, never AL3, one AL2 on the key */
  r = await L.publishAL(p, 1); L.check('W6-repub', JSON.stringify(r.st.als) === '[1,2]', 'publishing again issues AL2 (not AL3)', r)
  await face(p, 'W6-repub', L.daySel(1), T2, [['AL1', 'old'], ['AL2', 'new']], `W6-${SZ}-tue-republished`)
  /* A09 repeat: Unpublish AL2, then Unpublish AL1 back to the Original */
  r = await unpub(p, 1); L.log('unpublish AL2 again:', JSON.stringify(r))
  r = await unpub(p, 1); L.log('unpublish AL1:', JSON.stringify(r))
  const mo = await A.rd(p, L.daySel(1)); const ko = await L.keyLine(p, L.daySel(1))
  L.check('W6-to-orig', JSON.stringify(r.st.als) === '[]' && Object.values(mo).every(m => m.st === 'wait1' && A.judge(m, 'wait1').ok) && A.judgeKey(ko, [['AL1 waiting', 'wait']]).ok, 'back to the Original: every change waits as AL1 (lemon dotted / hollow 1), key "AL1 waiting"', { als: r.st.als, note: r.note, sts: Object.entries(mo).map(([k, m]) => k + '=' + m.st), k: ko && ko.text }, await L.pic(p, `W6-${SZ}-tue-back-to-orig`, L.daySel(1), 0))
  await close(w)
}

/* ---------- W7: C2 + A10 — Undo and Redo of a publish ---------- */
if (want('W7')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 2)
  const keys = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="2"] [data-txt]')].map(e => e.getAttribute('data-txt') + '=' + e.textContent.trim()))
  const pick = re => keys.find(k => re.test(k) && /=\d\d:\d\d$/.test(k))
  const k1 = pick(/^ff:2\.0\.0\.to=/).split('=')[0], k2 = pick(/^ap:2\.0\.str=/).split('=')[0], k3 = pick(/^dr:2\.0\.0\.str=/).split('=')[0]
  L.log('Wed keys', k1, k2, k3)
  const bump = v => { const [h, m] = v.split(':').map(Number); const t = h * 60 + m + 5; return String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0') }
  for (const k of [k1, k2]) await L.typeKey(p, k, bump(await val(p, k)))
  let r = await L.publishAL(p, 2); L.check('W7-pub', JSON.stringify(r.st.als) === '[1]', 'Wednesday AL1 out', r)
  await face(p, 'W7-out', L.daySel(2), { [k1]: 'new1', [k2]: 'new1' }, [['AL1', 'new']], `W7-${SZ}-wed-al1`)
  await p.click('#undoBtn'); await L.wait(p, 900); L.log('after Undo', JSON.stringify(await L.dayState(p, 2)), await L.note(p))
  await face(p, 'W7-undo', L.daySel(2), { [k1]: 'wait1', [k2]: 'wait1' }, [['AL1 waiting', 'wait']], `W7-${SZ}-wed-undo`)
  await p.click('#redoBtn'); await L.wait(p, 900); L.log('after Redo', JSON.stringify(await L.dayState(p, 2)), await L.note(p))
  await face(p, 'W7-redo', L.daySel(2), { [k1]: 'new1', [k2]: 'new1' }, [['AL1', 'new']], `W7-${SZ}-wed-redo`)
  await p.click('#undoBtn'); await L.wait(p, 900)
  await L.typeKey(p, k3, bump(await val(p, k3)))
  r = await L.publishAL(p, 2); L.check('W7-pub2', JSON.stringify(r.st.als) === '[1]', 'Undo, one more change, publish: still AL1', r)
  await face(p, 'W7-final', L.daySel(2), { [k1]: 'new1', [k2]: 'new1', [k3]: 'new1' }, [['AL1', 'new']], `W7-${SZ}-wed-final`)
  /* A10 half two: publish Thursday's Original and undo it */
  await L.weekDay(p, 3); r = await L.publishDay(p, 3); L.log('Thu Original', JSON.stringify(r))
  await p.click('#undoBtn'); await L.wait(p, 900)
  const st = await L.dayState(p, 3)
  await face(p, 'W7-undo-orig', L.daySel(3), {}, null, `W7-${SZ}-thu-undo-orig`)
  L.check('W7-undo-orig-draft', st.orig === false, 'Undo of an Original publish leaves a draft', st)
  await close(w)
}

/* ---------- W8: B5 + A08 — a draft day shows no amendment mark ---------- */
if (want('W8')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 3)
  const keys = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="3"] [data-txt]')].map(e => e.getAttribute('data-txt') + '=' + e.textContent.trim()))
  const seats = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="3"] .seat[data-slot]')].map(e => e.getAttribute('data-slot') + '=' + (e.querySelector('[data-person]') ? e.querySelector('[data-person]').getAttribute('data-person') : '')))
  const tkey = keys.find(k => /^ff:3\.\d\.\d\.to=\d/.test(k)).split('=')[0], rkey = keys.find(k => /^fr:3\..*=.+/.test(k)).split('=')[0], desk = seats.find(s => /^d:3\..*=.+/.test(s)).split('=')[0]
  const t2 = keys.filter(k => /^ff:3\.\d\.\d\.to=\d/.test(k))[1].split('=')[0]
  L.log('Thu', tkey, rkey, desk, t2)
  await L.typeKey(p, tkey, '1111'); const n = await L.takeOff(p, desk); await L.typeKey(p, rkey, '')
  L.log('traffic', JSON.stringify(await A.traffic(p, 3, 0, 'DRAFT TRAFFIC CHANGE')), 'took off', n)
  await face(p, 'W8-draft-edit', L.daySel(3), {}, null, `W8-${SZ}-thu-draft-edit`)
  const og = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="3"] *')].filter(e => e.children.length === 0 && /^OG$/.test(e.textContent.trim())).length)
  L.log('OG tags on Thursday', og)
  await L.go(p, 'viewsched'); await face(p, 'W8-draft-view', '#vWeek section.day[data-day="3"]', {}, null, `W8-${SZ}-thu-draft-view`)
  await L.go(p, 'editsched'); await L.openBoard(p, 3); await face(p, 'W8-draft-board', '#schedBoard', {}, null, `W8-${SZ}-thu-draft-board`); await L.closeBoard(p)
  const r = await L.publishDay(p, 3); L.check('W8-pub', r.st.orig === true, 'Thursday Original published', r)
  await face(p, 'W8-orig', L.daySel(3), {}, null, `W8-${SZ}-thu-orig`)
  await L.typeKey(p, t2, '1212')
  await face(p, 'W8-first-edit', L.daySel(3), { [t2]: 'wait1' }, [['AL1 waiting', 'wait']], `W8-${SZ}-thu-first-edit`)
  await close(w)
}

/* ---------- W9: B6 — load an older version onto the working copy ---------- */
if (want('W9')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 0)
  await p.locator('#eWeek [data-planmenu="0"]').first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).first().click(); await L.wait(p, 800)
  await p.getByRole('button', { name: /Load onto working copy/ }).filter({ visible: true }).first().click(); await L.wait(p, 900)
  await inlineLoad(p)
  await L.pic(p, `W9-${SZ}-after-load-al1-whole`)
  const st = await L.dayState(p, 0); L.log('after load AL1', JSON.stringify(st))
  const ms = await A.rd(p, L.daySel(0)); const kl = await L.keyLine(p, L.daySel(0))
  L.log('drawn after load AL1', JSON.stringify(Object.fromEntries(Object.entries(ms).map(([k, m]) => [k, m.st + ' ' + m.color + ' ' + m.deco + (m.after ? ' ' + JSON.stringify(m.after) : '')]))))
  const expW = { 'ff:0.0.1.to': 'wait4', 'dr:0.0.0.str': 'wait4', 'ff:0.1.0.to': 'wait4', 'dr:0.1.0.str': 'wait4', 'ap:0.2.str': 'wait4', 'gone:a:0.3.+': 'wait4', 'gone:a:0.4.+': 'wait4', 'ff:0.0.0.to': 'old1', 'a:0.1.1': 'old1' }
  const j = A.judgeAll(ms, expW, true)
  L.check('W9-load-al1', j.ok && A.judgeKey(kl, [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'new'], ['AL4 waiting', 'wait']]).ok, 'after loading AL1: what differs from the issued AL3 waits as AL4 (lilac dotted), places AL2/AL3 filled now emptied with a hollow 4', { bad: j.bad, key: kl && kl.text }, await L.pic(p, `W9-${SZ}-after-load-al1`, L.daySel(0), 0))
  await p.locator('#eWeek [data-planmenu="0"]').first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL3/ }).first().click(); await L.wait(p, 800)
  await p.getByRole('button', { name: /Load onto working copy/ }).filter({ visible: true }).first().click(); await L.wait(p, 900)
  await inlineLoad(p)
  const ms3 = await A.rd(p, L.daySel(0)); const kl3 = await L.keyLine(p, L.daySel(0))
  const waits = Object.entries(ms3).filter(([, m]) => /^wait/.test(m.st)).map(([k]) => k)
  L.check('W9-load-al3', waits.length === 0 && A.judgeKey(kl3, [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'new']]).ok && A.judge(ms3['ff:0.1.0.to'], 'new3').ok, 'after loading AL3: nothing waiting, AL3 solid, no "waiting" on the key', { waits, key: kl3 && kl3.text, pend: (await L.dayState(p, 0)).pend }, await L.pic(p, `W9-${SZ}-after-load-al3`, L.daySel(0), 0))
  await close(w)
}

/* ---------- W10: A7 — two faces side by side on View-only ---------- */
if (want('W10')) {
  const w = await open(); const p = w.p
  await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
  await p.selectOption('#vWeek select[data-vwork="0"]', 'working'); await L.wait(p, 700)
  const m0 = await A.rd(p, '#vWeek section.day[data-day="0"]'), k0 = await L.keyLine(p, '#vWeek section.day[data-day="0"]')
  const m1 = await A.rd(p, '#vWeek section.day[data-day="1"]'), k1 = await L.keyLine(p, '#vWeek section.day[data-day="1"]')
  const v1 = await p.evaluate(() => { const s = document.querySelector('#vWeek select[data-vwork="1"]'); return s && s.value })
  const pn = await L.pic(p, `W10-${SZ}-mon-working-tue-issued`)
  L.check('W10-mon', Object.values(m0).some(m => m.st === 'wait4') && /AL4 WAITING/i.test(k0 && k0.text), 'Monday on its working draft: waiting marks, key "AL4 waiting"', { k: k0 && k0.text }, pn)
  L.check('W10-tue', v1 === 'issued' && Object.values(m1).length === 2 && Object.values(m1).every(m => A.judge(m, 'new1').ok) && A.judgeKey(k1, [['AL1', 'new']]).ok, 'Tuesday beside it on its issued face: AL1 solid, no waiting', { v1, sts: Object.entries(m1).map(([k, m]) => k + '=' + m.st), k: k1 && k1.text }, pn)
  await close(w)
}

/* ---------- W11: H6 + A38 — reload, member, week change and back ---------- */
if (want('W11')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 0); const before = await A.rd(p, L.daySel(0)); const kb = await L.keyLine(p, L.daySel(0))
  const sig = ms => Object.entries(ms).map(([k, m]) => k + '=' + m.st + '/' + m.color + '/' + m.deco + '/' + (m.after ? m.after.c + m.after.bg + m.after.bd : '')).sort().join('|')
  await p.reload(); await p.waitForSelector('#luser, #vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 }); await L.wait(p, 900)
  if (await p.locator('#luser').count()) await L.signIn(p)
  await L.weekDay(p, 0); const a1 = await A.rd(p, L.daySel(0))
  L.check('W11-reload', sig(a1) === sig(before) && (await L.keyLine(p, L.daySel(0))).text === kb.text, 'after a reload the same marks, nothing lost or doubled', { n: Object.keys(a1).length, was: Object.keys(before).length }, await L.pic(p, `W11-${SZ}-after-reload`, L.daySel(0), 0))
  /* the next week and back, by the week buttons */
  await p.locator('[data-wk="20/07/2026"]').filter({ visible: true }).first().click(); await L.wait(p, 900)
  const nx = await A.rd(p, '#eWeek'); L.check('W11-nextweek', Object.keys(nx).length === 0, 'the next week (20 Jul, never published) shows no mark', Object.keys(nx), await L.pic(p, `W11-${SZ}-next-week`))
  await p.locator('[data-wk="13/07/2026"]').filter({ visible: true }).first().click(); await L.wait(p, 900)
  await L.weekDay(p, 0); const a2 = await A.rd(p, L.daySel(0))
  L.check('W11-weekback', sig(a2) === sig(before), 'back on 13 Jul the same marks', { n: Object.keys(a2).length })
  /* sign out and in again as the scheduler */
  await A.as(p, 'ad', 'a'); await L.weekDay(p, 0); const a3 = await A.rd(p, L.daySel(0))
  L.check('W11-signinagain', sig(a3) === sig(before), 'signed out and in again: the same marks', { n: Object.keys(a3).length })
  await close(w)
}

/* ---------- W12: A2 + A12 — the newest amendment left nothing to line ---------- */
if (want('W12')) {
  const w = await open(); const p = w.p
  await L.openBoard(p, 1)
  const dels = await p.evaluate(() => [...document.querySelectorAll('#schedBoard [title="Remove this item"], #schedBoard [data-gdel]')].filter(e => e.getBoundingClientRect().width > 0).map(e => [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(',')))
  L.log('row removers on the board, Tuesday', JSON.stringify(dels))
  const gsel = dels.find(d => /gdel/.test(d)) || dels.find(d => /pdel=1\.1/.test(d))
  const [an, av] = gsel.split(',')[0].split('=')
  const rowsBefore = await p.evaluate(() => document.querySelectorAll('#schedBoard [data-gdel]').length)
  await p.locator(`#schedBoard [${an}="${av}"]`).first().click(); await L.wait(p, 800)
  L.log('confirm', await confirmAny(p), 'note', await L.note(p), 'ground rows', rowsBefore, '→', await p.evaluate(() => document.querySelectorAll('#schedBoard [data-gdel]').length))
  const bk = await L.keyLine(p, '#schedBoard'); const bm = await A.rd(p, '#schedBoard')
  L.check('W12-waiting', A.judgeKey(bk, [['AL1', 'new'], ['AL2 waiting', 'wait']]).ok, 'a deleted row waiting: key "AL1 AL2 waiting", AL1 still solid', { k: bk && bk.text, sts: Object.entries(bm).map(([k, m]) => k + '=' + m.st) }, await L.pic(p, `W12-${SZ}-board-row-deleted-waiting`))
  await L.closeBoard(p)
  const r = await L.publishAL(p, 1); L.check('W12-pub', JSON.stringify(r.st.als) === '[1,2]', 'Tuesday AL2 out (only change: a deleted row)', r)
  const tm = await A.rd(p, L.daySel(1)); const tk = await L.keyLine(p, L.daySel(1))
  L.check('W12-nothing-lined', Object.values(tm).length === 2 && Object.values(tm).every(m => A.judge(m, 'old1').ok) && A.judgeKey(tk, [['AL1', 'old'], ['AL2', 'new']]).ok, 'AL2 left nothing to mark: AL1 colour only / dot, nothing lined, "Changed in AL1 AL2" with AL2 underlined (D2971, D3012, D2982)', { sts: Object.entries(tm).map(([k, m]) => k + '=' + m.st + ' ' + m.deco + (m.after ? ' ' + JSON.stringify(m.after) : '')), k: tk && tk.text }, await L.pic(p, `W12-${SZ}-tue-al2-nothing-lined`, L.daySel(1), 0))
  await L.go(p, 'viewsched'); await L.weekDay(p, 1, 'viewsched')
  const vm = await A.rd(p, '#vWeek section.day[data-day="1"]'); const vk = await L.keyLine(p, '#vWeek section.day[data-day="1"]')
  L.check('W12-view', Object.values(vm).length === 2 && Object.values(vm).every(m => A.judge(m, 'old1').ok) && A.judgeKey(vk, [['AL1', 'old'], ['AL2', 'new']]).ok, 'View-only the same', { sts: Object.entries(vm).map(([k, m]) => k + '=' + m.st), k: vk && vk.text }, await L.pic(p, `W12-${SZ}-view-tue-al2`, '#vWeek section.day[data-day="1"]', 0))
  /* a look back at AL1 restores AL1's line */
  await L.go(p, 'editsched'); await L.weekDay(p, 1)
  await p.locator('#eWeek [data-planmenu="1"]').first().click(); await L.wait(p, 400)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).first().click(); await L.wait(p, 800)
  const lm = await A.rd(p, L.daySel(1)); const lk = await L.keyLine(p, L.daySel(1))
  L.check('W12-look-al1', Object.values(lm).length === 2 && Object.values(lm).every(m => A.judge(m, 'new1').ok) && A.judgeKey(lk, [['AL1', 'new']]).ok, 'a look back at AL1 lines AL1 again', { sts: Object.entries(lm).map(([k, m]) => k + '=' + m.st), k: lk && lk.text }, await L.pic(p, `W12-${SZ}-look-al1`, L.daySel(1), 0))
  await close(w)
}
L.log('ALL PAGE ERRORS', allErrs)
L.saveResults(process.env.ALW_RES || 'alw-a-walk2-results.json')
