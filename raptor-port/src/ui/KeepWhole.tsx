import { Fragment } from 'react'

/* THE PIECES OF A SENTENCE THAT MUST NOT PART AT A LINE'S END: a leave and its half ("LL (AM)", "ATT C (10:00–11:00)"), a date ("24 Jul",
   "9–11 Nov") and hours ("10:00–11:00"). On a phone they read "Open his 24 / Jul" and "10:00– / 11:00" (the fit walks of 25 Dec 26). */
const HOURS = '\\d\\d:\\d\\d[–-]\\d\\d:\\d\\d'
const PIECE = new RegExp(`((?:\\bATT )?\\b[A-Z]+ \\((?:AM|PM|${HOURS})\\)|\\b\\d{1,2}(?:–\\d{1,2})? (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\b|\\b${HOURS}\\b)`)

/** A line of the app's words with those pieces kept whole. Only how it is drawn changes: the words keep their ordinary spaces, so a copy, a search
 *  and a test find "24 Jul" as before. */
export function KeepWhole({ text }: { text: string }) {
  let at = 0
  return <>{text.split(PIECE).map((words, i) => {
    const key = at
    at += words.length
    return i % 2 ? <span key={key} className={'keep-whole' + (words.includes(':') ? ' hours' : '')}>{words}</span> : <Fragment key={`w${key}`}>{words}</Fragment>
  })}</>
}
