const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {tmpdir}=require('node:os')
const manifest=require('../docs/discovery/kite-first/release.json')
const {build,digest}=require('../docs/discovery/kite-first-build.cjs')

test('Kite distribution binds both revisions and the full lesson output',t=>{
  for(const key of ['pages','pagesTree','studio'])assert.match(manifest[key],/^[a-f0-9]{40}$/)
  assert.match(manifest.studioDigest,/^[a-f0-9]{64}$/)
  const dir=fs.mkdtempSync(path.join(tmpdir(),'lesson-test-'))
  t.after(()=>fs.rmSync(dir,{recursive:true}))
  fs.mkdirSync(path.join(dir,'study'))
  const file=path.join(dir,'study','index.html')
  fs.writeFileSync(file,'one')
  const first=digest(dir)
  fs.writeFileSync(file,'two')
  assert.notEqual(first,digest(dir))
  fs.writeFileSync(file,'one')
  fs.renameSync(file,path.join(dir,'index.html'))
  assert.notEqual(first,digest(dir))
  const old=process.env.KITE_STUDIO_DIST
  t.after(()=>{
    if(old===undefined)delete process.env.KITE_STUDIO_DIST
    else process.env.KITE_STUDIO_DIST=old
  })
  process.env.KITE_STUDIO_DIST=dir
  assert.throws(build,/Unreviewed Studio build/)
})
