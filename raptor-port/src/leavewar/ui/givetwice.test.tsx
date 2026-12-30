// @vitest-environment jsdom
/* GIVE PRESSED TWICE, FAST, GIVES ONCE AND TAKES NOTHING BACK (the look-back's OIL check, 28 Dec 26; his design lesson 51, D4491). The
   note that says who was left out came under the finger, and the second tap pressed its Undo. Each press carries the time it was made,
   so a slow redraw between the two does not turn a double tap into two presses. By a blind reader. */
import { it,expect,afterEach ,vi} from 'vitest'
import {act,cleanup,fireEvent,render,screen} from '@testing-library/react'
import { useMsqWorld,signInAs } from '../../test-support/msq-world'
import { deletePerson } from '../../state/person-delete'
import { notify } from '../../state/store'
import { setLwOnScreen } from '../state/screen'
import { awardsOnDay, recordsAt, setCell } from '../state/store'
import { hasStood } from '../testkit'
import { ApprovalsPage } from './ApprovalsPage'
import { setApprMode } from './lwnav'
import { Matrix } from './Matrix'
import { resetAnswerTwin } from '../../ui/AskCard'
import { undoMark } from '../../undo'
useMsqWorld()
const original=document.elementFromPoint
afterEach(()=>{cleanup();setLwOnScreen(false);document.elementFromPoint=original;resetAnswerTwin();setApprMode('off')})
const el=(id:string)=>screen.getByTestId(id)
const awards=()=>['bane','pump'].map(pid=>[14,15,16].map(d=>awardsOnDay(pid,'2026-07-'+d).length))
const granted=[[1,0,0],[1,1,1]]
function ready(){
  signInAs('saber')
  expect(deletePerson('bane')).toBeNull()
  notify()
  setLwOnScreen(true)
  render(<Matrix/>)
  const from=el('cell-bane-2026-07-14'), to=el('cell-pump-2026-07-16')
  const mouse={pointerId:1,pointerType:'mouse',button:0,isPrimary:true,clientX:20,clientY:10,bubbles:true}
  document.elementFromPoint=()=>to
  fireEvent.pointerDown(from,mouse)
  fireEvent.pointerMove(window,{...mouse,clientX:80})
  fireEvent.pointerUp(window,{...mouse,clientX:80})
  fireEvent.click(to,{...mouse,detail:1})
  fireEvent.click(el('sel-oil'))
  expect(screen.queryByTestId('oil-left-undo')).toBeNull()
  expect(el('sel-oil-give').textContent).toBe('Give FO')
}
/* a finger waits until the window has stood for half a second (his D4790, 29 Dec 26: one just opened ignores its tap); a mouse is not asked to */
const stood=async(kind:string)=>{if(kind!=='mouse')await hasStood()}
let released=0
const tap=async (id:string,n:number,x:number,y:number,kind='mouse',ptr=1)=>{
  const target=el(id)
  document.elementFromPoint=()=>target
  const at={pointerType:kind,pointerId:ptr,isPrimary:true,bubbles:true,cancelable:true,button:0,clientX:x,clientY:y}
  // Browser events carry their time of creation even while the redraw delays delivery. Model a 120 ms gap from release.
  const time=id==='oil-left-undo'?released+120:performance.now()
  const down=new PointerEvent('pointerdown',{...at,buttons:1})
  Object.defineProperty(down,'timeStamp',{value:time})
  await act(async()=>{fireEvent(target,down)})
  const up=new PointerEvent('pointerup',at)
  released=id==='oil-left-undo'?time+20:performance.now()
  Object.defineProperty(up,'timeStamp',{value:released})
  await act(async()=>{fireEvent(target,up)})
  await act(async()=>{fireEvent.click(target,{...at,detail:n})})
}
// Model the same-place hit after positioning the movable sheet over the note.
// The coordinates are the input to the pointer guard, not a claim of measured layout.
it.each([[true,'mouse',2],[true,'mouse',1],[true,'touch',1],[false,'mouse',1]] as const)('Give FO then a new Undo, same place: %s, %s, click count %s',async (same,kind,count)=>{
  ready()
  const header=el('sel-who').closest('.bidsheet-hd')!
  const move={pointerType:'mouse',pointerId:1,isPrimary:true,button:0,clientX:350,clientY:320}
  fireEvent.pointerDown(header,move)
  fireEvent.pointerMove(header,{...move,clientX:450,buttons:1})
  fireEvent.pointerUp(header,{...move,clientX:450})
  expect(el('select-sheet').style.getPropertyValue('--lw-dx')).toBe('100px')
  const x=window.innerWidth/2+200,y=window.innerHeight-47
  await stood(kind)
  await tap('sel-oil-give',1,same?x:x-90,y,kind,kind==='touch'?7:1)
  expect(screen.queryByTestId('sel-oil-give')).toBeNull()
  expect(awards()).toEqual(granted)
  const mark=undoMark()
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,120))})
  await tap('oil-left-undo',count,x,y,kind,kind==='touch'?8:1)
  expect(awards()).toEqual(same?granted:[[0,0,0],[0,0,0]])
  expect(undoMark()===mark).toBe(same)
},30000)
it('opening another day retires the note, and that new day can make a separate award',async()=>{
  ready()
  fireEvent.click(el('sel-oil-give'))
  expect(el('oil-left-note')).toBeTruthy()
  await act(async()=>{fireEvent.click(el('cell-pump-2026-07-22'))})
  expect(el('bid-picker')).toBeTruthy()
  expect(screen.queryByTestId('oil-left-note')).toBeNull()
  fireEvent.click(el('bid-oil'))
  fireEvent.click(el('oil-give'))
  expect(awards()).toEqual(granted)
  expect(awardsOnDay('pump','2026-07-22')).toHaveLength(1)
})
it('same spot after the one-day window gives just the allowed part of a picked range',async()=>{
  signInAs('saber')
  const {fileAbsence}=await import('../testkit')
  fileAbsence('bane','OD','2026-07-14','2026-07-14')
  expect(deletePerson('bane')).toBeNull()
  notify()
  setLwOnScreen(true)
  render(<Matrix/>)
  for(const id of ['cell-bane-2026-07-14','span-range','span-day-2026-07-16','bid-oil','oil-pick-ho'])fireEvent.click(el(id))
  expect(screen.queryByTestId('oil-left-undo')).toBeNull()
  const x=window.innerWidth/2+200,y=window.innerHeight-47
  await tap('oil-give',1,x,y)
  expect(screen.queryByTestId('oil-give')).toBeNull()
  expect(awards()).toEqual([[1,0,0],[0,0,0]])
  expect(awardsOnDay('bane','2026-07-14')[0].amount).toBe(0.5)
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,120))})
  await tap('oil-left-undo',2,x,y)
  expect(awards()).toEqual([[1,0,0],[0,0,0]])
},30000)
it('Give pressed by the keyboard: the note is no second half of anything, and a press on its Undo a moment later counts',async()=>{
  ready()
  const mark=undoMark()
  // Enter on a button reaches the page as a click with no pointer press before it
  await act(async()=>{fireEvent.keyDown(el('sel-oil-give'),{key:'Enter'});fireEvent.click(el('sel-oil-give'),{detail:0})})
  expect(awards()).toEqual(granted)
  expect(undoMark()).not.toBe(mark)
  released=performance.now()
  await tap('oil-left-undo',1,window.innerWidth/2+200,window.innerHeight-47)
  expect(awards()).toEqual([[0,0,0],[0,0,0]])
},30000)
it.each(['mouse','touch'])('the Undo on the very spot, pressed on purpose 0.7 s after Give, takes it back (%s)',async kind=>{
  ready()
  const x=window.innerWidth/2+200,y=window.innerHeight-47
  await stood(kind)
  await tap('sel-oil-give',1,x,y,kind,7)
  expect(awards()).toEqual(granted)
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,700))})
  released=performance.now()
  await tap('oil-left-undo',1,x,y,kind,8)
  expect(awards()).toEqual([[0,0,0],[0,0,0]])
},30000)
/* THE APPROVALS PAGE'S NOTE IS NOT THIS ONE'S: the page has a guard of its own (apprmotion.ts), which spares a line that did not move (D4036, D4062).
   Two decisions pressed quickly on two neighbouring lines both count, however near the second press is to the first (a blind reader, 28 Dec 26). */
it.each([22,45])('Approvals: refused one line, and at once the line above it, %i px away: both are refused',async px=>{
  signInAs('saber')
  for(const d of [20,22])expect(setCell('bane','2026-07-'+d,'LL')).toBe(true)
  setLwOnScreen(true)
  render(<ApprovalsPage shown={true}/>)
  fireEvent.click(el('appr-m-2026-07'))
  vi.setSystemTime(Date.now()+1100)   // (its list has stood its split second as the first press, made 0.45 s ago, lands: D4798)
  const [above,below]=screen.getAllByTestId('appr-refuse')
  const states=()=>[20,22].map(d=>recordsAt('bane','2026-07-'+d).find(r=>r.kind==='request')?.state).sort()
  const start=performance.now()-450
  const press=async(target:HTMLElement,time:number,y:number)=>{
    document.elementFromPoint=()=>target
    const at={pointerType:'mouse',pointerId:1,isPrimary:true,bubbles:true,cancelable:true,button:0,clientX:1000,clientY:y,detail:1}
    for(const [type,later] of [['pointerdown',0],['pointerup',35],['click',36]] as const){
      const ev=new PointerEvent(type,at)
      Object.defineProperty(ev,'timeStamp',{value:time+later})
      await act(async()=>{fireEvent(target,ev)})
    }
  }
  await press(below!,start,302)
  expect(states()).toEqual(['pending','refused'])
  expect(el('appr-note-undo')).toBeTruthy()
  await press(above!,start+255,302-px)
  expect(states()).toEqual(['refused','refused'])
},30000)
