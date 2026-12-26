export const base="A new bid replaces Ranger's refused LL"
export function withLoss(note,hasRemarks,files){
 const parts=[hasRemarks?'remarks':'',files>1?'Documents':files?'Document':''].filter(Boolean)
 return parts.length?note+". Its "+parts.join(' and ')+" won't carry over.":note
}
export const warning="That takes Ranger to −1 CL. Tap the same leave again to go ahead."
export const groupWarning="That takes Piston to −1 CL and Ranger to −1 CL. Tap the same leave again to go ahead."
const placing="Placing leave replaces Ranger's refused LL"
export const cases=[
 ['open','1','Ranger (member) opens Tue 10 Feb after his whole-day LL was refused.',base,'Whole day is selected.','I’d show the note here before he bids.'],
 ['morning','2','Ranger (member) picks AM after his whole-day LL was refused.',"An AM bid replaces Ranger's refused LL for the whole day",'AM is selected.','The AM bid replaces the whole refused day.'],
 ['separate','3a','Ranger (member) picks AM after his LL (PM) was refused.','','AM is selected.','Both bids stay. I’d leave space only if a choice could replace a refused bid.'],
 ['overlap','3b','Ranger (member) switches to Whole day after his LL (PM) was refused.',"A new bid replaces Ranger's refused LL (PM)",'Whole day is selected.','I’d allow for the longest warning from the start so Duration and the leave buttons stay put.'],
 ['admin','4','Saber (admin) places leave for Ranger (member) with Auto-approve on.',placing,'Auto-approve is on.','Even if the new bid stays pending because Ranger (member) is leaving flying for good, it still replaces the refused LL.'],
 ['document','5','Ranger (member) opens his refused LL with a remark and a Document.',withLoss(base,true,1),'“Wedding” and one file appear.','I’d let him edit “Wedding” or open its file above the empty boxes for the new bid.'],
 ['all','6a','Ranger (member) opens his refused LL for Mon 9 to Wed 11 Feb.',"A new bid replaces all 3 days of Ranger's refused LL (9–11 Feb)",'“All 3 days” is selected.','The new bid covers Monday, Tuesday and Wednesday.'],
 ['tuesday','6b','Ranger (member) switches from All 3 days to Tue 10.',"A new bid replaces Ranger's refused LL on Tue 10 Feb only",'“till 11 Feb” still shows beside Remarks.','I’d show “till 10 Feb” for the new bid. Monday and Wednesday stay refused.'],
 ['skip','6c','Ranger (member) picks 9–11 Feb. Tuesday has approved OL (AM) and refused LL (PM).','','Whole day is selected for the range.','No note. The whole-day bid skips Tuesday, so the refused LL (PM) stays.'],
 ['reach','6d','Ranger (member) switches the same 9–11 Feb range to PM.',"A new bid replaces Ranger's refused LL (PM) on Tue 10 Feb only",'PM is selected for the range.','The PM bid now covers Tuesday afternoon. The approved OL (AM) stays.'],
 ['balance','7','Ranger (member) taps CL once on the refused day.',"That takes Ranger to −1 CL and replaces his refused LL. Tap CL again to go ahead.",'The balance warning asks for a second tap.','Only the negative balance needs a second tap. That tap does both.'],
 ['group','8a','Saber (admin) drags across Piston (member) and Ranger (member) on Tue 10 Feb.',placing,'The bid window opens for both members.','I’d name only the member whose bid is replaced. A drag without a window shows no note.'],
 ['groupbalance','8b','Saber (admin) taps CL once for Piston (member) and Ranger (member).',"That takes Piston and Ranger to −1 CL each and replaces only Ranger's refused LL. Tap CL again.",'Both balances would fall below zero.','One more tap places CL for both and replaces just one refused bid.']
]
export function variants(id){
 const text=key=>cases.find(c=>c[0]===key)[3]
 const options={
  open:['open','morning','balance'],morning:['open','morning','balance'],balance:['open','morning','balance'],
  separate:['overlap'],overlap:['overlap'],admin:['admin'],document:['document'],
  all:['all','tuesday'],tuesday:['all','tuesday'],skip:['reach'],reach:['reach'],group:['group','groupbalance'],groupbalance:['group','groupbalance']
 }
 if(id==='empty')return []
 const example={
  open:"That takes Ranger to −0.5 CL and replaces his refused LL for the whole day. Tap CL again to go ahead.",
  separate:"That takes Ranger to −1 CL and replaces his refused LL (PM). Tap CL again to go ahead.",
  document:"That takes Ranger to −0.5 CL and replaces his refused LL for the whole day. Its remarks and Document won't carry over. Tap CL again to go ahead.",
  all:"That takes Ranger to −0.5 CL and replaces his refused LL for the whole of Tue 10 Feb only. Tap CL again to go ahead.",
  skip:"That takes Ranger to −1.5 CL and replaces his refused LL (PM) on Tue 10 Feb only. Tap CL again to go ahead.",
  group:"That takes Piston and Ranger to −0.5 CL each. Only Ranger's refused LL for the whole day is replaced. Tap CL again to go ahead."
 }
 const family={reach:'skip',morning:'open',admin:'open',balance:'open',overlap:'separate',tuesday:'all',groupbalance:'group'}
 return [...options[id].map(text),example[family[id]||id]]
}
