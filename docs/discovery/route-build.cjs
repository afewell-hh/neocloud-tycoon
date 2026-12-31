// Rebuild from the pinned static distribution without touching a checkout.
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const base='f6a3b8f23cfae4eacf4d6341e6d475024ce4bef0'
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const git=(...args)=>execFileSync('git',args,{cwd:__dirname,maxBuffer:32*1024*1024})
function build(withReplay=false){
  const files=git('ls-tree','--full-tree','-r','--name-only','-z',base).toString().split('\0').filter(Boolean)
  assert.equal(files.length,70)
  const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'northstar-routes-'))
  for(const file of files){
    const target=path.join(out,file)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.writeFileSync(target,git('show',base+':'+file),{flag:'wx'})
  }
  execFileSync('git',['apply','--unidiff-zero',path.join(__dirname,'route.patch')],{cwd:out})
  const html=read('reserve.html')
  const section=tag=>{
    const start='<'+tag+'>',end='</'+tag.split(' ')[0]+'>'
    const parts=html.split(start)
    assert.equal(parts.length,2,'Expected one '+tag)
    assert.ok(parts[1].includes(end))
    return parts[1].split(end)[0]
  }
  const css=section('style').replace(':root{',':host{').replace('body{',':host{')
  const interior=section('main').replace('Practice cash','Company cash')
  const markup='<style>'+css+':host{display:block;background:transparent}main{width:100%}#title:focus{outline:none}</style><main>'+interior+'</main>'
  const runner=html.match(/<script>\s*(function playHall[\s\S]*?)<\/script>/)
  assert.ok(runner)
  const body=['root.innerHTML='+JSON.stringify(markup),'playHall(root,chapter)','}']
  const intro='function openReadyHall(root,chapter){'
  const terms=section('script id="terms"')
  const shell=withReplay
    ? ['const hallRules=(()=>{',terms,runner[1],intro,...body,
       'return {choose,result,books,market,strike,openReadyHall}})()',
       'const openReadyHall=hallRules.openReadyHall']
    : [intro,terms,runner[1],...body]
  const js=[...shell,read('route-finance.js'),read('route-shell.js')].join('\n')
  fs.writeFileSync(path.join(out,'supply.js'),js,{flag:'wx'})
  return out
}
if(require.main===module)console.log(build())
module.exports=build
