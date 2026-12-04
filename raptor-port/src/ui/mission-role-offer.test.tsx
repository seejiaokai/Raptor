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
  await act(async()=>{setMissionTracking(true);setPage('logic');notify()});await settle();await click(q('#lgEdit'));await settle();await click(q('#lgMissionMix'));await settle()
  expect(missionTracking(),'tracking reads Off').toBe(false)
  /* the squadron's stored row, read by the app's own store reader (no import line added) */
  const { store } = await import('../engine/hooks')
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
  /* someone else's Remarks edit, arriving from the shared store — never his own edit */
  let r:any;await act(async()=>{r=commitAs({type:SCHED_TYPES.text,scope:{module:'sched',weekId:CURWEEK},apply:(txn)=>{txn.enlist(schedStore);txtSet('fr:0.0.0.0','DS FOR EAGLE');schedApplyEnd()}},{actor:{id:'hawk',role:'admin',personId:'hawk',session:null},origin:'remote'});notify()});await settle()
  expect(r.ok,'the other person’s change landed').toBe(true)
  expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')
  expect(roleTarget(0,DAYS[0].waves[0]!.formations[0]!.rid!),'the formation now needs an answer').not.toBeNull()
  expect(document.querySelector('.mission-role-question'),'another person’s change never asks').toBeNull()
})
it('D523 D529 D598 — one gesture that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role',async()=>{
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
