const test=require('node:test')
const assert=require('node:assert/strict')
const {company}=require('../scenarios/company-time/eligibility.cjs')
const {project}=require('../scenarios/company-time/account.cjs')

const month=730*3600000
const engineer={season:'pilot',company:'northstar',hall:'01',customer:'kite',role:'engineer',
  rules:'pilot-1',economics:'2026-12-21.1',capital:25000000}
const ceo={...engineer,role:'ceo'}
const skill=name=>({scope:engineer,kind:'skill',skill:name,edition:1})
// Keep original resolver facts separately. Committed milestones lose route and edition.
const facts={
  early:skill('operations'),route:skill('installation-alternate'),
  hall:{scope:engineer,kind:'deploy'},tenant:{scope:engineer,kind:'provision'},
  evidence:{scope:engineer,kind:'accepted'},kite:{scope:engineer,kind:'sign'},
  paid:{scope:engineer,kind:'settle',month:3}
}
const history=[
  {id:'early',revision:0,at:1},
  {id:'route',revision:1,at:month},
  {id:'hall',revision:2,at:month+1},
  {id:'tenant',revision:3,at:month+2},
  {id:'evidence',revision:4,at:month+3},
  {id:'kite',revision:5,at:2*month},
  {id:'paid',revision:6,at:3*month}
]

function replay(rows,records=facts,scope=engineer){
  let now=0
  const {read,command}=company(scope,()=>now,id=>records[id])
  function send({id,revision,at}){
    now=at
    return command({id,revision})
  }
  function reject(row,reason=/ineligible company event/){
    const before=read()
    assert.throws(()=>send(row),reason)
    assert.deepEqual(read(),before)
  }
  rows.forEach(send)
  return {read,send,reject}
}

test('reconnect after early assessments, continue through one receipt, then replay in full',()=>{
  const original=replay([])
  const snapshots=[]
  const saved=history.map(row=>{
    const snapshot=original.send(row)
    snapshots.push(snapshot)
    return structuredClone(snapshot)
  })
  const restart=replay([])
  assert.deepEqual(restart.read().commands,[])
  assert.equal(restart.read().revision,0)
  restart.reject(history[2],/revision conflict/)

  const resumed=replay(history.slice(0,2),{...facts,again:skill('operations'),
    other:skill('installation'),second:facts.paid})
  assert.deepEqual(resumed.read(),saved[1])
  assert.deepEqual(saved[1].commands.map(c=>c.fact.milestone),['operations','installation'])
  const early=project(snapshots[1],3*month)
  assert.deepEqual([early.start,early.gross,early.cash,early.points,early.postings],[null,0n,0,0,[]])
  assert.deepEqual(resumed.send({...history[0],at:month}),saved[1])
  for(const id of ['again','other']) resumed.reject({id,revision:2,at:month})
  for(let i=2;i<6;i++)assert.deepEqual(resumed.send(history[i]),saved[i])
  const unsigned=project(snapshots[4],3*month)
  assert.deepEqual([unsigned.gross,unsigned.cash,unsigned.points,unsigned.postings],[0n,0,0,[]])
  assert.deepEqual([saved[5].start,saved[5].cash,saved[5].postings],[2*month,0,[]])
  resumed.reject({...history[6],at:3*month-1},/missing invoice/)
  const paid=resumed.send(history[6])
  assert.deepEqual(paid,saved[6])
  assert.deepEqual(paid.commands.map(({id,base,at})=>({id,revision:base,at})),history)
  assert.deepEqual(paid.postings.map(p=>[p.id,p.cents]),[['invoice:3',135020800],['receipt:3',135020800]])
  assert.deepEqual([paid.cash,paid.points],[135020800,0])
  assert.deepEqual(resumed.send(history[6]),saved[6])
  resumed.reject({id:'second',revision:7,at:3*month},/already paid/)
  assert.deepEqual(replay(history).read(),saved[6])
  assert.deepEqual(snapshots,saved)
})

test('missing or misplaced evidence cannot start an engineering or CEO replay',()=>{
  const early=history[0]
  for(const fact of [{...facts.early,scope:undefined},
    {...facts.early,scope:{...engineer,company:'rival'}},{scope:engineer,kind:'practice'}]){
    replay([],{...facts,early:fact}).reject(early)
  }
  replay([],facts,ceo).reject(early)
  replay([],{early:{...facts.early,scope:ceo}},ceo).reject(early)
  replay([],{early:{scope:engineer,kind:'funded-bid'}}).reject(early)
})

test('one millisecond later at signature loses the month 3 invoice',()=>{
  const late=replay(history.slice(0,5))
  assert.equal(late.send({...history[5],at:2*month+1}).start,3*month)
  late.reject(history[6],/missing invoice/)
})

test('at the original time a withdrawn assessment stops replay while an equivalent change is invisible',()=>{
  const withdrawn={...facts,early:undefined}
  replay([],withdrawn).reject(history[0])
  const partial=replay(history.slice(0,1),{...facts,route:undefined})
  partial.reject(history[1])
  assert.deepEqual(partial.read(),replay(history.slice(0,1)).read())
  const replaced=replay(history.slice(0,1),{...facts,early:skill('installation')})
  assert.equal(replaced.read().commands[0].fact.milestone,'installation')
  replaced.reject(history[1]) // Both IDs now resolve to the same skill.
  const changed={...facts,route:skill('installation')}
  assert.notDeepEqual(changed.route,facts.route)
  assert.deepEqual(replay(history,changed).read(),replay(history).read())
})
