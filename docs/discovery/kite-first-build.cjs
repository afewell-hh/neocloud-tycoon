// Rebuild one reviewed distribution from the frozen Pages snapshot and Studio output.
const fs=require('node:fs')
const path=require('node:path')
const {tmpdir}=require('node:os')
const {execFileSync}=require('node:child_process')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const local=name=>path.join(__dirname,'kite-first',name)
const manifest=require('./kite-first/release.json')
const git=(...args)=>execFileSync('git',args,{cwd:__dirname,maxBuffer:32*1024*1024})
function digest(dir){
  const hash=createHash('sha256')
  for(const name of fs.readdirSync(dir,{recursive:true}).sort()){
    const file=path.join(dir,name)
    const stat=fs.lstatSync(file)
    if(stat.isDirectory())continue
    assert.ok(stat.isFile(),name)
    hash.update(name+'\0'+stat.size+'\0').update(fs.readFileSync(file))
  }
  return hash.digest('hex')
}
function build(){
  const input=process.env.KITE_STUDIO_DIST
  assert.ok(input,'Set KITE_STUDIO_DIST to the checked Studio build')
  assert.equal(digest(input),manifest.studioDigest,'Unreviewed Studio build')
  assert.equal(git('rev-parse',manifest.pages+'^{tree}').toString().trim(),manifest.pagesTree)
  const out=fs.mkdtempSync(path.join(tmpdir(),'kite-first-'))
  const file=name=>path.join(out,name)
  const read=name=>fs.readFileSync(file(name),'utf8')
  const write=(name,s)=>fs.writeFileSync(file(name),s)
  const list=git('ls-tree','--full-tree','-rz',manifest.pages).toString().split('\0').filter(Boolean)
  assert.equal(list.length,91)
  for(const line of list){
    const [,oid,name]=line.match(/^100644 blob ([0-9a-f]{40})\t(.+)$/)
    if(name.startsWith('engineering/'))continue
    fs.mkdirSync(path.dirname(file(name)),{recursive:true})
    write(name,git('cat-file','blob',oid))
  }
  fs.cpSync(input,file('engineering'),{recursive:true})
  assert.equal(digest(file('engineering')),manifest.studioDigest)
  write('engineering/studio-version.txt',manifest.studio+'\n')
  for(const name of ['start.js','opening.css'])fs.copyFileSync(local(name),file('kite-'+name))
  function patch(name,needle,text){
    const parts=read(name).split(needle)
    assert.equal(parts.length,2,needle)
    write(name,parts.join(text))
  }
  const home='index.html'
  const opening=read(home)
  const first=opening.indexOf('  <div class="hero">')
  const samples=opening.indexOf('  <div class="shift-preview">')
  const end=opening.indexOf('  <button id="tryTopology">')
  const tail=opening.indexOf('\n</div>\n<div id="fieldBoard">')
  assert.ok(first>0&&first<samples&&samples<end&&end<tail)
  const gallery=opening.slice(samples,end).replace('href="#operations"','href="index.html#operations"')
  write('practice.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Development gallery · NeoCloud Tycoon</title>
<link rel="stylesheet" href="roles.css"><link rel="stylesheet" href="campaign.css"><link rel="stylesheet" href="kite-opening.css?v=45">
<main id="gallery"><a href="./">← Begin with Kite</a>
<h1>Development gallery</h1>
<p>Try a later situation in a supplied company. These simulations cannot award your campaign a fleet or money.</p>
<div class="shift-preview"><div><small>Standalone study</small><strong>Need a particular skill?</strong><p>Choose a practice module without starting a company.</p></div><div class="shift-links"><a href="engineering/study/">Browse modules →</a></div></div>
${gallery}
<div class="shift-preview"><div><small>Earlier prototypes</small><strong>Explore the fabric</strong></div>
<div class="shift-links"><a href="index.html#network">Eight-node lab →</a><a href="index.html#inspect">Inspect the fabric →</a><a href="roles.html">Original practice library →</a></div></div>
</main></html>`)
  write(home,opening.slice(0,first)+fs.readFileSync(local('welcome.html'),'utf8')+opening.slice(tail))
  patch(home,'<a href="roles.html" target="_blank" rel="noopener">Practice library ↗</a>','')
  patch(home,'<header>', '<link rel="stylesheet" href="kite-opening.css?v=45">\n<header>')
  patch(home,'CEO preview · #35','<a href="practice.html" id="galleryLink">Development gallery</a>')
  patch(home,'</html>',`<dialog id="growth" aria-labelledby="growthTitle"><form method="dialog"><button>Close ×</button></form><div id="growthBody"></div></dialog>
<script src="kite-start.js?v=45"></script>
</html>`)
  patch('campaign.js',"  if(el('readyRoute'))marketPreview()\n","")
  patch('supply.js',"action('Return to role selection',()=>location.reload())",
    "action('Return to role selection',()=>{el('desk').hidden=true;el('opening').hidden=false;el('kiteTitle').focus({preventScroll:true});window.scrollTo(0,0)})")
  patch('supply.js','Pay $500,000 for the right to buy at $20M or wait for tomorrow’s price.',
    'Jump to the eve of month 3. Pay $500,000 for the right to buy at $20M or wait for tomorrow’s price.')
  patch(home,'supply.js?v=return37','supply.js?v=kite45')
  patch(home,'campaign.js?v=pool43','campaign.js?v=kite45')
  patch('return.js',"el('startCEO').focus()","el('openKite').focus()")
  patch(home,'return.js?v=market39','return.js?v=kite45')
  patch('pool/board.js',"  id('poolHome').onclick=e=>{e.preventDefault();show()}","")
  patch(home,'pool/board.js?v=43','pool/board.js?v=kite45')
  return out
}
if(require.main===module)console.log(build())
module.exports={build,digest}
