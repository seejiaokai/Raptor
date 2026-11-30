/* [AL-LOOK] round 4 (chat 223, 30 Nov 26): reads the fresh demo week for the cases the round-4 cards stage — the four
   people's roles, each day's desks, programme rows, sim rows, stores and remarks, and the Traffic buttons. Reads only.
   Run from raptor-port/:  GW_URL=http://localhost:4817/ GW_STATE=<scratch> node docs/mock/2026-11-29-al-look-questions/probe-r4.mjs */
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const d = await K.world('d')
const p = d.p
await K.signIn(p)
await K.go(p, 'editsched')
const out = await p.evaluate(() => {
  const P = window.PEOPLE || {}
  const all = Array.isArray(P) ? P : Object.values(P)
  const who = {}
  for (const cs of ['CINCH', 'BASHER', 'KRAKEN', 'WARDEN']) {
    const x = all.find(q => q && String(q.cs || '').toUpperCase() === cs)
    who[cs] = x ? JSON.stringify(x).slice(0, 260) : 'missing'
  }
  const days = (window.DAYS || []).map((D, di) => {
    const keys = Object.keys(D || {})
    return { di, keys: keys.slice(0, 30), sample: JSON.stringify(D).slice(0, 1600) }
  })
  return { who, peopleShape: Array.isArray(P) ? 'array' : typeof P, firstKeys: Object.keys(all[0] || {}), days }
})
console.log(JSON.stringify(out, null, 1))
/* what the week draws: text keys and slot keys present per day */
const dom = await p.evaluate(() => {
  const r = {}
  for (const s of document.querySelectorAll('#eWeek section.day')) {
    const di = s.getAttribute('data-day')
    const txt = [...s.querySelectorAll('[data-txt]')].map(e => e.getAttribute('data-txt') + '=' + e.textContent.trim().slice(0, 24)).filter(x => !/=$/.test(x))
    const fills = [...s.querySelectorAll('[data-fill]')].map(e => e.getAttribute('data-fill'))
    const slots = [...s.querySelectorAll('[data-slot]')].map(e => e.getAttribute('data-slot') + '=' + e.textContent.trim().slice(0, 12))
    const rows = [...s.querySelectorAll('.pl-row,.acrow')].map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 60))
    const tr = [...s.querySelectorAll('button')].filter(b => /traffic/i.test(b.textContent)).map(b => b.outerHTML.slice(0, 160))
    r[di] = { txt: txt.slice(0, 120), fills: fills.slice(0, 80), slots: slots.slice(0, 80), rows: rows.slice(0, 60), tr }
  }
  return r
})
console.log(JSON.stringify(dom, null, 1))
await d.b.close()
