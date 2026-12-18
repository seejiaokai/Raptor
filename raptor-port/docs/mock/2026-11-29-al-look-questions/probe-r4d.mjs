/* [AL-LOOK] round 4 (chat 223): where the Scheduler Board draws one person's rows (PERSON), Thursday by default. Reads only. */
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const path = await import('node:path')
const DI = +(process.env.DI || 3), WHO = process.env.PERSON || 'krait'
const w = await K.world('d', path.join(K.STATE, (process.env.STORE || 'r4-thu-al1') + '.json')); const p = w.p
await K.signIn(p)
await K.board(p, w.sz, DI)
console.log(JSON.stringify(await p.evaluate(who => [...document.querySelectorAll(`#schedBoard [data-person="${who}"]`)].filter(e => e.getBoundingClientRect().width).map(e => {
  let r = e; for (let i = 0; i < 3 && r.parentElement; i++) r = r.parentElement
  return { cls: r.className, html: r.outerHTML.replace(/\s+/g, ' ').slice(0, 900) }
}), WHO), null, 1))
await w.b.close()
