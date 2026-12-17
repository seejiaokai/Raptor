// Throwaway preload (K9, F1(d)): pauses 15 s just before the command's number is written to
// owner.txt, stretching the moment after the command started. Changes no repository file.
const fs = require('node:fs')
const { syncBuiltinESMExports } = require('node:module')
const append = fs.appendFileSync
let paused = false
fs.appendFileSync = function (file, data, ...rest) {
  if (!paused && /^child-pid: [0-9]/.test(String(data))) {
    paused = true
    console.error('TRIAL: numeric registration paused', process.pid)
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15000)
  }
  return append.call(this, file, data, ...rest)
}
syncBuiltinESMExports()
