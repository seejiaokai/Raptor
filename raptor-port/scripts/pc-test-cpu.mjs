// Preload ONLY in disposable subprocess fixtures. Keep real admission free
// of test flags. The delta and duration are exercised by processorPercent's test.
import os from 'node:os'
import { syncBuiltinESMExports } from 'node:module'
import { resolve, sep } from 'node:path'
if (!resolve(process.env.RAPTOR_GATE_LOCK || '.').startsWith(resolve(os.tmpdir()) + sep))
  throw Error('CPU fixture requires a temporary lock')
let idle = 0
os.cpus = () => [{times:{ idle: ++idle, user: 0 }}]
syncBuiltinESMExports()
