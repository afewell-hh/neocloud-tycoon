// Run with two source inputs after building Studio. Mutate only a disposable copy.
const fs = require('node:fs')
const path = require('node:path')
const {tmpdir} = require('node:os')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const inputs = require('../app/inputs.json')
const release = require('../app/release.json')
const expected = require('../app/releases/'+release.manifest+'.json')
const root = path.resolve(__dirname,'..')
const [dist,companion] = process.argv.slice(2).map(v=>path.resolve(v))
assert(companion && dist,'Usage: node scripts/check-source-build.cjs STUDIO_DIST STUDIO_COMPANION_ROOT')
const tmp = fs.mkdtempSync(path.join(tmpdir(),'source-check-'))
const copy = (source,rel,destination)=>{
  fs.mkdirSync(path.dirname(destination),{recursive:true})
  fs.copyFileSync(path.join(source,rel),destination,fs.constants.COPYFILE_EXCL)
}
const generated = {
  'app/modules/sourcing.js':'supply.js',
  'docs/discovery/reserve.html':'supply.js',
  'docs/discovery/route-finance.js':'supply.js',
  'app/modules/duty/desk.html':'duty-desk/index.html',
  'app/modules/duty/report.html':'duty-desk/index.html',
  'docs/discovery/reconnect-data.js':'duty-desk/index.html'
}
try {
  const own = new Set([...Object.values(inputs.public),...Object.keys(generated),
    'app/inputs.json','app/release.json','app/modules/duty/render.cjs',
    'app/modules/supply.cjs','scripts/build-site.cjs','app/releases/'+release.manifest+'.json'])
  for (const name of own) copy(root,name,path.join(tmp,name))
  for (const name of Object.values(inputs.companion)) copy(companion,name,path.join(tmp,'extras',name))
  fs.cpSync(dist,path.join(tmp,'lessons'),{recursive:true})
  const run = () => execFileSync(process.execPath,['scripts/build-site.cjs','lessons','extras'],{
    cwd:tmp, env:{PATH:'',TMPDIR:tmp,TMP:tmp,TEMP:tmp},stdio:'pipe',encoding:'utf8'
  }).trim()
  const site = run()
  const {assemble,fingerprints} = require(path.join(tmp,'scripts/build-site.cjs'))
  const compute = () => fingerprints(assemble(path.join(tmp,'lessons'),path.join(tmp,'extras')))
  assert.deepEqual(compute(),expected)
  // No successful build may mask a missing input or silently use a previous output.
  const source = path.join(tmp,'app/site/campaign.js')
  fs.renameSync(source,source+'.held')
  assert.throws(run,/campaign\.js/)
  fs.renameSync(source+'.held',source)
  fs.appendFileSync(source,'\n// changed campaign')
  assert.throws(run,/Unreviewed file changes: campaign\.js/)
  fs.copyFileSync(path.join(root,'app/site/campaign.js'),source)
  assert(fs.existsSync(path.join(site,'campaign.js')))
  const desk = path.join(tmp,'app/modules/duty/desk.html')
  fs.renameSync(desk,desk+'.held')
  fs.symlinkSync(desk+'.held',desk)
  assert.throws(run,/Link in app\/modules\/duty\/desk/)
  fs.unlinkSync(desk)
  fs.renameSync(desk+'.held',desk)
  const targets = {}
  for (const [output,input] of Object.entries(inputs.public)) (targets[input]??=[]).push(output)
  for (const [input,output] of Object.entries(generated)) targets[input]=[output]
  for (const [output,input] of Object.entries(inputs.companion)) targets['extras/'+input]=[output]
  for (const [input,outputs] of Object.entries(targets)) {
    const file = path.join(tmp,input)
    const original = fs.readFileSync(file)
    if (input==='docs/discovery/reserve.html') {
      fs.writeFileSync(file,original.toString().replace('<style>','<style>/* rehearsal */'))
    } else fs.appendFileSync(file,'\nchanged source')
    const actual = compute()
    assert.deepEqual(Object.keys(expected).filter(key=>expected[key]!==actual[key]).sort(),outputs.sort(),input)
    fs.writeFileSync(file,original)
  }
  assert.deepEqual(compute(),expected)
  console.log('Verified',Object.keys(expected).length,'files and',Object.keys(targets).length,'isolated source changes')
} finally {
  fs.rmSync(tmp,{recursive:true,force:true})
}
