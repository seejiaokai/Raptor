import test from 'node:test'
import assert from 'node:assert/strict'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'

test('M1 keeps each arrival with its save when messages are newest first', async () => {
  const rows = [], messages = []
  let pc = 100000
  const {observations: o} = await scripts.M1({event:'event',
    now: () => pc, skewMs: -60000, messages,
    create: (table, title) => ({table, data: {title}}),
    write(a, row) {
      const saved = pc - 60000
      row={...row,id:rows.length}
      rows.push(row)
      messages.unshift({recipient: 'C', text: row.data.title, at: saved + 10})
      pc += 100
      return {status: 'success', id:row.id,row, replyAt: pc, createdon: new Date(saved).toISOString()}
    },
    fresh: () => rows[0], reopen() {}, scan: () => rows, flowEvidence() {}
  })
  assert.equal(o.deliveryTime, 10)
  assert.deepEqual([o.replyTimes[0], o.replyTimes.at(-1)], [100, 15100])
  assert.deepEqual([o.arrivals[0], o.arrivals.at(-1)], [10, 15010])
})
