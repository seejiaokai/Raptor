/* the note's words for a time typed and not read (`07:0`, `2590`), proposed 24 Dec 26, chat 577: words of its own, so a hidden "no in-time
   found" does not cover it (D4477: a hidden note is back when what it says changes; D4462: a half-typed time is told at once) */
export const SLIP = (cs, line) => `${cs}: the app can’t read the time on In-time line ${line}. Type a time like 09:00.`
