import { npm, note, run } from './trial.mjs'
note('prep', 'P0 installs start')
const rs = await Promise.all([
  npm('A', 'prep', 'install-A', 'run pc -- ci', { quiet: true }),
  npm('B', 'prep', 'install-B', 'run pc -- ci', { quiet: true }),
  npm('C', 'prep', 'install-C', 'ci', { quiet: true })
])
rs.forEach((r, i) => note('prep', `install ${'ABC'[i]} exit ${r.code}; last: ${r.out.slice(-3).join(' | ')}`))
