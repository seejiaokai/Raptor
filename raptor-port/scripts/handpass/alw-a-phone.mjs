/* [AL-LOOK] FULL walk — walker A on his iPhone's size (402×874 WebKit, touch), on the saved staging week (port 4839):
   P1 the week's three states + a look back by the plans menu (B1, A3); P2 the board and its look at AL1 (B2); P3 the member's
   issued face (A6); P4 publish AL4 on the phone and see newest follow at once (A1). Every press a tap, each with a picture
   right after the lift and a settled one (tapPic). ONLY=P1,... */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
L.log('alw-a-phone v1', L.URL_)
const STATE = process.env.ALW_STATE
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean); const want = s => !ONLY.length || ONLY.includes(s)
const allErrs = []
const MON_WEEK = {
  'ff:0.0.0.to': 'old1', 'fr:0.0.0.0': 'old1', 'fr:0.0.1.0': 'old1', 'ff:0.0.1.to': 'old2', 'dr:0.0.0.str': 'old2',
  'ff:0.1.0.to': 'new3', 'dr:0.1.0.str': 'new3', 'ff:0.1.1.to': 'wait4', 'ap:0.0.str': 'wait4', 'ap:0.2.str': 'wait4', 'fr:0.1.1.1': 'wait4',
  'a:0.1.1': 'old1', 'a:0.3.1': 'old2', 'a:0.4.1': 'new3', 'a:0.5.1': 'wait4', 'gone:0.0.0.1.w': 'old1',
  'gone:d:0.0.2.+': 'old1', 'gone:s:0.oft.3.+': 'old1', 'gone:d:0.1.2.+': 'wait4', 'air:0|0': 'old1', 'air:0|1': 'wait4',
}
const KEY_LIVE = [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'new'], ['AL4 waiting', 'wait']]
async function open(user = ['ad', 'a']) { const w = await L.world('P', STATE); await L.signIn(w.p, ...user); return w }
async function close(w) { allErrs.push(...w.p.errs); if (w.p.errs.length) L.log('page errors:', w.p.errs); await w.b.close() }
/* everything drawn, judged (no picture inside: pictures are taken where the step says) */
function verdict(ms, exp) { return A.judgeAll(ms, exp, true) }
async function tapWhere(p, sel, name) { await p.locator(sel).filter({ visible: true }).first().scrollIntoViewIfNeeded(); await L.wait(p, 250); return L.tapPic(p, sel, name) }

if (want('P1')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 0)
  const ms = await A.rd(p, L.daySel(0)); const j = verdict(ms, MON_WEEK); const kl = await L.keyLine(p, L.daySel(0)); const jk = A.judgeKey(kl, KEY_LIVE)
  L.check('P1-week', j.ok, 'phone week Monday: older colour only / dots, AL3 solid, waiting dotted / hollow 4', j.ok ? j.good.length + ' good' : j.bad, await L.pic(p, 'P1-P-mon-head', `${L.daySel(0)} .alkey`, 60))
  L.check('P1-key', jk.ok, 'phone key line', jk.why)
  await L.pic(p, 'P1-P-mon-top')
  /* rows unchanged: none of the marked boxes wider than its row; the page never scrolls sideways */
  const sideways = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  L.log('page sideways overflow', sideways)
  /* the plans menu → AL2, by taps */
  const t1 = await tapWhere(p, '#eWeek [data-planmenu="0"]', 'P1-P-tap-plans')
  const t2 = await tapWhere(p, '.wavemenu [data-planpv="2026-07-13#2"]', 'P1-P-tap-al2')
  const lm = await A.rd(p, L.daySel(0)); const lk = await L.keyLine(p, L.daySel(0))
  const leak = Object.entries(lm).filter(([, m]) => /3$|4$/.test(m.st) || /dotted/.test(m.deco) || (m.after && m.after.bd === 'dotted'))
  const n2 = Object.values(lm).filter(m => m.st === 'new2'), bad2 = Object.values(lm).map(m => A.judge(m, m.st)).filter(x => !x.ok)
  L.check('P1-look-al2', !leak.length && n2.length >= 3 && !bad2.length && A.judgeKey(lk, [['AL1', 'old'], ['AL2', 'new']]).ok, 'phone look at AL2: AL2 orange solid / "2", AL1 colour only / dots, nothing mint, lilac or dotted, key AL1 AL2', { leak: leak.map(x => x[0]), n2: n2.length, bad2, k: lk && lk.text }, await L.pic(p, 'P1-P-look-al2'))
  L.log('taps', t1, t2)
  await tapWhere(p, '#eWeek [data-golive="0"]', 'P1-P-tap-back-live')
  const bm = await A.rd(p, L.daySel(0)); const bj = verdict(bm, MON_WEEK)
  L.check('P1-back-live', bj.ok && A.judgeKey(await L.keyLine(p, L.daySel(0)), KEY_LIVE).ok, 'phone back to live: the live reading exactly', bj.ok ? 'ok' : bj.bad)
  await close(w)
}
if (want('P2')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 0)
  await tapWhere(p, '#eWeek [data-sbday="0"]', 'P2-P-tap-board-door')
  L.log('board up', await L.boardUp(p))
  const bk = await L.keyLine(p, '#schedBoard')
  L.check('P2-board-key', A.judgeKey(bk, KEY_LIVE).ok, 'phone board key line (live)', A.judgeKey(bk, KEY_LIVE).why, await L.pic(p, 'P2-P-board-strip', '#schedBoard .alkey', 80))
  const sw = await p.evaluate(() => { const b = document.querySelector('#schedBoard'); return b ? b.scrollWidth - b.clientWidth : null })
  L.log('board sideways overflow', sw)
  await tapWhere(p, '#schedBoard [data-planmenu="0"]', 'P2-P-tap-board-plans')
  await tapWhere(p, '.wavemenu [data-planpv="2026-07-13#1"]', 'P2-P-tap-board-al1')
  const ms = await A.rd(p, '#schedBoard'); const kl = await L.keyLine(p, '#schedBoard')
  const gones = Object.entries(ms).filter(([, m]) => m.gone)
  const others = Object.entries(ms).filter(([, m]) => m.st !== 'new1')
  L.check('P2-look-al1', A.judgeKey(kl, [['AL1', 'new']]).ok && gones.length >= 3 && gones.every(([, m]) => A.judge(m, 'new1').ok) && !others.length, 'phone board look at AL1: strip key "AL1" only, three emptied places a solid "1", nothing later', { k: kl && kl.text, gones: gones.map(([k, m]) => m.text + ' ' + (m.after && m.after.c)), others: others.map(x => x[0]) }, await L.pic(p, 'P2-P-board-look-al1'))
  await L.pic(p, 'P2-P-board-look-al1-strip', '#schedBoard .alkey', 80)
  /* the emptied rear seat on the board's look, framed */
  await L.pic(p, 'P2-P-board-look-al1-rcp', '#schedBoard .sb-slot.algone', 60)
  await close(w)
}
if (want('P3')) {
  const w = await open(['us', 'us']); const p = w.p
  await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
  const vroot = '#vWeek section.day[data-day="0"]'
  const ms = await A.rd(p, vroot); const kl = await L.keyLine(p, vroot)
  const waits = Object.entries(ms).filter(([, m]) => /^wait/.test(m.st) || /dotted/.test(m.deco) || (m.after && m.after.bd === 'dotted'))
  L.check('P3-member-issued', !waits.length && A.judgeKey(kl, [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'new']]).ok && Object.values(ms).filter(m => m.st === 'new3').length >= 4, 'member on the phone: the issued face, AL3 solid, nothing waiting, no "waiting" on the key', { waits: waits.map(x => x[0]), k: kl && kl.text }, await L.pic(p, 'P3-P-member-mon-head', `${vroot} .alkey`, 120))
  await L.pic(p, 'P3-P-member-mon')
  await close(w)
}
if (want('P4')) {
  const w = await open(); const p = w.p
  await L.weekDay(p, 0)
  const r = await L.publishAL(p, 0); L.check('P4-pub', JSON.stringify(r.st.als) === '[1,2,3,4]', 'phone: Monday AL4 out', r)
  const ms = await A.rd(p, L.daySel(0)); const kl = await L.keyLine(p, L.daySel(0))
  const n4 = Object.entries(ms).filter(([, m]) => m.st === 'new4'), o3 = Object.entries(ms).filter(([, m]) => m.st === 'old3'), wt = Object.entries(ms).filter(([, m]) => /^wait/.test(m.st))
  const bad = Object.values(ms).map(m => A.judge(m, m.st)).filter(x => !x.ok)
  L.check('P4-week', n4.length >= 8 && o3.length >= 3 && !wt.length && !bad.length && A.judgeKey(kl, [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'old'], ['AL4', 'new']]).ok, 'phone week at once: AL4 solid, AL3 colour only, nothing waiting', { n4: n4.map(x => x[0]), o3: o3.map(x => x[0]), bad, k: kl && kl.text }, await L.pic(p, 'P4-P-mon-after-al4'))
  await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
  const vm = await A.rd(p, '#vWeek section.day[data-day="0"]'); const vk = await L.keyLine(p, '#vWeek section.day[data-day="0"]')
  L.check('P4-view', Object.values(vm).filter(m => m.st === 'new4').length >= 8 && !Object.values(vm).some(m => /^wait|^new[123]/.test(m.st)) && A.judgeKey(vk, [['AL1', 'old'], ['AL2', 'old'], ['AL3', 'old'], ['AL4', 'new']]).ok, 'phone View-only at once: AL4 newest', { sts: Object.entries(vm).map(([k, m]) => k + '=' + m.st), k: vk && vk.text }, await L.pic(p, 'P4-P-view-after-al4'))
  await close(w)
}
L.log('ALL PAGE ERRORS', allErrs)
L.saveResults(process.env.ALW_RES || 'alw-a-phone-results.json')
