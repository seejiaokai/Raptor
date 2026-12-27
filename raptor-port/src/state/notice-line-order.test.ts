/* THE BELL'S LINES OF ONE MOMENT STAND LAST WRITTEN FIRST, WHATEVER THEIR COUNT (26 Dec 26 — met while building his D3328;
   D2396 (n), D2400: made a master admin, the mark's line stands on top with "Plan of 149 ended…" under it, both of one Save).
   Lines of the same millisecond are told apart by their id alone (state/notices.ts noticesFor, newerThan), and the id
   carried the running count at no fixed width: the 36th line made since the app was opened reads "10" beside the 35th's
   "z", so by their letters the later of the two stood as the older — the mark's line under the lines it should stand on,
   and the older of two holiday lines taking the newer one's day.
   A file of its own: the count starts at nothing when the app's code loads, and the line that turned it is the 36th. */
import { describe, expect, it } from 'vitest'
import { NOTICES, noticeAccount, noticesFor } from './notices'
import { todayIso } from './units'

describe('D2396, D2400 — the bell lists the lines of one moment last written first', () => {
  it('fifty lines written in one millisecond, the 36th among them: the list is the order they were written, backwards', () => {
    NOTICES.length = 0
    const at = Date.now()
    const written: string[] = []
    for (let i = 0; i < 50; i++) {
      const id = noticeAccount('stiff', 'prowler', { k: 'acct', c: i % 2 ? 'on' : 'off' }, todayIso(), at)
      expect(id).toBeTruthy()
      written.push(id!)
    }
    /* (the bell shows thirty) */
    expect(noticesFor('stiff').map(n => n.id)).toEqual(written.slice().reverse().slice(0, 30))
  })
})
