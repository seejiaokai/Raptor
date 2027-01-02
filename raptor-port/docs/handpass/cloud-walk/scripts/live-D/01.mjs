import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  k.out('browser', k.ver)
  await on(k, 'Leave War', 'leavewar', 1500).catch(async e => { k.out(String(e)); k.out((await see(k)).slice(0, 1500)) })
  k.out((await see(k)).slice(0, 1500)); k.out('where the heads stand', await k.p.evaluate(() => [...document.querySelectorAll('.mx-wrap th')].map(e => { const r = e.getBoundingClientRect(); return r.left > 0 && r.left < innerWidth && e.innerText.replace(/\s+/g, '') + '@' + Math.round(r.left + r.width / 2) + ',' + Math.round(r.top + r.height / 2) }).filter(Boolean).slice(0, 40)))
}
