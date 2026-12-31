// Rebuild the reviewed public preview without relying on other local worktrees.
const {digest}=require('./kite-first-build.cjs')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const m=require('./growth-release.json')
const git=(...args)=>execFileSync('git',args,{cwd:__dirname,maxBuffer:32*1024*1024})
function build(dist){
  assert.equal(digest(dist),m.studioDigest,'Unexpected lesson build')
  assert.equal(git('rev-parse',m.pages+'^{tree}').toString().trim(),m.pagesTree)
  const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'hall-two-'))
  for(const line of git('ls-tree','--full-tree','-rz',m.pages).toString().split('\0').filter(Boolean)){
    const [,oid,name]=line.match(/^100644 blob ([0-9a-f]{40})\t(.+)$/)
    if(name.startsWith('engineering/'))continue
    const dest=path.join(out,name)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    fs.writeFileSync(dest,git('cat-file','blob',oid))
  }
  const lessons=path.join(out,'engineering')
  fs.cpSync(dist,lessons,{recursive:true})
  assert.equal(digest(lessons),m.studioDigest)
  fs.writeFileSync(path.join(lessons,'studio-version.txt'),m.studio+'\n')
  fs.cpSync(path.join(__dirname,'growth'),path.join(out,'growth'),{recursive:true})
  function patch(name,old,replacement){
    const file=path.join(out,name)
    const parts=fs.readFileSync(file,'utf8').split(old)
    assert.equal(parts.length,2,old)
    fs.writeFileSync(file,parts.join(replacement))
  }
  patch('practice.html','<div class="shift-preview"><div><small>Standalone study',`
<div class="shift-preview"><div><small>CEO · Hall 02 · Practice</small>
<strong>Can Northstar fund eight more servers?</strong>
<p>Kite paid. Test three ways to cover a new order before the supplier’s price expires.</p></div>
<div class="shift-links"><a href="growth/">Try the funding decision →</a></div></div>
<div class="shift-preview"><div><small>Standalone study`)
  patch('kite-start.js','<h3>Another route',`<a href="growth/?from=kite">Can you fund eight servers by noon? →</a>
        <p class="note">Try a supplied CEO balance after Kite pays. Nothing carries over to your company.</p>
        <h3>Another route`)
  patch('kite-start.js','Illustrative equipment financing','If financing were approved')
  patch('index.html','kite-start.js?v=45','kite-start.js?v=47')
  return out
}
if(require.main===module)console.log(build(process.env.KITE_STUDIO_DIST))
module.exports={build}
