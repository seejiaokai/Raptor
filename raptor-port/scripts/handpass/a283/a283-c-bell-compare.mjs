// a283-c-bell-compare v1 (walker C, chat A283, 5 Dec 26) — compares a283-c-bell's readings on this build with the same
// run on the build before BL3 / BL4 (walk-scripts.md §8: what must not move, read as text). Prints every difference.
//   cd raptor-port && node scripts/handpass/a283/a283-c-bell-compare.mjs
import { readFileSync } from 'node:fs'
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/215878684019/scratchpad/walk-c/'
const a = JSON.parse(readFileSync(SCR + 'look-bell.json', 'utf8')), b = JSON.parse(readFileSync(SCR + 'look-bell-before.json', 'utf8'))
const flat = (o, p = '', out = {}) => { if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) flat(v, p ? p + '.' + k : k, out) } else out[p] = o; return out }
const A = flat(a), B = flat(b)
const keys = [...new Set([...Object.keys(A), ...Object.keys(B)])]
const diff = keys.filter(k => JSON.stringify(A[k]) !== JSON.stringify(B[k]))
console.log('a283-c-bell-compare v1 — readings compared:', keys.length, '· differing:', diff.length)
for (const k of diff) console.log(' ', k, '| this build:', JSON.stringify(A[k]), '| before:', JSON.stringify(B[k]))
