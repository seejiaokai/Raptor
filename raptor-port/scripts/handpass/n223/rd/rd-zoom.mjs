// rd-zoom v1 - an enlarged crop of a picture: node rd-zoom.mjs <in.png> <x> <y> <w> <h> <out.png> (pixels of the file)
import * as L from './rd-lib.mjs'
import { readFileSync } from 'node:fs'
const [, , file, x, y, w, h, out] = process.argv
const b = await L.launch()
const ctx = await b.newContext({ viewport: { width: +w * 4, height: +h * 4 }, deviceScaleFactor: 1 })
const pg = await ctx.newPage()
await pg.setContent(`<body style="margin:0;overflow:hidden"><div style="width:${+w * 4}px;height:${+h * 4}px;background:url(data:image/png;base64,${readFileSync(file).toString('base64')}) -${+x * 4}px -${+y * 4}px / auto;image-rendering:pixelated;background-size:var(--s)"></div></body>`)
await pg.evaluate(([fw]) => { const i = new Image(); i.src = getComputedStyle(document.querySelector('div')).backgroundImage.slice(5, -2); return new Promise(r => { i.onload = () => { document.querySelector('div').style.setProperty('--s', (i.naturalWidth * 4) + 'px auto'); r() } }) }, [w])
await pg.screenshot({ path: out })
L.say('zoom written', out)
await L.closeAll()
