/* THE DAYS AN OIL QUESTION IS ABOUT, SAID ONE WAY (owner D4357): every shape of the table he was shown, the window's words
   and the question's (with weekdays). The three places themselves: msq-oil-days-named.test.tsx. */
import { expect, it } from 'vitest'
import { oilDayWords } from './oildaywords'

const J = (...d: number[]) => d.map(x => `2026-07-${String(x).padStart(2, '0')}`)
it.each([
  ['one', J(16), 3, '16 Jul', 'Thu 16 Jul'],
  ['two', J(16, 17), 3, '16 and 17 Jul', 'Thu 16 and Fri 17 Jul'],
  ['two, the day between them answered', J(17, 19), 3, '17 and 19 Jul', 'Fri 17 and Sun 19 Jul'],
  ['three in a row', J(17, 18, 19), 5, '17 to 19 Jul', 'Fri 17 to Sun 19 Jul'],
  ['four in a row', J(16, 17, 18, 19), 5, '16 to 19 Jul', 'Thu 16 to Sun 19 Jul'],
  ['three not in a row', J(4, 11, 18), 5, '4, 11 and 18 Jul', 'Sat 4, Sat 11 and Sat 18 Jul'],
  ['more than three not in a row', J(4, 5, 11, 12, 18), 7, '5 of 7 non-working days', '5 of 7 non-working days'],
  ['…and every one of them', J(4, 5, 11, 12, 18, 19, 25, 26), 8, 'all 8 non-working days', 'all 8 non-working days'],
  ['two months', ['2026-07-31', '2026-08-01'], 3, '31 Jul and 1 Aug', 'Fri 31 Jul and Sat 1 Aug'],
  ['three over two months', ['2026-07-25', '2026-08-01', '2026-08-08'], 5, '25 Jul, 1 and 8 Aug', 'Sat 25 Jul, Sat 1 and Sat 8 Aug'],
  ['a run over two months', ['2026-07-31', '2026-08-01', '2026-08-02'], 5, '31 Jul to 2 Aug', 'Fri 31 Jul to Sun 2 Aug'],
  ['across the new year', ['2026-12-31', '2027-01-01'], 3, '31 Dec and 1 Jan 27', 'Thu 31 Dec and Fri 1 Jan 27'],
  ['another year', ['2027-01-09', '2027-01-10'], 3, '9 and 10 Jan 27', 'Sat 9 and Sun 10 Jan 27'],
])('%s', (_why, days, total, plain, dow) => {
  expect([oilDayWords(days, total), oilDayWords(days, total, true)]).toEqual([plain, dow])
})
