/* [SAVEFAIL-SWITCH-SIGNIN] — WHEN THE ?savefail TEST SWITCH STARTS REFUSING (his D1666; storage/boot.ts armSaveFail).
   The store by itself, no app: with the switch on, what the boot queued is sent first and the refusal starts after it;
   WITHOUT the switch nothing is sent early and nothing is refused — a pin that the fix changes nothing for anyone who
   did not open the link with the switch. The whole app's boot and its sign-in card: src/savefail-signin.test.tsx.
   (The switch is kept once for the page, as a page chooses its store once: each case below loads the module afresh.) */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const PROD = { MODE: 'production', DEV: false }
function browserStore() {
  const mem: Record<string, string> = {}
  const store = {
    get length() { return Object.keys(mem).length }, key: (i: number) => Object.keys(mem)[i] ?? null,
    getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v },
    removeItem: (k: string) => { delete mem[k] }, clear() { for (const k of Object.keys(mem)) delete mem[k] },
  } as unknown as Storage
  return { mem, store }
}
const settle = async (): Promise<void> => { for (let i = 0; i < 5; i++) await Promise.resolve() }
let boot: typeof import('./boot')
beforeEach(async () => { vi.resetModules(); boot = await import('./boot') })

describe('armSaveFail', () => {
  it('a pin — without the switch: the saver is not asked to send anything early, and saves go on as always', async () => {
    const { mem, store } = browserStore()
    const be = boot.chooseBackend(PROD, '', store)
    const flush = vi.fn(async () => {})
    boot.armSaveFail({ flush })
    await settle()
    expect(flush, 'nothing sent early').not.toHaveBeenCalled()
    await be.put('inputs' as any, 'a', '"x"')
    expect(Object.keys(mem)).toEqual(['raptor:inputs/a'])
  })
  it('with the switch: what the boot queued is sent first and lands; every save after it is refused', async () => {
    const { mem, store } = browserStore()
    const be = boot.chooseBackend(PROD, '?savefail', store)
    /* the saver, with the boot's group still waiting its 300 ms */
    const flush = vi.fn(async () => { await be.put('settings' as any, 'boot', '"first world"') })
    boot.armSaveFail({ flush })
    await settle()
    expect(flush).toHaveBeenCalledTimes(1)
    expect(Object.keys(mem), 'the boot\'s own write landed').toEqual(['raptor:settings/boot'])
    await expect(be.put('inputs' as any, 'a', '"x"'), 'a person\'s save').rejects.toThrow()
    expect(Object.keys(mem), 'nothing more written').toEqual(['raptor:settings/boot'])
  })
  it('…and a boot write that truly fails still leaves the switch on (the refusal starts either way)', async () => {
    const { store } = browserStore()
    const be = boot.chooseBackend(PROD, '?savefail', store)
    boot.armSaveFail({ flush: async () => { throw new Error('storage full') } })
    await settle()
    await expect(be.put('inputs' as any, 'a', '"x"')).rejects.toThrow()
  })
  it('a pin — the switch with no saver handed in (the store tested by itself): refused at once, as before', async () => {
    const { mem, store } = browserStore()
    const be = boot.chooseBackend(PROD, '?savefail', store)
    boot.armSaveFail()
    await expect(be.put('inputs' as any, 'a', '"x"')).rejects.toThrow()
    expect(Object.keys(mem)).toEqual([])
  })
})
