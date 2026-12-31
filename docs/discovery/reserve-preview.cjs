// From a checkout containing the published commit, run with Node to create a
// clean static overlay in a new temporary directory. No deploy or network I/O.
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const base='64c1e87d995df930bfe878709a0c0b691e6e91d4'
const git=(...args)=>execFileSync('git',args,{cwd:__dirname,maxBuffer:32*1024*1024})
const files=git('ls-tree','--full-tree','-r','--name-only','-z',base).toString().split('\0').filter(Boolean)
assert.equal(files.length,70)
const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'northstar-preview-'))
for(const file of files){
  const target=path.join(out,file)
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.writeFileSync(target,git('show',base+':'+file),{flag:'wx'})
}
const entry=path.join(out,'index.html')
const home=fs.readFileSync(entry,'utf8')
const old='Reserve 32 servers or wait for tomorrow’s price. Then try handing the cluster to Kite. Neither exercise changes your campaign.'
const updated='Buy 32 servers, check Kite’s network or delegate, then follow your cash through the first bill. Practice only.'
assert.equal(home.split(old).length,2)
fs.writeFileSync(entry,home.replace(old,updated))
fs.copyFileSync(path.join(__dirname,'reserve.html'),path.join(out,'reserve','index.html'))
console.log(out)
