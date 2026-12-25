// The practice tables by instruction, part 1 (D4526): the list, the reads, and how an answer is judged. Nothing here sends anything.
// The expected instructions are written out again from Microsoft's own examples, never taken from the code under test.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as shapes from './limits-shapes.mjs'

const ID='11111111-2222-4333-8444-555555555555',OTHER='99999999-2222-4333-8444-555555555555'
const crm='Microsoft.Dynamics.CRM.'
const label=text=>({'@odata.type':crm+'Label',LocalizedLabels:[{'@odata.type':crm+'LocalizedLabel',Label:text,LanguageCode:1033}]})
const free={Value:'None',CanBeChanged:true,ManagedPropertyLogicalName:'canmodifyrequirementlevelsettings'}
const base=(type,kind,name)=>({'@odata.type':crm+kind+'AttributeMetadata',AttributeType:type,AttributeTypeName:{Value:type+'Type'},
  SchemaName:name,DisplayName:label(name),RequiredLevel:free})
const text=(name,length,more={})=>({...base('String','String',name),FormatName:{Value:'Text'},MaxLength:length,...more})
const long=name=>({...base('Memo','Memo',name),Format:'TextArea',MaxLength:1048576})
const whole=name=>({...base('Integer','Integer',name),Format:'None',MinValue:-2147483648,MaxValue:2147483647})
const date=name=>({...base('DateTime','DateTime',name),Format:'DateOnly',DateTimeBehavior:{Value:'DateOnly'}})
const nameColumn={...text('talon_name',300),IsPrimaryName:true}
const table=(name,owner,columns)=>({'@odata.type':crm+'EntityMetadata',SchemaName:name,DisplayName:label(name),DisplayCollectionName:label(name+'s'),EntitySetName:name+'s',
  OwnershipType:owner,IsActivity:false,HasActivities:false,HasNotes:false,
  IsAuditEnabled:{Value:true,CanBeChanged:true,ManagedPropertyLogicalName:'canmodifyauditsettings'},Attributes:[nameColumn,...columns]})
const link=(name,from)=>({'@odata.type':crm+'OneToManyRelationshipMetadata',SchemaName:name,ReferencedEntity:'talon_day',ReferencedAttribute:'talon_dayid',
  ReferencingEntity:from,
  AssociatedMenuConfiguration:{Behavior:'UseCollectionName',Group:'Details',Label:label(from),Order:10000},
  CascadeConfiguration:{Assign:'NoCascade',Delete:'Restrict',Merge:'NoCascade',Reparent:'NoCascade',Share:'NoCascade',Unshare:'NoCascade'},
  Lookup:{'@odata.type':crm+'LookupAttributeMetadata',AttributeType:'Lookup',AttributeTypeName:{Value:'LookupType'},SchemaName:'talon_dayid',
    DisplayName:label('talon_dayid'),RequiredLevel:free}})
const dayColumns=[text('talon_title',300),long('talon_contents'),date('talon_date')]
const itemColumns=[text('talon_title',300),long('talon_contents'),text('talon_kind',40)]
const eventColumns=[text('talon_title',300),long('talon_contents'),text('talon_kind',40),text('talon_record',100),text('talon_week',10),
  text('talon_actor',40),text('talon_save',40),text('talon_stamp',40),text('talon_at',30),text('talon_digest',80),whole('talon_pos'),whole('talon_count')]
const serial=text('talon_serial',40,{AutoNumberFormat:'{SEQNUM:10}'})
const first=[
  ['publishers',{uniquename:'talon_publisher',friendlyname:'Talon practice publisher',customizationprefix:'talon',customizationoptionvalueprefix:72700}],
  ['solutions',{uniquename:'talon_practice',friendlyname:'Talon practice',version:'1.0.0.0','publisherid@odata.bind':'publishers('+ID+')'}],
]
const last=[
  ['RelationshipDefinitions',link('talon_item_day','talon_item')],['RelationshipDefinitions',link('talon_event_day','talon_event')],
  ["EntityDefinitions(LogicalName='talon_event')/Attributes",serial],
]
const wholeList=[...first,
  ['EntityDefinitions',table('talon_day','OrganizationOwned',dayColumns)],['EntityDefinitions',table('talon_item','UserOwned',itemColumns)],
  ['EntityDefinitions',table('talon_event','UserOwned',eventColumns)],...last]
const at=(name,columns)=>columns.map(c=>[`EntityDefinitions(LogicalName='${name}')/Attributes`,c])
const singleList=[...first,
  ['EntityDefinitions',table('talon_day','OrganizationOwned',[])],['EntityDefinitions',table('talon_item','UserOwned',[])],
  ['EntityDefinitions',table('talon_event','UserOwned',[])],
  ...at('talon_day',dayColumns),...at('talon_item',itemColumns),...at('talon_event',eventColumns),...last]
const plain=steps=>steps.map(s=>[s.path,JSON.parse(s.body)])
const frozen=x=>x===null||typeof x!=='object'||Object.isFrozen(x)&&Reflect.ownKeys(x).every(k=>frozen(x[k]))

test('T1 the first list: eight instructions, each exactly as written out from Microsoft’s pages',()=>{
  const steps=shapes.tableSteps(ID,'whole')
  assert.equal(steps.length,8)
  assert.deepEqual(plain(steps),wholeList)
})
test('T1 the second list: 26 instructions, the columns one by one, in the design’s order',()=>{
  const steps=shapes.tableSteps(ID,'single')
  assert.equal(steps.length,26)
  assert.deepEqual(plain(steps),singleList)
})
test('T1 one source: a column’s text is the same, byte for byte, in both lists, and each list names the same 24 columns',()=>{
  const names=steps=>steps.flatMap(({path,body})=>{
    const b=JSON.parse(body)
    if(path==='EntityDefinitions') return b.Attributes.map(c=>b.SchemaName+'.'+c.SchemaName)
    if(path==='RelationshipDefinitions') return [b.ReferencingEntity+'.'+b.Lookup.SchemaName]
    const owner=/LogicalName='(\w+)'/.exec(path)
    return owner?[owner[1]+'.'+b.SchemaName]:[]
  }).sort()
  const a=shapes.tableSteps(ID,'whole'),b=shapes.tableSteps(ID,'single')
  assert.equal(new Set(names(a)).size,24)
  assert.deepEqual(names(a),names(b))
  for(const {path,body} of b.filter(s=>s.path.endsWith('/Attributes'))) assert.ok(a.some(s=>s.body.includes(body)),path+' '+body.slice(0,80))
})
test('T1 every instruction is a POST with its headers and no condition; 3 and on name the solution; steps are numbered from 1',()=>{
  for(const form of ['whole','single']) for(const [i,s] of shapes.tableSteps(ID,form).entries()) {
    assert.equal(s.n,i+1)
    assert.equal(s.method,'POST')
    assert.deepEqual(s.headers,{'content-type':'application/json',...(s.n>2?{'mscrm.solutionuniquename':'talon_practice'}:{})})
  }
})
test('T1 each step says what to look for, and where: its kind, its name, its table',()=>{
  const said=form=>shapes.tableSteps(ID,form).map(s=>[s.kind,s.name,s.table])
  const head=[['publisher','talon_publisher',null],['solution','talon_practice',null],['table','talon_day',null],['table','talon_item',null],['table','talon_event',null]]
  const foot=[['link','talon_item_day','talon_item'],['link','talon_event_day','talon_event'],['column','talon_serial','talon_event']]
  assert.deepEqual(said('whole'),[...head,...foot])
  const middle=[['talon_day',dayColumns],['talon_item',itemColumns],['talon_event',eventColumns]].flatMap(([t,cs])=>cs.map(c=>['column',c.SchemaName,t]))
  assert.deepEqual(said('single'),[...head,...middle,...foot])
})
test('T1 the list and its steps cannot be changed, and are built the same twice',()=>{
  assert.ok(frozen(shapes.practiceTables)); assert.ok(frozen(shapes.tableReads))
  assert.ok(frozen(shapes.tableSteps(ID,'single')))
  for(const form of ['whole','single']) assert.deepEqual(shapes.tableSteps(ID,form),shapes.tableSteps(ID,form))
})
test('T1 every entry of the list names its Microsoft page',()=>{
  const {publisher,solution,tables,columnPage,links,serial:number}=shapes.practiceTables
  for(const x of [publisher.page,solution.page,columnPage,number.page,...tables.map(t=>t.page),...links.map(l=>l.page)])
    assert.ok(typeof x==='string'&&x.length>10,String(x))
})
test('T1 another id, a wrong id or an unknown list',()=>{
  assert.notDeepEqual(shapes.tableSteps(OTHER,'whole').at(1),shapes.tableSteps(ID,'whole').at(1))
  for(const id of [undefined,'',ID+')','x']) assert.throws(()=>shapes.tableSteps(id,'whole'),{code:'TARGET'},String(id))
  for(const form of [undefined,'','both','constructor']) assert.throws(()=>shapes.tableSteps(ID,form),{code:'NO_SHAPE'},String(form))
})
test('T1 the two marks differ, stay the same, and cover the finished instructions',()=>{
  const a=shapes.listMark('whole'),b=shapes.listMark('single')
  assert.match(a,/^[a-f0-9]{64}$/)
  assert.notEqual(a,b)
  assert.equal(a,shapes.listMark('whole'))
  assert.throws(()=>shapes.listMark('both'),{code:'NO_SHAPE'})
})

test('T2 the ten reads, each in its exact form; those of definitions ask for the newest',()=>{
  const e="EntityDefinitions(LogicalName='{logical}')/Attributes"
  assert.deepEqual(Object.entries(shapes.tableReads).map(([k,r])=>[k,r.path,[...r.slots],r.strong]),[
    ['organisation','organizations?$select=organizationid,languagecode,isauditenabled',[],false],
    ['publisherList','publishers?$select=publisherid,uniquename,customizationprefix',[],false],
    ['solutionList','solutions?$select=solutionid,uniquename',[],false],
    ['tableList','EntityDefinitions?$select=MetadataId,LogicalName,OwnershipType,EntitySetName,IsAuditEnabled,ChangeTrackingEnabled',[],true],
    ['columnList',e+'?$select=MetadataId,LogicalName,AttributeType,IsCustomAttribute,IsAuditEnabled',['logical'],true],
    ['textColumns',e+'/'+crm+'StringAttributeMetadata?$select=LogicalName,MaxLength,AutoNumberFormat',['logical'],true],
    ['longColumns',e+'/'+crm+'MemoAttributeMetadata?$select=LogicalName,MaxLength',['logical'],true],
    ['wholeColumns',e+'/'+crm+'IntegerAttributeMetadata?$select=LogicalName,MinValue,MaxValue',['logical'],true],
    ['dateColumns',e+'/'+crm+'DateTimeAttributeMetadata?$select=LogicalName,Format,DateTimeBehavior',['logical'],true],
    ['linkList','RelationshipDefinitions/'+crm+'OneToManyRelationshipMetadata?$select=MetadataId,SchemaName,ReferencedEntity,ReferencingEntity,ReferencingAttribute,CascadeConfiguration,ReferencedEntityNavigationPropertyName,ReferencingEntityNavigationPropertyName&$filter=ReferencingEntity%20eq%20%27{logical}%27',['logical'],true],
  ])
})

test('T2a a read as it leaves: its address, the one header, and nothing else; its slot is one of the three tables',()=>{
  const at='https://made-up.example',ask=(...a)=>{try {return shapes.tableRequest(...a)} catch(e) {return e.code}}
  assert.deepEqual(ask('publisherList',{},at),{method:'GET',url:at+'/api/data/v9.2/publishers?$select=publisherid,uniquename,customizationprefix',headers:{},body:null})
  for(const name of ['talon_day','talon_item','talon_event']) assert.deepEqual(ask('longColumns',{logical:name},at),{method:'GET',
    url:at+"/api/data/v9.2/EntityDefinitions(LogicalName='"+name+"')/Attributes/"+crm+'MemoAttributeMetadata?$select=LogicalName,MaxLength',headers:{consistency:'Strong'},body:null})
  assert.ok(ask('linkList',{logical:'talon_item'},at).url.endsWith('&$filter=ReferencingEntity%20eq%20%27talon_item%27'))
  for(const [name,{strong}] of Object.entries(shapes.tableReads)) assert.deepEqual(ask(name,/Columns|column|link/.test(name)?{logical:'talon_day'}:{},at).headers,strong?{consistency:'Strong'}:{},name)
  for(const name of ['WhoAmI','constructor','',undefined]) assert.equal(ask(name,{},at),'NOT_ON_READ_LIST',String(name))
  for(const x of [undefined,'','http://made-up.example',at+'/',at+'/x',at+':8080']) assert.equal(ask('publisherList',{},x),'HOST',String(x))
  for(const [name,slots] of [['longColumns',{}],['longColumns',undefined],['longColumns',{logical:'account'}],['longColumns',{logical:['talon_day']}],['longColumns',{logical:'talon_day',more:1}],
    ['publisherList',{logical:'talon_day'}]]) assert.equal(ask(name,slots,at),'TABLE',JSON.stringify([name,slots]))
})
test('T2b a next page: the same read with the mark behind it, and nothing after the mark',()=>{
  const at='https://made-up.example',first=shapes.tableRequest('tableList',{},at),more=first.url+'&$skiptoken='
  for(const mark of ['2','a.b_c~d+e-f','%3Ccookie%20page%3d%222%22']) {
    assert.equal(shapes.onward(first.url,more+mark),true,mark)
    assert.deepEqual(shapes.tableRequest('tableList',{},at,more+mark),{...first,url:more+mark})
  }
  for(const next of [null,'',7,[more+'2'],first.url,more,more+'2&x=1',more+'2#x',more+'%2',more+'2 ',more.replace('MetadataId','metadataid')+'2',more.replace('made-up','other')+'2']) {
    assert.equal(shapes.onward(first.url,next),false,String(next))
    assert.throws(()=>shapes.tableRequest('tableList',{},at,next),{code:'NOT_ON_READ_LIST'},String(next))
  }
})
test('T3 what an answer to a making means, in both lists',()=>{
  for(const n of [1,5,6,8,26]) {
    assert.equal(shapes.answerOf(n,204),'accepted')
    for(const s of [400,403,405,412]) assert.equal(shapes.answerOf(n,s,'0x80040203'),'refused',n+' '+s)
    for(const s of [undefined,null,0,200,201,301,401,408,409,429,500,502,503,504]) assert.equal(shapes.answerOf(n,s),'not known',n+' '+s)
  }
  for(const n of [1,2,3,4,5]) assert.equal(shapes.answerOf(n,404,'0x80060888'),'refused')
  for(const n of [6,7,8,23,26]) assert.equal(shapes.answerOf(n,404,'0x80060888'),'not known')
})
test('T3 busy: Microsoft’s thirteen codes, in either letter case, whatever the status; any other code of Microsoft’s own form is a refusal',()=>{
  for(const code of ['0x8004F061','0x8004F062','0x8004F063','0x8004F064','0x8004F067','0x80090412','0x80071154','0x80071151','0x8004F077','0x80090447','0x80090446','0x80048563','0x80048543'])
    for(const c of [code,code.toLowerCase(),code.toUpperCase()]) for(const s of [400,412,429,500]) for(const n of [1,8,26,'delete'])
      assert.equal(shapes.answerOf(n,s,c),'busy',[n,s,c].join(' '))
  for(const c of ['0x8004F066','0x80071155','0x8004f066']) assert.equal(shapes.answerOf(3,400,c),'refused',c)
  assert.equal(shapes.answerOf(3,204,'0x8004F061'),'accepted')
})
// D4538. Something between his PC and the database can say 400 or 403 as well. Only Microsoft's own form says that nothing was made.
test('T3a a making refused without Microsoft’s own code is not known, whatever its number',()=>{
  for(const n of [1,3,5,6,8,26]) for(const s of [400,403,405,412,404]) for(const c of [undefined,null,'',0,'0x8004F0610','x0x8004F066',' 0x8004F066','0x8004F06','BadRequest',['0x8004F066'],{}])
    assert.equal(shapes.answerOf(n,s,c),'not known',[n,s,String(c)].join(' '))
})
test('T3 a delete: a 404 is not known, the list decides',()=>{
  assert.equal(shapes.answerOf('delete',204),'accepted')
  assert.equal(shapes.answerOf('delete',404),'not known')
  for(const s of [400,403,405,412]) assert.equal(shapes.answerOf('delete',s),'refused')
  for(const s of [undefined,200,401,429,500]) assert.equal(shapes.answerOf('delete',s),'not known')
})
test('T3 a step that is no step is refused, never judged',()=>{
  for(const n of [undefined,0,-1,27,1.5,'1','make',null]) assert.throws(()=>shapes.answerOf(n,204),{code:'NO_SHAPE'},String(n))
})

test('T4 the id in the answer: the last one, in both of Microsoft’s forms; nothing else gives one',()=>{
  const root='https://made-up.example/api/data/v9.2/'
  assert.equal(shapes.madeId(root+'publishers('+ID.toUpperCase()+')'),ID)
  assert.equal(shapes.madeId(root+"EntityDefinitions(LogicalName='talon_event')/Attributes("+ID+')'),ID)
  assert.equal(shapes.madeId(root+'EntityDefinitions('+OTHER+')/Attributes('+ID+')'),ID)
  for(const x of [undefined,null,'',42,root+'publishers',root+'publishers('+ID+')/x',root+'publishers('+ID+'0)',root+"EntityDefinitions(LogicalName='talon_event')"])
    assert.equal(shapes.madeId(x),undefined,String(x))
})

const list=(...value)=>({status:200,body:{value}})
const rowOf={publisher:['publisherid','uniquename'],solution:['solutionid','uniquename'],table:['MetadataId','LogicalName'],
  column:['MetadataId','LogicalName'],link:['MetadataId','SchemaName']}
test('T5 absent, there, or not known, for each kind of thing',()=>{
  for(const [kind,[id,name]] of Object.entries(rowOf)) {
    const row=(i,n)=>({[id]:i,[name]:n})
    assert.deepEqual(shapes.foundIn(kind,list(),'talon_x'),{state:'absent',ids:[]},kind)
    assert.deepEqual(shapes.foundIn(kind,list(row(OTHER,'other')),'talon_x'),{state:'absent',ids:[]})
    assert.deepEqual(shapes.foundIn(kind,list(row(OTHER,'other'),row(ID.toUpperCase(),'Talon_X')),'talon_x'),{state:'there',ids:[ID]})
    assert.deepEqual(shapes.foundIn(kind,list(row(ID,'talon_x'),row(OTHER,'talon_x')),'talon_x'),{state:'there',ids:[ID,OTHER]})
  }
})
test('T5 only a whole, well-formed list can say absent',()=>{
  const good={MetadataId:ID,LogicalName:'other'},not={state:'not known',ids:[]}
  for(const answer of [undefined,null,{},{status:404,body:{value:[]}},{status:500,body:{value:[]}},{status:204,body:null},{status:200},{status:200,body:null},
    {status:200,body:{}},{status:200,body:{value:null}},{status:200,body:{value:{}}},{status:200,body:{value:[],error:{code:'x'}}},
    {status:200,body:{value:[],'@odata.nextLink':'https://made-up.example/next'}},
    list(null),list({LogicalName:'other'}),list({MetadataId:'x',LogicalName:'other'}),list({MetadataId:ID}),list({MetadataId:ID,LogicalName:''}),list(good,'x')])
    assert.deepEqual(shapes.foundIn('table',answer,'talon_day'),not,JSON.stringify(answer))
  // Found on a page that is not the last: there is there, but whether it is there twice is not known.
  assert.deepEqual(shapes.foundIn('table',{status:200,body:{value:[{MetadataId:ID,LogicalName:'talon_day'}],'@odata.nextLink':'x'}},'talon_day'),not)
  assert.throws(()=>shapes.foundIn('role',list(),'talon_day'),{code:'NO_SHAPE'})
  assert.throws(()=>shapes.foundIn('table',list(),''),{code:'TARGET'})
})

// What the ten reads would answer for the finished tables, Microsoft's own columns among them.
function made() {
  const kinds={StringAttributeMetadata:'String',MemoAttributeMetadata:'Memo',IntegerAttributeMetadata:'Integer',DateTimeAttributeMetadata:'DateTime'}
  const of=(name,owner,columns,linked)=>{
    const all=[nameColumn,...columns],own=t=>all.filter(c=>kinds[c['@odata.type'].slice(crm.length)]===t)
    const row=(LogicalName,AttributeType,custom=true)=>({MetadataId:ID,LogicalName,AttributeType,IsCustomAttribute:custom,IsAuditEnabled:{Value:true}})
    return {name,tableList:{MetadataId:ID,LogicalName:name,OwnershipType:owner,EntitySetName:name+'s',IsAuditEnabled:{Value:true},ChangeTrackingEnabled:false},
      columnList:[...all.map(c=>row(c.SchemaName,c.AttributeType)),row(name+'id','Uniqueidentifier'),row('createdon','DateTime',false),...(linked?[row('talon_dayid','Lookup')]:[])],
      textColumns:own('String').map(c=>({LogicalName:c.SchemaName,MaxLength:c.MaxLength,AutoNumberFormat:c.AutoNumberFormat??''})),
      longColumns:own('Memo').map(c=>({LogicalName:c.SchemaName,MaxLength:c.MaxLength})),
      wholeColumns:own('Integer').map(c=>({LogicalName:c.SchemaName,MinValue:c.MinValue,MaxValue:c.MaxValue})),
      dateColumns:[...own('DateTime').map(c=>({LogicalName:c.SchemaName,Format:'DateOnly',DateTimeBehavior:{Value:'DateOnly'}})),{LogicalName:'createdon',Format:'DateAndTime',DateTimeBehavior:{Value:'UserLocal'}}],
      linkList:linked?[{MetadataId:ID,SchemaName:linked,ReferencedEntity:'talon_day',ReferencingEntity:name,ReferencingAttribute:'talon_dayid',CascadeConfiguration:{Delete:'Restrict',Assign:'NoCascade'}}]:[]}
  }
  return [of('talon_day','OrganizationOwned',dayColumns),of('talon_item','UserOwned',itemColumns,'talon_item_day'),of('talon_event','UserOwned',[...eventColumns,serial],'talon_event_day')]
}
const judged=(change=()=>{},refused=false,say)=>{const r=made();change(r);return shapes.compareMade(r,refused,say)}
const find=(rows,name)=>rows.find(x=>x.LogicalName===name)
const drop=(t,name)=>{for(const k of ['columnList','textColumns','longColumns','wholeColumns','dateColumns']) t[k]=t[k].filter(x=>x.LogicalName!==name)}

test('T6 tables made as asked: nothing wrong, nothing to note',()=>{
  assert.deepEqual(judged(),{wrong:[],noted:[]})
})
test('T6 every listed column missing is wrong, by name',()=>{
  const owners=[['talon_day',dayColumns],['talon_item',itemColumns],['talon_event',[...eventColumns,serial]]]
  let count=0
  for(const [i,[t,columns]] of owners.entries()) for(const name of ['talon_name',...columns.map(c=>c.SchemaName),...(i?['talon_dayid']:[])]) {
    count++
    assert.deepEqual(judged(r=>drop(r[i],name)).wrong,[`${t} ${name} missing`],t+' '+name)
  }
  assert.equal(count,24)
})
test('T6 wrong: a kind, a length, a date’s behaviour or form, the number’s form, a link’s rule or end, an ownership, a missing table',()=>{
  const cases=[
    ['talon_day set name',r=>{r[0].tableList.EntitySetName='talon_daies'}],
    ['talon_item talon_kind kind',r=>{find(r[1].columnList,'talon_kind').AttributeType='Memo'}],
    ['talon_event talon_title length',r=>{find(r[2].textColumns,'talon_title').MaxLength=100}],
    ['talon_day talon_contents length',r=>{find(r[0].longColumns,'talon_contents').MaxLength=2000}],
    ['talon_day talon_date behaviour',r=>{find(r[0].dateColumns,'talon_date').DateTimeBehavior.Value='UserLocal'}],
    ['talon_day talon_date behaviour',r=>{find(r[0].dateColumns,'talon_date').Format='DateAndTime'}],
    ['talon_event talon_serial format',r=>{find(r[2].textColumns,'talon_serial').AutoNumberFormat='{SEQNUM:5}'}],
    ['talon_event talon_serial format',r=>{find(r[2].textColumns,'talon_serial').AutoNumberFormat=null}],
    ['talon_event talon_kind format',r=>{find(r[2].textColumns,'talon_kind').AutoNumberFormat='{SEQNUM:10}'}],
    ['talon_item talon_item_day link',r=>{r[1].linkList[0].CascadeConfiguration.Delete='Cascade'}],
    ['talon_item talon_item_day link',r=>{r[1].linkList[0].ReferencedEntity='account'}],
    ['talon_event talon_event_day link',r=>{r[2].linkList=[]}],
    ['talon_day ownership',r=>{r[0].tableList.OwnershipType='UserOwned'}],
  ]
  for(const [word,change] of cases) assert.deepEqual(judged(change).wrong,[word],word)
  assert.deepEqual(judged(r=>{r.pop()}).wrong,['talon_event missing'])
  // Not read, or not to be read: nothing is said of it, right or wrong.
  for(const change of [r=>{r[0].textColumns=undefined},r=>{r[0].tableList=undefined},r=>{r[2].wholeColumns[0]=null},r=>{delete r[2].wholeColumns[0].LogicalName},
    r=>{find(r[2].wholeColumns,'talon_pos').MaxValue=null},r=>{find(r[2].textColumns,'talon_kind').MaxLength='40'},r=>{delete find(r[2].textColumns,'talon_kind').AutoNumberFormat},
    r=>{find(r[0].dateColumns,'talon_date').DateTimeBehavior=null},r=>{r[0].longColumns=[]},r=>{r[0].longColumns.push(...r[0].longColumns)}])
    assert.throws(()=>judged(change),{code:'FORM'},String(change))
})
test('T6 the running number may be missing only when the run says its step was refused',()=>{
  assert.deepEqual(judged(r=>drop(r[2],'talon_serial'),true),{wrong:[],noted:['serial refused']})
  assert.deepEqual(judged(r=>drop(r[2],'talon_serial'),false).wrong,['talon_event talon_serial missing'])
  assert.deepEqual(judged(r=>drop(r[2],'talon_pos'),true).wrong,['talon_event talon_pos missing'])
  for(const word of ['yes',1,{}]) assert.deepEqual(judged(r=>drop(r[2],'talon_serial'),word).wrong,['talon_event talon_serial missing'])
})
test('T6 the running number refused: a column of its name is another’s, and nothing of it is compared, nor asked to be known',()=>{
  const cases=[r=>{find(r[2].columnList,'talon_serial').AttributeType='Memo'},r=>{delete find(r[2].columnList,'talon_serial').AttributeType},r=>{find(r[2].textColumns,'talon_serial').MaxLength=100},
    r=>{find(r[2].textColumns,'talon_serial').AutoNumberFormat=null},r=>{delete find(r[2].textColumns,'talon_serial').AutoNumberFormat},r=>{r[2].textColumns=r[2].textColumns.filter(x=>x.LogicalName!=='talon_serial')}]
  for(const change of [()=>{},...cases]) assert.deepEqual(judged(change,true),{wrong:[],noted:['serial refused']},String(change))
  // It is ours if its step was not refused.
  for(const change of cases) {
    let out
    try {out=judged(change).wrong.length} catch(e) {out=e.code}
    assert.ok(out===1||out==='FORM',String(change))
  }
})
test('T6 not known: FORM, and each thing that an answer did not say in one fixed word, once, whatever else is wrong',()=>{
  const told=change=>{
    const said=[]
    assert.throws(()=>judged(change,false,x=>said.push(x)),{code:'FORM'},String(change))
    return said
  }
  const no=(on,key,word)=>[undefined,null,'',7].map(value=>[word,r=>{on(r)[key]=value}])
  for(const [word,change] of [...no(r=>r[0].tableList,'OwnershipType','ownership'),...no(r=>r[2].tableList,'EntitySetName','set name'),...no(r=>find(r[1].columnList,'talon_dayid'),'AttributeType','kind'),
    ...['ReferencedEntity','ReferencingEntity','ReferencingAttribute','CascadeConfiguration'].flatMap(key=>no(r=>r[1].linkList[0],key,'link')),...no(r=>r[1].linkList[0].CascadeConfiguration,'Delete','link'),
    ['text columns',r=>{r[2].textColumns.push({LogicalName:''})}],['whole columns',r=>{r[2].wholeColumns=[]}],['long columns',r=>{r[0].longColumns.push(...r[0].longColumns)}],['date columns',r=>{r[0].dateColumns[1]=null}],
    ['length',r=>{find(r[0].longColumns,'talon_contents').MaxLength='his-secret'}],['format',r=>{find(r[0].textColumns,'talon_title').AutoNumberFormat=7}],
    ['range',r=>{find(r[2].wholeColumns,'talon_pos').MinValue=null}],['behaviour',r=>{find(r[0].dateColumns,'talon_date').Format=undefined}]])
    assert.deepEqual(told(change),[word+' not known'],word+' '+change)
  // All of it at once, so that he does not sign in for each; and a true difference beside it is not said.
  assert.deepEqual(told(r=>{
    for(const t of r) for(const x of t.textColumns) delete x.AutoNumberFormat
    for(const t of r) t.tableList.OwnershipType=''
    r[1].linkList[0].ReferencedEntity=null
    r[0].tableList.EntitySetName='talon_daies'
  }),['ownership not known','format not known','link not known'])
})
test('T6 written down, never wrong: an extra column, the change log off or not known, change tracking on or not known, a range',()=>{
  const cases=[
    ['talon_item extra column',r=>{r[1].columnList.push({MetadataId:ID,LogicalName:'talon_more',AttributeType:'String',IsCustomAttribute:true})}],
    ['talon_day change log off',r=>{r[0].tableList.IsAuditEnabled.Value=false}],
    ['talon_day change log not known',r=>{r[0].tableList.IsAuditEnabled={Value:'on'}}],
    ['talon_event change tracking on',r=>{r[2].tableList.ChangeTrackingEnabled=true}],
    ['talon_event change tracking not known',r=>{r[2].tableList.ChangeTrackingEnabled=null}],
    ['talon_event talon_pos range',r=>{find(r[2].wholeColumns,'talon_pos').MaxValue=100}],
  ]
  for(const [word,change] of cases) assert.deepEqual(judged(change),{wrong:[],noted:[word]},word)
})
test('T6 no value from an answer reaches the words',()=>{
  const out=JSON.stringify(judged(r=>{
    r[1].columnList.push({MetadataId:ID,LogicalName:'his-secret',AttributeType:'String',IsCustomAttribute:true})
    find(r[2].textColumns,'talon_kind').AutoNumberFormat='his-secret'
    r[0].tableList.IsAuditEnabled='his-secret'
    r[0].tableList.OwnershipType='his-secret'
  }))
  assert.ok(!out.includes('his-secret'),out)
})
