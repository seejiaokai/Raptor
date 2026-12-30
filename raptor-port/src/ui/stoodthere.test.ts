/* EVERY GUARD ON ADMIN → USERS GOES THROUGH ONE HELPER (ui/stoodthere.ts): a press there that called ui/AskCard.tsx eatAnswerTwin itself would eat
   a press on what never moved (Astra's read, 29 Dec 26). What it lets through and what it eats: ui/users-second-press.test.tsx. */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('Admin → Users’ second-press guard', () => {
  it.each(['UsersPanel.tsx', 'UserAccess.tsx', 'UsersJumps.tsx', 'UsersFilter.tsx'])('%s guards by eatSecondPress, never by eatAnswerTwin', file => {
    const src = readFileSync(new URL(file, import.meta.url), 'utf8')
    expect(src).toContain('eatSecondPress(')
    expect(src).not.toMatch(/eatAnswerTwin\s*[(,}]/)
  })
})
