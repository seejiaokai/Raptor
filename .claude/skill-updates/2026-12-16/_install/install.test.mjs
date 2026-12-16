import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {replaceFiles} from './install.mjs'

// Exercise only disposable siblings of this test. Never call the CLI.
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(import.meta.dirname, 'test-'))
  t.after(() => fs.rmSync(dir, {recursive:true}))
  const files = ['guide', 'log', 'date'].map(p => path.join(dir,p))
  const original = Buffer.from('original\r\n')
  const replacement = Buffer.from('replacement\n')
  const entries = files.map(target => ({target,original,replacement}))
  for (const file of files) fs.writeFileSync(file,original)
  const run = (overrides, rehearse) =>
    replaceFiles(entries, path.join(dir,'recovery'), rehearse, {...fs,...overrides})
  const verify = (...expected) => files.forEach((p,i) =>
    assert.deepEqual(fs.readFileSync(p), expected[i] ?? original))
  return {files,run,verify,replacement,dir}
}

test('interruption after the second rename restores even that target', t => {
  const {files,run,verify} = fixture(t)
  let interrupted = false
  assert.throws(() => run({renameSync(from,to) {
    fs.renameSync(from,to)
    if (!interrupted && to === files[1]) {
      interrupted = true
      throw Error('interrupted')
    }
  }}), /interrupted/)
  verify()
})

test('a concurrent log addition survives and earlier changes roll back', t => {
  const {files,run,verify} = fixture(t)
  const edit = Buffer.from('another writer')
  assert.throws(() => run({renameSync(from,to) {
    fs.renameSync(from,to)
    if (to === files[0]) fs.writeFileSync(files[1],edit)
  }}), /concurrent/)
  verify(undefined,edit)
})

test('a failed rehearsal restore does not strand the other files, and is retried', t => {
  const {files,run,verify,replacement} = fixture(t)
  let restoring = false, attempts = 0
  assert.throws(() => run({renameSync(from,to) {
    if (restoring && to === files[1] && ++attempts === 1) throw Error('restore failed')
    fs.renameSync(from,to)
  }}, () => {
    verify(replacement,replacement,replacement)
    restoring = true
  }), /restore failed/)
  assert.equal(attempts,2)
  verify()
})

test('persistent restore failure leaves recoverable originals and reports the path', t => {
  const {files,run,verify,replacement,dir} = fixture(t)
  let restoring = false
  assert.throws(() => run({renameSync(from,to) {
    if (restoring && to === files[1]) throw Error('locked')
    fs.renameSync(from,to)
  }}, () => { restoring = true }), /recovery.*log/)
  verify(undefined,replacement)
  assert.deepEqual(fs.readFileSync(path.join(dir,'recovery','1.bak')),fs.readFileSync(files[0]))
})

test('a final check catches a late edit and keeps both versions', t => {
  const {files,run,verify,dir} = fixture(t)
  const edit = Buffer.from('late edit')
  assert.throws(() => run({renameSync(from,to) {
    fs.renameSync(from,to)
    if (to === files[2]) fs.writeFileSync(files[0],edit)
  }}), /concurrent/)
  verify(edit)
  assert.deepEqual(fs.readFileSync(path.join(dir,'recovery','0.bak')),fs.readFileSync(files[1]))
})

test('successful rehearsal restores originals and leaves no temporary files', t => {
  const {run,verify,replacement,dir} = fixture(t)
  run({}, () => verify(replacement,replacement,replacement))
  verify()
  assert.deepEqual(fs.readdirSync(dir).sort(),['date','guide','log'])
})

test('a partial temporary write cannot touch any original', t => {
  const {run,verify,dir} = fixture(t)
  let staged = 0, renamed = false
  assert.throws(() => run({
    writeFileSync(p,data,options) {
      if (path.basename(p).startsWith('.review-') && ++staged === 2) {
        fs.writeFileSync(p,data.subarray(0,2),options)
        throw Error('short write')
      }
      fs.writeFileSync(p,data,options)
    },
    renameSync() { renamed = true }
  }), /short write/)
  assert.equal(renamed,false)
  verify()
  assert.deepEqual(fs.readdirSync(dir).sort(),['date','guide','log'])
})

test('a rehearsal conflict survives even when the check fails', t => {
  const {files,run,verify} = fixture(t)
  const edit = Buffer.from('new log line')
  assert.throws(() => run({}, () => {
    fs.writeFileSync(files[1],edit)
    throw Error('check failed')
  }), /check failed.*concurrent/)
  verify(undefined,edit)
})

test('a completed installation retains every replacement', t => {
  const {run,verify,replacement,dir} = fixture(t)
  run({})
  verify(replacement,replacement,replacement)
  assert.deepEqual(fs.readdirSync(dir).sort(),['date','guide','log'])
})
