// @vitest-environment jsdom
/* EVERY WAY IN, by its own control, one hand, on a day that is out ([ASTRA-LOOK-BACK-FAULTS], D4597; D99): what it leaves waiting is
   that hand's, and its step kept one record of it. A new control that changes a day belongs here. */
import { beforeEach, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { arrow, as, cleanDay, day, di, out, press, route, waits } from '../test-support/waiting-kit'
import { ELOG } from '../engine/editlog'
import { markEdit } from '../engine/publish'
import { commitSchedVoid } from '../state/sched-commit'
import { afterSchedMutate, writeFill, writeSlot, writeText } from '../state/store'
import { askSortAll, cxCommit, sortAllCommit } from './board'
import { routeFocusOut } from './textedit'

useMsqWorld()
beforeEach(cleanDay)
const chip = (k: string) => { route({ stcfg: '0.0.0.0' }); (document.querySelector(`[data-cfg="${k}"]`) as HTMLButtonElement).click(); document.querySelector('.stmenu')?.remove() }
const line = (words: string) => {
  const box = document.createElement('span'); box.setAttribute('contenteditable', 'true'); box.dataset.itline = '0|0|0'; box.textContent = words
  document.body.append(box); try { routeFocusOut({ target: box } as any) } finally { box.remove() }
}
/* as ui/textedit.ts writes a box that is left: the value first, then its command with the line */
const box = (k: string, key: string, v: string) => { const f = day().waves[0].formations[0], was = String(f[k] ?? ''); f[k] = v; commitSchedVoid('sched.text', () => { markEdit(key, was, v) }); afterSchedMutate() }
const own = () => day().ground.findIndex((g: any) => !g.src)
const cx = (data: Record<string, string>) => { press(data); cxCommit(true, 'WX') }
const jet = () => day().waves[0].formations[0].aircraft[0]
const DOORS: Record<string, () => void> = {
  'callsign': () => writeText('ff:0.0.0.cs', 'ZZ'), 'mission': () => writeText('ff:0.0.0.msn', 'ACM'), 'take-off': () => writeText('ff:0.0.0.to', '05:10'), 'landing': () => writeText('ff:0.0.0.ld', '23:10'),
  'brief': () => writeText('ff:0.0.0.br', '04:10'), 'rally': () => writeText('ff:0.0.0.rl', '04:00'), 'jet remarks': () => writeText('fr:0.0.0.0', 'HOT PIT'), 'area': () => box('area', 'ar:0.0.0', 'AREA 9'), 'area time': () => box('atime', 'at:0.0.0', '10:10-10:50'),
  'store chip': () => chip('tpod'), 'jet red box': () => press({ lflag: '0.0.0.0' }), 'jet cancelled': () => cx({ lcx: '0.0.0.0' }), 'jet removed': () => press({ ldel: '0.0.0.0' }), 'jet added': () => press({ lac: '0.0.0' }),
  'line added': () => press({ gline: '0.0' }), 'wave removed': () => press({ gdel: '0.0' }), 'wave title': () => writeText('wl:0.0', 'WAVE X'), 'front seat': () => writeSlot('0.0.0.0.p', 'rocky'), 'seat emptied': () => writeSlot(jet().p ? '0.0.0.0.p' : '0.0.0.0.w', ''),
  'programme name': () => writeText('ap:0.0.prog', 'NEW'), 'programme sub': () => writeText('ap:0.0.sub', 'SUB'), 'programme start': () => writeText('ap:0.0.str', '05:05'), 'programme remarks': () => writeText('ap:0.0.rmks', 'R'),
  'programme red box': () => press({ pflag: '0.0' }), 'programme info': () => press({ pinfo: '0.0' }), 'programme cancelled': () => cx({ pcx: '0.0' }), 'programme added': () => press({ padd: '0' }), 'programme removed': () => press({ pdel: '0.0' }),
  'person put on': () => writeFill('a:0.0.+', 'rocky'), 'person taken off': () => writeSlot('d:0.0.0', ''),
  'note added': () => press({ nadd: '0' }), 'note removed': () => press({ ndel: '0.0' }), 'note typed': () => writeText('dn:0.0', 'typed'), 'programme note': () => writeText('pn:0', 'PN'), 'duty note': () => writeText('dtn:0', 'DN'), 'sim note': () => writeText('sn:0', 'SN'), 'ground note': () => writeText('gn:0', 'GN'),
  'note made public': () => route({ notepub: 'pn:0' }),
  'duty role': () => writeText('dr:0.0.0.role', 'ZZZ'), 'duty start': () => writeText('dr:0.0.0.str', '05:05'), 'duty holder': () => writeSlot('d:0.0.0', 'rocky'), 'duty red box': () => press({ drflag: '0.0.0' }), 'duty cancelled': () => cx({ drcx: '0.0.0' }),
  'duty row added': () => press({ dradd: '0.0' }), 'duty row removed': () => press({ drdel: '0.0.0' }), 'duty block removed': () => press({ dwdel: '0.0' }), 'duty block named': () => writeText('dl:0.0', 'BLOCK'),
  'sim label': () => writeText('sr:0.amt.0.label', 'ZZ'), 'sim start': () => writeText('sr:0.amt.0.str', '05:05'), 'sim red box': () => press({ srflag: '0.amt.0' }), 'sim cancelled': () => cx({ srcx: '0.amt.0' }), 'sim added': () => press({ sradd: '0.amt' }), 'sim block added': () => press({ sblkadd: '0' }), 'sim removed': () => press({ srdel: '0.amt.0' }),
  'ground added': () => press({ gradd: '0' }), 'ground name': () => writeText(`gr:0.${own()}.prog`, 'NEW'), 'ground start': () => writeText(`gr:0.${own()}.str`, '05:05'), 'ground red box': () => press({ grflag: `0.${own()}` }), 'ground info': () => press({ grinfo: `0.${own()}` }),
  'ground cancelled': () => cx({ grcx: `0.${own()}` }), 'ground removed': () => press({ grdel: `0.${own()}` }), 'ground person': () => writeSlot(`g:0.${own()}`, 'rocky'),
  'In-time added': () => route({ itadd: '0|0' }), 'In-time removed': () => route({ itdel: '0|0|0' }), 'In-time typed': () => line('VL IN TIME 06:30'), 'In-time cleared': () => line(''), 'In-time moved': () => arrow('mv:it.0.0.0', 'mv:it.0.0.1'),
  'waves moved': () => arrow('mv:w.0.0', 'mv:w.0.1'), 'programme moved': () => arrow('mv:p.0.0', 'mv:p.0.1'), 'note moved': () => arrow('mv:n.0.0', 'mv:n.0.1'),
  'one section sorted': () => press({ sortsec: 'w.0.0' }), 'Sort all': () => { askSortAll(di); sortAllCommit() },
}
it.each(Object.keys(DOORS))('%s', async k => {
  as('saber', 8); day().waves[0].intimes = ['VL IN TIME 09:00', 'RU IN TIME 07:00 + NOTAMS']; day().notes = [{ rid: 'n1', t: 'One' }, { rid: 'n2', t: 'Two' }]; day().prognotes = 'programme words'; out()
  const n = ELOG.rows.length
  as('hunter', 10); DOORS[k]!(); settleWorld(); await Promise.resolve(); await Promise.resolve()
  const l = waits().filter(x => !/^Warning/.test(x[0]))
  expect(l.length, 'something waits').toBeGreaterThan(0)
  expect([...new Set(l.map(x => x[2]))]).toEqual(['Hunter'])
  expect(ELOG.rows.slice(n).filter((r: any) => r.did), 'one record of the step').toHaveLength(1)
})
