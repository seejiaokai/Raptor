/* WHAT THE THREE FILES OF THE TRACKER'S OPENING SHARE (trk-opening, trk-opening-held, trk-opening-lines: one file until 31 Dec 26,
   split because it ran past the break tests' time limit). Each file keeps its own `trap`, as a mock must stand in the test file. */
import { vi } from 'vitest'
import { act } from '@testing-library/react'
import { app, settle, goTracker, C, TRK_WB } from './msq-guard-testkit'
import { keepClean, loose } from './trk-spoilt-kit'
import { answered } from './trk-put-events'
import * as F from '../tracker/app/fileFormat.js'

// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a file is its JSON text
export const copy = (v: any) => JSON.parse(JSON.stringify(v))
export const backup = async (ids: string[] | null = null) => copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts(ids || [C.curSylId()]), students: await C.collectStudents() }))
export const chart = async (s: string) => copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts([s]) }))
export const start = async (who: 'hunter' | 'saber' = 'hunter') => { vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; await app(who); await goTracker(); keepClean() }
export const layKey = (s: string) => 'v3:master:lay:' + s
export const laid = async (s: string) => JSON.parse((await C.storedRecordForTests(layKey(s))) || '{}')
export const defs = async () => JSON.parse((await C.storedRecordForTests('v3:master:syls')) || '{}')
export const store = () => JSON.stringify(TRK_WB.snapshot())
export const deep = (n: number) => JSON.parse('['.repeat(n) + ']'.repeat(n))
/* deep enough that a copy of it fails HERE and its text does not: the fault itself. Each engine has its own depth (Chrome's is
   about 2,100, a test worker's more than 2,500), so it is found, never written down: at a depth this one copies, the test was
   green on the very fault */
export const works = (go: () => unknown) => { try { go(); return true } catch { return false } }
export const TOO_DEEP = (() => { let n = 1000; while (n < 60_000 && works(() => structuredClone(deep(n)))) n += 250; return n + 500 })()
export const mine = async (name: string) => { await act(async () => { await answered(C, () => C.dupSyl(), () => name) }); await settle(); return C.curSylId() as string }
