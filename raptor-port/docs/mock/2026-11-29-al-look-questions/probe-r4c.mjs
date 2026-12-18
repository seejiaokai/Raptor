/* [AL-LOOK] round 4 (chat 223): reads the Scheduler Board's markup for a desk, a sim row and the Unavailable list, live and
   in a look back. Reads only. Run from raptor-port/ as probe-r4.mjs, STORE=<store> DI=<day> VER=<label or empty>. */
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const path = await import('node:path')
const DI = +(process.env.DI || 1), VER = process.env.VER || ''
const w = await K.world('d', path.join(K.STATE, (process.env.STORE || 'r4-tue-al2') + '.json')); const p = w.p
await K.signIn(p)
await K.board(p, w.sz, DI)
if (VER) {
  const v = await p.evaluate(([di, lab]) => (window.dayVersions(di) || []).map(v => v && (v.id ?? v.ver ?? v)).find(v => window.verLabel(v) === lab), [DI, VER])
  await p.evaluate(([di, v]) => window.setDayPreview(di, v), [DI, v]); await K.wait(p, 900)
}
const out = await p.evaluate(() => {
  const B = document.querySelector('#schedBoard')
  const find = re => [...B.querySelectorAll('*')].filter(e => e.children.length === 0 && re.test(e.textContent.trim()) && e.getBoundingClientRect().width)
  const up = (e, n) => { let x = e; for (let i = 0; i < n && x.parentElement; i++) x = x.parentElement; return x }
  const sh = e => e ? e.outerHTML.replace(/\s+/g, ' ').slice(0, 1400) : null
  return {
    sxo: find(/^SXO$/).slice(0, 2).map(e => sh(up(e, 2))),
    ep4: find(/^EP-4$/).slice(0, 1).map(e => sh(up(e, 3))),
    iat3: find(/^IAT-3$/).slice(0, 1).map(e => sh(up(e, 3))),
    unavail: find(/^unavailable$/i).slice(0, 1).map(e => sh(up(e, 2)).slice(0, 1400)),
    traffic: [...B.querySelectorAll('[data-air],.airbtn')].slice(0, 2).map(sh),
    wavehead: find(/^WAVE 1$/i).slice(0, 1).map(e => sh(up(e, 2))),
    pub: [...B.querySelectorAll('button')].filter(b => /publish/i.test(b.textContent)).map(sh),
    trd: find(/^Trident$/).slice(0, 1).map(e => sh(up(e, 5)).slice(0, 1400)),
  }
})
console.log(JSON.stringify(out, null, 1))
await w.b.close()
