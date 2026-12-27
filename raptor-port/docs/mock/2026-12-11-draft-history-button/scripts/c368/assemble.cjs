// joins check-head + the drawing's measure() (the built History button read as CLOCK) + check-tail into check.mjs
const fs = require('fs')
const src = fs.readFileSync('D:/raptor-work/361/r3-draw.mjs', 'utf8').split('\n')
const a = src.findIndex(l => l.startsWith('const measure')), b = src.findIndex((l, i) => i > a && l.startsWith('}, sel)'))
let m = src.slice(a, b + 1).join('\n')
const before = m
m = m.split("e.classList.contains('f360-hist')").join("(e.classList.contains('f360-hist') || e.classList.contains('dhist'))")
if (m === before) throw new Error('the CLOCK mapping did not apply')
const out = fs.readFileSync('D:/raptor-work/368/check-head.mjs', 'utf8') + m + '\n' + fs.readFileSync('D:/raptor-work/368/check-tail.mjs', 'utf8')
fs.writeFileSync('D:/raptor-work/368/check.mjs', out)
console.log('check.mjs written,', out.length, 'chars; measure lines', a + 1, '-', b + 1)
