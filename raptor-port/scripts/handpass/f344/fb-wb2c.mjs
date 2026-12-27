// WB2 control — no pick at all: Balances Days taken + a name, leave to Help, come back (does ordinary navigation reset the Leave War?)
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb2c', 'fb-wb2c v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  await L.toBal(s)
  await A.press(s, L.TT('bal-view-taken'), null, 500)
  const nar = await L.balType(s, 'Reaper')
  await A.go(s, 'help'); await sleep(800)
  await A.go(s, 'leavewar'); await sleep(900)
  const onTab = await L.shown(s, L.TT('bal-view-bal'))
  const p1 = await shot(s, `${tag}-ctl-1-return`)
  if (!onTab) await A.press(s, L.TT('lw-tab-balances'), null, 600)
  const a = await L.bal(s)
  const p2 = await shot(s, `${tag}-ctl-2-balances`)
  row(`${tag} WB2 control: Help and back with NO pick`, 'RECORD', { onBalancesOnReturn: onTab, afterTabPress: a, narrowedBefore: nar.people }, [p1, p2])
}
await A.finish()
