// The original route build remains independently reproducible.
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
function build(){
  const out=require('./route-build.cjs')(true)
  const here=name=>path.join(__dirname,name)
  execFileSync('git',['apply','--unidiff-zero',here('return.patch')],{cwd:out})
  fs.copyFileSync(here('return.js'),path.join(out,'return.js'),fs.constants.COPYFILE_EXCL)
  return out
}
if(require.main===module)console.log(build())
module.exports=build
