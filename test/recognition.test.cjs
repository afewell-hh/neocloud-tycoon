const test=require('node:test')
const assert=require('node:assert/strict')
const {company}=require('../scenarios/company-time/eligibility.cjs')
const {project}=require('../scenarios/company-time/account.cjs')

// Illustrative verifier decisions for #17. All IDs and evidence are synthetic.
const practice={id:'p',learner:'A',company:'northstar',module:'hh-install',
  edition:'1.0',valid:true,live:false,assisted:true}
const guided={...practice,id:'g',live:true}
const independent={...guided,id:'i',assisted:false}
const alternate={...independent,id:'v',module:'vendor-install'}
const operations={...guided,id:'o',module:'ops'}
const second={...practice,id:'b',learner:'B'}
const objective=new Map([['hh-install','installation'],['vendor-install','installation'],['ops','operations']])

// A hold today blocks new decisions without rewriting previously earned XP.
// Only the two compatible editions below belong to badge family 1.
function recognize(history,learner='A',held=new Set()){
  const badges=new Map(),skills=new Map(),seen=new Set(),increases=[]
  const current=[]
  for(const row of history){
    if(row.learner!==learner || seen.has(row.id))continue
    seen.add(row.id)
    const skill=objective.get(row.module)
    if(!skill || row.valid!==true || !['1.0','1.1'].includes(row.edition))continue
    if(typeof row.live!=='boolean' || typeof row.assisted!=='boolean')continue
    const tier=!row.live?10:row.assisted?20:30
    const badge=learner+'/'+row.module+'/1'
    badges.set(badge,Math.max(badges.get(badge)??0,tier))
    const prior=skills.get(skill)??0
    if(tier>prior){
      increases.push(tier-prior)
      skills.set(skill,tier)
    }
    if(row.live && !held.has(row.id))current.push(row)
  }
  const path=['installation','operations'].every(skill=>
    current.some(row=>objective.get(row.module)===skill))
  const productProof=current.some(row=>row.module==='hh-install' && row.assisted===false)
  return {badges,skills,increases,path:path?learner+'/beginner/1':null,productProof}
}

test('one module upgrades in place, one skill tops up, switching companies earns no repeat XP',()=>{
  const sequence=[practice,guided,independent]
  for(const [index,tier] of [10,20,30].entries()){
    const result=recognize(sequence.slice(0,index+1))
    assert.deepEqual(result.badges,new Map([['A/hh-install/1',tier]]))
    assert.deepEqual(result.increases,Array(index+1).fill(10))
    assert.equal(result.productProof,tier===30)
  }
  const direct=recognize([independent])
  assert.deepEqual(direct.increases,[30])
  assert.deepEqual(recognize([practice,independent,guided]).increases,[10,20])
  const moved={...independent,id:'m',company:'rival'}
  const correction={...moved,id:'c',edition:'1.1'}
  assert.deepEqual(recognize([independent,moved,correction,...sequence]),direct)
  const result=recognize([...sequence,alternate])
  assert.deepEqual(result.badges,new Map([['A/hh-install/1',30],['A/vendor-install/1',30]]))
  assert.deepEqual(result.skills,direct.skills)
  assert.deepEqual(result.increases,[10,10,10])
  assert.equal(result.path,null)
})

function* orders(rest){
  if(!rest.length)yield []
  for(const row of new Set(rest))
    for(const tail of orders(rest.toSpliced(rest.indexOf(row),1)))yield [row,...tail]
}

test('all 360 orders of two learners and a duplicate guided result preserve totals and badge IDs',()=>{
  let count=0
  for(const history of orders([practice,guided,guided,alternate,independent,second])){
    const a=recognize(history)
    assert.deepEqual(a.badges,new Map([['A/hh-install/1',30],['A/vendor-install/1',30]]))
    assert.deepEqual(a.skills,new Map([['installation',30]]))
    assert.equal(a.increases.reduce((sum,n)=>sum+n,0),30)
    assert.equal(a.productProof,true)
    assert.equal(a.path,null)
    assert.deepEqual(recognize(history,'B'),{badges:new Map([['B/hh-install/1',10]]),
      skills:new Map([['installation',10]]),increases:[10],path:null,productProof:false})
    count++
  }
  assert.equal(count,360)
})

test('each learner needs both live slots and the product gate requires unaided inspection of the Hedgehog installation handover',()=>{
  assert.equal(recognize([guided,operations]).path,'A/beginner/1')
  const otherOps={...operations,id:'bo',learner:'B'}
  const history=[alternate,guided,second,otherOps]
  for(const learner of ['A','B'])assert.equal(recognize(history,learner).path,null)
  history.push(operations)
  const eligible=recognize(history)
  assert.equal(eligible.path,'A/beginner/1')
  assert.deepEqual(eligible.skills,new Map([['installation',30],['operations',20]]))
  assert.equal(eligible.productProof,false) // Assisted Hedgehog plus independent vendor is insufficient.
  history.push(independent,{...alternate,id:'bv',learner:'B'})
  const upgraded=recognize(history)
  assert.equal(upgraded.path,eligible.path)
  assert.deepEqual(upgraded.increases,eligible.increases)
  assert.equal(upgraded.productProof,true)
  assert.equal(recognize(history,'B').path,'B/beginner/1')
  assert.equal(recognize(history,'B').productProof,false)
})

test('the two-slot fixture can reach 60 XP without product proof, which a new module adds at zero extra XP',()=>{
  for(const assisted of [true,false]){
    const history=[alternate,{...operations,assisted},
      {...independent,id:'bi',learner:'B'},{...operations,id:'bo',learner:'B',assisted}]
    const a=recognize(history),b=recognize(history,'B')
    const opsXP=assisted?20:30
    assert.deepEqual(a.badges,new Map([['A/vendor-install/1',30],['A/ops/1',opsXP]]))
    assert.deepEqual(b.badges,new Map([['B/hh-install/1',30],['B/ops/1',opsXP]]))
    assert.deepEqual(a.increases,[30,opsXP])
    assert.deepEqual(b.increases,a.increases)
    assert.deepEqual([a.path,b.path],['A/beginner/1','B/beginner/1'])
    assert.deepEqual([a.productProof,b.productProof],[false,true])
    const upgraded=recognize([...history,independent])
    assert.deepEqual(upgraded,{...a,badges:new Map([...a.badges,['A/hh-install/1',30]]),productProof:true})
  }
})

test('invalid or stale work cannot count, and later withdrawal pauses dependent decisions',()=>{
  const baseline=recognize([operations])
  for(const change of [{valid:false},{valid:undefined},{live:undefined},{assisted:undefined},{edition:'0.9'},{edition:'2.0'}]){
    assert.deepEqual(recognize([operations,{...independent,...change}]),baseline)
  }
  const history=[operations,independent]
  const original=recognize(history)
  const held=new Set([independent.id])
  assert.deepEqual(recognize(history,'A',held),{...original,path:null,productProof:false})
  const replacement=recognize([...history,alternate],'A',held)
  assert.equal(replacement.path,original.path)
  assert.equal(replacement.productProof,false)
  assert.deepEqual(replacement.increases,original.increases)
})

test('only separate company facts advance the hall and settle one Kite invoice',()=>{
  const scope={season:'pilot',company:'northstar',hall:'01',customer:'kite',role:'engineer',
    rules:'pilot-1',economics:'2026-12-21.1',capital:25000000}
  const history=[alternate,operations,independent]
  const awards=recognize(history)
  // The existing resolver receives account-bound decisions separately from badges and XP.
  const facts=new Map()
  let now=0
  const game=company(scope,()=>now,id=>facts.get(id))
  function send(id,kind,details={}){
    facts.set(id,{scope,kind,...details})
    return game.command({id,revision:game.read().revision})
  }
  const empty=game.read()
  for(const [id,kind,details] of [
    ['badge','badge',{path:awards.path}],['xp','grant',{points:awards.increases[0]}],
    ['moved','skill',{scope:{...scope,company:'rival'},skill:'installation',edition:1}],
    ['early','deploy']
  ])assert.throws(()=>send(id,kind,details),/ineligible company event/)
  assert.deepEqual(game.read(),empty)

  send(alternate.id,'skill',{skill:'installation-alternate',edition:1})
  assert.throws(()=>send(independent.id,'skill',{skill:'installation',edition:1}),/ineligible company event/)
  send('deploy','deploy')
  assert.throws(()=>send('early-tenant','provision'),/ineligible company event/)
  send(operations.id,'skill',{skill:'operations',edition:1})
  send('tenant','provision')
  send('test','accepted')
  const month=game.read().terms.month
  const unsigned=project(game.read(),3*month)
  assert.deepEqual([unsigned.start,unsigned.gross,unsigned.cash,unsigned.points,unsigned.postings],[null,0n,0,0,[]])
  now=2*month
  const signed=send('kite','sign')
  now=3*month
  const invoiced=project(signed,now)
  assert.deepEqual([invoiced.cash,invoiced.points,invoiced.postings.map(p=>p.id)],[0,0,['invoice:3']])
  const paid=send('pay','settle',{month:3})
  assert.deepEqual([paid.cash,paid.points,paid.postings.map(p=>p.id)],[135020800,0,['invoice:3','receipt:3']])
  assert.deepEqual(send('pay','settle',{month:3}),paid)
  assert.throws(()=>send('again','settle',{month:3}),/already paid/)
  assert.deepEqual(game.read(),paid)
})
