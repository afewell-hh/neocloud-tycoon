const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {readFile}=require('node:fs/promises')
const http=require('node:http')
let url=process.env.ROUTE_URL,server,browser
before(async()=>{
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
  if(url)return
  const dir=require('./market-build.cjs')()
  server=http.createServer(async(req,res)=>{
    const name=req.url.split('?')[0]
    if(!/^\/(market\/)?[a-z0-9.-]*$/i.test(name)){res.writeHead(404).end();return}
    try{
      const file=await readFile(dir+name+(name.endsWith('/')?'index.html':''))
      res.setHeader('Content-Type',name.endsWith('.css')?'text/css':name.endsWith('.js')?'text/javascript':name.endsWith('.svg')?'image/svg+xml':'text/html')
      res.end(file)
    }catch{res.writeHead(404).end()}
  })
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  url='http://127.0.0.1:'+server.address().port+'/'
})
after(async()=>{await browser?.close();server?.close()})
async function player(t,width){
  const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])})
  p.setDefaultTimeout(4500)
  await p.addInitScript(()=>{Math.random=()=>.1})
  await p.goto(url)
  return p
}
async function fits(p){
  assert.ok(await p.locator('body').evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
}
for(const width of [320,390,1366]){
  test('compare identical demand draws and delayed starts at '+width,async t=>{
    const p=await player(t,width)
    // A navigation can commit before the deferred forecast script runs.
    if(width===320)await p.route('**/market/desk.js*',async route=>{
      await new Promise(done=>setTimeout(done,600))
      await route.continue()
    })
    if(process.env.ROUTE_URL)await p.click('#galleryLink')
    await p.click('a[href="market/index.html"]')
    await p.waitForLoadState('domcontentloaded')
    await fits(p)
    assert.equal(await p.innerText('#average'),'$7,372.80')
    await p.click('#math summary')
    await p.locator('#chance').press('End')
    await p.locator('input[value="12"]').press('ArrowRight')
    assert.equal(await p.innerText('#average'),'$6,912')
    assert.equal(await p.innerText('#forecastAmount'),'$6,912')
    await p.click('#wait')
    assert.match(await p.innerText('#title'),/384/)
    assert.match(await p.innerText('#ledger'),/63,360/)
    await p.click('#result summary')
    await fits(p)
    await p.click('#again')
    await p.locator('#chance').press('Home')
    await p.click('#wait')
    assert.match(await p.innerText('#title'),/7,680/)
    assert.match(await p.innerText('#ledger'),/55,296/)
    assert.match(await p.innerText('#intro'),/No buyer/)
    await p.click('#again')
    await p.locator('#chance').press('End')
    await p.evaluate(()=>Math.random=()=>.99)
    await p.click('#sell')
    assert.match(await p.innerText('#ledger'),/62,976/)
    assert.match(await p.innerText('#result'),/3,456/)
    await fits(p)
    assert.equal(await p.evaluate(()=>localStorage.length),0)
  })
  test('return to Lumen and preserve the invitation at '+width,async t=>{
    const p=await player(t,width)
    const click=s=>p.locator(s).press('Enter')
    if(process.env.ROUTE_URL)await click('#openKite')
    await click('#startCEO')
    if(process.env.ROUTE_URL)assert.equal(await p.locator('#tryMarket').count(),0)
    else {
    await click('#tryMarket')
    await p.frameLocator('#marketDesk iframe').locator('#average:not(:empty)').waitFor()
    await p.frameLocator('#marketDesk iframe').locator('#sell').press('Enter')
    await p.click('#marketDesk form button')
    await p.waitForSelector('#marketDesk iframe',{state:'detached'})
    }
    await click('#readyRoute')
    for(const i of [1,2,2,1,1,1,1,1])await click('#supply #actions button:nth-child('+i+')')
    for(const i of [1,1,1])await click('#next button:nth-child('+i+')')
    await p.click('#saveInvite')
    await p.waitForSelector('.saveInvite :text("Saved.")')
    const state=()=>p.evaluate(()=>[JSON.stringify(localStorage),document.querySelector('#position').textContent,document.querySelector('#receiptFacts').textContent])
    const original=await state()
    for(const method of ['escape','button']){
      await click('#tryMarket')
      const frame=p.frameLocator('#marketDesk iframe')
      await frame.locator('#average:not(:empty)').waitFor()
      await frame.locator('#wait').press('Enter')
      await fits(frame)
      assert.match(await frame.locator('#ledger').innerText(),/66,048/)
      if(method==='escape')await frame.locator('#again').press('Escape')
      else await p.click('#marketDesk form button')
      await p.waitForSelector('#marketDesk iframe',{state:'detached'})
      assert.deepEqual(await state(),original)
      await fits(p)
      if(method==='escape'){
        await p.reload()
        await p.click('#resumeInvite')
      }
    }
    await click('#next button:first-child')
    assert.match(await p.innerText('#heading'),/32 nodes/)
    assert.match(await p.textContent('#funding'),/4,048,874.02/)
  })
}
test('opening the offline exercise from CEO offers only the enclosing exit',async t=>{
  const {pathToFileURL}=require('node:url')
  const dir=require('./market-build.cjs')()
  const p=await browser.newPage({viewport:{width:360,height:800}})
  t.after(()=>p.close())
  p.setDefaultTimeout(3000)
  await p.goto(pathToFileURL(dir+'/index.html').href)
  await p.click('#startCEO')
  await p.click('#tryMarket')
  const frame=p.frameLocator('#marketDesk iframe')
  await frame.locator('#sell').click()
  assert.equal(await frame.locator('#exit').isVisible(),false)
  await p.click('#marketDesk form button')
  await p.click('#readyRoute')
  assert.match(await p.innerText('#supply #body'),/500,000/)
})
test('slow leasing script keeps both bids unavailable until the preview is ready',async t=>{
  const p=await player(t,390)
  let resume
  const gate=new Promise(resolve=>{resume=resolve})
  await p.addInitScript(()=>{Math.random=()=>.1})
  await p.route('**/market/desk.js*',async route=>{await gate;await route.continue()})
  await p.goto(url)
  if(process.env.ROUTE_URL)await p.click('#openKite')
  await p.click('#startCEO')
  if(process.env.ROUTE_URL){
    await p.click('#readyRoute')
    for(const i of [1,2,2,1,1,1,1,1])await p.locator('#supply #actions button:nth-child('+i+')').press('Enter')
    for(let i=0;i<3;i++)await p.locator('#next button:first-child').press('Enter')
  }
  await p.click('#tryMarket')
  const frame=p.frameLocator('#marketDesk iframe')
  try{
    await frame.locator('#wait').waitFor({state:'attached'})
    for(const name of ['#wait','#sell','#chance']){
      assert.ok(await frame.locator(name).evaluate(el=>!!el.closest('[inert]')),name)
    }
  }finally{resume()}
  await frame.locator('#average:not(:empty)').waitFor()
  await frame.locator('#wait').press('Enter')
  assert.match(await frame.locator('#ledger').innerText(),/66,048/)
})
