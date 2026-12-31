const {test}=require('node:test')
const assert=require('node:assert/strict')
const {compare,play}=require('../docs/discovery/turnover/model.js')

test('priority protects a 24-hour booking, but not enough extra hours on the short job',()=>{
  const full=compare('full','clear')
  assert.equal(full.priority.rent,1075200)
  assert.equal(full.standard.rent,0)
  assert.equal(full.edge,775200)
  const short=compare('short','clear')
  assert.equal(short.standard.rent,806400)
  assert.equal(short.priority.rent,1075200)
  assert.equal(short.edge,-31200)
})
test('the same missed clearance delays both crews and never refunds the fee',()=>{
  const full=compare('full','retest')
  assert.equal(full.priority.hours,0)
  assert.equal(full.standard.hours,0)
  assert.equal(full.priority.cash,-300000)
  assert.equal(full.edge,-300000)
  const short=compare('short','retest')
  assert.equal(short.standard.start,24)
  assert.equal(short.standard.hours,0)
  assert.equal(short.priority.hours,18)
  assert.equal(short.edge,506400)
})
test('expectations use both branches and do not change with luck or the booked crew',()=>{
  for(const term of ['full','short'])for(let risk=0;risk<=100;risk++){
    const win=play(term,risk,'priority',.99999)
    const lose=play(term,risk,'standard',0)
    const expected=term==='full'?775200-10752*risk:-31200+5376*risk
    assert.equal(win.expectedEdge,expected)
    assert.equal(lose.expectedEdge,expected)
    assert.equal(win.event,risk===100?'retest':'clear')
    assert.equal(lose.event,risk===0?'clear':'retest')
    assert.ok(Object.isFrozen(win)&&Object.isFrozen(win.priority))
    assert.equal(lose.standard.cash,0)
    assert.equal(win.priority.cash,-300000)
    assert.equal(win.selected,win.priority)
    assert.equal(lose.selected,lose.standard)
  }
})
test('invalid terms, random draw, crew or risk cannot silently grant acceptance',()=>{
  for(const args of [['full',-1,'priority',0],['short',5.4,'priority',0],['short','25','priority',0],
    ['full',101,'priority',0],['full',20,'standard',1],['full',20,'standard',NaN],
    ['full',20,'standard',null],['full',20,'urgent',.2],['any',20,'priority',.1]])
    assert.throws(()=>play(...args))
  assert.throws(()=>compare('full','pending'))
})
