// @vitest-environment jsdom
/* React takes no stack trace for each element in the tests (src/testing/react-traces.ts, whose head says all that changes). What must not change
   is held here with the count held and with React as it comes: its warnings still reach the console, an error boundary is still told who
   threw, a render that fails still says so. */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { Component, Suspense, act, createElement, use, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { pinTraces } from './react-traces'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const roots: (() => void)[] = []
afterEach(() => { roots.splice(0).forEach(f => f()); vi.restoreAllMocks() })
async function draw(node: ReactNode) {
  const host = document.createElement('div'), root = createRoot(host)
  roots.push(() => act(() => { root.unmount() }))
  await act(async () => { root.render(node) })
  return host
}
class Catch extends Component<{ children: ReactNode; told: (e: Error, stack: string) => void }, { gone: boolean }> {
  state = { gone: false }
  static getDerivedStateFromError() { return { gone: true } }
  componentDidCatch(e: Error, info: { componentStack?: string | null }) { this.props.told(e, info.componentStack ?? '') }
  render() { return this.state.gone ? <i>caught</i> : this.props.children }
}
/* React warns of a missing key once for each kind of parent in a file, so each case has a parent of its own */
// eslint-disable-next-line react-doctor/jsx-key -- the missing key is what the test is about
const List = ({ of: Of }: { of: 'ul' | 'ol' }) => <Of>{['a', 'b'].map(x => <li>{x}</li>)}</Of>

it('the set-up holds it in every test file', () => {
  const a: any = <i />, b: any = <b />
  expect(a._debugStack).toBeInstanceOf(Error)
  expect(a._debugStack === b._debugStack).toBe(process.env.REACT_TRACES !== '1')
})

for (const on of [true, false]) describe(`React's count ${on ? 'held past its limit' : 'as React comes'}`, () => {
  beforeAll(() => { pinTraces(on) })
  afterAll(() => { pinTraces(process.env.REACT_TRACES !== '1') })

  it(on ? 'two elements share one trace and one task' : 'each element has a trace of its own', () => {
    /* (JSX and createElement each have a ready-made one of their own) */
    for (const made of [[<i key="i" />, <b key="b" />], [createElement('i'), createElement('b')]] as any[][]) {
      expect(made.every(e => e._debugStack instanceof Error)).toBe(true)
      expect(new Set(made.map(e => e._debugStack)).size).toBe(on ? 1 : 2)
      if (on) expect(new Set(made.map(e => e._debugTask)).size).toBe(1)
    }
  })
  it('a list with no keys is still warned of', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect((await draw(<List of={on ? 'ul' : 'ol'} />)).textContent).toBe('ab')
    expect(said.mock.calls.map(c => c.map(String).join(' ')).join('\n')).toMatch(/unique "key" prop/)
  })
  it('an error boundary is still told which component threw, made either way', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    function Thrower(): ReactNode { throw new Error('mine') }
    function Holder(p: { children?: ReactNode }) { return <section>{p.children}</section> }
    for (const node of [<Holder key="jsx"><Thrower /></Holder>, createElement(Holder, null, createElement(Thrower))]) {
      const told = vi.fn(), host = await draw(<Catch told={told}>{node}</Catch>)
      expect(host.textContent).toBe('caught')
      expect(told).toHaveBeenCalledTimes(1)
      expect(told.mock.calls[0]![0].message).toBe('mine')
      expect(told.mock.calls[0]![1]).toMatch(/Thrower[\s\S]*section[\s\S]*Holder[\s\S]*Catch/)
    }
  })
  it('a render that fails with nobody to catch it still says so, and one whose promise is refused', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    function Loud(): ReactNode { throw new Error('loud') }
    await expect(draw(<Loud />)).rejects.toThrow('loud')
    const refused = Promise.reject(new Error('refused')), told = vi.fn()
    refused.catch(() => {})
    function Waits() { return <b>{use(refused)}</b> }
    const host = await draw(<Catch told={told}><Suspense fallback="wait"><Waits /></Suspense></Catch>)
    expect(host.textContent).toBe('caught')
    expect(told.mock.calls[0]![0].message).toBe('refused')
  })
})

it('nothing under src/ could see the rest of what changes', () => {
  const at: string[] = []
  const go = (dir: string): void => {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, f.name)
      if (f.isDirectory()) go(p)
      else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(f.name) && !f.name.startsWith('react-traces.') && /\bdisplayName\b|\bcreateTask\b|\bcaptureOwnerStack\b/.test(readFileSync(p, 'utf8'))) at.push(p)
    }
  }
  go(join(process.cwd(), 'src'))
  expect(at, 'React no longer reads a displayName, nor runs a task of its own, as an element is made: take src/testing/react-traces.ts out, or show that this does not matter here').toEqual([])
})
it('React still counts as the tool was written for', () => {
  for (const f of ['react.development.js', 'react-jsx-runtime.development.js', 'react-jsx-dev-runtime.development.js'])
    expect(readFileSync(join(process.cwd(), 'node_modules/react/cjs', f), 'utf8'), f).toMatch(/1e4 > ReactSharedInternals\.recentlyCreatedOwnerStacks\+\+/)
})
