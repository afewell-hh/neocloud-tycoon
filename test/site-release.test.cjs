const {test} = require('node:test')
const fs = require('node:fs')
const path = require('node:path')
const {tmpdir} = require('node:os')
const assert = require('node:assert/strict')
const {assemble,build,fingerprints,verify} = require('../scripts/build-site.cjs')
const inputs = require('../app/inputs.json')
const edition = require('../app/release.json')
const manifest = require('../app/releases/'+edition.manifest+'.json')

function sample(t) {
  const dir = fs.mkdtempSync(path.join(tmpdir(),'inputs-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const dist = path.join(dir,'dist')
  fs.mkdirSync(dist)
  fs.writeFileSync(path.join(dist,'index.html'),'Lesson')
  for(const source of Object.values(inputs.companion)){
    const file = path.join(dir,source)
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file,source.endsWith('.html')?'<main></main>':source)
  }
  return {dir,dist}
}

test('All first-party sources produce the reviewed bytes with no Git or prior site',t=>{
  const {dir,dist} = sample(t)
  const actual = fingerprints(assemble(dist,dir))
  const own = [...Object.keys(inputs.public),'supply.js','duty-desk/index.html','engineering/studio-version.txt']
  assert.equal(own.length,86)
  for(const name of own) assert.equal(actual[name],manifest[name],name)
  assert.match(edition.astro,/^[0-9a-f]{40}$/)
  assert.match(edition.companion,/^[0-9a-f]{40}$/)
  assert.deepEqual([...own,...Object.keys(inputs.companion)].sort(),
    Object.keys(manifest).filter(n=>!n.startsWith('engineering/')||n.endsWith('studio-version.txt')).sort())
  assert.throws(()=>build(dist,dir),/Unreviewed file changes/)
})

test('Missing, stale and extra content each fail closed',t=>{
  const {dir,dist} = sample(t)
  const approved = fingerprints(assemble(dist,dir))
  const check=()=>verify(assemble(dist,dir),approved)
  check()
  const entry=path.join(dist,'index.html')
  fs.writeFileSync(entry,'Earlier lesson')
  assert.throws(check,/engineering\/index.html/)
  fs.unlinkSync(entry)
  assert.throws(check,/engineering\/index.html/)
  fs.writeFileSync(entry,'Lesson')
  fs.writeFileSync(path.join(dist,'note.txt'),'unlisted')
  assert.throws(check,/engineering\/note.txt/)
  fs.unlinkSync(path.join(dist,'note.txt'))
  fs.writeFileSync(path.join(dist,'studio-version.txt'),'old')
  assert.throws(check,/Duplicate output/)
  fs.unlinkSync(path.join(dist,'studio-version.txt'))
  fs.unlinkSync(path.join(dir,'docs/entry/clear/clear.js'))
  assert.throws(check,/clear\.js/)
})

test('The parity edition has all 101 original release paths',()=>{
  const prior=require('../app/releases/f72c365.json')
  assert.equal(Object.keys(prior).length,101)
  const campaign=files=>Object.keys(files).filter(key=>!key.startsWith('engineering/')).sort()
  const extra=['principal/desk.css','principal/desk.js','principal/index.html','principal/model.js','turnaround/index.html','turnaround/offer.css','turnaround/offer.js','turnaround/service.js']
  assert.deepEqual(campaign(manifest),[...campaign(prior),...extra].sort())
  const changed=campaign(prior).filter(name=>manifest[name]!==prior[name])
  assert.deepEqual(changed,['campaign.css','growth/desk.css','growth/desk.js','growth/index.html','growth/model.js','guide.html','index.html','kite-opening.css','kite-start.js','practice.html','return.js','supply.js'])
  const pilot=fs.readFileSync(path.join(__dirname,'../docs/discovery/growth/index.html'),'utf8')
  const principal=fs.readFileSync(path.join(__dirname,'../docs/discovery/principal/index.html'),'utf8')
  for(const name of ['desk.css','desk.js','model.js']){
    const edition=name==='model.js'?'61':'73'
    assert.ok(pilot.includes('"'+name+'?v='+edition+'"'),name)
    assert.ok(principal.includes('"'+name+'?v=65"'),name)
  }
  assert.ok(pilot.includes('"../supply.js?v=kite73"'))
  const home=fs.readFileSync(path.join(__dirname,'../app/site/index.html'),'utf8')
  assert.match(home,/campaign\.css\?v=shift113/)
  assert.match(home,/return\.js\?v=kite53/)
  assert.match(home,/supply\.js\?v=hall113/)
  assert.match(home,/kite-opening\.css\?v=67/)
  const shift='engineering/shift/account.js'
  const projected=home.indexOf(shift+'?v='+manifest[shift].slice(0,12))
  assert.ok(projected>=0 && home.indexOf('kite-start.js?v=return117')>projected)
})
