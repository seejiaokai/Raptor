import { readFileSync, writeFileSync } from 'node:fs'
const W = 'D:/raptor-work/595/walks/2026-12-25-fixes-2/'
const edit = (f, subs) => { let t = readFileSync(W + f, 'utf8'); for (const [a, b] of subs) { if (!t.includes(a)) { console.log('MISSING', f, a.slice(0, 60)); continue } t = t.replace(a, () => b) } writeFileSync(W + f, t) }
edit('f2-base.mjs', [
  ['{ size = \'desk\', state, at, live, w, h, scale } = {}', '{ size = \'desk\', state, at, live, w, h, scale, bare } = {}'],
  ['...(phone ? {', '...(bare ? { viewport: null } : phone ? {'],
])
edit('f2-repl.mjs', [
  ['if (!process.env.NOPHONE) S.phone = await launchWalk(BASE, webkit, { headless: true })', "if (process.env.D125) S.d125 = await launchWalk(BASE, chromium, { headless: true, args: ['--force-device-scale-factor=1.25', '--window-size=1229,800'] })\nelse if (!process.env.NOPHONE) S.phone = await launchWalk(BASE, webkit, { headless: true })"],
])
console.log('patched')
