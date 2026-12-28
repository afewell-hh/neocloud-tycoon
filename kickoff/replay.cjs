// Read only an independently obtained Economics checkout. No network access.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const {execFileSync} = require('node:child_process')
const root = path.resolve(process.argv[2] || path.join(__dirname,'../../neocloud-economics'))
const sha = 'd4b22fef3bd3d99e9da1bdfd9b3e03024ce42476'
const edition = '2026-12-21.1'
assert.equal(execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),sha)
const model = path.join(root,'economy/model.js')
const catalog = path.join(root,'economy/releases',edition+'.json')
function verify(bytes,expected) {
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),expected,'Unexpected Economics file')
}
const digest = '5ed20dfc4dfe8343da874d6ec09cdc5b3f31359c8b874dbbe74aa59638f4c9c2'
assert.throws(()=>verify(Buffer.concat([fs.readFileSync(model),Buffer.from(' ')]),digest),/Unexpected Economics/)
verify(fs.readFileSync(model),digest)
verify(fs.readFileSync(catalog),'b02fc322c8963408a5b958413a2414a6add09d63207dcb2f5bcafc0c5e3e8363')
const E = require(model)
const book = JSON.parse(fs.readFileSync(catalog,'utf8'))
const run = (k,edits={}) => E.project(E.params(book,edits),k)
const offer = {reserved:8.50,haircut:0}
const cents = x => Math.round(x*100)
const fee = 250000
const base = run('sx')
const p = E.params(book)
assert.deepEqual([p.budget,p.debt,p.nodes,p.perNode,p.capacity,p.fill,p.hurdle,p.decay,E.hours,E.months],
  [25000000,0,32,8,1000,85,12,10,730,36])
const figures = {edition,fee,plans:{}}
for(const [k,capex,tco,npv] of [['sx',21952000,36350765,-8072683],['ib',21844750,36243515,-7965433],['oc',21260800,35659565,-7381483]]) {
  const ref = run(k)
  assert.deepEqual([ref.q.gpus,ref.q.peak,ref.q.capex,ref.q.cash,Math.round(ref.tco),Math.round(ref.npv)],
    [256,540,capex,25000000-capex,tco,npv])
  const {servers,switches,media} = ref.q
  const count = E.fabrics[k].count
  const other = p.nodes*p.freight+p.front+p.fit+p.storage
  assert.equal(servers+switches+media+other,capex)
  assert.equal(count*p[k],switches)
  const plan = figures.plans[k]={price:capex,name:E.fabrics[k].name,servers,count,switches,media,other}
  for (const delay of [2,3]) {
    const test = run(k,{...offer,[k+'Delay']:delay})
    const first = test.rows[delay]
    assert.ok(test.rows.slice(0,delay).every(r=>!r.sales && !r.volume))
    assert.deepEqual([first.volume,first.sales,cents(first.op),cents(first.net),first.kw],
      [158848,1350208,40131953,94888847,616.5])
    assert.equal(test.rows[delay+12].rate,8.50*.9)
    // Closing balance first. Consecutive differences assign a half-cent only once.
    const cash = [cents(test.q.cash),...test.rows.slice(0,delay+1).map(r=>cents(r.cash))]
    assert.equal(cash.at(-1)-cash.at(-2),delay === 2 ? 94888847 : 94888846)
    plan[delay] = {cash,npv:Math.round(test.npv)}
  }
}
const r = base.rows[2]
assert.deepEqual([base.rows[1].sales,r.volume,cents(r.sales),cents(r.net),cents(r.cash),cents(r.profit)],
  [0,158848,100074240,59942287,289352160,-4622419])
const a=run('sx',offer).npv, b=run('sx',{...offer,sxDelay:3}).npv
assert.deepEqual([a,b,a-fee,b-fee,run('oc',{ocDelay:3}).npv].map(Math.round),
  [1014102,-63346,764102,-313346,-8173931])
assert.deepEqual(figures.plans.sx[2].cash.map(c=>c-fee*100),[279800000,242104937,204409873,299298720])
assert.equal(figures.plans.sx[3].cash.at(-1)-fee*100,261603656)
assert.equal((6.30-base.npv*2.2/(a-base.npv)).toFixed(4),'8.2545')
assert.equal((100*fee/(a-b)).toFixed(3),'23.203')
assert.equal((100*(fee-b)/(a-b)).toFixed(3),'29.082')
assert.ok(.232*(a-b)<fee && .25*(a-b)>fee && b+.25*(a-b)<fee)
assert.deepEqual(['buy','build'].map(k=>E.platform(p,k).fee),[300000,1087840])
assert.deepEqual([p.staff,p.sxRun,p.ibRun,p.ocRun,p.nodes*p.freight,p.front,p.fit,p.storage],
  [75000,12000,12000,12000,80000,360000,240000,480000])
assert.equal(cents(r.rate),630)
const target = path.join(__dirname,'site/figures.js')
const output = '// Fictional offer. Cash arrays are USD cents. Price, fee and NPV are dollars.\nconst figures = '+JSON.stringify(figures,null,2)+'\n'
if(process.argv.includes('--write')) fs.writeFileSync(target,output)
assert.equal(fs.readFileSync(target,'utf8'),output)
console.log('Verified revision, both digests, mismatch rejection, three quotes, monthly references, fee and reversal, and storyboard fixtures.')
