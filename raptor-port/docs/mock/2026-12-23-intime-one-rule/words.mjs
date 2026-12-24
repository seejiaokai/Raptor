/* the two notes' words, as they stand in the drawing (Opus drafted, a different fresh Opus adjusted: D4345) */
export const NONE = (who, n) => `${who}: no in-time found on In-time line ${n}. Type a time like 09:00.`
export const EARLY = (who, at, off, first = '') => `${who}: in-time ${at} is more than 8h before ${first}take-off ${off}. Check the in-time.`
