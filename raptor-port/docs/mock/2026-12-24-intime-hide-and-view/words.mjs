/* The "not sure" note's two wordings he had not seen when he said yes to the note (D4474); the other two: ../2026-12-24-intime-two-questions/words.mjs.
   Each as the app's own code would print it (src/engine/reporting.ts, UNSURE). */
/* the line names the formation, and may or may not be its in-time: who, the line, the time */
export const WHETHER = (who, line, time) => `${who}: no in-time. The app can’t tell if the ${time} on In-time line ${line} is an in-time. Check the line.`
/* three times or more on one line: who, the line, the time the app uses, the one it passes over */
export const MANY = (who, line, used, passed) => `${who}: In-time line ${line} has more than one time. The app uses ${used}, not ${passed}. Check the in-time.`
