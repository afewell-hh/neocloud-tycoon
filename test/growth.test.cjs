const {test}=require('node:test')
const assert=require('node:assert/strict')
const assess=require('../docs/discovery/growth/model.js')
const run=(choice,transfer,overrides)=>assess({bank:644887402,quote:548800000,floor:100000000,buffer:10000000,choice,transfer,...overrides})
test('A positive bank after purchase still breaks the reserve',()=>{
  assert.equal(run('cash').margin,-13912598)
  assert.equal(run('cash').after,96087402)
})
test('Loan minimum applies to principal, not equipment',()=>{
  assert.equal(run('loan').requested,439040000)
  assert.equal(run('loan').margin,-13912598)
  assert.equal(run('loan').eligible,false)
  assert.equal(run('loan',null,{quote:625000000}).eligible,true)
  assert.equal(run('loan',null,{quote:625000000}).ready,false)
})
test('Only settled, timely advances contribute once, including equality',()=>{
  for(const state of ['pledged','late'])assert.equal(run('advance',state).margin,-13912598)
  const first=run('advance','paid')
  assert.equal(first.margin,1087402)
  assert.deepEqual(first,run('advance','paid'))
  assert.equal(run('advance','paid',{bank:634013000}).ready,false)
  assert.equal(run('advance','paid',{bank:643800000}).margin,0)
  assert.equal(run('advance','paid',{bank:643800000}).ready,true)
  assert.equal(run('advance','paid',{bank:643799999}).ready,false)
  assert.throws(()=>run('advance'))
  assert.throws(()=>run('cash',null,{floor:null}))
  assert.throws(()=>run('unknown'))
})
test('One cent of installation overrun reverses a fully funded quote at equality',()=>{
  assert.equal(run('advance','paid',{fee:1087402}).ready,true)
  assert.equal(run('advance','paid',{fee:1087403}).ready,false)
  assert.throws(()=>run('advance','paid',{fee:-1}))
})
test('A noon release changes spending power without changing receipt or service owed',()=>{
  const released=run('advance','released')
  const held=run('advance','held')
  assert.deepEqual(released,run('advance','paid'))
  for(const f of [released,held]){
    assert.equal(f.balance,659887402)
    assert.equal(f.serviceOwed,15000000)
    assert.equal(f.usable,f.balance-f.restricted)
  }
  assert.equal(held.restricted,15000000)
  assert.equal(held.usable,644887402)
  assert.equal(held.margin,-13912598)
  assert.equal(held.ready,false)
  assert.equal(released.restricted,0)
  assert.equal(released.usable,659887402)
  assert.equal(run('advance','released',{fee:1087402}).ready,true)
  assert.equal(run('advance','released',{fee:1087403}).ready,false)
  for(const f of [run('advance','pledged'),run('advance','late'),run('cash','held'),run('loan','released')]){
    assert.equal(f.serviceOwed,0)
    assert.equal(f.balance,644887402)
    assert.equal(f.restricted,0)
  }
  assert.throws(()=>run('advance','unknown'))
})

test('Only an affordable, approved advance can open the practice bill',()=>{
  const start=(choice,transfer,fee=0,seek=true,hours=24000)=>assess.firstBill(run(choice,transfer,{fee}),seek,hours)
  for(const state of ['held','pledged','late'])assert.throws(()=>start('advance',state))
  for(const plan of ['cash','loan'])assert.throws(()=>start(plan,'paid'))
  assert.throws(()=>start('advance','paid',0,false))
  assert.throws(()=>start('advance','released',1087403))
  for(const hours of [0,-1,30000.1,'24000',46081])assert.throws(()=>start('advance','paid',0,true,hours))
  assert.equal(start('advance','released',1087402).bank,110000000)
})
test('Credit covers part or all of accepted service and never creates a second receipt',()=>{
  for(const [hours,charge,applied,owed,due] of [
    [24000,12000000,12000000,3000000,0],
    [30000,15000000,15000000,0,0],
    [36000,18000000,15000000,0,3000000]
  ]){
    const funding=run('advance','paid',{fee:505001})
    const bill=assess.firstBill(funding,true,hours)
    assert.deepEqual([bill.charge,bill.applied,bill.owed,bill.due],[charge,applied,owed,due])
    assert.equal(bill.bank,110582401)
    assert.throws(()=>bill.settle())
    assert.equal(bill.issue(charge),false)
    assert.throws(()=>bill.settle())
    assert.equal(bill.issue(due),true)
    assert.equal(bill.bank,110582401)
    if(due){
      bill.settle()
      assert.equal(bill.received,3000000)
      assert.throws(()=>bill.issue(due))
    }
    assert.throws(()=>bill.settle())
    assert.equal(bill.bank,110582401+due)
    assert.deepEqual(funding,run('advance','paid',{fee:505001}))
  }
})
