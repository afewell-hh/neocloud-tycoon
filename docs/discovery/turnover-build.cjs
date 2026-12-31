// Pin the learning release separately from the Tycoon simulation. Never fetch at runtime.
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const studio='07be61821d584bb831a5f791035ded918bc3bc84'
function build(){
  const cwd=process.env.STUDIO_DIR||path.resolve(__dirname,'../../../neocloud-tycoon-learning')
  const files=['index.html','shift.css','records.js','shift.js'].map(name=>[
    name,execFileSync('git',['show',studio+':docs/entry/move/'+name],{cwd})])
  const out=require('./market-build.cjs')()
  const dest=path.join(out,'turnover')
  fs.cpSync(path.join(__dirname,'turnover'),dest,{recursive:true,force:false,errorOnExist:true})
  fs.mkdirSync(path.join(dest,'engineer'))
  for(const [name,data] of files)fs.writeFileSync(path.join(dest,'engineer',name),data,{flag:'wx'})
  function insert(file,marker,html){
    const target=path.join(out,file)
    const parts=fs.readFileSync(target,'utf8').split(marker)
    assert.equal(parts.length,2,marker)
    fs.writeFileSync(target,parts.join(marker+'\n'+html))
  }
  insert('index.html','<h2 class="samples">Explore a later shift</h2>',`  <div class="shift-preview">
    <div><small>One deadline · Two roles · Practice</small>
      <strong>Can Lark start its training run on time?</strong>
      <p>A worker needs replacing. Pay for a faster crew or verify the new server’s access.</p></div>
    <div class="shift-links"><a href="turnover/index.html">CEO · Choose a crew →</a>
      <a href="turnover/engineer/index.html">Engineer · Check the move →</a></div>
  </div>`)
  insert('market/launch.js',"  el('task').append(button)",`  if(el('readyRoute')){
    const shift=document.createElement('a')
    shift.href='turnover/index.html'
    shift.target='_blank'
    shift.rel='noopener'
    shift.style.cssText='display:block;margin-top:14px;color:var(--ice);text-underline-offset:4px'
    shift.textContent='CEO practice · Is a faster handover worth $3,000? ↗'
    button.after(shift)
  }`)
  const home=path.join(out,'index.html')
  const original=fs.readFileSync(home,'utf8')
  const parts=original.split('market/launch.js?v=39')
  assert.equal(parts.length,2)
  fs.writeFileSync(home,parts.join('market/launch.js?v=41'))
  insert('market/index.html','</footer>',`<p style="margin-bottom:24px"><a href="../turnover/index.html" target="_blank" rel="noopener">Next shift · Would you pay $3,000 to save a booking? ↗</a></p>`)
  return out
}
if(require.main===module)console.log(build())
module.exports=build
