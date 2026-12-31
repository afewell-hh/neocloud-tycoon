const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {readFile}=require('node:fs/promises')
const http=require('node:http')
let url=process.env.ROUTE_URL,server,browser
const key='neocloud-tycoon:lumen:1'
before(async()=>{
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
  if(url)return
  const dir=require('./return-build.cjs')()
  server=http.createServer(async(req,res)=>{
    const name=req.url.split('?')[0]
    if(!/^\/[a-z0-9.-]*$/i.test(name)){res.writeHead(404).end();return}
    try{
      const file=await readFile(dir+(name==='/'?'/index.html':name))
      res.setHeader('Content-Type',name.endsWith('.css')?'text/css':name.endsWith('.js')?'text/javascript':name.endsWith('.svg')?'image/svg+xml':'text/html')
      res.end(file)
    }catch{res.writeHead(404).end()}
  })
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  url='http://127.0.0.1:'+server.address().port+'/'
})
after(async()=>{await browser?.close();server?.close()})

async function player(t,width){
  const ctx=await browser.newContext({viewport:{width,height:820}})
  const p=await ctx.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[])})
  p.setDefaultTimeout(4000)
  await p.addInitScript(()=>{Date.now=()=>1800000000000;Math.random=()=>.1})
  await p.goto(url)
  return p
}
async function reach(p,ready,full,fail=false){
  const click=s=>p.locator(s).press('Enter')
  const desk=n=>click('#next button:nth-child('+n+')')
  if(process.env.ROUTE_URL)await click('#openKite')
  await click('#startCEO')
  if(ready){
    await click('#readyRoute')
    for(const i of [1,2,2,1,1,1,1,1])await click('#supply #actions button:nth-child('+i+')')
    await desk(full?1:2)
  }else{
    await click('#customRoute')
    for(const i of [1,1,2,1,1,1])await desk(i)
    await click(full?'[data-fund="full"]':'[data-fund="wait"]')
    await click('#settleKite')
    await click('#finishChapter')
  }
  assert.equal(await p.locator('#saveInvite').count(),0)
  await desk(1)
  await desk(full||fail?1:2)
}
const fits=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)
const saved=p=>p.evaluate(k=>localStorage.getItem(k),key)
for(const width of [320,1366])for(const ready of [true,false])for(const full of [true,false])
test('resume '+(ready?'ready':'custom')+' '+(full?'full':'pilot')+' at '+width,async t=>{
  const p=await player(t,width)
  await reach(p,ready,full)
  assert.equal(await saved(p),null)
  const facts=async()=>p.evaluate(()=>['receiptFacts','record','fleet','position'].map(id=>document.getElementById(id).textContent))
  const original=await facts()
  if(ready)assert.equal(await p.textContent('.bank'),full?'$4,048,874.02':'$6,448,874.02')
  await p.click('#saveInvite')
  await p.waitForSelector('.saveInvite :text("Saved.")')
  const raw=await saved(p)
  assert.ok(await fits(p))
  await p.click('#next button:first-child')
  const originalPlan=await p.textContent('#funding')
  await p.selectOption('#stake','1')
  for(const hours of [1,1,900,-1]){
    await p.reload()
    assert.ok(await fits(p))
    await p.evaluate(h=>Date.now=()=>1800000000000+h*3600000,hours)
    await p.click('#resumeInvite')
    assert.ok(await fits(p))
    assert.deepEqual(await facts(),original)
    assert.equal(await p.textContent('#extraService'),hours===1?'$1,849.60':hours<0?'$0.00':ready?'$1,348,358.40':'$1,350,208.00')
    assert.equal(await p.locator('#saveInvite').count(),0)
    assert.doesNotMatch(await p.textContent('#next'),/Pitch/)
    await p.click('#next button:first-child')
    assert.equal(await p.textContent('#funding'),originalPlan)
    assert.equal(await saved(p),raw)
  }
})
test('declined pitch cannot save, damaged save is inert and deletion is scoped',async t=>{
  const p=await player(t,390)
  await reach(p,true,false,true)
  assert.match(await p.textContent('#heading'),/declined/)
  assert.equal(await p.locator('#saveInvite').count(),0)
  await p.evaluate(k=>{localStorage.setItem(k,'<img id=bad>');localStorage.setItem('other','keep')},key)
  await p.reload()
  assert.equal(await p.locator('#resumeInvite,#bad').count(),0)
  p.once('dialog',d=>d.accept())
  await p.click('#returnCard button')
  await p.waitForSelector('#returnCard',{state:'hidden'})
  assert.equal(await saved(p),null)
  assert.equal(await p.evaluate(()=>localStorage.getItem('other')),'keep')
  assert.ok(await p.isVisible(process.env.ROUTE_URL?'#openKite':'#startCEO'))
})
test('two open tabs cannot replace each other and stale resume is refused',async t=>{
  const p=await player(t,390)
  await reach(p,true,true)
  const other=await p.context().newPage()
  await other.goto(url)
  await reach(other,false,false)
  await Promise.all([p.click('#saveInvite'),other.click('#saveInvite')])
  await p.waitForFunction(()=>/Saved|already exists/.test(document.querySelector('.saveInvite p[role]').textContent))
  await other.waitForFunction(()=>/Saved|already exists/.test(document.querySelector('.saveInvite p[role]').textContent))
  const messages=await Promise.all([p,other].map(q=>q.textContent('.saveInvite p[role]')))
  assert.equal(messages.filter(m=>m.startsWith('Saved.')).length,1)
  await p.reload()
  await other.evaluate(k=>localStorage.removeItem(k),key)
  await other.close()
  await p.click('#resumeInvite')
  assert.match(await p.textContent('#returnCard'),/changed in another tab/)
})
test('blocked storage leaves the unsaved plan playable',async t=>{
  const p=await player(t,390)
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}))
  await p.reload()
  await reach(p,true,false)
  await p.click('#saveInvite')
  await p.waitForSelector('.saveInvite :text("Could not save")')
  await p.click('#next button:first-child')
  assert.match(await p.textContent('#heading'),/8 nodes/)
})
