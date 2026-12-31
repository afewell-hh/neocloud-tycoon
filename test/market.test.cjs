const test=require('node:test')
const assert=require('node:assert/strict')
const {forecast,draw,settle}=require('../docs/discovery/market/terms.js')
test('changing arrival flips the expected decision, without rounding the crossover',()=>{
  for(const [pct,edge] of [[80,-30720],[83,-3072],[84,6144],[90,61440],[100,153600]]){
    assert.equal(forecast(pct,12).edge,edge)
  }
  assert.equal(forecast(100,18).edge,-76800)
  assert.equal(forecast(90,18).edge,-145920)
})
test('a late high bid can still beat a sale even when waiting loses on average',()=>{
  const q=settle('wait',100,18,'high')
  assert.deepEqual([q.hours,q.block,q.total,q.cash,q.delta],[18,806400,6336000,0,38400])
  assert.equal(q.edge,-76800)
  assert.equal(settle('wait',100,18,'low').total,5875200)
})
test('every comparison has one block, full protected rent and no collection',()=>{
  for(let pct=0;pct<=100;pct++)for(const start of [12,18]){
    for(const offer of ['none','high','low']){
      if(offer==='none'?pct===100:pct===0)continue
      const a=settle('sell',pct,start,offer)
      const b=settle('wait',pct,start,offer)
      const rate={none:0,high:7,low:3}[offer]
      assert.equal(a.total,6297600)
      assert.equal(b.total,5529600+rate*6400*(36-start))
      assert.equal(a.delta,a.total-b.total)
      assert.equal(b.delta,-a.delta||0)
      assert.equal(a.cash+b.cash,0)
      assert.equal(b.hours,rate?36-start:0)
      assert.ok(Object.isFrozen(a))
    }
  }
})
test('the same forecast drives outcomes and estimates, including arrival boundaries',()=>{
  for(let pct=0;pct<=100;pct++){
    const counts={low:0,high:0,none:0}
    for(let i=0;i<400;i++)counts[draw(pct,(i+.5)/400)]++
    assert.deepEqual(counts,{low:pct,high:3*pct,none:400-4*pct})
  }
  assert.equal(draw(80,.60),'low')
  assert.equal(draw(80,.80),'none')
})
test('missing or impossible input cannot masquerade as an empty market',()=>{
  for(const bad of [-1,1.4,NaN,'80',null,101])assert.throws(()=>forecast(bad,12))
  for(const bad of [-1,1,NaN,undefined,'0'])assert.throws(()=>draw(80,bad))
  for(const args of [['sell',80,18],['sell',0,12,'low'],['wait',100,12,'none'],['sell',80,22,'high'],['hold',90,12,'high']])
    assert.throws(()=>settle(...args))
})
