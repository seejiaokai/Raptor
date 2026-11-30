/* [AL-LOOK]'s questions page (chat 221, 29 Nov 26): stages, through the app's own writes and its own sign-off and publish
   buttons, on a desktop, a fresh demo week (week of Mon 13 Jul):
     Mon (0)  published; AL1 changes two times; AL2 a time and a pilot; AL3 ONLY takes a man off a duty desk (no mark)
     Tue (1)  published; a flight's remark cleared, then published as AL1
     Wed (2)  published; the first wave's Traffic lines changed, waiting to go out as AL1
     Thu (3)  published; then a leave request filed for one man, waiting under Unavailable
   Saves one store (q-state). The busy Monday of the colours try-out (its stage2.mjs, AL6 out, AL7 waiting) is staged
   apart and read by shoot.mjs too. Nothing here builds. Run from raptor-port/:
     GW_URL=http://localhost:4817/ GW_STATE=<scratch> node docs/mock/2026-11-29-al-look-questions/stage.mjs */
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const d = await K.world('d')
const p = d.p
await K.signIn(p)
await K.go(p, 'editsched')
const sec = di => p.locator(`#eWeek section.day[data-day="${di}"]`)
const note = () => p.evaluate(() => { const t = document.getElementById('toastEl'); return t ? t.textContent.trim() : '' })
const state = di => p.evaluate(di => ({ als: (window.SCHED.als || []).filter(a => +a.di === di).length, orig: !!(window.SCHED.orig || {})[di], pend: window.pendCount(), ver: window.verLabel(window.dayCurVer(di)) }), di)
async function sign(di, pick) {
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const sel = sec(di).locator(`select[data-sign="${k}"]`)
    const v = await sel.evaluate((s, pick) => (s.options[pick] || s.options[1]).value, pick)
    await sel.selectOption(v); await K.wait(p, 250)
  }
}
async function publishOrig(di) {
  await sec(di).evaluate(e => e.scrollIntoView({ inline: 'start' }))
  await sign(di, 1)
  await sec(di).locator(`[data-beak="${di}"]`).click(); await K.wait(p, 900)
  const s = await state(di); K.log(`day ${di} published`, JSON.stringify(s), '|', await note())
  if (!s.orig) throw new Error(`day ${di} did not publish`)
}
async function publishAL(di, n) {
  await sign(di, 1 + (n % 2))
  await sec(di).locator(`[data-alpub="${di}"]`).click(); await K.wait(p, 900)
  const s = await state(di); K.log(`day ${di} published AL${n}`, JSON.stringify(s), '|', await note())
  if (s.als !== n) throw new Error(`AL${n} did not go out on day ${di}: ` + JSON.stringify(s))
}
async function change(di, label, texts, seats = [], inputs = []) {
  const bad = await p.evaluate(([texts, seats, inputs]) => {
    const bad = []
    for (const [k, v] of texts) { try { window.txtSet(k, v) } catch (e) { bad.push(k + ': ' + e.message) } }
    for (const [k, v] of seats) { try { window.fillSlot(k, v) } catch (e) { bad.push(k + ': ' + e.message) } }
    for (const row of inputs) { try { window.fileInput(row) } catch (e) { bad.push('input: ' + e.message) } }
    window.afterSchedMutate()
    return bad
  }, [texts, seats, inputs])
  await K.wait(p, 700)
  K.log(label, JSON.stringify(await state(di)), bad.length ? 'REFUSED ' + bad.join(' | ') : '')
}
const marks = di => p.evaluate(di => {
  const s = document.querySelector(`#eWeek section.day[data-day="${di}"]`), out = {}
  for (const e of s.querySelectorAll('[data-alc],[data-aln]')) {
    if (e.classList.contains('verchip')) continue
    const k = (e.hasAttribute('data-aln') ? 'waiting AL' + e.getAttribute('data-aln') : 'out AL' + e.getAttribute('data-alc')) + (e.classList.contains('seat') ? ' puck' : ' words')
    out[k] = (out[k] || 0) + 1
  }
  return out
}, di)

/* MONDAY — Q2 and Q3 */
await publishOrig(0)
await change(0, 'Mon AL1 staged', [[`ap:0.0.str`, '0745'], [`ff:0.0.0.to`, '1250']])
await publishAL(0, 1)
await change(0, 'Mon AL2 staged', [[`ff:0.0.1.to`, '1335']], [[`0.0.0.0.p`, 'pike']])
await publishAL(0, 2)
const desk = await p.evaluate(() => {
  const k = 'd:0.0.1', was = window.slotVal(k)
  try { window.fillSlot(k, '') } catch (e) { return { k, was, err: e.message } }
  window.afterSchedMutate()
  return { k, was, now: window.slotVal(k) }
})
K.log('Mon AL3: off the desk', JSON.stringify(desk))
await K.wait(p, 600)
K.fact('stage', 'desktop', 'Mon marks before AL3 goes out', await marks(0))
await publishAL(0, 3)
K.fact('stage', 'desktop', 'Mon marks at AL3 (removal only)', await marks(0))

/* TUESDAY — Q5: a flight remark cleared, waiting */
await publishOrig(1)
const rmk = await p.evaluate(() => {
  for (const k of ['fr:1.0.0.0', 'fr:1.0.0.1', 'fr:1.0.1.0', 'fr:1.1.0.0']) { const v = window.txtGet(k); if (v && String(v).trim()) return { k, v } }
  return null
})
K.log('Tue remark to clear', JSON.stringify(rmk))
if (!rmk) throw new Error('no flight remark found on Tuesday')
await change(1, 'Tue remark cleared', [[rmk.k, '']])
K.fact('stage', 'desktop', 'Tue cleared remark', rmk)
K.fact('stage', 'desktop', 'Tue marks, waiting', await marks(1))
await publishAL(1, 1)
K.fact('stage', 'desktop', 'Tue marks, AL1 out', await marks(1))

/* WEDNESDAY — Q7: the first wave's Traffic lines changed, waiting */
await publishOrig(2)
const tr = await p.evaluate(() => {
  const w = window.DAYS[2].waves[0], old = (w.traffic || []).slice()
  const now = old.length ? [old[0] + ' (MOVED 30 MIN)', ...old.slice(1)] : ['AR-12 BLK 150-200 0930-1030']
  w.traffic = now
  window.markEdit('tr:2.0', old.join(' · '), now.join(' · '))
  window.afterSchedMutate()
  return { old, now, pend: window.pendCount() }
})
K.log('Wed traffic changed', JSON.stringify(tr))
K.fact('stage', 'desktop', 'Wed traffic', tr)
K.fact('stage', 'desktop', 'Wed marks', await marks(2))

/* THURSDAY — Q6: a leave request filed after publishing, under Unavailable */
await publishOrig(3)
await change(3, 'Thu request filed', [], [], [{ person: 'krait', date: 'Jul 16', allday: true, type: 'OL', remarks: 'Overseas leave', mod: '2026-07-16' }])
K.fact('stage', 'desktop', 'Thu marks', await marks(3))
K.fact('stage', 'desktop', 'people', await p.evaluate(() => {
  const P = window.PEOPLE, all = Array.isArray(P) ? P : Object.values(P || {})
  const one = all[0] || {}
  return { shape: Array.isArray(P) ? 'array' : typeof P, keys: Object.keys(one).slice(0, 12),
    who: ['pike', 'krait', 'hex', 'razer'].map(id => { const x = all.find(q => q && Object.values(q).includes(id)); return x ? JSON.stringify(x).slice(0, 160) : id + ' missing' }) }
}))

K.log('saved', await K.saveState(d.ctx, 'q-state'))
if (p.errs.length) K.log('ERRORS', p.errs.join(' | '))
await d.b.close()
