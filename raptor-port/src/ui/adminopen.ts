/* [ACCOUNTS-NEW-PERSON] — go to Admin → Users from anywhere: the bell's access alert
   (D216) and Quals' "+ Add person" (D217, `newPerson` — the add form opens on New person);
   and a bell's posting line ([POSTOUT-RUN-NOTICE], D1547 — `person`: his row brought into
   view and ringed). The intent is state/view.ts ADMINOPEN; the Admin page is its one consumer.
   `open` ("Edit on 142 →" — S2's step U3, his D2652 N5): that man's row opened too, the Filter's ticks and the search
   let go so neither hides it (the brief's decisions 6 and 12); the page opens it through its one write of open work.
   `whole` ("Make an admin on 150 →" — his D4720): Users whole and at its top, nobody named (state/view.ts ADMINOPEN).
   THE INTENT IS THE PAGE DOOR'S `then` (step KR-4 — the Fable check of its brief, F2): since his D2825 the page door
   can stop AFTER its ask passed — the landing's closing could not close the Leave War's sheets, or a save it started
   failed — so nothing is asked for before the page is there: a ring asked for and never spent would wait for his next
   visit to Admin. `first` — what the caller marks with it (a bell line read, the bell's list closed, the access
   alert's words), run with the intent, only once Admin is the page shown. The page itself spends the intent whether it
   was just mounted or already up (ui/AdminPage.tsx useAdminIntent), so setting it after the page changes nothing there. */
import { requestAdminUsers, requestAdminRowOpen, requestAdminWhole } from '../state/view'
import { notify, setPage, ownPageRefused, type PageOpts } from '../state/store'

/* `pass` — the page door's opts, handed on as its caller gives them (G1-3b — the G1-3 brief's Fable check F7): a press whose
   "Discard what you typed?" is not drawn yet passes `{ asks: 'undrawn' }` at its own call, never baked in here, so a new
   caller asks by default and the roll-call reads every caller's mark (ui/msq-guard-rollcall.test.ts, R11 (a2)) */
export function openAdminUsers(opts: { newPerson?: boolean; person?: string; open?: true; whole?: true } = {}, first?: () => void, pass: PageOpts = {}): void {
  if (ownPageRefused('admin')) return
  setPage('admin', pass, () => {
    requestAdminUsers(!!opts.newPerson, opts.person)
    if (opts.open) requestAdminRowOpen()
    if (opts.whole) requestAdminWhole()
    first?.()
    notify()
  })
  notify()
}
