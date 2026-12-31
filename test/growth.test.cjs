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

test('A board forecast needs an issued bill with unused credit and an explicit term',()=>{
  for(const hours of [24000,30000,36000]){
    const bill=assess.firstBill(run('advance','released'),true,hours)
    function blocked(){
      assert.throws(()=>bill.switchTerm('return'))
      assert.throws(()=>bill.forecast(true))
      assert.throws(()=>bill.clearRefund())
    }
    blocked()
    assert.equal(bill.issue(bill.charge),false)
    blocked()
    assert.equal(bill.issue(bill.due),true)
    if(hours===24000){
      assert.throws(()=>bill.switchTerm('cancel'))
      assert.throws(()=>bill.forecast(1))
      assert.equal(bill.term,'carry')
    }else{
      blocked()
      assert.equal(bill.refundDue,0)
      if(hours===36000){
        bill.settle()
        blocked()
        assert.equal(bill.bank,114087402)
      }
    }
  }
})

test('Returning the unused advance changes the forecast before the bank moves, exactly once',()=>{
  const funds=run('advance','paid')
  const bill=assess.firstBill(funds,true,24000)
  bill.issue(0)
  const balances=()=>[bill.owed,bill.refundDue,bill.refunded,bill.bank,bill.projectedBank,bill.projectedMargin]
  const carry=[3000000,0,0,111087402,111087402,1087402]
  const pending=[0,3000000,0,111087402,108087402,-1912598]
  const cleared=[0,0,3000000,108087402,108087402,-1912598]
  assert.deepEqual(balances(),carry)
  assert.equal(bill.forecast(false),false)
  assert.equal(bill.forecast(true),true)
  assert.throws(()=>bill.clearRefund())
  assert.deepEqual(balances(),carry)
  bill.switchTerm('return')
  assert.deepEqual(balances(),pending)
  assert.equal(bill.forecast(true),false)
  assert.throws(()=>bill.clearRefund())
  assert.throws(()=>bill.settle())
  assert.deepEqual(balances(),pending)
  assert.equal(bill.forecast(false),true)
  assert.throws(()=>bill.forecast(false))
  assert.deepEqual(balances(),pending)
  bill.clearRefund()
  assert.throws(()=>bill.clearRefund())
  bill.switchTerm('return')
  assert.throws(()=>bill.clearRefund())
  assert.deepEqual(balances(),cleared)
  assert.deepEqual([bill.charge,bill.applied,bill.due,bill.received],[12000000,12000000,0,0])
  bill.switchTerm('carry')
  assert.deepEqual(balances(),carry)
  assert.equal(bill.forecast(true),true)
  bill.switchTerm('return')
  assert.deepEqual(balances(),pending)
  assert.throws(()=>bill.clearRefund())
  assert.deepEqual(funds,run('advance','paid'))
})

test('Forecast accounts for installation and treats equality as covered under either term',()=>{
  for(const [term,bank,fee] of [['carry',644887402,1087402],['return',647887402,1087402]]){
    const bill=assess.firstBill(run('advance','released',{bank,fee}),true,24000)
    bill.issue(0)
    bill.switchTerm(term)
    assert.equal(bill.projectedBank,110000000)
    assert.equal(bill.projectedMargin,0)
    assert.equal(bill.forecast(true),true)
  }
})

test('Cash trail starts with supplied Kite cash and counts only cleared transfers',()=>{
  for(const hours of [24000,30000,36000]){
    const funding=run('advance','released',{fee:1050000})
    const bill=assess.firstBill(funding,true,hours)
    assert.equal(bill.cashSummary,null)
    assert.equal(bill.issue(bill.charge),false)
    assert.equal(bill.cashSummary,null)
    bill.issue(hours===36000?3000000:0)
    const events=[
      {kind:'kite',change:null,bank:644887402},
      {kind:'advance',change:15000000,bank:659887402},
      {kind:'equipment',change:-548800000,bank:111087402},
      {kind:'installation',change:-1050000,bank:110037402},
      {kind:'usage',change:0,bank:110037402}
    ]
    const summary=bill.cashSummary
    assert.deepEqual(summary.events,events)
    assert.equal(summary.credit,hours===24000?3000000:0)
    assert.equal(summary.invoice,hours===36000?3000000:0)
    assert.equal(summary.refund,0)
    assert.equal(summary.projection,hours===36000?113037402:null)
    if(hours===36000){
      bill.settle()
      events.push({kind:'collection',change:3000000,bank:113037402})
      assert.deepEqual(bill.cashSummary,{events,credit:0,invoice:0,refund:0,projection:null})
      assert.equal(summary.events.length,5)
    }
  }
})

test('A refund replaces credit, previews one debit, then disappears on replay',()=>{
  const bill=assess.firstBill(run('advance','paid'),true,24000)
  bill.issue(0)
  const original=bill.cashSummary
  assert.deepEqual(original.events.map(e=>e.kind),['kite','advance','equipment','usage'])
  bill.switchTerm('return')
  const pending={...original,credit:0,refund:3000000,projection:108087402}
  assert.deepEqual(bill.cashSummary,pending)
  bill.forecast(false)
  assert.deepEqual(bill.cashSummary,pending)
  bill.clearRefund()
  assert.deepEqual(bill.cashSummary,{...original,credit:0,
    events:[...original.events,{kind:'refund',change:-3000000,bank:108087402}]})
  bill.switchTerm('carry')
  assert.deepEqual(bill.cashSummary,original)
})
