const {test}=require('node:test')
const assert=require('node:assert/strict')
const {review}=require('../app/site/turnaround/service.js')
test('as of 12:15 none of the three reports has arrived',()=>{
  for(const id of ['noon','late','unknown']){
    const early=review(id,15)
    assert.deepEqual(early,review('unknown',15))
    assert.equal(early.service,null)
    assert.equal(early.value,null)
    assert.equal(early.decision,'hold')
  }
})
test('arrival at 12:30 can support 32, zero or unresolved GPU-hours',()=>{
  for(const [id,service,value,decision] of [['noon',32,160,'count'],['late',0,0,'exclude'],['unknown',null,null,'hold']]){
    const result=review(id,30)
    assert.deepEqual(result,{service,value,decision})
    assert.deepEqual(review(id,30),result)
    assert.equal(review(id,15).value,null)
  }
  for(const key of ['__proto__','wrong','',null])assert.throws(()=>review(key,30))
  assert.throws(()=>review('noon',-1))
})
