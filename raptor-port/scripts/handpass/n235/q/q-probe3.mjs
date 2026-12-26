// q-probe3 v1 - walker Q: at SE200, how a row and a fold are drawn (to aim J54/J35/J38's taps)
import { open, signIn, go, users, say, J, closeAll, done, sleep, scrollToY } from './q-lib.mjs'
say('q-probe3 v1')
const s = await open('jump142', { P: 'SE200' })
await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
await scrollToY(s, 1500)
say(J(await s.page.evaluate(() => {
  const r = [...document.querySelectorAll('.acc-row[data-person]')].filter(e => e.getBoundingClientRect().height > 1).slice(0, 2).map(e => ({ html: e.outerHTML.slice(0, 600), box: e.getBoundingClientRect().toJSON() }))
  const folds = [...document.querySelectorAll('#page-admin [data-fold]')].map(b => ({ t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40), tag: b.tagName, h: b.getBoundingClientRect().height }))
  const outlaw = [...document.querySelectorAll('.acc-row[data-person]')].find(e => /Outlaw/.test(e.textContent))
  return { r, folds, outlaw: outlaw ? { name: outlaw.querySelector('.acc-name')?.childNodes[0]?.textContent, h: outlaw.getBoundingClientRect().height, tap: !!outlaw.querySelector('.acc-tap') } : null }
})))
await done(s); await closeAll()
