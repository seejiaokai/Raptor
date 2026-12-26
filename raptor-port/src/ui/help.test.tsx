// @vitest-environment jsdom
/* The Help page + bug reports (owner, 25 Aug 26 — "a new tab called Help,
   inside it allows anyone to type in Bug reports. In which admin can view
   them … categories … the alarm notification will be highlighted … date
   indicated … sorted accordingly to latest input then oldest"). The pins:
   - the tab is in BOTH navs for every role; Admin still sits last;
   - anyone files with a category; a blank description files nothing;
   - the list is newest first with the date on every row;
   - a member sees the form and their own receipts, never the list;
   - the bell lights for a MASTER ADMIN with reports he has not looked at (not for a
     member, and not for an admin who is not a master), and his OPENING the Help page is what puts it out;
   - reports survive a logout/login — saved records.
   CHANGED BY RULE, 5 Dec 26 (the bell section's step BL4 — his D3329, "Bug reports are for master admins only
   everywhere"; D2731 Q5; D2623): the list and the bell were every admin's and the reports a list in the page's memory.
   Each test that read "an admin" now signs in as the seeded master admin (Saber) through a seeded account, the reports
   are read from the store, and the three-squadron cases are ui/msq-s3-reports.test.tsx. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify, setPage } from '../state/store'
import { setMe } from '../state/auth'
import { accountsLoad } from '../state/accounts'
import { PEOPLE } from '../engine/people'
import { storeBackend, store } from '../engine/hooks'
import { renameCallsign } from '../engine/slots'
import { BUG_CATS, fileReport, reportRows, unseenReports, bugAlert } from '../state/reports'
import { BUGREPORT_PFX } from '../state/reports-model'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
const mem: Record<string, string> = {}
const $ = (sel: string) => document.querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
const click = async (el: Element | null) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
/* the seeded sign-ins (state/accounts.ts SEED): Saber the master admin, Hunter an admin who is not a master, Ranger a member */
const as = (user: string, role: 'admin' | 'main', pid: string, name: string) =>
  act(async () => { setSession({ user, role, pid, name, acct: role }); setMe(pid); notify() })
const asAdmin = () => as('acad', 'admin', 'stiff', 'ad')
const asPlainAdmin = () => as('acad2', 'admin', 'prowler', 'ad2')
const asMember = () => as('acus', 'main', 'bane', 'us')
const filed = () => store.keys(BUGREPORT_PFX).length

beforeAll(async () => {
  /* reports are saved records: the store needs somewhere to keep them */
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { if (v === 'null') delete mem[k]; else mem[k] = v }, keys: () => Object.keys(mem) }
  initStore(); accountsLoad()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
  storeBackend.impl = null
})

beforeEach(async () => {
  /* (nobody deletes a report in the app — the test empties the store's rows itself) */
  for (const k of Object.keys(mem)) if (k.includes('bugreport:') || k.includes('bugseen:')) delete mem[k]
  await asAdmin()
  await act(async () => { setPage('viewsched'); notify() })
})

describe('the store', () => {
  /* (since the code reads of BL4, chat A288: a master admin's OWN report is never news to him, so these tests have a
     member file and the master admin read — the shortcut of the master admin filing his own no longer lights his bell) */
  it('files with a category, refuses a blank description, trims', async () => {
    await asMember()
    expect(fileReport(BUG_CATS[0]!, '   ')).toBeNull()
    expect(fileReport('not a category', 'real text')).toBeNull()
    const r = fileReport(BUG_CATS[1]!, '  the board jumped  ')!
    expect(r.text).toBe('the board jumped')
    await asAdmin()
    expect(unseenReports(), 'new to the master admin').toBe(1)
    expect(filed()).toBe(1)
  })

  it('lists newest first, whatever order they were filed in', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      const t0 = Date.now()
      vi.setSystemTime(t0 + 1000); fileReport(BUG_CATS[0]!, 'first')
      vi.setSystemTime(t0 + 3000); fileReport(BUG_CATS[0]!, 'second')
      vi.setSystemTime(t0 + 2000); fileReport(BUG_CATS[0]!, 'third')
      expect(reportRows().map(r => r.text)).toEqual(['second', 'third', 'first'])
    } finally { vi.useRealTimers() }
  })

  it('the bell alert is a master admin\'s only (D3329)', async () => {
    await asMember()
    fileReport(BUG_CATS[0]!, 'squeak')
    await asAdmin()
    expect(unseenReports()).toBe(1)
    expect(bugAlert()).toBe(true)
    await asMember()
    expect(bugAlert(), 'a member — their bell stays dark').toBe(false)
    await asPlainAdmin()
    expect(bugAlert(), 'an admin who is not a master admin is not rung').toBe(false)
    expect(unseenReports()).toBe(0)
  })
})

describe('the Help tab', () => {
  it('is in both navs for a member, and Admin still sits last for an admin', async () => {
    await asMember()
    expect(($('#topnav a[data-page="help"]') as any).hidden).toBeFalsy()
    await click($('#burger'))
    expect($('#drawerNav a[data-page="help"]')).toBeTruthy()
    await click($('#drawer'))
    await asAdmin()
    const tabs = $$('#topnav a[data-page]')
    expect(tabs[tabs.length - 1]!.dataset.page).toBe('admin')
    expect(tabs[tabs.length - 2]!.dataset.page).toBe('help')
  })

  it('a member files from the form; a blank Send toasts and files nothing', async () => {
    await asMember()
    await act(async () => { setPage('help'); notify() })
    expect($('#bugAdmin'), 'no list for a member').toBeFalsy()
    /* D959 (the words pass, round 3): the form's line keeps who reads it and that ideas are welcome; "Send it here" went.
       D3339 (his "112-115 as recommended", 5 Dec 26; Look only: [MSQ-S3-BELL]): "The schedulers see every report" was
       untrue once only the master admins read reports (D3329) — the line now says who does. */
    expect($('#bugFile .help-lead').textContent).toBe('Spotted something wrong, or something that could work better? Only the master admins see your report.')
    await click($('#bugSend'))
    expect(filed()).toBe(0)
    ;($('#bugCat') as HTMLSelectElement).value = 'Leave War'
    ;($('#bugText') as HTMLTextAreaElement).value = 'my leave vanished'
    await click($('#bugSend'))
    expect(filed()).toBe(1)
    expect(reportRows()[0]!.cat).toBe('Leave War')
    expect(($('#bugText') as HTMLTextAreaElement).value, 'the box clears after sending').toBe('')
    expect($('#bugMine'), 'the member sees their own receipt').toBeTruthy()
    expect($('#bugMine .bugrow .bugtext')!.textContent).toBe('my leave vanished')
  })

  it('an admin who is not a master admin is shown no list — the form, and his own reports (D3329)', async () => {
    await asPlainAdmin()
    fileReport('Quals', 'from an admin')
    await asMember()
    fileReport('Quals', 'from a member')
    await asPlainAdmin()
    await act(async () => { setPage('help'); notify() })
    expect($('#bugAdmin'), 'no list for him').toBeFalsy()
    expect($$('#bugMine .bugrow .bugtext').map(x => x.textContent), 'only his own').toEqual(['from an admin'])
  })

  it('the master admin\'s list shows category, date and text, newest first, and opening it clears the bell', async () => {
    /* D959: the card with nothing in it says only that */
    await act(async () => { setPage('help'); notify() })
    expect($('#bugAdmin .help-lead').textContent).toBe('No reports yet.')
    await act(async () => { setPage('viewsched'); notify() })
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      await asMember()
      await act(async () => {
        vi.setSystemTime(new Date(Date.UTC(2026, 0, 5, 4))); fileReport('Speed & loading', 'slow monday')
        vi.setSystemTime(new Date(Date.UTC(2026, 6, 14, 4))); fileReport('Leave War', 'bids stuck')
        notify()   // filing always rides a notify in the app (HelpPage.send)
      })
      await asAdmin()
      expect(bugAlert(), 'reports he has not looked at light the master admin\'s bell').toBe(true)
      expect($('#notifyBell').classList.contains('on')).toBe(true)
      await act(async () => { setPage('help'); notify() })
      const rows = $$('#bugList .bugrow')
      expect(rows.length).toBe(2)
      expect(rows[0]!.querySelector('.bugtext')!.textContent, 'newest first').toBe('bids stuck')
      expect(rows[0]!.querySelector('.bugcat')!.textContent).toBe('Leave War')
      expect(rows[0]!.querySelector('.bugwhen')!.textContent).toMatch(/14\/7|13\/7/)  // date shown (TZ-tolerant)
      expect(rows[0]!.querySelector('.bugnew'), 'rows new to him are badged NEW this visit').toBeTruthy()
      /* opening the page IS the acknowledgement */
      expect(unseenReports()).toBe(0)
      expect(bugAlert()).toBe(false)
      expect($('#notifyBell').classList.contains('on')).toBe(false)
    } finally { vi.useRealTimers() }
  })

  it('the list names the filer by his LIVE callsign — a rename moves nothing (Fable scenario S7)', async () => {
    await asMember()
    await act(async () => { fileReport('Leave War', 'renamed filer'); notify() })
    const was = PEOPLE.bane.cs
    try {
      await asAdmin()
      await act(async () => { renameCallsign('bane', 'Rgr'); setPage('help'); notify() })
      const row = $$('#bugList .bugrow').find(r => r.querySelector('.bugtext')!.textContent === 'renamed filer')!
      expect(row.querySelector('.bugwhen')!.textContent).toContain('Rgr')
    } finally { renameCallsign('bane', was) }
  })
  it('the bell tap with a bug alert goes to Help', async () => {
    await asMember()
    fileReport(BUG_CATS[0]!, 'squeak')
    await asAdmin()
    await click($('#notifyBell'))
    expect($('#page-help').classList.contains('on')).toBe(true)
    expect(unseenReports(), 'arriving on the page marks it seen').toBe(0)
  })

  it('reports survive a logout/login — saved records, not view state', async () => {
    await asMember()
    fileReport(BUG_CATS[0]!, 'filed before the switch')
    await asAdmin()
    expect(filed()).toBe(1)
    expect(unseenReports()).toBe(1)
  })
})
