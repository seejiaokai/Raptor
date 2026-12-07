// THROWAWAY — the runner guard's live proof (a), reverted after its run
import { test } from '@playwright/test'
export function proofSkip() { test.skip(true, 'the runner guard proof') }
