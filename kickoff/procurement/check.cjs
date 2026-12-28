// Planning checks only. Use a separate checkout at the edition pinned by replay.cjs.
// No new catalogue, market feeds, game state or supplier defaults.
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.resolve(process.argv[2] || path.join(__dirname, '../../../neocloud-economics'))
execFileSync(process.execPath, [path.join(__dirname, '../replay.cjs'), root], {stdio:'inherit'})
const E = require(path.join(root,'economy/model'))
const book = require(path.join(root,'economy/releases/2026-12-21.1.json'))
const base = E.params(book)
const round = Math.round
const cents = n => round(n * 100)
for (const [k, count, unit, media, total] of [
  ['sx',12,96000,440000,1592000],
  ['oc',12,38400,440000,900800],
  ['ib',6,114125,800000,1484750]
]) {
  const q = E.quote(base,k)
  assert.deepEqual([E.fabrics[k].count,base[k],q.media,q.switches+q.media,q.capex-total,
    q.delay,q.support,base.staff], [count,unit,media,total,20360000,2,12000,75000])
}
const fee=250000
function bid(key,delay,priority,extraMonthly=0) {
  const params=E.params(book,{reserved:8.50,haircut:0,[key+'Delay']:delay,
    [key+'Run']:base[key+'Run']+extraMonthly})
  const forecast=E.project(params,key)
  const f=priority?fee:0
  const first=forecast.rows[delay]
  const low=cents(first.cash-first.sales-f)
  assert.ok(forecast.rows.slice(0,delay).every(r=>cents(r.cash-f)>low && r.sales===0))
  return {npv:forecast.npv-f, low, close:cents(first.cash-f)}
}
const early=bid('sx',2,true), wait=bid('oc',3,false), slip=bid('sx',3,true)
const faster=bid('oc',2,true), paidLate=bid('oc',3,true)
assert.deepEqual([early.low,wait.low,slip.low,faster.low,paidLate.low],
  [164277920,220702856,126582856,233397920,195702856])
assert.deepEqual([early,wait,slip,faster,paidLate].map(x=>round(x.npv)),
  [764102,627854,-313346,1455302,377854])
const advantage=early.npv-wait.npv
assert.equal(cents(advantage),13624785)
assert.ok(advantage>136247 && advantage<136248)
assert.equal(round(faster.npv-early.npv),691200)
assert.equal(round(wait.npv-slip.npv),941200)
const threshold=(wait.npv-slip.npv)/(early.npv-slip.npv)
assert.equal((threshold*100).toFixed(2),'87.35')
const floor=200000000
assert.ok(early.low<floor && wait.low>=floor && faster.low>=floor && paidLate.low<floor)
const annuity=Array.from({length:36},(_,i)=>1.12**(-(i+1)/12)).reduce((a,b)=>a+b)
const ib=bid('ib',2,true)
assert.equal(cents((ib.npv-early.npv)/annuity),353089)
assert.equal(round(bid('ib',2,true,4000).npv-early.npv),-14249)
assert.equal(round(bid('oc',2,true,23000).npv-early.npv),-7419)
assert.equal(cents((faster.npv-early.npv)/annuity),2275574)
assert.equal(440000/(256+256+512),429.6875)
console.log('Checked fabric totals, first-collection lows, two-way timing reversal, reserve, media and monthly coverage thresholds.')
