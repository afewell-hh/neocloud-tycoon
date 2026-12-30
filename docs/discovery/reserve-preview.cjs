// From a checkout containing the published commit, run with Node to create a
// clean static overlay in a new temporary directory. No deploy or network I/O.
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const base='429340b4804215d4c5c403aa6f9beab5949c0a76'
const git=(...args)=>execFileSync('git',args,{cwd:__dirname,maxBuffer:32*1024*1024})
const files=git('ls-tree','--full-tree','-r','--name-only','-z',base).toString().split('\0').filter(Boolean)
assert.equal(files.length,68)
const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'northstar-preview-'))
for(const file of files){
  const target=path.join(out,file)
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.writeFileSync(target,git('show',base+':'+file),{flag:'wx'})
}
const entry=path.join(out,'index.html')
const home=fs.readFileSync(entry,'utf8')
const anchor='  <button id="tryTopology"'
assert.equal(home.split(anchor).length,2)
const card=`  <div class="shift-preview">
    <div><small>New · Independent practice</small>
      <strong>Would you pay $500,000 to hold a hall?</strong>
      <p>Reserve 32 servers or wait for tomorrow’s price. Then try handing the cluster to Kite. Neither exercise changes your campaign.</p>
    </div>
    <div class="shift-links">
      <a href="reserve/">Make the call →</a>
      <a href="handover/">Try the handover →</a>
    </div>
  </div>
`
fs.writeFileSync(entry,home.replace(anchor,card+anchor))
for(const name of ['reserve','handover']){
  fs.mkdirSync(path.join(out,name))
  fs.copyFileSync(path.join(__dirname,name+'.html'),path.join(out,name,'index.html'))
}
console.log(out)
