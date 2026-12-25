import { readFileSync, writeFileSync } from 'node:fs'
const f = 'D:/raptor-work/595/walks/2026-12-25-fixes-2/f2-base.mjs'
let t = readFileSync(f, 'utf8')
const sub = (a, b) => { if (!t.includes(a)) { console.log('MISSING', a.slice(0, 60)); return } t = t.replace(a, () => b) }
sub("export async function world(browser, { size = 'desk', state, at } = {}) {", "export const LIVE = 'https://seejiaokai.github.io/Raptor'\nexport async function world(browser, { size = 'desk', state, at, live, w, h, scale } = {}) {")
sub("  await serve(ctx)\n", "  if (live) ctx.live = LIVE; else await serve(ctx)\n")
sub("await p.goto(BASE + '/')", "await p.goto((p.context().live || BASE) + '/')")
sub("viewport: { width: 1229, height: 800 }, deviceScaleFactor: 1 }", "viewport: { width: w || 1229, height: h || 800 }, deviceScaleFactor: scale || 1 }")
writeFileSync(f, t); console.log('patched')
