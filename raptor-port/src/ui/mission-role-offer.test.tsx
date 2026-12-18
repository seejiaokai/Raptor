/* MIX5 MIX6 MIX7 — applicable behavioural watches; see Insights build register. */
// @vitest-environment jsdom
import { beforeEach, afterEach, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { SCHED } from '../engine/publish'
import { storeBackend } from '../engine/hooks'
import { setMissionTracking, missionTracking } from '../engine/insights-config'
import { initStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { setPage, DPREV } from '../state/view'
import { roleTarget, hydrateRoles, readRole } from '../state/mission-roles'
import { schedBaselineClean } from '../state/sched-commit'
import { txtGet } from '../engine/slots'
import { commandStream } from '../command'
import { resetMissionRoleOffer } from './mission-role-offer'
import { waveTplReset, addWaveTpl, setWaveTplLine } from '../engine/wavetpl'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT=true
const baseline=JSON.stringify(DAYS)
let host:HTMLDivElement, root:Root
const q=(s:string)=>document.querySelector<HTMLElement>(s)!
const settle=()=>act(async()=>{await new Promise(r=>setTimeout(r,20))})
const click=async(el:HTMLElement)=>act(async()=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})))
beforeEach(async()=>{
  const mem:Record<string,string>={};storeBackend.impl={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v},keys:()=>Object.keys(mem)}
  DAYS.splice(0,DAYS.length,...JSON.parse(baseline))
  const f=DAYS[0].waves[0]!.formations[0]!;f.msn='ACM';f.aircraft.forEach((a:any)=>a.rmks='');
  Object.assign(SCHED,{pending:{},changes:{},added:{},als:[],al:0,dayOK:{},sign:{},orig:{},cur:{},retired:{},signBind:{},drafts:{},curDraft:{},correcting:{}})
  initStore();hydrateRoles([]);setSession({user:'ad',role:'admin'});setPage('editsched');DPREV.clear();setMissionTracking(true);schedBaselineClean()
  host=document.createElement('div');document.body.append(host);root=createRoot(host)
  await act(async()=>root.render(<App/>));await settle()
})
afterEach(async()=>{await act(async()=>root.unmount());host.remove();storeBackend.impl=null;hydrateRoles([]);DAYS.splice(0,DAYS.length,...JSON.parse(baseline))})
it('a real week Remarks commit saves first, asks once, and answers only the formation annotation',async()=>{
  const field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.textContent='DS FOR EAGLE';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))})
  await settle()
  expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')
  expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)
  const f=DAYS[0].waves[0]!.formations[0]!,t=roleTarget(0,f.rid!)!
  const n=commandStream().length;await click(q('[data-role-side="red"]'));await settle()
  expect(readRole(t.id)?.side).toBe('red')
  expect(commandStream().slice(n).filter(e=>e.type==='insights.role.set')).toHaveLength(1)
  expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)
})
it('unchanged tabbing, enabling and Later never save an answer or reopen the automatic question',async()=>{
  const field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.textContent='DS-2';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle()
  await click(q('[data-role-side="later"]'));await settle()
  const n=commandStream().filter(e=>e.type==='insights.role.set').length
  const next=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{next.focus();next.dispatchEvent(new FocusEvent('focusout',{bubbles:true}));next.blur()});await settle()
  expect(document.querySelector('.mission-role-question')).toBeNull()
  await act(async()=>{setMissionTracking(false);setMissionTracking(true);notify()});await settle()
  expect(document.querySelector('.mission-role-question')).toBeNull()
  expect(commandStream().filter(e=>e.type==='insights.role.set')).toHaveLength(n)
})
it('changing an unanswered cue to another cue asks again, while a noncue/timing edit does not',async()=>{
  let field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.textContent='DS FOR EAGLE';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle();await click(q('[data-role-side="later"]'));await settle()
  field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.textContent='DS FROM VIPER';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle()
  expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)
  await click(q('[data-role-side="later"]'));await settle()
  const time=q('#eWeek [data-txt="ff:0.0.0.to"]')
  await act(async()=>{time.textContent='09:15';time.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle()
  expect(document.querySelector('.mission-role-question')).toBeNull()
})
it('removing one aircraft through the real Board route asks for the remaining formation changed context',async()=>{
  const f=DAYS[0].waves[0]!.formations[0]!
  f.aircraft[0]!.rmks='DS FOR EAGLE'
  f.aircraft.push({...f.aircraft[0]!,rid:undefined,rmks:'RED FROM VIPER'})
  const count=f.aircraft.length
  schedBaselineClean()
  await act(async()=>notify());await settle()
  await click(q('#eWeek .sb-open'));await settle()
  await click(q('#sbBoard [data-ldel="0.0.0.0"]'));await settle()
  expect(DAYS[0].waves[0]!.formations[0]!.aircraft.length).toBe(count-1)
  expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)
})
it('a reset between text commit and delayed offer invalidates the queued question',async()=>{
  const field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.textContent='DS FOR EAGLE';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}));resetMissionRoleOffer()})
  await settle()
  expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')
  expect(document.querySelector('.mission-role-question')).toBeNull()
})
it('MIX6 unchanged blur then immediate Remarks refocus retains its manual Choose after queued work',async()=>{
  let field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.textContent='DS FOR VL';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle();await click(q('[data-role-side="later"]'));await settle()
  field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.focus();field.blur();field.focus()});await settle()
  expect(document.activeElement).toBe(field);expect(document.querySelectorAll('[data-role-choose]')).toHaveLength(1)
})
it('MIX6 keyboard activation returns to the identical Remarks node and retained selection',async()=>{
  let field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.textContent='DS FOR VL';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle();await click(q('[data-role-side="later"]'));await settle()
  field=q('#eWeek [data-txt="fr:0.0.0.0"]');await act(async()=>field.focus())
  const range=document.createRange();range.selectNodeContents(field);window.getSelection()!.removeAllRanges();window.getSelection()!.addRange(range)
  const choose=q('[data-role-choose]');await act(async()=>choose.focus());await click(choose);await settle()
  expect(document.activeElement).toBe(field);expect(window.getSelection()!.toString()).toBe('DS FOR VL')
})
it('MIX5 applying a wave template never asks, including one unresolved resulting formation',async()=>{
  waveTplReset();const t=addWaveTpl('Conditional package','fly')!;setWaveTplLine(t.id,0,'msn','DS2')
  await click(q('#eWeek .sb-open'));await settle();await click(q('#sbBoard [data-wvadd="0"]'));await settle();await click(q(`[data-wmtpl="${t.id}"]`));await settle()
  expect(DAYS[0].waves.at(-1)!.formations[0]!.msn).toBe('DS2');expect(document.querySelectorAll('.mission-role-question')).toHaveLength(0);waveTplReset()
})
it('MIX1 the actual Logic edit switch changes its durable setting',async()=>{
  await act(async()=>{setMissionTracking(false);setPage('logic');notify()});await settle();await click(q('#lgEdit'));await settle();await click(q('#lgMissionMix'));await settle();expect(missionTracking()).toBe(true)
})
it('MIX16 both real Board entry callbacks open the shared modal and close preserves the Board',async()=>{
  await click(q('#eWeek .sb-open'));await settle();await click(q('#sbInsights'));await settle();expect(document.querySelector('#insightBody')).not.toBeNull();await click(q('#insightClose'));await settle()
  await click(q('#sbMore'));await settle();await click(q('#sbMoreInsights'));await settle();expect(document.querySelector('#insightBody')).not.toBeNull();await click(q('#insightClose'));await settle();expect(document.querySelector('#sbBoard')).not.toBeNull()
})
it.each(['Off then On','page away then back','target removed'])('MIX7 queued own-edit question cannot survive %s',async(action)=>{
  const field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{
    field.textContent='DS FOR EAGLE';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))
    if(action==='Off then On'){setMissionTracking(false);setMissionTracking(true)}
    else if(action==='page away then back'){setPage('logic');setPage('editsched');notify()}
    else {DAYS[0].waves[0]!.formations.splice(0,1);notify()}
  });await settle()
  expect(document.querySelector('.mission-role-question')).toBeNull()
})

// R1: role buttons retain typing focus, so they must explicitly use the real text writer
// before resolving their target. Native blur must not be necessary to save the shown words.
for(const editor of ['week','Board'] as const) {
  const fieldSelector=()=>editor==='Board'?'#sbBoard [data-bfld="fr:0.0.0.0"]':'#eWeek [data-txt="fr:0.0.0.0"]'
  const put=(field:HTMLElement,value:string)=>{if(field instanceof HTMLTextAreaElement)field.value=value;else field.textContent=value}
  const commit=async(field:HTMLElement)=>{await act(async()=>field.dispatchEvent(editor==='Board'?new Event('change',{bubbles:true}):new FocusEvent('focusout',{bubbles:true})));await settle()}
  const prepare=async()=>{
    if(editor==='Board'){await click(q('#eWeek .sb-open'));await settle()}
    const field=q(fieldSelector());put(field,'DS FOR ALPHA');await commit(field)
    return field
  }
  it.each(['Choose','Change','open question','removed cue','Later'])('MIX6 R1 %s saves dirty Remarks before role action in '+editor,async(action)=>{
    let field=await prepare()
    const old=roleTarget(0,DAYS[0].waves[0]!.formations[0]!.rid!)!
    if(action==='Change'){await click(q('[data-role-side="blue"]'));await settle()}
    else if(action!=='open question'&&action!=='Later'){await click(q('[data-role-side="later"]'));await settle()}
    field=q(fieldSelector());await act(async()=>field.focus())
    const value=action==='removed cue'?'ordinary briefing':'DS FROM BRAVO'
    await act(async()=>{put(field,value);if(field instanceof HTMLTextAreaElement)field.setSelectionRange(3,7);else {const range=document.createRange();range.setStart(field.firstChild!,3);range.setEnd(field.firstChild!,7);window.getSelection()!.removeAllRanges();window.getSelection()!.addRange(range)}})
    const n=commandStream().length
    if(['Choose','Change','removed cue'].includes(action))await click(q('[data-role-choose]'))
    if(action==='removed cue'){
      await settle();expect(txtGet('fr:0.0.0.0')).toBe(value);expect(document.querySelector('[data-role-ui]')).toBeNull()
      expect(commandStream().slice(n).filter(e=>e.type==='insights.role.set')).toHaveLength(0)
    } else {
      if(action!=='Later')await click(q('[data-role-side="red"]'));else await click(q('[data-role-side="later"]'))
      await settle();expect(txtGet('fr:0.0.0.0')).toBe(value)
      const fresh=roleTarget(0,DAYS[0].waves[0]!.formations[0]!.rid!)!
      expect(fresh.id).not.toBe(old.id);expect(readRole(old.id)?.side).toBe(action==='Change'?'blue':undefined)
      expect(readRole(fresh.id)?.side).toBe(action==='Later'?undefined:'red')
      const commands=commandStream().slice(n)
      expect(commands.filter(e=>e.type==='insights.role.set')).toHaveLength(action==='Later'?0:1)
      expect(commands.length).toBe(action==='Later'?1:2)
      if(action!=='Later')expect(commands.at(-1)?.type).toBe('insights.role.set')
      expect(document.querySelector('.mission-role-question'),'the question is gone').toBeNull()
      /* [ROLE-BUTTON-AFTER-ANSWER] (6 Oct 26; D527, D529): the caret is still in that Remarks box, so its button is back —
         to correct the answer, or to choose after Later. Until then this line pinned "nothing at all is offered". */
      expect([...document.querySelectorAll('[data-role-ui]')].map(n=>n.className)).toEqual(['mission-role-action'])
      expect(q('[data-role-choose]').textContent).toBe(action==='Later'?'Choose mission role':'Change mission role')
    }
    expect(q(fieldSelector())).toBe(field);expect(document.activeElement).toBe(field)
    if(field instanceof HTMLTextAreaElement)expect([field.selectionStart,field.selectionEnd]).toEqual([3,7])
    else expect(window.getSelection()!.toString()).toBe(value.slice(3,7))
  })
  it('MIX6 R1 an open question saves dirty exact-DS Mission and retires the conditional offer in '+editor,async()=>{
    await prepare()
    const selector=editor==='Board'?'#sbBoard [data-bfld="ff:0.0.0.msn"]':'#eWeek [data-txt="ff:0.0.0.msn"]'
    const field=q(selector);await act(async()=>{field.focus();if(field instanceof HTMLInputElement)field.value='DS';else field.textContent='DS'})
    const n=commandStream().filter(e=>e.type==='insights.role.set').length
    await click(q('[data-role-side="red"]'));await settle()
    expect(txtGet('ff:0.0.0.msn')).toBe('DS');expect(roleTarget(0,DAYS[0].waves[0]!.formations[0]!.rid!)).toBeNull()
    expect(commandStream().filter(e=>e.type==='insights.role.set')).toHaveLength(n);expect(document.querySelector('[data-role-ui]')).toBeNull()
    expect(q(selector)).toBe(field);expect(document.activeElement).toBe(field)
  })
}
/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */
it('D521 D524 — the Logic switch, pressed again while editing, turns blue/red tracking Off and the stored setting follows',async()=>{
  /* the title says "pressed again" (Opus F13): tracking starts Off, the first press turns it On, the second press turns it Off */
  await act(async()=>{setMissionTracking(false);setPage('logic');notify()});await settle();await click(q('#lgEdit'));await settle()
  /* the squadron's stored row, read by the app's own store reader (no import line added) */
  const { store } = await import('../engine/hooks')
  await click(q('#lgMissionMix'));await settle()
  expect(missionTracking(),'set-up: the first press turns tracking On').toBe(true)
  expect(store.get('insights',null),'set-up: the stored setting is On').toEqual({trackBlueRedSorties:true})
  await click(q('#lgMissionMix'));await settle()
  expect(missionTracking(),'tracking reads Off').toBe(false)
  expect(store.get('insights',null),'the stored setting is Off').toEqual({trackBlueRedSorties:false})
})
/* The page line and D524 say "Track blue/red sorties"; the app has said "Track Blue and Red sorties" since the Logic page
   layout (D928). This pins what the app says TODAY; the owner is to be asked which wording stands (D524, D928). */
it('D524 D928 — the Logic switch is named exactly "Track Blue and Red sorties", on its row and in its spoken name',async()=>{
  await act(async()=>{setPage('logic');notify()});await settle()
  const sw=q('#lgMissionMix')
  expect(sw.closest('.lgset')?.querySelector('.lgnm')?.textContent,'the name on its row').toBe('Track Blue and Red sorties')
  expect(sw.getAttribute('aria-label'),'the spoken name of the switch').toBe('Track Blue and Red sorties')
})
it('D513 — pressing the real Show all button under the Insights flying list lists all thirteen flyers',async()=>{
  /* thirteen flyers, one ACM each, on a week nothing is published in (no import line added) */
  const { PEOPLE } = await import('../engine/people')
  const ids=Object.keys(PEOPLE).filter(id=>!PEOPLE[id]!.special).slice(0,13)
  DAYS.forEach(d=>{d.waves=[]});DAYS[0].waves=[{label:'1',formations:ids.map((id,i)=>({cs:'VIPER '+i,msn:'ACM',to:'0900',ld:'1000',aircraft:[{p:id,w:'',rmks:'',opts:[],area:''}]}))}] as any
  schedBaselineClean();await act(async()=>notify());await settle()
  await click(q('#eWeek .sb-open'));await settle();await click(q('#sbInsights'));await settle()
  expect(document.querySelectorAll('#insightBody .mission-mix-row'),'twelve at first').toHaveLength(12)
  await click(q('#insightBody [data-insights-all]'));await settle()
  expect(document.querySelectorAll('#insightBody .mission-mix-row'),'all thirteen once Show all is pressed').toHaveLength(13)
})
it('D521 D518 — with tracking Off, typing a DS cue in Remarks asks nothing and offers no Choose button',async()=>{
  await act(async()=>{setMissionTracking(false);notify()});await settle()
  const field=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{field.textContent='DS FOR EAGLE';field.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle()
  expect(txtGet('fr:0.0.0.0'),'the words really saved').toBe('DS FOR EAGLE')
  expect(document.querySelectorAll('.mission-role-question'),'tracking Off: the cue raises no question').toHaveLength(0)
  /* and back in the same Remarks box: no temporary button either */
  const again=q('#eWeek [data-txt="fr:0.0.0.0"]')
  await act(async()=>{again.focus();again.dispatchEvent(new FocusEvent('focusin',{bubbles:true}))});await settle()
  expect(document.querySelectorAll('[data-role-choose]'),'tracking Off: no Choose mission role button').toHaveLength(0)
})
it('D529 — his own Mission edit that leaves the formation needing an answer asks Blue or Red by itself',async()=>{
  const msn=q('#eWeek [data-txt="ff:0.0.0.msn"]')
  await act(async()=>{msn.textContent='DS-2';msn.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle()
  expect(txtGet('ff:0.0.0.msn'),'the Mission really saved').toBe('DS-2')
  expect(document.querySelectorAll('.mission-role-question'),'a Mission edit that needs an answer opens the question').toHaveLength(1)
})
it('D529 — an Undo or a Redo that brings an unanswered cue back never asks by itself',async()=>{
  const {installGlobalUndo}=await import('../state/undo-wire'),{_resetTimeline}=await import('../undo/timeline')
  _resetTimeline();installGlobalUndo()
  try{
    const put=async(v:string)=>{const f=q('#eWeek [data-txt="fr:0.0.0.0"]');await act(async()=>{f.textContent=v;f.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle()}
    const press=async(id:string)=>{await click(q(`#${id}`));await settle()}
    await put('DS FOR EAGLE');await click(q('[data-role-side="later"]'));await settle()
    await put('ordinary briefing')
    await press('undoBtn')
    expect(txtGet('fr:0.0.0.0'),'Undo brought the cue back').toBe('DS FOR EAGLE')
    expect(document.querySelector('.mission-role-question'),'an Undo that brings a cue back never asks').toBeNull()
    await press('undoBtn');expect(txtGet('fr:0.0.0.0'),'Undo again: no cue').toBe('')
    await press('redoBtn')
    expect(txtGet('fr:0.0.0.0'),'Redo brought the cue back').toBe('DS FOR EAGLE')
    expect(document.querySelector('.mission-role-question'),'a Redo that brings a cue back never asks').toBeNull()
  }finally{_resetTimeline()}
})
it('D529 — another person’s change that leaves the formation needing an answer never asks by itself',async()=>{
  const {commitAs}=await import('../command/commit'),{schedStore,SCHED_TYPES,schedApplyEnd}=await import('../state/sched-commit'),{txtSet}=await import('../engine/slots'),{CURWEEK}=await import('../engine/waves')
  /* someone else's Remarks edit, arriving from the shared store — never his own edit. The other person is the case's own
     (Opus F12, Astra 9): no demo name is leaned on */
  const {PEOPLE}=await import('../engine/people');(PEOPLE as any).xother={cs:'Xother',seat:'FCP',q:'IP'}
  try {
  let r:any;await act(async()=>{r=commitAs({type:SCHED_TYPES.text,scope:{module:'sched',weekId:CURWEEK},apply:(txn)=>{txn.enlist(schedStore);txtSet('fr:0.0.0.0','DS FOR EAGLE');schedApplyEnd()}},{actor:{id:'xother',role:'admin',personId:'xother',session:null},origin:'remote'});notify()});await settle()
  expect(r.ok,'the other person’s change landed').toBe(true)
  expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')
  expect(roleTarget(0,DAYS[0].waves[0]!.formations[0]!.rid!),'the formation now needs an answer').not.toBeNull()
  expect(document.querySelector('.mission-role-question'),'another person’s change never asks').toBeNull()
  } finally { delete (PEOPLE as any).xother }
})
/* Opus F1 (the blind read, 5 Dec 26): the app's only automatic ask after a structural gesture is the Board's click
   watcher in mission-role-offer.ts, and it watches + Line, + aircraft, ✕ (one line) and + Wave's plain kinds only. None of
   those can change two formations' wording at once (+ Line and + Wave come up blank, a standby wave's lines are never
   asked about, + and ✕ touch one formation), so its "several changed: ask none" guard cannot be reached by any gesture
   today. "Several needing answers ask none" is therefore held ROUTE BY ROUTE, one case for each gesture that really can
   leave several needing an answer at once: a wave template, a day template, a plan switch, an Undo, a Redo, another
   person's change. Each is proved by a break that makes that route ask. */
it('D523 D529 D598 — adding a wave from a wave template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role',async()=>{
  const {addWaveTplLine}=await import('../engine/wavetpl')
  waveTplReset();const t=addWaveTpl('Two conditional lines','fly')!
  try {
    expect(addWaveTplLine(t.id),'set-up: the template has a second line').toBe(true)
    setWaveTplLine(t.id,0,'cs','ALPHA');setWaveTplLine(t.id,0,'msn','DS2');setWaveTplLine(t.id,1,'cs','BRAVO');setWaveTplLine(t.id,1,'msn','DS2')
    await click(q('#eWeek .sb-open'));await settle();await click(q('#sbBoard [data-wvadd="0"]'));await settle();await click(q(`[data-wmtpl="${t.id}"]`));await settle()
    const gi=DAYS[0].waves.length-1,w=DAYS[0].waves[gi]!
    expect(w.formations.map((f:any)=>f.cs),'set-up: one gesture added both formations').toEqual(['ALPHA','BRAVO'])
    expect(w.formations.map((f:any)=>!!roleTarget(0,f.rid!)&&!readRole(roleTarget(0,f.rid!)!.id)),'set-up: each needs an answer').toEqual([true,true])
    expect(document.querySelectorAll('.mission-role-question'),'one gesture, several formations needing answers: no question opens by itself').toHaveLength(0)
    for(const [li,cs] of [[0,'ALPHA'],[1,'BRAVO']] as const){
      const box=q(`#sbBoard [data-bfld="fr:0.${gi}.${li}.0"]`)
      await act(async()=>{box.focus();box.dispatchEvent(new FocusEvent('focusin',{bubbles:true}))});await settle()
      const offers=[...document.querySelectorAll('.mission-role-action')].map(n=>`${n.getAttribute('aria-label')} · ${n.querySelector('[data-role-choose]')?.textContent}`)
      expect(offers,`${cs}’s Remarks offers its button`).toEqual([`Mission role for ${cs} · Choose mission role`])
    }
  } finally { waveTplReset() }
})
/* The other routes that can leave several formations needing an answer in one gesture (Opus F1). Each case: a day's first
   wave's first two formations, named ALPHA and BRAVO, are given a wording; the set-up's own direct writes are cleared of
   any question (resetMissionRoleOffer — a no-op in the app as it is), and only then is the one gesture made. */
const setTwo=(day:any,msn:string)=>day.waves[0].formations.slice(0,2).forEach((f:any,i:number)=>{f.cs=['ALPHA','BRAVO'][i];f.msn=msn;f.aircraft.forEach((a:any)=>{a.rmks=''})})
const mondayNeeds=()=>DAYS[0].waves[0]!.formations.slice(0,2).map((f:any)=>{const t=roleTarget(0,f.rid!);return !!t&&!readRole(t.id)})
const cleanStart=async()=>{
  await act(async()=>{resetMissionRoleOffer();notify()});await settle()
  expect(document.querySelectorAll('.mission-role-question'),'set-up: no question is open before the gesture').toHaveLength(0)
}
/* the caret put into each formation's Remarks box in turn: each offers its own Choose mission role button */
const eachOffersChoose=async(where:'week'|'Board')=>{
  for(const [li,cs] of [[0,'ALPHA'],[1,'BRAVO']] as const){
    const box=q(where==='Board'?`#sbBoard [data-bfld="fr:0.0.${li}.0"]`:`#eWeek [data-txt="fr:0.0.${li}.0"]`)
    await act(async()=>{box.focus();box.dispatchEvent(new FocusEvent('focusin',{bubbles:true}))});await settle()
    const offers=[...document.querySelectorAll('.mission-role-action')].map(n=>`${n.getAttribute('aria-label')} · ${n.querySelector('[data-role-choose]')?.textContent}`)
    expect(offers,`${cs}’s Remarks offers its button`).toEqual([`Mission role for ${cs} · Choose mission role`])
  }
}
it('D523 D529 D598 — applying a day template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role',async()=>{
  const {addDayTpl,dayTplReset}=await import('../engine/daytpl')
  dayTplReset()
  try {
    expect(DAYS[0].waves[0]!.formations.length>=2&&DAYS[1].waves[0]!.formations.length>=2,'set-up: Monday’s and Tuesday’s first waves each have two formations').toBe(true)
    /* Tuesday's two of Mission DS2, neither answered, saved as a day template; Monday's two plain ACM */
    setTwo(DAYS[0],'ACM');setTwo(DAYS[1],'DS2');schedBaselineClean()
    const t=addDayTpl(1)!
    await cleanStart()
    expect(mondayNeeds(),'set-up: neither of Monday’s two needs an answer yet').toEqual([false,false])
    /* Monday's own Templates picker in the edit week, then the template: one gesture */
    await click(q('#eWeek [data-daytplopen="0"]'));await settle();await click(q(`.wavemenu [data-daytplpick="${t.id}"]`));await settle()
    expect(mondayNeeds(),'set-up: the one gesture left both needing an answer').toEqual([true,true])
    expect(document.querySelectorAll('.mission-role-question'),'a day template leaving several formations needing answers: no question opens by itself').toHaveLength(0)
    await eachOffersChoose('week')
  } finally { dayTplReset() }
})
/* + Alt Plan on Monday's Board: the day as it stood is kept as the first plan (ALPHA and BRAVO plain ACM); the live copy
   is then given Mission DS2 on both, and the plans selector switches back to the first plan — so the DS2 plan is stowed */
const twoPlans=async()=>{
  const {dayDrafts,curDraftId}=await import('../engine/drafts')
  setTwo(DAYS[0],'ACM');schedBaselineClean();await act(async()=>notify());await settle()
  await click(q('#eWeek .sb-open[data-sbday="0"]'));await settle()
  await click(q('#sbSign [data-planmenu="0"]'));await settle();await click(q('.wavemenu [data-plandup]'));await settle()
  expect(dayDrafts(0).length,'set-up: Monday has two plans').toBe(2)
  const ds2=String(curDraftId(0)),plain=String(dayDrafts(0).map((x:any)=>x.id).find((id:any)=>String(id)!==ds2))
  await act(async()=>{setTwo(DAYS[0],'DS2');notify()});await settle()
  await click(q('#sbSign [data-planmenu="0"]'));await settle();await click(q(`.wavemenu [data-plansel="${plain}"]`));await settle()
  expect(String(curDraftId(0)),'set-up: the plain plan is the live day').toBe(plain)
  await cleanStart()
  expect(mondayNeeds(),'set-up: neither of Monday’s two needs an answer yet').toEqual([false,false])
  return {ds2,plain}
}
it('D523 D529 D598 — switching to a saved plan that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role',async()=>{
  const {ds2}=await twoPlans()
  await click(q('#sbSign [data-planmenu="0"]'));await settle();await click(q(`.wavemenu [data-plansel="${ds2}"]`));await settle()
  expect(mondayNeeds(),'set-up: the one gesture left both needing an answer').toEqual([true,true])
  expect(document.querySelectorAll('.mission-role-question'),'a plan switch leaving several formations needing answers: no question opens by itself').toHaveLength(0)
  await eachOffersChoose('Board')
})
it('D523 D529 D598 — an Undo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role',async()=>{
  const {installGlobalUndo}=await import('../state/undo-wire'),{_resetTimeline}=await import('../undo/timeline')
  _resetTimeline();installGlobalUndo()
  try {
    const {ds2,plain}=await twoPlans()
    /* the set-up's own write of DS2 is no Undo step, so the plans are switched by the selector — to the DS2 plan, then
       back to the plain one — and the Undo takes back that last switch: the DS2 plan is the live day again */
    for(const id of [ds2,plain]){await click(q('#sbSign [data-planmenu="0"]'));await settle();await click(q(`.wavemenu [data-plansel="${id}"]`));await settle()}
    await cleanStart()
    expect(mondayNeeds(),'set-up: the plain plan is live again').toEqual([false,false])
    await click(q('#undoBtn'));await settle()
    expect(mondayNeeds(),'set-up: the Undo left both needing an answer').toEqual([true,true])
    expect(document.querySelectorAll('.mission-role-question'),'an Undo leaving several formations needing answers: no question opens by itself').toHaveLength(0)
    await eachOffersChoose('Board')
  } finally { _resetTimeline() }
})
it('D523 D529 D598 — a Redo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role',async()=>{
  const {installGlobalUndo}=await import('../state/undo-wire'),{_resetTimeline}=await import('../undo/timeline')
  _resetTimeline();installGlobalUndo()
  try {
    const {ds2}=await twoPlans()
    /* switched to the DS2 plan, that switch undone (both plain again), then redone */
    await click(q('#sbSign [data-planmenu="0"]'));await settle();await click(q(`.wavemenu [data-plansel="${ds2}"]`));await settle()
    await click(q('#undoBtn'));await settle()
    expect(mondayNeeds(),'set-up: the Undo took the switch back').toEqual([false,false])
    await cleanStart()
    await click(q('#redoBtn'));await settle()
    expect(mondayNeeds(),'set-up: the Redo left both needing an answer').toEqual([true,true])
    expect(document.querySelectorAll('.mission-role-question'),'a Redo leaving several formations needing answers: no question opens by itself').toHaveLength(0)
    await eachOffersChoose('Board')
  } finally { _resetTimeline() }
})
it('D523 D529 D598 — another person’s change that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role',async()=>{
  const {commitAs}=await import('../command/commit'),{schedStore,SCHED_TYPES,schedApplyEnd}=await import('../state/sched-commit'),{txtSet}=await import('../engine/slots'),{CURWEEK}=await import('../engine/waves'),{PEOPLE}=await import('../engine/people')
  ;(PEOPLE as any).xother={cs:'Xother',seat:'FCP',q:'IP'}
  try {
    setTwo(DAYS[0],'ACM');schedBaselineClean()
    await cleanStart()
    expect(mondayNeeds(),'set-up: neither of Monday’s two needs an answer yet').toEqual([false,false])
    /* someone else's one change, arriving from the shared store: both formations' Remarks given a DS cue */
    let r:any;await act(async()=>{r=commitAs({type:SCHED_TYPES.text,scope:{module:'sched',weekId:CURWEEK},apply:(txn)=>{txn.enlist(schedStore);txtSet('fr:0.0.0.0','DS FOR EAGLE');txtSet('fr:0.0.1.0','DS FOR EAGLE');schedApplyEnd()}},{actor:{id:'xother',role:'admin',personId:'xother',session:null},origin:'remote'});notify()});await settle()
    expect(r.ok,'set-up: the other person’s change landed').toBe(true)
    expect(mondayNeeds(),'set-up: the one change left both needing an answer').toEqual([true,true])
    expect(document.querySelectorAll('.mission-role-question'),'another person’s change leaving several formations needing answers: no question opens by itself').toHaveLength(0)
    await eachOffersChoose('week')
  } finally { delete (PEOPLE as any).xother }
})
/* Astra 5 / Opus 4 (5 Dec 26): the only case holding the SCREEN side of "an exact DS, RED or RED AIR mission is asked
   nothing" had a title joined from two strings. Here each of the three is typed into the Mission box of a formation whose
   Remarks carry a DS cue (so an ordinary mission there WOULD ask), and the screen is read: no question, and its Remarks box
   offers no Choose / Change button. */
it('D527 D533 D535 — a formation whose Mission is typed as exactly DS, RED or RED AIR gets no blue/red question and its Remarks offers no Choose or Change mission role button',async()=>{
  const f=DAYS[0].waves[0]!.formations[0]!
  await act(async()=>{f.aircraft.forEach((a:any)=>{a.rmks='DS FOR EAGLE'});schedBaselineClean();notify()});await settle()
  const into=async(el:HTMLElement)=>{await act(async()=>{el.focus();el.dispatchEvent(new FocusEvent('focusin',{bubbles:true}))});await settle()}
  const typeMsn=async(v:string)=>{const m=q('#eWeek [data-txt="ff:0.0.0.msn"]');await act(async()=>{m.textContent=v;m.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))});await settle()}
  /* set-up: with Mission ACM the DS cue makes the formation one that is asked about, so its Remarks offers the button */
  await into(q('#eWeek [data-txt="fr:0.0.0.0"]'))
  expect(document.querySelector('.mission-role-action [data-role-choose]')?.textContent,'set-up: Mission ACM with a DS cue offers Choose mission role').toBe('Choose mission role')
  for(const msn of ['DS','RED','RED AIR']){
    await typeMsn(msn)
    expect(txtGet('ff:0.0.0.msn'),`set-up: the Mission really saved as ${msn}`).toBe(msn)
    expect(document.querySelectorAll('.mission-role-question'),`Mission exactly ${msn}: no blue/red question opens`).toHaveLength(0)
    await into(q('#eWeek [data-txt="fr:0.0.0.0"]'))
    expect(document.querySelectorAll('[data-role-choose]'),`Mission exactly ${msn}: its Remarks offers no Choose or Change mission role button`).toHaveLength(0)
    /* back to ACM between missions: that edit asks (D529) and is put off with Later */
    await typeMsn('ACM')
    expect(txtGet('ff:0.0.0.msn'),'set-up: the Mission back to ACM').toBe('ACM')
    if(document.querySelector('[data-role-side="later"]')){await click(q('[data-role-side="later"]'));await settle()}
  }
})
/* The seventh route (Astra 3, Opus 8 — the rescue round, chat A279, 5 Dec 26): "Load onto working copy" of an issued
   version. Monday is published with ALPHA and BRAVO of Mission DS2, neither answered; the working copy is then given plain
   ACM on both (an amendment waiting); the issued version is looked at and loaded back onto the working copy — one gesture
   (its confirming second tap included, as the edits on the day are discarded) that leaves both needing an answer. */
it('D523 D529 D598 — loading an issued version onto the working copy that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role',async()=>{
  const {signOf,setDayApproved,dayCurVer}=await import('../engine/publish'),{writeText}=await import('../state/store'),{setDayPreview}=await import('../state/view')
  setTwo(DAYS[0],'DS2');schedBaselineClean()
  const g=signOf(0);g.cur='ignite';g.sked='bane';g.plan='stiff';g.appr='pump';setDayApproved(0,true)
  const ver=dayCurVer(0)
  expect(ver,'set-up: Monday is published').toBeTruthy()
  expect(writeText('ff:0.0.0.msn','ACM')&&writeText('ff:0.0.1.msn','ACM'),'set-up: the working copy’s two Missions changed').toBeTruthy()
  await cleanStart()
  expect(mondayNeeds(),'set-up: neither of Monday’s two needs an answer on the working copy').toEqual([false,false])
  /* the issued version looked at in the edit week (the set-up), then its own banner button pressed — the gesture */
  await act(async()=>{setDayPreview(0,ver);notify()});await settle()
  await click(q('#eWeek button[data-restore="0"]'));await settle()
  const confirm=document.querySelector<HTMLElement>('#eWeek button[data-restore="0"]')
  expect(confirm?.textContent,'set-up: the load asks its confirming second tap, as the day has edits').toMatch(/^Discard 2 edits & load/)
  await click(confirm!);await settle()
  expect(DPREV.has(0),'set-up: back on the working copy').toBe(false)
  expect(DAYS[0].waves[0]!.formations.slice(0,2).map((f:any)=>f.msn),'set-up: the issued version is on the working copy').toEqual(['DS2','DS2'])
  expect(mondayNeeds(),'set-up: the one gesture left both needing an answer').toEqual([true,true])
  expect(document.querySelectorAll('.mission-role-question'),'loading an issued version leaving several formations needing answers: no question opens by itself').toHaveLength(0)
  await eachOffersChoose('week')
})
