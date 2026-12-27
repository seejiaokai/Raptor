import { expect, it } from 'vitest'

it('searches as any test does', () => { expect(document.querySelectorAll('[data-none]').length).toBe(0) })
