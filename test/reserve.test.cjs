const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const html=fs.readFileSync(require.resolve('../docs/discovery/reserve.html'),'utf8')
const core=html.match(/<script id="terms">([\s\S]*?)<\/script>/)[1]
const {choose,result,average,draw}=vm.runInNewContext(core+'\n;({choose,result,average,draw})')
test('booking buys a right only, and reopening the same outcome cannot debit twice',()=>{
  const r=choose(true)
  assert.equal(r.cash,24500000)
  assert.equal(r.hosts,0)
  const bought=result(r,1,'exercise')
  assert.equal(bought.cash,4500000)
  assert.equal(bought.hosts,32)
  assert.equal(bought.delta,3500000)
  assert.equal(r.cash,24500000)
  assert.deepEqual(bought,result(r,1,'exercise'))
  assert.throws(()=>result(bought,1,'exercise'))
})
test('counterfactuals share one market and compare only after securing capacity',()=>{
  for(const [state,a,b] of [[0,4500000,5000000],[1,3500000,3000000],[2,3500000,0]]){
    for(const [plan,expected] of [[true,a],[false,b]]){
      const r=result(choose(plan),state,'auto')
      assert.equal(r.delta,expected)
      assert.equal(r.cash+(r.hosts?24000000:0),25000000+expected)
    }
  }
  assert.equal(average(true),4100000)
  assert.equal(average(false),3900000)
})
test('arrival at hour 24 is too late, stock and contract cannot be invented',()=>{
  assert.equal(result(choose(true),0,'expire').cash,24500000)
  assert.equal(result(choose(true),0,'expire').hosts,0)
  assert.equal(result(choose(false),2,'expire').delta,0)
  assert.throws(()=>result(choose(false),2,'exercise'))
  assert.throws(()=>result(choose(true),2,'spot'))
  assert.throws(()=>result(choose(true),3,'auto'))
  assert.throws(()=>choose(1))
  assert.deepEqual([0,.599,.6,.899,.9,.999].map(draw),[0,0,1,1,2,2])
})
