// h-make-lib - writes h-lib.mjs: the questions kit's u6-lib.mjs copied whole, with five changes so the worlds are made
// and checked on the FROZEN build served from inside the test browser (serveDist - no port) and laid in by layWorld:
// ROOT one folder deeper, the origin, the bundle read from the frozen build, the scratch folder, and world() serving
// the frozen build and laying a saved world. The kit itself is changed in nothing.
// node scripts/handpass/n235/host/h-make-lib.mjs   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
const src = 'docs/mock/2026-12-02-msq-s2-u6-questions/u6-lib.mjs'
let s = readFileSync(src, 'utf8')
const swap = (a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a.slice(0, 60)); s = s.replace(a, () => b) }
swap("export const ROOT = resolve(HERE, '../../..')", "export const ROOT = resolve(HERE, '../../../..')")
swap("export const ORIGIN = 'http://localhost:4756'", "export const ORIGIN = 'http://localhost:4790'\nexport const DIST = process.env.H_DIST\nif (!DIST) throw new Error('set H_DIST to the frozen build')")
swap("export const BUNDLE = 'index-BgsJKOC5.js'", "export const BUNDLE = (await import('node:fs')).readdirSync(resolve(DIST, 'assets')).find(f => /^index-.*\\.js$/.test(f))")
swap("export const OUT = process.env.P_OUT || HERE", "export const OUT = process.env.P_OUT || resolve(ROOT, '.tmp/n235-host/pics')")
swap("export const TMP = resolve(ROOT, '.tmp/u6-draw')", "export const TMP = resolve(ROOT, '.tmp/n235-host')")
swap("export const VERSION = 'u5-lib v1 (1 Dec 26, U5 drawings, bundle index-BgsJKOC5.js at :4746)'", "export const VERSION = 'h-lib v1 (3 Dec 26, U6 worlds on the frozen build ' + BUNDLE + ', served inside the browser)'")
swap("const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')", "const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')\nimport { serveDist, layWorld } from '../../../drawcheck/lib.mjs'")
const a = s.indexOf('  const items = state?.origins')
const b = s.indexOf('  const page = await ctx.newPage()')
if (a < 0 || b < 0) throw new Error('world body not found')
s = s.slice(0, a) + "  await serveDist(ctx, ORIGIN, DIST)\n  if (state) say('  laid', await layWorld(ctx, state, ORIGIN), 'keys')\n" + s.slice(b)
s = '// h-lib - made by h-make-lib.mjs from the questions kit\'s u6-lib.mjs (3 Dec 26, chat 235, U6\'s FULL check): see that file.\n' + s
writeFileSync('scripts/handpass/n235/host/h-lib.mjs', s)
console.log('h-lib written', s.length)
