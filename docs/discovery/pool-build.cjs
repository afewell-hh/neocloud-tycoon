const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const studio='64f848e51140a91d66ffa1756219e666611a20cd'
function build(){
  const out=require('./turnover-build.cjs')()
  const cwd=process.env.STUDIO_DIR||path.resolve(__dirname,'../../../neocloud-tycoon-learning')
  const dest=path.join(out,'pool')
  fs.cpSync(path.join(__dirname,'pool'),dest,{recursive:true,force:false,errorOnExist:true})
  for(const name of ['clear.css','clear.js']){
    const file=execFileSync('git',['show',studio+':docs/entry/clear/'+name],{cwd})
    fs.writeFileSync(path.join(dest,name),file,{flag:'wx'})
  }
  function insert(file,match,extra){
    const target=path.join(out,file)
    const parts=fs.readFileSync(target,'utf8').split(match)
    assert.equal(parts.length,2,match)
    fs.writeFileSync(target,parts.join(match+extra))
  }
  insert('index.html','<button id="startCEO"', ' disabled')
  insert('campaign.js',"el('startCEO').onclick=sourcing", "\nel('startCEO').disabled=false")
  insert('index.html','<div id="position"></div>',`
    <div id="poolCard" hidden><small>Practice · Later shift</small>
      <h3 id="poolStatus"></h3><p id="poolHint"></p>
      <button id="poolOpen">Open operations →</button>
    </div>`)
  insert('index.html','<a href="turnover/engineer/index.html">Engineer · Check the move →</a>',
    '\n      <a id="poolHome" href="#operations">Next · Return the old server to service →</a>')
  insert('index.html','<script src="market/launch.js?v=41"></script>',`
<link rel="stylesheet" href="pool/board.css?v=43">
<link rel="stylesheet" href="pool/clear.css?v=43">
<dialog id="operations" aria-labelledby="poolTitle">
  <div class="op-nav"><small>Northstar &nbsp; / &nbsp; Operations &nbsp; · &nbsp; Practice</small>
    <form method="dialog"><button id="poolClose">Close ×</button></form></div>
  <div id="opContent"></div>
</dialog>
<script src="pool/shift.js?v=43"></script>
<script src="pool/clear.js?v=43"></script>
<script src="pool/board.js?v=43"></script>`)
  insert('index.html','<span id="boardAlert" role="status"></span>','<span id="poolBadge" hidden>Operations practice available</span>')
  insert('dashboard.js',"  el('proposal').hidden=!settlement","\n  if(el('poolCard')) el('poolCard').hidden=!settlement\n  if(el('poolBadge')) el('poolBadge').hidden=!settlement")
  const html=path.join(out,'index.html')
  fs.writeFileSync(html,fs.readFileSync(html,'utf8').replace('dashboard.js?v=return37','dashboard.js?v=pool43')
    .replace('campaign.js?v=market39','campaign.js?v=pool43'))
  insert('turnover/index.html','</footer>',`
<p><a href="../index.html#operations">Next shift · Can you rent out the old worker? →</a></p>`)
  insert('turnover/engineer/index.html','</main>',`
  <p><a href="../../index.html#operations">Next shift · Check the old worker →</a></p>`)
  return out
}
if(require.main===module)console.log(build())
module.exports=build
