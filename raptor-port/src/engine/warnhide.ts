/* A HIDDEN WARNING — the one key and the one count ([WARN-HIDE-KEPT], owner D469 / D471 / D472 / D475, 1 Oct 26).
   "It can be hidden until another person unhides it, but if it's hidden, the pucks shouldn't have flagging for that
   specific item … it should just show a strike out and it's darker." · "If there are 3 issues initially and a scheduler
   clicks 1 to hide it should just show 2 issues."

   A hide is tied to ONE warning, by what it says: the day, the rule, the men it names and its words. The moment the
   situation changes the validator writes a different warning, the key no longer matches and it shows again by itself
   (owner, Aug 26 — "if things change that warning will appear again").

   A RENAME IS NOT THE SITUATION CHANGING (a callsign is a label — 14 Sep 26): the words are keyed with each NAMED man's
   callsign folded to his id (publish.ts warnMsgKey, the same fold the published-day comparison uses), so renaming a man
   never brings his hidden warning back — least of all on a published face, where nothing may move without an amendment
   (D45). A callsign in the words that belongs to a man the warning does not name is not folded: renaming HIM changes the
   words, and the warning returns.

   The key LEADS WITH THE DAY — state/weekrows.ts files each hide in its day's row by that lead. */
import { DAYS } from './data'
import { ridKey, rowIdsOfKey } from './rowids'
import { PEOPLE } from './people'
import { warnMsgKey } from './publish'

/* A CLASH IS KEYED BY ITS TWO ITEMS, NOT ITS WORDS (owner D2001, 11 Nov 26 — "a hidden clash stays hidden while the same man
   is on the same two items, whatever their times, and comes back when the man or either item is a different one"). The
   words of a clash name the two events and, on a standby line, their times: keyed by words, a clash moved in time came
   back, and a clash of ANOTHER line worded the same arrived already hidden (the rules check's Q7). A clash warning carries
   its two items by their row ids (validate.ts clashItem); the order of the two does not matter. Taken off and put back on
   the same line, the same man meets the same two items, so the clash still returns struck (D479). A warning with no
   items — every other rule, and a version stored before this — keeps the words. Two clashes worded the same are two
   warnings, each with its own pair (validate.ts add keeps the pair in its dedupe — the bug check of 12 Nov 26), so a
   hidden one never covers the other. */
export function hideKey(w:any):string{
  const who=((w&&w.who)||[]) as any[], cs:any={};
  const its=w&&Array.isArray(w.items)?(w.items as any[]).filter(Boolean):[];
  if(keptByItems(w))return `${w.di}|${w.code}|${who.join(',')}|@${its.map(String).sort().join('&')}`;
  who.forEach((id:any)=>{ const p=(PEOPLE as any)[id]; if(p&&p.cs)cs[id]=p.cs; });
  /* a SANS line keys its event too (validate.ts `sansDomain`): an OFT line hidden never hides an AMT line worded the
     same (D469; sans-hide-event.test.ts) — a line stored before this keeps the words alone */
  const sd=w&&w.sansDomain?`|#${w.sansDomain}`:'';
  /* …and one of the three notes about how an In-time line is typed keys its wave, by the wave's row id: "RU: no in-time
     found on In-time line 2" said of two waves is two notes, so hiding one never hides the other, nor one typed there
     later (D469, D4477; ui/intimehide.test.tsx) */
  const wv=w&&w.wave?`|~${w.wave}`:'';
  return `${w.di}|${w.code}|${who.join(',')}|${warnMsgKey(w.msg,cs)}${sd}${wv}`;}

/* WHAT THE NOTE AFTER THE ✕ SAYS FOLLOWS HOW THE HIDE IS KEPT (his D2856, round 3's F5; D2855 E10; D2943 — 26–29 Nov 26).
   A warning keyed by its two items (hideKey's first branch — a conflict, an "Overlaps standby" line) stays hidden while
   the same man is on the same two items, whatever their times; every other warning is keyed by its words and returns
   when they change, in the words he approved on 14 Oct (D838, D839). One test of which, hideKey's own. */
export const keptByItems=(w:any):boolean=>!!w&&Array.isArray(w.items)&&(w.items as any[]).filter(Boolean).length===2
export function hideNote(w:any):string{
  return keptByItems(w)
    ?'Warning hidden: no flag, not counted. It stays hidden while the same man is on the same two items, even if their times change.'
    :'Warning hidden: no flag, not counted. It returns if the warning changes.'}
/* THE ✕'S HOVER, BEFORE THE HIDE, FOLLOWS THE SAME TEST (his D2946, 29 Nov 26): a warning kept by its man and two items
   reads his own words, a fresh Fable changing no form (D2441); every other warning keeps the hover it had. Both hover
   places — the board's warning list (ui/board.ts) and the week's (ui/html.ts) — read it from here. Open reading, put to him
   at his look and answered (his D2949, 29 Nov 26): the same two items, the rule hideKey keeps — his words now say
   "the same 2 items", a fresh Fable's suggestion he took. */
export function hideTitle(w:any):string{
  return keptByItems(w)
    ?'Hide this warning. No flag. It remains hidden when the same man is on the same 2 items or timing changed. Else it comes back.'
    :'Hide this warning — it flags no puck and is not counted; it comes back if the situation changes'}

/* what one ✕ / ↺ did, as its command carries it — engine/hidedetail.ts (no imports, so the undo layer can read it) */
export { hideDetail, parseHideDetail } from './hidedetail'

/* THE WARNINGS A DAY COUNTS (D472 — "it should just show 2 issues"): every count of issues, every "worst colour" and
   every reader that works a flag out from the list reads this, never the raw list. A hidden warning stays IN the list
   (same place, same index — a tap on its line still finds it), carrying `off`. */
export function shownWarns(warns:any):any[]{ return ((warns||[]) as any[]).filter((w:any)=>w&&!w.off); }

export function warningOwner(warns:any[]):string|undefined{
  const ids=new Set<string>();
  for(const w of warns){if(w.also||w.shared||w.items?.length)return;
    for(const k of w.keys||[w.key]){const id=k&&rowIdsOfKey(ridKey(k,DAYS)).at(-1); if(!id)return; ids.add(id);}}
  return ids.size===1?[...ids][0]:undefined;}
const HIDE_ROW='hide-row:';
export function hidePlace(key:string,warns:any[]):string{return warns.length?HIDE_ROW+(warningOwner(warns)||'*')+':'+key:'hide:'+key;}
export function readHidePlace(pl:string){
  if(!pl.startsWith(HIDE_ROW))return;
  const i=pl.indexOf(':',HIDE_ROW.length); if(i<0)return;
  const owner=pl.slice(HIDE_ROW.length,i);
  return {key:pl.slice(i+1),owner:owner==='*'?undefined:owner};}
