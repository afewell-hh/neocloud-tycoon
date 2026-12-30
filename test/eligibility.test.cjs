const test=require('node:test')
const assert=require('node:assert/strict')
const {company,standingsKey}=require('../scenarios/company-time/eligibility.cjs')
const {project}=require('../scenarios/company-time/account.cjs')
const month=730*3600000
const context={season:'pilot',company:'northstar',hall:'01',customer:'kite',role:'engineer',rules:'pilot-1',economics:'2026-12-21.1',capital:25000000}
function run(role='engineer'){
  let now=0
  const facts=new Map()
  const scope={...context,role}
  const game=company(scope,()=>now,id=>facts.get(id))
  function send(id,kind,overrides={}){
    facts.set(id,{scope,kind,...overrides})
    return game.command({id,revision:game.read().revision})
  }
  return {game,send,time:t=>now=t}
}
test('prior verified skill can satisfy a later requirement, never a transaction',()=>{
  const {game,send,time}=run()
  assert.throws(()=>send('sign','sign'))
  assert.throws(()=>send('map','practice',{module:'connection'}))
  assert.throws(()=>send('earn','grant',{key:'shift',points:500}))
  assert.throws(()=>send('wrong','skill',{skill:'operations',edition:0}))
  send('prior','skill',{skill:'operations',edition:1})
  assert.throws(()=>send('deploy','deploy'))
  send('route','skill',{skill:'installation',edition:1})
  assert.throws(()=>send('repeat','skill',{skill:'installation',edition:1}))
  assert.throws(()=>send('provision','provision'))
  assert.throws(()=>send('sign','sign'))
  send('deploy','deploy')
  assert.throws(()=>send('sign','sign'))
  send('provision','provision')
  assert.throws(()=>send('sign','sign'))
  send('tested','accepted')
  assert.equal(project(game.read(),4*month).gross,0n)
  time(2*month)
  send('sign','sign')
  assert.equal(game.read().cash,0)
  assert.equal(game.read().points,0)
  time(3*month)
  assert.equal(send('pay','settle',{month:3}).cash,135020800)
  assert.equal(send('pay','settle',{month:3}).cash,135020800)
  assert.throws(()=>send('double','settle',{month:3}))
})
test('CEO decision and funding can lead to the same service. Roles cannot exchange events or ranks',()=>{
  const {send,game}=run('ceo')
  assert.throws(()=>send('fake','skill',{skill:'installation',edition:1}))
  assert.throws(()=>send('bad','deploy'))
  send('plan','funded-bid')
  assert.throws(()=>send('skip','sign'))
  assert.throws(()=>send('wrong','deploy',{scope:{...context,role:'ceo',hall:'02'}}))
  for(const step of ['deploy','provision','accepted','sign'])send(step,step)
  assert.equal(project(game.read(),3*month).postings[0].cents,135020800)
  for(const change of [{role:'ceo'},{season:'next'},{capital:1},{rules:'other'},{economics:'new'}])
    assert.notEqual(standingsKey(context),standingsKey({...context,...change}))
  assert.equal(standingsKey(context),standingsKey({...context,company:'rival'}))
  assert.throws(()=>standingsKey({...context,role:'practice'}))
})
test('only verified alternative routes count, and the operations skill is required even after deployment',()=>{
  const {send}=run()
  assert.throws(()=>send('ceo','funded-bid'))
  send('equivalent','skill',{skill:'installation-alternate',edition:1})
  assert.throws(()=>send('again','skill',{skill:'installation',edition:1}))
  send('built','deploy')
  assert.throws(()=>send('ready','provision'))
  send('ops','skill',{skill:'operations',edition:1})
  send('ready','provision')
  assert.throws(()=>send('twice','deploy'))
})

test('every ordering of the two routes preserves prerequisites and atomic rejection',()=>{
  function* orders(rest){
    if(!rest.length){yield [];return}
    for(const step of rest)
      for(const suffix of orders(rest.filter(s=>s!==step)))yield [step,...suffix]
  }
  for(const role of ['engineer','ceo']){
    const requirements=role==='engineer'?['installation','operations']:['funded-bid']
    const gates=['deploy','provision','accepted','sign']
    let passed=0
    for(const path of orders([...requirements,...gates])){
      const {send,game}=run(role)
      let count=0
      for(const step of path){
        const before=game.read()
        try {
          if(step==='installation'||step==='operations')send(step,'skill',{skill:step,edition:1})
          else send(step,step)
          count++
        } catch(error){
          assert.match(error.message,/ineligible company event/)
          assert.deepEqual(game.read(),before)
          break
        }
      }
      const expected=gates.every((step,i)=>!i || path.indexOf(step)>path.indexOf(gates[i-1])) &&
        path.indexOf(requirements[0])<path.indexOf('deploy') &&
        (role==='ceo'||path.indexOf('operations')<path.indexOf('provision'))
      assert.equal(count===path.length,expected,path.join(','))
      assert.equal(game.read().start!==null,expected)
      if(expected)passed++
    }
    assert.equal(passed,role==='ceo'?1:3)
  }
})
