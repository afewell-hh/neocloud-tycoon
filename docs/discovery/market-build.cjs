// Build a new distribution from the reproducible invitation edition.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
function build(){
  const out=require('./return-build.cjs')()
  function replace(file,needle,insert){
    const target=path.join(out,file)
    const parts=fs.readFileSync(target,'utf8').split(needle)
    assert.equal(parts.length,2,needle)
    fs.writeFileSync(target,parts.join(insert))
  }
  const practice='<div class="shift-preview"><div><small>CEO · 2 min practice</small><strong>What if only 24 of 32 servers are leased?</strong><p>Take a guaranteed $7,680 on the last eight or wait for a better rate.</p></div><div class="shift-links"><a href="market/index.html">Try the leasing desk →</a></div></div>'
  replace('campaign.js',"  el('task').innerHTML=content","  el('task').innerHTML=content\n  if(el('readyRoute'))marketPreview()")
  replace('index.html','campaign.js?v=return37','campaign.js?v=market39')
  const samples='<h2 class="samples">Explore a later shift</h2>'
  replace('index.html',samples,samples+'\n  '+practice)
  replace('index.html','<script src="return.js?v=return37">',`<link rel="stylesheet" href="market/launch.css?v=39">
<dialog id="marketDesk" aria-label="CEO practice · Leasing desk">
  <div class="lc-top"><small>Separate practice</small><form method="dialog"><button>Back to CEO</button></form></div>
</dialog>
<script src="market/launch.js?v=39"></script>
<script src="return.js?v=market39">`)
  replace('return.js',"    action('Return home'", "    marketPreview()\n    action('Return home'")
  replace('return.js',"    el('task').append(box)","    el('task').append(box)\n    marketPreview()")
  fs.cpSync(path.join(__dirname,'market'),path.join(out,'market'),{recursive:true,errorOnExist:true,force:false})
  return out
}
if(require.main===module)console.log(build())
module.exports=build
