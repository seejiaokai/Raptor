// lws226-b-cases.mjs — walker B, scenarios B2–B7 on the desktop (Saber): each a clean man × date cell, filed on the Inputs
// page with set hours; the cell (first frame and settled), the LVE beside his name, the day panel's figures and Away line
// read before and after; each against the sheet's EXPECTED (a Q36 / Q37 line is pictured and reported, never judged).
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-cases.mjs <group…>   groups: b2 b3 b4 b5 b6 b7
import path from 'node:path'
const GROUPS = process.argv.slice(2)
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'cases-' + GROUPS.join('-')}`)
const B = await import('./lws226-b-lib.mjs')
const { L, sleep, note } = B
console.log('version: lws226-b-cases 1, port', L.PORT, 'groups', GROUPS.join(','), 'out', L.OUT)

/* each: id, pid, iso, type, start, end, n (count), shape (TOP/BOTTOM/WHOLE), q (Q36/Q37 — pictured, not judged) */
const G = {
  b2: [
    { id: 'b2-0700-1300', pid: 'dice', iso: '2026-12-02', start: '07:00', end: '13:00', n: 0.5, shape: 'TOP' },
    { id: 'b2-0700-1301', pid: 'shaft', iso: '2026-12-03', start: '07:00', end: '13:01', n: 1, shape: 'WHOLE' },
    { id: 'b2-0800-1400', pid: 'snap', iso: '2026-12-04', start: '08:00', end: '14:00', n: 0.5, shape: 'TOP' },
    { id: 'b2-0800-1401', pid: 'pump', iso: '2026-12-07', start: '08:00', end: '14:01', n: 1, shape: 'WHOLE' },
    { id: 'b2-1100-1700', pid: 'mamba', iso: '2026-12-08', start: '11:00', end: '17:00', n: 0.5, shape: 'BOTTOM' },
    { id: 'b2-1100-1701', pid: 'nact', iso: '2026-12-10', start: '11:00', end: '17:01', n: 1, shape: 'WHOLE' },
  ],
  b3: [
    { id: 'b3-Q36-LL-1000-1400', pid: 'slipway', iso: '2026-12-14', start: '10:00', end: '14:00', n: 0.5, shape: 'TOP', q: 'Q36' },
    { id: 'b3-Q36-OML-1000-1400', pid: 'glass', iso: '2026-12-14', type: 'OML', start: '10:00', end: '14:00', n: 0.5, shape: 'TOP', q: 'Q36', med: 1 },
    { id: 'b3-Q36-LL-0900-1500', pid: 'razer', iso: '2026-12-15', start: '09:00', end: '15:00', n: 0.5, shape: 'TOP', q: 'Q36' },
    { id: 'b3-Q36-OML-0900-1500', pid: 'freak', iso: '2026-12-15', type: 'OML', start: '09:00', end: '15:00', n: 0.5, shape: 'TOP', q: 'Q36', med: 1 },
    { id: 'b3-Q36-LL-1130-1230', pid: 'slash', iso: '2026-12-16', start: '11:30', end: '12:30', n: 0.5, shape: 'TOP', q: 'Q36' },
    { id: 'b3-Q36-OML-1130-1230', pid: 'drill', iso: '2026-12-16', type: 'OML', start: '11:30', end: '12:30', n: 0.5, shape: 'TOP', q: 'Q36', med: 1 },
    { id: 'b3-Q36-LL-1001-1401', pid: 'taipan', iso: '2026-12-17', start: '10:01', end: '14:01', n: 0.5, shape: 'BOTTOM', q: 'Q36' },
    { id: 'b3-Q36-LL-1002-1400', pid: 'beams', iso: '2026-12-18', start: '10:02', end: '14:00', n: 0.5, shape: 'BOTTOM', q: 'Q36' },
    { id: 'b3-Q36-LL-0959-1359', pid: 'chaps', iso: '2026-12-21', start: '09:59', end: '13:59', n: 0.5, shape: 'TOP', q: 'Q36' },
    { id: 'b3-Q36-LL-1000-1358', pid: 'boosh', iso: '2026-12-22', start: '10:00', end: '13:58', n: 0.5, shape: 'TOP', q: 'Q36' },
  ],
  b4: [
    { id: 'b4-0800-1200', pid: 'prowler', iso: '2026-12-02', start: '08:00', end: '12:00', n: 0.5, shape: 'TOP' },
    { id: 'b4-0600-1200', pid: 'harpoon', iso: '2026-12-03', start: '06:00', end: '12:00', n: 0.5, shape: 'TOP' },
    { id: 'b4-1200-1800', pid: 'split', iso: '2026-12-04', start: '12:00', end: '18:00', n: 0.5, shape: 'BOTTOM' },
    { id: 'b4-1201-1601', pid: 'dj', iso: '2026-12-07', start: '12:01', end: '16:01', n: 0.5, shape: 'BOTTOM' },
    { id: 'b4-1200-1400', pid: 'bruise', iso: '2026-12-08', start: '12:00', end: '14:00', n: 0.5, shape: 'BOTTOM', amBid: true },
    { id: 'b4-Q37-LL-1200-1801', pid: 'pike', iso: '2026-12-09', start: '12:00', end: '18:01', n: 0.5, shape: 'BOTTOM', q: 'Q37' },
    { id: 'b4-Q37-OML-1200-1801', pid: 'nasty', iso: '2026-12-09', type: 'OML', start: '12:00', end: '18:01', n: 0.5, shape: 'BOTTOM', q: 'Q37', med: 1 },
  ],
  b5: [
    { id: 'b5-Q37-LL-1230-1900', pid: 'casper', iso: '2026-12-14', start: '12:30', end: '19:00', n: 0.5, shape: 'BOTTOM', q: 'Q37' },
    { id: 'b5-Q37-OML-1230-1900', pid: 'dirty', iso: '2026-12-14', type: 'OML', start: '12:30', end: '19:00', n: 1, shape: 'WHOLE', q: 'Q37', med: 1 },
    { id: 'b5-Q37-LL-1300-2000', pid: 'fantom', iso: '2026-12-15', start: '13:00', end: '20:00', n: 0.5, shape: 'BOTTOM', q: 'Q37' },
    { id: 'b5-Q37-OML-1300-2000', pid: 'stuff', iso: '2026-12-15', type: 'OML', start: '13:00', end: '20:00', n: 1, shape: 'WHOLE', q: 'Q37', med: 1 },
    { id: 'b5-Q37-LL-1201-1802', pid: 'vegas', iso: '2026-12-16', start: '12:01', end: '18:02', n: 0.5, shape: 'BOTTOM', q: 'Q37' },
    { id: 'b5-Q37-OML-1201-1802', pid: 'wolf', iso: '2026-12-16', type: 'OML', start: '12:01', end: '18:02', n: 1, shape: 'WHOLE', q: 'Q37', med: 1 },
    { id: 'b5-Q37-LL-0559-1200', pid: 'dice', iso: '2026-12-17', start: '05:59', end: '12:00', n: 0.5, shape: 'TOP', q: 'Q37' },
    { id: 'b5-Q37-OML-0559-1200', pid: 'ammo', iso: '2026-12-17', type: 'OML', start: '05:59', end: '12:00', n: 1, shape: 'WHOLE', q: 'Q37', med: 1 },
    { id: 'b5-Q37-LL-0530-1200', pid: 'shaft', iso: '2026-12-18', start: '05:30', end: '12:00', n: 0.5, shape: 'TOP', q: 'Q37' },
    { id: 'b5-Q37-OML-0530-1200', pid: 'pain', iso: '2026-12-18', type: 'OML', start: '05:30', end: '12:00', n: 1, shape: 'WHOLE', q: 'Q37', med: 1 },
    { id: 'b5-Q37-LL-0000-0601', pid: 'snap', iso: '2026-12-21', start: '00:00', end: '06:01', n: 0.5, shape: 'TOP', q: 'Q37' },
    { id: 'b5-Q37-OML-0000-0601', pid: 'spaceman', iso: '2026-12-21', type: 'OML', start: '00:00', end: '06:01', n: 1, shape: 'WHOLE', q: 'Q37', med: 1 },
    { id: 'b5-cut-wholeLL', pid: 'pump', iso: '2026-12-22', span: 'all', n: 1, shape: 'WHOLE' },
    { id: 'b5-Q37-cut-OML-0900-1400', pid: 'pump', iso: '2026-12-22', type: 'OML', start: '09:00', end: '14:00', q: 'Q37', med: 1, cut: true },
  ],
  b6: [
    { id: 'b6-2200-0200-tue', pid: 'mamba', iso: '2026-12-08', start: '22:00', end: '02:00', n: 0.5, shape: 'BOTTOM', next: true, wedAmBid: true },
    { id: 'b6-Q37-2000-0400', pid: 'nact', iso: '2026-12-15', start: '20:00', end: '04:00', n: 0.5, shape: 'BOTTOM', q: 'Q37', next: true, tail: true },
    { id: 'b6-Q37-2200-0401', pid: 'razer', iso: '2026-12-15', start: '22:00', end: '04:01', n: 0.5, shape: 'BOTTOM', q: 'Q37', next: true },
    { id: 'b6-0800-0200', pid: 'slash', iso: '2026-12-22', start: '08:00', end: '02:00', n: 1, shape: 'WHOLE', next: true },
    { id: 'b6-1800-2359', pid: 'taipan', iso: '2026-12-23', start: '18:00', end: '23:59', n: 0.5, shape: 'BOTTOM' },
    { id: 'b6-Q37-1400-1000', pid: 'beams', iso: '2026-12-28', start: '14:00', end: '10:00', n: 0.5, shape: 'BOTTOM', q: 'Q37', next: true },
  ],
  b7: [
    { id: 'b7-OML-1000-1400', pid: 'rocky', iso: '2026-12-02', type: 'OML', start: '10:00', end: '14:00', n: 0.5, shape: 'TOP', med: 1 },
    { id: 'b7-HL-0700-1300', pid: 'rocky', iso: '2026-12-03', type: 'HL', start: '07:00', end: '13:00', n: 0.5, shape: 'TOP', med: 1 },
    { id: 'b7-HL-0700-1301', pid: 'rocky', iso: '2026-12-04', type: 'HL', start: '07:00', end: '13:01', n: 1, shape: 'WHOLE', med: 1 },
    { id: 'b7-ATTC-1100-1500', pid: 'rocky', iso: '2026-12-07', type: 'ATT C', start: '11:00', end: '15:00', n: 0.5, shape: 'BOTTOM', med: 1 },
    { id: 'b7-ATTC-1300-1930', pid: 'rocky', iso: '2026-12-08', type: 'ATT C', start: '13:00', end: '19:30', n: 1, shape: 'WHOLE', med: 1 },
    { id: 'b7-ATTB-0900-1100', pid: 'rocky', iso: '2026-12-09', type: 'ATT B', start: '09:00', end: '11:00', n: 0, shape: 'ANY', med: 1 },
    { id: 'b7-OML-0900-1400', pid: 'rocky', iso: '2026-12-10', type: 'OML', start: '09:00', end: '14:00', n: 0.5, shape: 'TOP', med: 1, pmBid: true },
    { id: 'b7-kind-LL-1300-1930', pid: 'chaps', iso: '2026-12-29', start: '13:00', end: '19:30', n: 0.5, shape: 'BOTTOM', q: 'Q37', kinds: ['OML', 'LL'] },
    { id: 'b7-kind-OML-1000-1400', pid: 'boosh', iso: '2026-12-30', type: 'OML', start: '10:00', end: '14:00', n: 0.5, shape: 'TOP', med: 1, kinds: ['LL'] },
  ],
}

const S = await L.world('desktop', `B-${GROUPS.join('')}`)
const P = S.P
await L.proveBundle(S)
await L.signIn(S)
const out = []
const nextDay = iso => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10) }
const avail = d => d.availp ?? d.availw ?? 0

for (const g of GROUPS) {
  for (const c of G[g]) {
    try {
      // eslint-disable-next-line react-doctor/async-await-in-loop -- one filing after another, each read before the next
      const r = await B.kase(S, { ...c, span: c.span ?? 'custom' })
      out.push(r)
      note(S, B.fmt(r))
      const exp = c.cut ? null : c
      if (r.refusal != null || !r.filed.length) { L.check(S, c.id, false, `NOT FILED: refusal "${r.refusal}" ${r.refusalPic || ''}`); continue }
      if (exp) {
        const lveOk = c.med ? r.delta.lve === 0 : r.delta.lve === -c.n
        const avOk = c.type === 'ATT B' ? (r.delta.availp ?? 0) === 0 && (r.delta.availw ?? 0) === 0 : avail(r.delta) === -c.n
        const shOk = c.shape === 'ANY' || (r.shape === c.shape && r.first === c.shape)
        const line = `${c.start}–${c.end} ${c.type ?? 'LL'} on ${c.pid} ${c.iso}: expected ${c.n} ${c.shape} — cell ${r.shape} (first ${r.first}), LVE Δ ${r.delta.lve}, Available Δ ${avail(r.delta)}, Away "${(r.away || '').split('⟨')[0].trim()}"`
        if (c.q) note(S, `${c.q} (pictured, not judged) ${line} — matches the build's side: ${lveOk && avOk && shOk}`)
        else L.check(S, c.id, lveOk && avOk && shOk, line)
      } else {
        /* the piece kept after a medical cut: the leave's line and the whole day's figures */
        const recs = await P.evaluate(([p, d]) => window.INPUTS.filter(r => (r.person ?? r.pid ?? r.pers) === p || JSON.stringify(r).includes('"' + p + '"')).filter(r => JSON.stringify(r).includes(d)).map(r => ({ type: r.type, s: r.sTime, e: r.eTime, half: r.half, allday: r.allday })), [c.pid, c.iso])
        const cell = await B.readCell(P, c.pid, c.iso)
        note(S, `Q37 (pictured, not judged) the medical cut: ${c.pid} ${c.iso} inputs now ${JSON.stringify(recs)}; cell ${cell?.shape} "${cell?.text}" ${JSON.stringify(cell?.boxes?.map(b => b.t + '@' + b.top + '/' + b.h))}; deltas of the OML filing ${JSON.stringify(r.delta)}; day panel Away ${JSON.stringify(r.post.day?.away)}`)
        const bl = await B.balRow(S, c.pid, `${c.id}`)
        note(S, `${c.pid} Balances after the cut: ${JSON.stringify(bl.bal)}`)
      }
      /* the next day: nothing drawn, nothing charged */
      if (c.next) {
        const nd = nextDay(c.iso)
        const cn = await B.readCell(P, c.pid, nd)
        L.check(S, `${c.id}-nextday`, cn?.shape === 'EMPTY', `the day after (${nd}): cell ${cn?.shape} "${cn?.text}"`)
      }
      /* a bid beside it (admin's bid window) */
      if (c.amBid || c.wedAmBid || c.pmBid) {
        const iso = c.wedAmBid ? nextDay(c.iso) : c.iso
        const dur = c.pmBid ? 'PM' : 'AM'
        const lve0 = await B.readLve(P, c.pid)
        const bd = await B.bid(S, c.pid, iso, dur, 'LL', `${c.id}-${dur}bid`)
        const lve1 = await B.readLve(P, c.pid)
        note(S, `${c.id}: ${dur} LL bid on ${iso}: ${JSON.stringify({ opened: bd.opened, w0: bd.w0?.durs, w0text: bd.w0?.text, w1: bd.w1?.durs, w2: bd.w2?.text ?? bd.w2, before: bd.before, after: bd.after, boxes: bd.afterCell?.boxes?.map(b => b.t + '@' + b.top + '/' + b.h), lve: [lve0?.fb, lve1?.fb], pics: bd.pics })}`)
        if (c.amBid) {
          const dp = await B.dayPanel(S, iso, `${c.id}-after-ambid-day`, [c.pid])
          L.check(S, `${c.id}-ambid`, bd.afterCell?.shape === 'TOP+BOTTOM' || bd.afterCell?.shape === 'BOTTOM+TOP', `AM bid beside 12:00–14:00: cell ${bd.after}; LVE ${lve0?.fb} → ${lve1?.fb}; day panel away ${JSON.stringify(dp.away)} figs ${JSON.stringify(dp.figs)}`)
        } else L.check(S, `${c.id}-${dur}bid-refused`, !/LL.*LL/.test(bd.after) && bd.after === bd.before, `${dur} bid on ${iso}: before ${bd.before}, after ${bd.after}; window ${JSON.stringify(bd.w1?.durs)}; words "${bd.w2?.text ?? bd.w1?.text ?? ''}"`)
      }
      /* the tail of a night leave: an LL 03:00–05:00 refused, an LL 05:00–06:00 taken, the day after */
      if (c.tail) {
        const nd = nextDay(c.iso)
        const l0 = await B.readLve(P, c.pid)
        const a = await B.kase(S, { id: `${c.id}-tail-0300-0500`, pid: c.pid, iso: nd, start: '03:00', end: '05:00', day: false })
        note(S, B.fmt(a))
        L.check(S, `${c.id}-tail-0300`, a.refusal != null && !a.filed.length, `LL 03:00–05:00 on ${nd} (the tail holds to 04:00): ${a.filed.length ? 'TAKEN ' + a.filed.join(';') : 'refused "' + a.refusal + '"'} ${a.refusalPic || ''}`)
        const b2 = await B.kase(S, { id: `${c.id}-tail-0500-0600`, pid: c.pid, iso: nd, start: '05:00', end: '06:00' })
        note(S, B.fmt(b2))
        const l1 = await B.readLve(P, c.pid)
        const tue = await B.readCell(P, c.pid, c.iso)
        L.check(S, `${c.id}-tail-0500`, b2.filed.length === 1, `LL 05:00–06:00 on ${nd}: ${b2.filed.join(';') || 'refused ' + b2.refusal}; cell ${b2.shape}; LVE ${l0?.fb} → ${l1?.fb}; Tuesday's cell still ${tue?.shape}`)
      }
      /* the kind changed, hours kept */
      if (c.kinds) {
        for (const k of c.kinds) {
          const l0 = await B.readLve(P, c.pid)
          const e = await B.editInput(S, r.iid, { type: k }, `${c.id}-to-${k}-form`)
          await L.toWar(S)
          const cl = await B.readCell(P, c.pid, c.iso)
          await B.shotCell(S, c.pid, c.iso, `${c.id}-as-${k}`)
          const l1 = await B.readLve(P, c.pid)
          const dp = await B.dayPanel(S, c.iso, `${c.id}-as-${k}-day`, [c.pid])
          note(S, `${c.id}: kind changed to ${k}: saved ${e.ok} ${e.refusal || ''} rec ${JSON.stringify(e.rec)}; cell ${cl?.shape} "${cl?.text}"; LVE ${l0?.fb} → ${l1?.fb}; Away ${JSON.stringify(dp.away)}`)
        }
      }
      /* B2: the 07:00–13:01 edited to end 13:00, then back */
      if (c.id === 'b2-0700-1301') {
        for (const end of ['13:00', '13:01']) {
          const l0 = await B.readLve(P, c.pid)
          const e = await B.editInput(S, r.iid, { end }, `b2-edit-end-${end.replace(':', '')}-form`)
          await L.toWar(S)
          const cl = await B.readCell(P, c.pid, c.iso)
          await B.shotCell(S, c.pid, c.iso, `b2-edit-end-${end.replace(':', '')}-cell`)
          const l1 = await B.readLve(P, c.pid)
          const dp = await B.dayPanel(S, c.iso, `b2-edit-end-${end.replace(':', '')}-day`, [c.pid])
          const want = end === '13:00' ? ['TOP', 0.5] : ['WHOLE', -0.5]
          const dl = +(parseFloat(l1?.fb) - parseFloat(l0?.fb)).toFixed(2)
          L.check(S, `b2-edit-${end}`, e.ok && cl?.shape === want[0] && dl === want[1], `edited end to ${end} (no reload): saved ${e.ok}; cell ${cl?.shape}; LVE ${l0?.fb} → ${l1?.fb} (Δ ${dl}); Away ${JSON.stringify(dp.away)}; avail P ${dp.figs?.availp}`)
        }
      }
    } catch (e) { L.check(S, `${c.id}-crash`, false, String(e.stack || e).slice(0, 500)); await L.toWar(S).catch(() => {}) }
  }
}
L.check(S, `B-${GROUPS.join('')}-err`, S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
