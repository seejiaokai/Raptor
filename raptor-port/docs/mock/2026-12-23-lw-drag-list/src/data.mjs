/* a leave: who, first day, last day, kind, state (w pending, a approved, r refused), half, remark. One line = one leave, as Approvals counts its lines. */
export const CUT = 'psy', DASH = 'spaceman', FABLE = 'plasma', GHOST = 'riddler', GRIT = 'sufa', HEX = 'rocky'
export const SIX = [CUT, DASH, FABLE, GHOST, GRIT, HEX]
export const lv = (who, from, to, t, st, o = {}) => ({ who, from, to, t, st, ...o })
export const L20 = [
  lv(CUT, 7, 8, 'LL', 'a'), lv(CUT, 10, 10, 'OL', 'w', { rmk: 'Passport renewal' }), lv(CUT, 15, 15, 'CCL', 'w', { half: 'AM' }), lv(CUT, 17, 18, 'LL', 'w'),
  lv(DASH, 7, 11, 'LL', 'a', { rmk: 'Family trip' }), lv(DASH, 14, 14, 'OL', 'w'), lv(DASH, 16, 17, 'LL', 'w'),
  lv(FABLE, 9, 10, 'OL', 'a'), lv(FABLE, 15, 16, 'LL', 'w', { rmk: 'House move' }), lv(FABLE, 18, 18, 'PL', 'w'),
  lv(GHOST, 8, 9, 'LL', 'w'), lv(GHOST, 14, 15, 'LL', 'a', { rmk: 'Sister’s wedding' }), lv(GHOST, 16, 16, 'CCL', 'a', { half: 'AM' }), lv(GHOST, 16, 16, 'LL', 'w', { half: 'PM', rmk: 'House move' }),
  lv(GRIT, 10, 11, 'LL', 'w'), lv(GRIT, 14, 14, 'CCL', 'w'), lv(GRIT, 17, 18, 'OL', 'a'),
  lv(HEX, 7, 7, 'LL', 'w'), lv(HEX, 9, 9, 'LL', 'a', { half: 'AM' }), lv(HEX, 15, 18, 'OL', 'a'),
]
const n = s => L20.filter(l => l.st === s).length
if (L20.length !== 20 || n('w') !== 12 || n('a') !== 8) throw Error(`counts: ${L20.length} ${n('w')} ${n('a')}`)
