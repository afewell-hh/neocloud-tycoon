const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {project}=require('../scenarios/company-time/account.cjs')
const {study,frames,script}=require('../scenarios/company-time/reconnect.cjs')
const H=3600000,M=730*H

test('first selling month and the delayed receipt reconcile to the cent',()=>{
  const [close,paid]=frames()
  assert.deepEqual([close.campaign,close.selling,close.hours],[3,1,730])
  assert.deepEqual([paid.campaign,paid.selling,paid.hours],[4,2,1])
  for(const row of [close,paid]){
    assert.equal(row.gross,135020800)
    assert.equal(row.credit,1445)
    assert.equal(row.invoice,135019355)
    assert.equal(row.expense,40131953)
    assert.equal(row.cash,row.collected-row.expense)
    assert.equal(row.due,row.invoice-row.collected)
    assert.equal(row.minutes,15)
    assert.equal(row.host,17)
    assert.ok(!('balance' in row))
  }
  assert.deepEqual([close.collected,close.due,close.cash,close.unbilled],[0,135019355,-40131953,0])
  assert.deepEqual([paid.collected,paid.due,paid.cash,paid.unbilled],[135019355,0,94887402,184960])
  assert.equal(paid.cash-close.cash,close.invoice)
})
test('reconnect twice, race a stale tab, replay payment and reject unverified events',()=>{
  const {at,read}=study()
  const first=project(read(),3*M)
  assert.deepEqual(project(read(),3*M),first)
  const paid=at(3*M+H,'paid',first.revision)
  assert.deepEqual(at(3*M+H,'paid',first.revision),paid)
  assert.throws(()=>at(3*M+H,'stale',first.revision),/conflict/)
  assert.throws(()=>at(3*M+H,'stale',paid.revision),/already paid/)
  for(const id of ['warning','engineering.attempt.v1','northstar:practice-complete','northstar:practice-complete']){
    assert.throws(()=>at(4*M,id,paid.revision),/trusted decision/)
    assert.deepEqual(read(),paid)
  }
  assert.equal(paid.postings.filter(p=>p.kind==='receipt').length,1)
  assert.deepEqual(project(read(),3*M+H),paid)
})
test('repricing splits one disruption across M14 and M15 at the service anniversary',()=>{
  const {at}=study()
  const fault=at(14*M-H/4,'laterFault')
  const after=project(fault,15*M)
  const invoice=m=>after.postings.find(p=>p.id==='invoice:'+m).cents
  assert.equal(invoice(14),135020800-1445)
  // Three quarters of the new $52.02 rate gives a half-cent credit.
  assert.equal(invoice(15),121518720-3901)
  assert.equal(after.remainder,-18000000n)
})
test('static fixture matches the reviewed projector',()=>{
  assert.equal(readFileSync(__dirname+'/../docs/discovery/reconnect-data.js','utf8'),script())
})

test('one hour after close, a still outstanding invoice means no new cash',()=>{
  const [close,paid,pending]=frames()
  assert.equal(pending.hours,paid.hours)
  assert.equal(pending.cash-close.cash,0)
  assert.equal(pending.due,135019355)
  assert.equal(pending.collected,0)
  assert.equal(pending.unbilled,paid.unbilled)
  assert.equal(paid.cash-pending.cash,pending.due)
  assert.equal(close.hostRate*close.minutes/60,close.credit)
  assert.equal(close.hostRate*close.hosts*730,close.gross)
})
