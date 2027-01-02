const {test}=require('node:test')
const assert=require('node:assert/strict')
const {open,project,ranked}=require('../scenarios/company-time/account.cjs')
const H=3600000,M=730*H,full=135020800
const sign={kind:'sign'},down={kind:'down',host:17},up={kind:'restore',host:17}
function fixture(facts={},terms={}){
  let now=0
  const account=ranked(terms,()=>now,id=>Object.hasOwn(facts,id)?facts[id]:null)
  const at=(time,id,revision=account.read().revision)=>{
    now=time
    return account.command({id,revision})
  }
  return {at,account}
}
const invoices=s=>s.postings.filter(p=>p.kind==='invoice')
const bill=s=>invoices(s).map(p=>p.cents)

test('service requires signature and starts at the next eligible opening',()=>{
  assert.deepEqual(bill(project(open(),40*M)),[])
  for(const [time,start] of [[M,2],[2*M,2],[2*M+1,3],[3*M,3]]){
    const {at}=fixture({sign})
    const s=at(time,'sign')
    assert.equal(project(s,start*M).gross,0n)
    assert.deepEqual(bill(project(s,(start+1)*M)),[full])
    assert.equal(project(s,(start+1)*M).cash,0)
  }
  assert.throws(()=>fixture({sign}).at(3*M+1,'sign'),/expired/)
})
test('a quarter hour costs 1445 cents, relief after one hour is automatic',()=>{
  const {at}=fixture({sign,down,up})
  at(2*M,'sign')
  const fault=at(2*M+H,'down')
  assert.deepEqual(bill(project(fault,4*M)),[full-5780,full])
  const restored=at(2*M+H+H/4,'up')
  const s=project(restored,3*M)
  assert.deepEqual(bill(s),[135019355])
  assert.equal(s.credits,1445n*36000000n)
  assert.equal(s.cash,0)
})
test('one projection equals hourly reconnects through expiry with fractional carry and costs',()=>{
  const {at}=fixture({sign,down,up},{costs:[{id:'late',at:4*M,cents:500},{id:'early',at:3*M,cents:200}]})
  at(2*M,'sign')
  at(2*M+1,'down')
  const start=at(2*M+101,'up')
  const once=project(start,38*M)
  let often=start
  for(let i=1;i<=36*730;i++) often=project(often,2*M+i*H)
  assert.deepEqual(often,once)
  assert.equal(once.cash,-700)
  assert.deepEqual(once.postings.filter(p=>p.kind==='cost').map(p=>p.id),['cost:early','cost:late'])
  assert.equal(once.remainder,-5780000n)
  assert.equal(bill(once).length,34)
  assert.equal(bill(once)[0],full)
  assert.equal(bill(once)[11],full)
  assert.equal(bill(once)[12],121518720)
  assert.equal(bill(once)[24],109366848)
  assert.equal(project(start,36*M).gross,once.gross)
  assert.equal(start.through,2*M+101)
})
test('M4 gets 33 months, a host credit straddling repricing uses both prices',()=>{
  const {at}=fixture({sign,down})
  at(3*M,'sign')
  const fault=at(15*M-H/2,'down')
  const bills=bill(project(fault,40*M))
  assert.equal(bills.length,33)
  assert.equal(bills[11],full-2890)
  assert.equal(bills[12],121518720-2601)
  assert.equal(bills[24],109366848)
})
test('close invoices before equal-time commands, keep receipts and grants unique',()=>{
  const pay={kind:'settle',month:3},grant={kind:'grant',key:'skill-1',points:10}
  const {account,at}=fixture({sign,pay,again:pay,grant,second:grant,down,late:{kind:'settle',month:4}})
  at(2*M,'sign')
  assert.throws(()=>at(3*M-1,'pay'),/invoice/)
  const a=account.read(),b=account.read()
  const paid=at(3*M,'pay',a.revision)
  assert.equal(paid.cash,full)
  assert.throws(()=>at(3*M,'down',b.revision),/conflict/)
  at(3*M,'down')
  const earned=at(4*M,'grant')
  assert.equal(earned.points,10)
  assert.equal(earned.cash,full)
  assert.deepEqual(at(5*M,'pay',a.revision),earned)
  assert.throws(()=>at(5*M,'again'),/paid/)
  assert.throws(()=>at(5*M,'second'),/granted/)
  assert.throws(()=>at(3*M,'late'),/clock/)
  const late=at(6*M,'late')
  assert.equal(late.cash,2*full-5780)
  assert.equal(late.revision,5)
  assert.equal(late.postings.filter(p=>p.kind==='receipt').length,2)
  assert.deepEqual(project(late,late.through),late)
})
test('ranked commands accept only server decisions, never device progress or dates',()=>{
  const {account,at}=fixture({sign,alert:{kind:'alert'},complete:{kind:'complete'}})
  for(const extra of [{jump:M},{through:M},{cash:123},{kind:'sign'},{preview:true}]){
    assert.throws(()=>account.command({id:'sign',revision:0,...extra}))
  }
  for(const key of ['alert','complete','northstar:practice-complete']) assert.throws(()=>at(2*M,key))
  assert.equal(account.read().revision,0)
  const snapshot=at(2*M,'sign')
  snapshot.cash=9999
  assert.equal(account.read().cash,0)
  assert.throws(()=>ranked({jump:M},()=>0,()=>sign))
  assert.throws(()=>project(snapshot,2*M-1))
  assert.throws(()=>open({costs:[{id:'x',at:M,cents:1},{id:'x',at:2*M,cents:1}]}))
})

test('one millisecond around both price cuts and fixed expiry at an absolute origin',()=>{
  const origin=Date.UTC(2026,0,1)
  const start=fixture({sign},{origin}).at(origin+2*M,'sign')
  for(const [n,oldRate,newRate] of [[14,57800,52020],[26,52020,46818],[36,46818,0]]){
    const t=origin+n*M
    const before=project(start,t-1),at=project(start,t),after=project(start,t+1)
    assert.equal(at.gross-before.gross,BigInt(32*oldRate))
    assert.equal(after.gross-at.gross,BigInt(32*newRate))
    assert.equal(bill(at).length,n-2)
  }
})
test('out of order payments do not change previously issued bills or mint duplicate receipts',()=>{
  const {at}=fixture({sign,later:{kind:'settle',month:4},earlier:{kind:'settle',month:3}})
  at(2*M,'sign')
  const first=at(4*M,'later')
  const both=at(4*M,'earlier')
  assert.deepEqual(bill(both),bill(first))
  assert.equal(both.cash,2*full)
  assert.deepEqual(at(6*M,'later',1),both)
})
test('compare and swap rejects a second session committing during authorization',()=>{
  const a=ranked({},()=>2*M,id=>{
    if(id==='outer') a.command({id:'inner',revision:0})
    return sign
  })
  assert.throws(()=>a.command({id:'outer',revision:0}),/conflict/)
  assert.deepEqual(a.read().commands.map(c=>c.id),['inner'])
})
test('round the cumulative net once and carry the signed difference into later bills',()=>{
  const {at}=fixture({sign,down,up,down2:down,up2:up})
  at(2*M,'sign')
  at(2*M,'down')
  at(2*M+200,'up')
  at(3*M,'down2')
  const s=at(3*M+200,'up2')
  assert.deepEqual(bill(project(s,4*M)),[full,full-1])
})
