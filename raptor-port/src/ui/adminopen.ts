/* [ACCOUNTS-NEW-PERSON] — go to Admin → Users from anywhere: the bell's access alert
   (D216) and Quals' "+ Add person" (D217, `newPerson` — the add form opens on New person);
   and a bell's posting line ([POSTOUT-RUN-NOTICE], D1547 — `person`: his row brought into
   view and ringed). The intent is state/view.ts ADMINOPEN; the Admin page is its one consumer.
   `open` ("Edit on 142 →" — S2's step U3, his D2652 N5): that man's row opened too, the Filter's ticks and the search
   let go so neither hides it (the brief's decisions 6 and 12); the page opens it through its one write of open work. */
import { requestAdminUsers, requestAdminRowOpen } from '../state/view'
import { notify, setPage, ownPageRefused } from '../state/store'

export function openAdminUsers(opts: { newPerson?: boolean; person?: string; open?: true } = {}): void {
  if (ownPageRefused('admin')) return
  requestAdminUsers(!!opts.newPerson, opts.person)
  if (opts.open) requestAdminRowOpen()
  setPage('admin')
  notify()
}
