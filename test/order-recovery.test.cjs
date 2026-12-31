// Executable proposal for a future ready-hall save. No browser persistence or new game route.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html=fs.readFileSync(require.resolve('../docs/discovery/reserve.html'),'utf8')
const terms=html.match(/<script id="terms">([\s\S]*?)<\/script>/)[1]
const {choose,result,move,books}=vm.runInNewContext(terms+';({choose,result,move,books})')
const version='ready-hall/1'

function replay(save) {
  assert.deepEqual(Object.keys(save).sort(),['command','edition','held','market','steps'])
  assert.equal(save.edition,version)
  assert(['auto','exercise','spot','expire'].includes(save.command))
  const order=result(choose(save.held),save.market,save.command)
  assert(Array.isArray(save.steps) && save.steps.length<=7)
  if(!order.hosts) {
    assert.equal(save.steps.length,0)
    return {stage:'missed',bank:order.cash*100}
  }
  let stage='held'
  for (const action of save.steps) {
    assert(['crew','read','submit','match','sign','report','close','paid'].includes(action))
    stage=move(order,stage,action)
  }
  const {bank,due,unbilled}=books(order,stage)
  return {stage,bank,due,unbilled}
}

const input={edition:version,held:true,market:0,command:'auto',steps:[]}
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
  assert.equal(replay({...input,market:2,held:false}).stage,'missed')
})
test('Reject a forged balance, unsupported edition, skipped signing or practice branch',()=>{
  const closed=['crew','sign','report','close']
  for(const invalid of [
    {edition:'other'}, {market:3}, {command:'unknown'}, {bank:644887402},
    {steps:['paid']}, {steps:['crew','report']}, {steps:[...closed,'pending']},
    {steps:[...closed,'paid','paid']}, {steps:[...closed,'paid','comparePending']},
    {command:'expire',steps:['crew']}, {held:false,command:'exercise'}
  ])assert.throws(()=>replay({...input,...invalid}))
})
