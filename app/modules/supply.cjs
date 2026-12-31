// The shadow-DOM ready hall shares its rules and interface with the source rehearsal.
const assert=require('node:assert/strict')

module.exports=function render(read){
  const html=read('docs/discovery/reserve.html')
  function section(tag){
    const parts=html.split('<'+tag+'>')
    assert.equal(parts.length,2,'Expected one '+tag)
    const end='</'+tag.split(' ')[0]+'>'
    assert.ok(parts[1].includes(end))
    return parts[1].split(end)[0]
  }
  const css=section('style').replace(':root{',':host{').replace('body{',':host{')
  const content=section('main').replace('Practice cash','Company cash')
  const markup='<style>'+css+':host{display:block;background:transparent}main{width:100%}#title:focus{outline:none}</style><main>'+content+'</main>'
  const runner=html.match(/<script>\s*(function playHall[\s\S]*?)<\/script>/)
  assert.ok(runner,'Missing playHall')
  return [
    'const hallRules=(()=>{',section('script id="terms"'),runner[1],
    'function openReadyHall(root,chapter){',
    'root.innerHTML='+JSON.stringify(markup),'playHall(root,chapter)','}',
    'return {choose,result,books,market,strike,replayOrder,openReadyHall}})()',
    'const openReadyHall=hallRules.openReadyHall',
    read('docs/discovery/route-finance.js'),
    read('app/modules/sourcing.js')
  ].join('\n')
}
