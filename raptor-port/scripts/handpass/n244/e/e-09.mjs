// e-09 v1 - walker E, E13 (F55, A40 PC): every kind of row inside a fold measured beside the page's own rows. On `mix`
// as Hunter: 142's own People / Outgoing (Cinch) / Incoming (Basher) rows, and 149's fold (People, Outgoing with each
// kind of tag, Incoming); on `cards` as Kestrel: 142's fold (pilots, WSOs, ground crew, the held Torch, no sign-in).
// Per row: its height, the name's and the sub-line's left edge, one line or two, and any tag's height and middle against
// the sub-line's middle; the row's right edge against the list's.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, users, sleep, say, shot, openFold, rest, TMP } from './e-lib.mjs'
say('e-09 v1')
const measure = (s, scope) => s.page.evaluate(scope => [...document.querySelectorAll(`${scope} .acc-row[data-person]`)].filter(r => r.getBoundingClientRect().height > 1).map(r => {
  const b = r.getBoundingClientRect(), n = r.querySelector('.acc-name')?.getBoundingClientRect(), sub = r.querySelector('.acc-sub'), sb = sub?.getBoundingClientRect(), t = r.querySelector('.od-po')?.getBoundingClientRect()
  const list = r.closest('.acc-list')?.getBoundingClientRect()
  const subLine = sub ? parseFloat(getComputedStyle(sub).lineHeight) || 16 : 0
  return { cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), kind: (sub?.textContent || '').match(/Pilot|WSO|Personnel|Ground|SANS/)?.[0] || '?', h: +b.height.toFixed(1), nameX: +(n.left - b.left).toFixed(1), subX: sb ? +(sb.left - b.left).toFixed(1) : null, subLines: sb ? Math.round(sb.height / subLine) : null, tagH: t ? +t.height.toFixed(1) : null, tagMidVsSub: t && sb ? +((t.top + t.height / 2) - (sb.top + sb.height / 2)).toFixed(1) : null, rightGap: list ? +(list.right - b.right).toFixed(1) : null }
}), scope)
const sum = rows => { const by = {}; for (const r of rows) { const k = r.kind + (r.tagH ? '+tag' : ''); (by[k] ||= []).push(r) } return Object.fromEntries(Object.entries(by).map(([k, v]) => [k, { n: v.length, h: [...new Set(v.map(x => x.h))], nameX: [...new Set(v.map(x => x.nameX))], subX: [...new Set(v.map(x => x.subX))], subLines: [...new Set(v.map(x => x.subLines))], tagH: [...new Set(v.map(x => x.tagH))], tagMid: [...new Set(v.map(x => x.tagMidVsSub))], rightGap: [...new Set(v.map(x => x.rightGap))], eg: v[0].cs }])) }
const facts = {}
{
  const s = await open('mix')
  try {
    await signIn(s, 'ad2'); await users(s); await sleep(700)
    facts.own142 = sum(await measure(s, '#page-admin [data-testid="acc-groups"]'))
    facts.ownOut = sum(await measure(s, '#accOutgoing')); facts.ownIn = sum(await measure(s, '#accIncoming'))
    const u = await openFold(s, 149)
    facts.fold149 = sum(await measure(s, `#page-admin .od-arch:has([data-fold="${u}"])`))
    await s.page.evaluate(u => document.querySelector(`#accFOut-${u}`).scrollIntoView({ block: 'start' }), u); await s.page.evaluate(() => window.scrollBy(0, -150)); await rest(s)
    await shot(s, 'E13-1-fold149-rows-measured')
    facts.errsM = s.errs
  } finally { await done(s) }
}
{
  const s = await open('cards')
  try {
    await signIn(s, 'ad9'); await users(s); await sleep(700)
    const u = await openFold(s, 142)
    facts.fold142 = sum(await measure(s, `#page-admin .od-arch:has([data-fold="${u}"])`))
    facts.own149 = sum(await measure(s, '#page-admin [data-testid="acc-groups"]'))
    facts.errsC = s.errs
  } finally { await done(s) }
}
await closeAll()
writeFileSync(resolve(TMP, 'e-09.json'), JSON.stringify(facts, null, 1))
for (const k of Object.keys(facts)) say(k, JSON.stringify(facts[k]))
