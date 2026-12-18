/* A DOCUMENT'S WRITE WAITS TOO (the last blind reads of the document fix, 10 Dec 26). Sign-out and a failed page's Retry
   reload only when `saveWaiting()` says nothing waits (ui/logout.ts, ui/pageload.tsx) — and it read the text saves
   alone, so a photo or PDF still on its way to its own drawer (state/docs.ts) was lost by that reload, untold, on an
   iPhone, which never asks "Leave site?". */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { onSavesLanded, saveSending, saveWaiting, saveWaitingOrSending, watchSaves } from './savewait'
import { DOC_PUT_LIMIT_MS, docAdd, docBoot } from '../state/docs'
import type { DocDurable } from '../state/docs'

const png = () => new Blob([new Uint8Array(4)], { type: 'image/png' }) as any
const opened = (put: () => Promise<void>): DocDurable => ({ load: () => Promise.resolve([]), put })
const flush = () => new Promise(r => setTimeout(r, 0))
/* a saver with nothing of its own waiting, whose listeners the test can call */
function quietSaver() {
  const fns = new Set<() => void>()
  return { saver: { status: 'saved', onStatus: (fn: any) => { fns.add(fn); return () => { fns.delete(fn) } } } as any, listeners: fns }
}

afterEach(async () => { vi.useRealTimers(); watchSaves(null); await docBoot(null) })

describe('saveWaiting counts a document write not yet confirmed', () => {
  it('true while the write is on its way, false once it has landed', async () => {
    watchSaves(quietSaver().saver)
    let landed!: () => void
    await docBoot(opened(() => new Promise<void>(res => { landed = res })))
    expect(saveWaiting()).toBe(false)
    docAdd(png())
    expect(saveWaiting(), 'a reload now would lose the file').toBe(true)
    landed()
    await flush()
    expect(saveWaiting()).toBe(false)
  })

  it('false again once the person has been warned: a write that hangs never holds sign-out for ever', async () => {
    vi.useFakeTimers()
    watchSaves(quietSaver().saver)
    const warned: string[] = []
    await docBoot(opened(() => new Promise<void>(() => {})), r => { warned.push(r.id) })
    const { id } = docAdd(png())
    expect(saveWaiting()).toBe(true)
    await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS)
    expect(warned).toEqual([id])
    expect(saveWaiting()).toBe(false)
  })

  it('the sign-out\'s owed reload comes when the document write lands, with no text save to wake it', async () => {
    const { saver } = quietSaver()
    watchSaves(saver)
    let landed!: () => void
    await docBoot(opened(() => new Promise<void>(res => { landed = res })))
    docAdd(png())
    let reloads = 0
    onSavesLanded(() => { reloads++ })
    expect(reloads).toBe(0)
    landed()
    await flush()
    expect(reloads, 'once, the moment nothing waits').toBe(1)
    /* and only once: a later upload landing does not call it again */
    docAdd(png())
    landed()
    await flush()
    expect(reloads).toBe(1)
  })

  it('that owed reload still waits for a text save that has not landed', async () => {
    const { saver, listeners } = quietSaver()
    saver.status = 'failed'
    watchSaves(saver)
    let landed!: () => void
    await docBoot(opened(() => new Promise<void>(res => { landed = res })))
    docAdd(png())
    let reloads = 0
    onSavesLanded(() => { reloads++ })
    landed()
    await flush()
    expect(reloads, 'the text save still waits').toBe(0)
    saver.status = 'saved'
    listeners.forEach(fn => fn())
    expect(reloads).toBe(1)
  })

  /* Astra's re-read (10 Dec 26): the write was taken off the count first — which wakes the owed reload at once — and
     the warning raised only after, so the page reloaded before the warning was said */
  it('a refused write is warned about BEFORE the owed reload it releases', async () => {
    watchSaves(quietSaver().saver)
    const order: string[] = []
    let refuse!: () => void
    await docBoot(opened(() => new Promise<void>((_, rej) => { refuse = () => rej(new Error('full')) })), () => { order.push('warned') })
    docAdd(png())
    onSavesLanded(() => { order.push('reload') })
    refuse()
    await flush()
    expect(order).toEqual(['warned', 'reload'])
  })

  it('and so is a write still unconfirmed at the limit', async () => {
    vi.useFakeTimers()
    watchSaves(quietSaver().saver)
    const order: string[] = []
    await docBoot(opened(() => new Promise<void>(() => {})), () => { order.push('warned') })
    docAdd(png())
    onSavesLanded(() => { order.push('reload') })
    await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS)
    expect(order).toEqual(['warned', 'reload'])
  })
})

/* V1 of chat 353's fifth read (all four readers): `saveWaiting()` reads a save ON ITS WAY as nothing waiting — its
   name misled three callers on sign-out's roads to the reload, which reloaded over one. It keeps its meaning; the one
   question a reload asks is saveWaitingOrSending. */
describe('the one question before a reload — a save waiting OR being sent', () => {
  it.each([['saved', false, false], ['saving', false, true], ['unsaved', true, true], ['failed', true, true]] as const)('the saver at "%s": waiting %s, waiting or being sent %s', (status, waiting, either) => {
    watchSaves({ status } as any)
    expect(saveWaiting()).toBe(waiting)
    expect(saveSending()).toBe(status === 'saving')
    expect(saveWaitingOrSending()).toBe(either)
  })
  it('a document write not yet confirmed counts in both, whatever the saver says; with no saver and nothing written, neither', async () => {
    expect(saveWaitingOrSending()).toBe(false)
    watchSaves(quietSaver().saver)
    let landed!: () => void
    await docBoot(opened(() => new Promise<void>(res => { landed = res })))
    docAdd(png())
    expect(saveWaiting()).toBe(true); expect(saveWaitingOrSending()).toBe(true)
    landed(); await flush()
    expect(saveWaitingOrSending()).toBe(false)
  })
})
