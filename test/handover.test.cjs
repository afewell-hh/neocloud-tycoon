const test = require('node:test')
const assert = require('node:assert/strict')
const { desk, H, M, launch, quote } = require('../scenarios/company-time/handover.cjs')
const { project } = require('../scenarios/company-time/account.cjs')

function setup(capital) {
  let now = launch
  const d = desk(()=>now,capital)
  const set = time => { now=time }
  const send = (id,revision=d.read().revision) => d.command({id,revision})
  return {d,set,send}
}
function online() {
  const f=setup()
  f.send('installation')
  f.send('buy-a')
  f.send('provision')
  f.send('accept')
  f.set(launch+1)
  f.send('sign')
  return f
}
test('a lesson or a prior skill alone cannot buy, start a lease or mint back pay',()=>{
  const {send,d}=setup()
  for(const id of ['buy-a','accept','sign','replay','practice','day90','service']) assert.throws(()=>send(id))
  const s=send('installation')
  assert.equal(s.cash,2500000000)
  assert.equal(s.gross,0n)
  assert.equal(s.postings.length,0)
  assert.throws(()=>send('sign'))
  assert.throws(()=>d.command({id:'buy-a',revision:1,day:90}))
})
test('expiry requires new consent, scarce stock cannot be regenerated, capital cannot go negative',()=>{
  const f=setup()
  f.send('installation')
  f.set(launch+H)
  const before=f.d.read()
  assert.throws(()=>f.send('buy-a'),/quote/)
  assert.deepEqual(f.d.read(),before)
  const bought=f.send('buy-b')
  assert.equal(bought.cash,279800000)
  assert.deepEqual(f.send('buy-b',1),bought)
  assert.throws(()=>f.send('buy-a'))
  assert.throws(()=>f.send('sign'))
  assert.throws(()=>f.send('accept'))
  assert.equal(bought.gross,0n)
  assert.equal(quote(launch+2*H),null)
  const late=setup()
  late.send('installation')
  late.set(launch+2*H)
  assert.throws(()=>late.send('buy-b'),/quote/)
  const poor=setup(2195200000-1)
  poor.send('installation')
  assert.throws(()=>poor.send('buy-a'),/capital/)
  assert.equal(poor.d.read().postings.length,0)
})
test('actual signature millisecond starts 1× earning, blocked handover generates no accrual',()=>{
  const f=online()
  const s=f.d.read()
  assert.equal(s.start,launch+1)
  assert.equal(s.gross,0n)
  assert.equal(s.cash,304800000)
  assert.equal(s.postings.length,1)
  assert.throws(()=>f.send('settle'))
  assert.deepEqual(f.send('provision',s.revision),s)
  assert.equal(project(s,s.start+H).gross,184960n*36000000n)
  const g=setup()
  g.send('installation')
  const waiting=g.send('buy-a')
  assert.equal(project(waiting,launch+72*H).gross,0n)
  assert.throws(()=>g.send('sign'))
})
test('offline weekend equals frequent reads, repeat settlement and new story cannot change it',()=>{
  const {send,d,set}=online()
  const s=d.read()
  let frequent=s
  for(let hour=1;hour<=72;hour++) frequent=project(frequent,s.start+hour*H)
  assert.deepEqual(project(s,s.start+72*H),frequent)
  assert.equal(frequent.gross,13317120n*36000000n)
  assert.deepEqual(s,d.read())
  const close=project(s,s.start+M)
  assert.equal(close.cash,304800000)
  assert.equal(close.postings.at(-1).cents,135020800)
  set(s.start+M+H)
  const settled=send('settle')
  assert.equal(settled.cash,439820800)
  assert.deepEqual(send('settle'),settled)
  assert.throws(()=>send('service'))
  assert.deepEqual(d.read(),settled)
  assert.equal(project(s,s.start+35*M).postings.filter(p=>p.kind==='invoice').length,34)
})

test('both prices, both story lengths and one actual lease reconcile to the offline file',()=>{
  const {build,embedded}=require('../scenarios/company-time/handover-preview.cjs')
  const html=require('node:fs').readFileSync(require.resolve('../docs/discovery/handover.html'),'utf8')
  assert.ok(html.includes(embedded()))
  const views=build()
  const seen=new Set(['start'])
  for(const id of seen) for(const {to} of views[id].actions) {
    assert.ok(views[to],to)
    seen.add(to)
  }
  assert.equal(seen.size,Object.keys(views).length)
  for(const tier of ['a','b']){
    for(const suffix of ['hour','weekend','close','paid']){
      const base=views[tier+suffix], side=views[tier+'service'+suffix]
      assert.deepEqual({...base,day:180,actions:side.actions},side)
    }
    assert.equal(views[tier+'close'].invoice,'$1,350,208')
    assert.equal(views[tier+'paid'].invoice,'$0')
    assert.equal(views[tier+'hold'].earning,0)
  }
  assert.equal(views.apaid.cash,'$4,398,208')
  assert.equal(views.bpaid.cash,'$4,148,208')
  assert.equal(views.gone.cash,views.start.cash)
})

test('reviewing a changed price preserves the original evidence and story position',()=>{
  const s=require('../scenarios/company-time/handover-preview.cjs').build()
  assert.deepEqual(s.stale.entries,s.b.entries)
  for(const [key,view] of Object.entries(s)){
    for(const {to} of view.actions){
      if(to==='start') continue
      const next=s[to]
      assert.ok(next.time>=view.time,key)
      assert.ok(view.entries.every(entry=>next.entries.includes(entry)),key)
    }
  }
  assert.equal(s.credit.day,s.ready.day)
})
