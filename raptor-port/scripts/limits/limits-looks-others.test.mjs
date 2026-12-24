// D4522 let a look's own window go without the record from before the third account. Every other window of the member and
// the third account still asks for it, both as it is made and whenever it is read. No browser. All made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {keepProfile,beforeKey,browserSource} from './limits-guard-live.mjs'
import {liveIO} from './limits-live.mjs'
import {clock,code,world} from './limits-looks.test.mjs'

const look=letter=>({word:'signin',letter,cell:'fits',again:false,saved:'2026-12-28T01:30:00.000Z'})
const ways=letter=>[['a window that observes',{first:true,mode:'observe'},'C_BEFORE_RECORD'],
  ['a look’s window',{first:true,mode:'observe',prove:true,look:look(letter)},'passed']]
for(const letter of ['B','C'])
test('X1 '+letter+': without the before-record only a look’s window is made, and only a look’s window is read',t=>{
  clock(t)
  for(const [name,options,said] of ways(letter)) {
    const w=world({bound:true}),{store}=w,profiles=new Map()
    delete w.standIn
    const io=liveIO({store,readPrivate:w.readPrivate},profiles)
    assert.equal(code(()=>io.profileIO(letter,options)),said,name+', as it is made')
    // With the record on file any of them is made. Then the record is gone, or is of another file.
    store.put('cBefore',{settings:beforeKey(w.privateValues),added:false})
    const source=io.profileIO(letter,options),context={pages:()=>[{}],async close() {}},reads=browserSource(io,profiles)
    profiles.set(letter,keepProfile(source,letter,context,{}))
    assert.equal(code(()=>reads.skew(letter)),'passed','control: '+name)
    for(const record of [undefined,{settings:'another',added:false},{settings:beforeKey(w.privateValues),added:true}]) {
      store.put('cBefore',record)
      assert.equal(code(()=>reads.skew(letter)),said,name+', as it is read')
    }
  }
})
