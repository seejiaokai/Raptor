/* the note asked about: who, the line, the time the app uses, the time it passes over */
export const UNUSED = (who, line, used, passed) => `${who}: In-time line ${line} has two times. The app uses ${used}, not ${passed}. Check the in-time.`
/* …and where a formation is left with no in-time beside a time nobody has: who, the line, that time */
export const WHOSE = (who, line, time) => `${who}: no in-time. The app can’t tell who the ${time} on In-time line ${line} is for. Check the line.`
