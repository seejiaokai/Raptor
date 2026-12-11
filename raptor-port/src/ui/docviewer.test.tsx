// @vitest-environment jsdom
/* The document viewer (owner, 27 Aug 26): ungated viewing, gated actions.
   jsdom has no object URLs, so they are stubbed the way refwin does. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { DocViewer } from './DocViewer'
import { setDocView } from './pops'
import { initStore, setSession, notify } from '../state/store'
import { docAdd, docBoot, docGet, docBackend } from '../state/docs'
import { DrawerSlow } from '../storage/docstore'
import { readFileSync } from 'node:fs'
import { setMe } from '../state/auth'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const $ = (sel: string) => document.querySelector(sel) as HTMLElement

let host: HTMLDivElement
let root: Root

beforeAll(async () => {
  ;(URL as any).createObjectURL = vi.fn(() => 'blob:stub')
  ;(URL as any).revokeObjectURL = vi.fn()
  initStore()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<DocViewer />) })
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})
beforeEach(async () => { await act(async () => { setDocView(null); notify() }) })

const open = async (row: any, up = false) => act(async () => { setDocView({ row, up }); notify() })

describe('the document viewer', () => {
  it('shows the image for a documented row, titled by the row', async () => {
    await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
    const { id } = docAdd(new Blob(['x'], { type: 'image/png' }) as any)
    await open({ person: 'bane', type: 'ATT C', date: 'Jul 10', endDate: 'Jul 13', docId: id })
    expect(($('#docViewPop') as any).hidden).toBe(false)
    expect($('#docViewTitle').textContent).toContain('ATT C')
    expect(($('.docview-img') as HTMLImageElement).src).toContain('blob:stub')
  })
  /* the third short re-read (chat 296), Astra F2: a documents drawer slow to open fills the cache after start-up, and a
     viewer already open must redraw then — the start-up wiring hands docBoot the app's notify for it */
  it('shows a document when the slow drawer\'s late load completes', async () => {
    const id = 'late-document-review'
    docBackend.impl.delete(id)
    let finish!: (rows: any[]) => void
    const late = new Promise<any[]>(resolve => { finish = resolve })
    try {
      await docBoot({ load: () => Promise.reject(new DrawerSlow(late)), put: async () => {} }, undefined, notify)
      await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
      await open({ person: 'bane', type: 'ATT C', date: 'Jul 10', docId: id })
      expect($('.docview-none')).not.toBeNull()
      await act(async () => {
        finish([{ id, name: 'paper.png', mime: 'image/png', size: 1, blob: new Blob(['x'], { type: 'image/png' }) }])
        await late
      })
      expect(docGet(id)).not.toBeNull()
      expect($('.docview-img')).not.toBeNull()
      expect($('.docview-none')).toBeNull()
    } finally { await docBoot(null); docBackend.impl.delete(id) }
  })

  it('the start-up wiring hands docBoot the app\'s notify, so a late drawer redraws the screen', () => {
    const boot = readFileSync('src/boot.ts', 'utf8')
    expect(boot).toMatch(/await docBoot\([\s\S]*?\n\s*notify,\n\s*\)/)
  })

  it('states plainly when an entry has no document on file', async () => {
    await open({ person: 'bane', type: 'OML', date: 'Jul 10' })
    expect($('.docview-none').textContent).toContain('No document on file')
  })
  it('a member sees actions on their OWN row only; viewing is never gated', async () => {
    await act(async () => { setSession({ user: 'us', role: 'main' }); setMe('bane'); notify() })
    await open({ person: 'sufa', type: 'ATT C', date: 'Jul 10' }, true)
    expect($('#docViewEdit')).toBeNull()
    expect($('#docViewUpchit')).toBeNull()
    expect($('.docview-none'), 'the paperwork panel still shows').toBeTruthy()
    await open({ person: 'bane', type: 'ATT C', date: 'Jul 10' }, true)
    expect($('#docViewEdit')).toBeTruthy()
    expect($('#docViewUpchit'), 'the pending card offers the upchit path').toBeTruthy()
  })
  // The episode pager (owner, 1 Sep 26): a person's overlapping documents
  // shown together, paged in place. The title follows the page and the ends
  // clamp; a lone document has no pager, so the single-doc view is unchanged.
  it('pages an episode\'s documents, titling each and clamping the ends', async () => {
    await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
    const a = docAdd(new Blob(['a'], { type: 'image/png' }) as any).id
    const b = docAdd(new Blob(['b'], { type: 'image/png' }) as any).id
    const rows = [
      { row: { person: 'bane', type: 'ATT C', date: 'Jul 10', endDate: 'Jul 13', docId: a }, up: false },
      { row: { person: 'bane', type: 'ATT B', date: 'Jul 14', endDate: 'Jul 18', docId: b }, up: false },
    ]
    await act(async () => { setDocView({ row: rows[0].row, up: false, rows, idx: 0 }); notify() })
    expect($('.docview-nav'), 'the pager shows for an episode').toBeTruthy()
    expect($('.docview-count').textContent).toContain('1 of 2')
    expect($('#docViewTitle').textContent).toContain('ATT C')
    expect(($('#docViewPrev') as HTMLButtonElement).disabled).toBe(true)
    await act(async () => { ($('#docViewNext') as HTMLButtonElement).click() })
    expect($('.docview-count').textContent).toContain('2 of 2')
    expect($('#docViewTitle').textContent, 'the title follows the page').toContain('ATT B')
    expect(($('#docViewNext') as HTMLButtonElement).disabled).toBe(true)
  })
  it('a lone document shows no pager', async () => {
    const id = docAdd(new Blob(['x'], { type: 'image/png' }) as any).id
    await open({ person: 'bane', type: 'ATT C', date: 'Jul 10', docId: id })
    expect($('.docview-nav')).toBeNull()
  })
  // Several files on ONE entry (owner, 1 Sep 26): a row expands to one page
  // per file, from a bare puck tap and inside an episode alike; the caller's
  // idx still counts rows, seated at that row's first page.
  it('a single entry with two files pages both, naming the current file', async () => {
    await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
    const a = docAdd(new Blob(['a'], { type: 'image/png' }) as any).id
    const b = docAdd(new Blob(['b'], { type: 'image/png' }) as any).id
    await open({ person: 'bane', type: 'ATT C', date: 'Jul 10', endDate: 'Jul 13', docId: a, docIds: [a, b] })
    expect($('.docview-count').textContent).toContain('1 of 2')
    expect($('.docview-fname'), 'the file name separates two pages of one entry').toBeTruthy()
    await act(async () => { ($('#docViewNext') as HTMLButtonElement).click() })
    expect($('.docview-count').textContent).toContain('2 of 2')
    expect($('#docViewTitle').textContent, 'both pages belong to the one entry').toContain('ATT C')
  })
  it('an episode with a two-file entry counts files, and the tapped row seats past them', async () => {
    await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
    const a = docAdd(new Blob(['a'], { type: 'image/png' }) as any).id
    const b = docAdd(new Blob(['b'], { type: 'image/png' }) as any).id
    const c = docAdd(new Blob(['c'], { type: 'image/png' }) as any).id
    const rows = [
      { row: { person: 'bane', type: 'ATT C', date: 'Jul 10', endDate: 'Jul 13', docId: a, docIds: [a, b] }, up: false },
      { row: { person: 'bane', type: 'ATT B', date: 'Jul 14', endDate: 'Jul 18', docId: c }, up: false },
    ]
    await act(async () => { setDocView({ row: rows[1].row, up: false, rows, idx: 1 }); notify() })
    expect($('.docview-count').textContent, 'three files across two entries').toContain('3 of 3')
    expect($('#docViewTitle').textContent, 'opened at the tapped entry, past the two-file one').toContain('ATT B')
    await act(async () => { ($('#docViewPrev') as HTMLButtonElement).click() })
    expect($('#docViewTitle').textContent, 'paging back lands on the earlier entry\'s second file').toContain('ATT C')
    expect($('.docview-count').textContent).toContain('2 of 3')
  })

  /* THE POWER APPS BUILD ([M365-HOSTING-TRIAL], the plan's T3 (d)): the player refuses a blob: address for a picture or
     a frame, so there the file is shown from a data: address, read from the file itself; the build's mode is stubbed
     for the test, as `vite build --mode powerapps` fixes it */
  describe('in the Power Apps build', () => {
    const settled = async (sel: string, attr: 'src') => {
      for (let n = 0; n < 50; n++) {
        const el = $(sel) as HTMLImageElement | null
        if (el && el.getAttribute(attr)) return el.getAttribute(attr)!
        await act(async () => { await new Promise(r => setTimeout(r, 10)) })
      }
      return null
    }
    it('shows a picture from a data: address, minting no blob: one', async () => {
      vi.stubEnv('MODE', 'powerapps')
      try {
        await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
        const minted = vi.mocked(URL.createObjectURL).mock.calls.length
        const { id } = docAdd(new Blob(['png!'], { type: 'image/png' }) as any)
        await open({ person: 'bane', type: 'ATT C', date: 'Jul 10', docId: id })
        expect(await settled('.docview-img', 'src')).toBe('data:image/png;base64,' + btoa('png!'))
        expect(vi.mocked(URL.createObjectURL).mock.calls.length).toBe(minted)
      } finally { vi.unstubAllEnvs() }
    })
    it('gives a PDF its frame from a data: address too', async () => {
      vi.stubEnv('MODE', 'powerapps')
      try {
        await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
        const { id } = docAdd(new Blob(['%PDF-1'], { type: 'application/pdf' }) as any)
        await open({ person: 'bane', type: 'ATT C', date: 'Jul 11', docId: id })
        expect(await settled('.docview-frame', 'src')).toBe('data:application/pdf;base64,' + btoa('%PDF-1'))
      } finally { vi.unstubAllEnvs() }
    })
  })
})
