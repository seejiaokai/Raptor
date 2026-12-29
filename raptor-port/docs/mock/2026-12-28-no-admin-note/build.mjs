import { readFileSync, writeFileSync } from 'node:fs'
const D = 'D:/raptor-work/632/draw/'
const html = readFileSync(D + 'src.html', 'utf8').replace(/\{\{(.+?)\}\}/g, (_, n) => 'data:image/png;base64,' + readFileSync(`${D}pics/${n}.png`).toString('base64'))
writeFileSync(D + 'page/index.html', html)
console.log('page', html.length)
