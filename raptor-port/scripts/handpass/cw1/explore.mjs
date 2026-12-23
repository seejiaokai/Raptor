import * as I from './lib.mjs'
await I.run('explore', ['desk', 'wk', 'cr'], async (w, k) => {
  console.log(k, w.browser.version(), await w.page.evaluate(() => new Date().toString()))
  await I.shot(w, 'x-home-' + k)
  for (const s of ['week', 'board']) {
    await I.show(w, s, 0); await I.shot(w, `x-${s}-${k}`)
    I.rec(k + s, await I.read(w, s))
    if (k !== 'desk') continue
    if (s === 'week') I.rec('model', await w.page.evaluate(() => window.DAYS[0].waves.map(v => ({ l: v.label, k: v.kind, sa: v.standalone, it: v.intimes, f: v.formations.map(f => ({ cs: f.cs, to: f.to, br: f.br, ac: f.aircraft.map(a => ({ p: a.p, w: a.w, o: a.opts, r: a.rmks })) })) }))))
    console.log(await w.page.evaluate(r => [...document.querySelectorAll(r + ' button')].filter(e => e.getClientRects().length).slice(0, 110).map(e => (e.id ? '#' + e.id : '') + '{' + Object.entries(e.dataset).map(x => x.join('=')).join(' ') + '} ' + e.textContent.trim().slice(0, 30)).join('\n'), I.root(s)))
  }
})
