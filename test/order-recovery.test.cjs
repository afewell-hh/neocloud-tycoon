// Test the exact replay used by the campaign renderer.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html=fs.readFileSync(require.resolve('../docs/discovery/reserve.html'),'utf8')
const terms=html.match(/<script id="terms">([\s\S]*?)<\/script>/)[1]
const replayOrder=vm.runInNewContext(terms+';replayOrder')
function replay(save){
  const {phase,book:{bank,due,unbilled}}=replayOrder(save)
  return {stage:phase,bank,due,unbilled}
}

const input={edition:'ready-hall/1',id:'a9b152cf-1c36-42fc-84f0-917bb8c35a1b',held:true,market:0,command:'auto',steps:[]}
test('Replay original purchase and service decisions once, without a new price draw',()=>{
  const steps=['read','submit','match','sign','report','close','paid']
  assert.equal(replay(input).bank,550000000)
  assert.deepEqual(replay({...input,steps:steps.slice(0,-1)}),
    {stage:'close',bank:509868047,due:135019355,unbilled:0})
  const expected={stage:'paid',bank:644887402,due:0,unbilled:184960}
  for(const history of [steps,['crew','sign','report','close','paid'],['read','match','sign','report','close','paid']]){
    const saved=JSON.stringify({...input,steps:history})
    for(let i=0;i<2;i++)assert.deepEqual(replay(JSON.parse(saved)),expected)
  }
  assert.equal(replay({...input,market:2}).bank,450000000)
  assert.throws(()=>replay({...input,market:2,held:false}))
  for(const command of ['exercise','spot']){
    const state=replayOrder({...input,command,steps:['read','submit']})
    assert.equal(state.order.action,command)
    assert.equal(state.operator,'read')
    assert.equal(state.phase,'hold')
  }
})
test('Reject a forged balance, unsupported edition, skipped signing or practice branch',()=>{
  const closed=['crew','sign','report','close']
  for(const invalid of [
    {edition:'other'}, {id:null}, {steps:[['crew']]}, {phase:'paid'}, {held:1}, {market:3}, {command:'unknown'}, {bank:644887402},
    {steps:['paid']}, {steps:['crew','report']}, {steps:[...closed,'pending']},
    {steps:[...closed,'paid','paid']}, {steps:[...closed,'paid','comparePending']},
    {command:'expire',steps:['crew']}, {held:false,command:'exercise'}
  ])assert.throws(()=>replay({...input,...invalid}))
})
