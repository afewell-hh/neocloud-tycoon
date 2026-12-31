const {test}=require('node:test')
const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync(require.resolve('../docs/discovery/reserve.html'),'utf8')
const {frames}=require('../scenarios/company-time/reconnect.cjs')
const js=html.match(/<script id="terms">([\s\S]+?)<\/script>/)[1]
const {result,choose,move,books,snapshots}=require('node:vm').runInNewContext(js+';({result,choose,move,books,snapshots})')
test('a staged hall is neither permission to bill nor a credit for training',()=>{
  const missed=result(choose(true),0,'expire')
  for(const a of ['crew','read','sign','close','paid'])assert.throws(()=>move(missed,'held',a))
  const bought=result(choose(true),0,'spot')
  for(const state of ['held','sample','hold','verified']){
    assert.equal(books(bought,state).rate,0)
    assert.equal(books(bought,state).bank,550000000)
    assert.throws(()=>move(bought,state,'close'))
  }
  assert.equal(move(bought,'held','crew'),'verified')
  assert.equal(move(bought,'held','read'),'sample')
  assert.equal(move(bought,'sample','submit'),'hold')
  assert.throws(()=>move(bought,'hold','sign'))
  assert.equal(move(bought,'hold','match'),'verified')
  assert.equal(move(bought,'verified','sign'),'active')
  assert.equal(books(bought,'active').rate,184960)
  assert.equal(books(bought,'loss').rate,179180)
  assert.throws(()=>move(bought,'active','paid'))
  assert.throws(()=>move(bought,'paid','paid'))
})
test('cash follows the actual supplier order plus one company-time frame in cents',()=>{
  assert.deepEqual(JSON.parse(JSON.stringify(snapshots)),frames())
  for(const [held,i,order,base] of [[true,0,'exercise',450],[true,0,'spot',550],[true,1,'spot',350],[false,0,'spot',600],[false,1,'spot',400],[true,2,'auto',450]]){
    const bought=result(choose(held),i,order)
    let stage='held'
    for(const a of ['crew','sign','report','close'])stage=move(bought,stage,a)
    assert.equal(stage,'close')
    const bank=base*1000000-40131953
    assert.equal(books(bought,stage).bank,bank)
    assert.equal(books(bought,stage).unbilled,0)
    for(const a of ['paid','pending']){
      const end=move(bought,stage,a)
      const v=books(bought,end)
      assert.equal(v.due,a==='paid'?0:135019355)
      assert.equal(v.bank,bank+(a==='paid'?135019355:0))
      assert.equal(v.unbilled,184960)
      assert.equal(v.bank+v.due,base*1000000+94887402)
      assert.equal(books(bought,end).bank,v.bank)
    }
  }
})
