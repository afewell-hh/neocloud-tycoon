const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const base=process.env.ROUTE_URL
let browser
before(async()=>{if(base)browser=await require('playwright-core').chromium.launch({executablePath:process.env.CHROME_BIN})})
after(async()=>browser?.close())
for(const width of [320,390,1366]){
 test('Kite · reconcile the actual request before sending a technician at '+width,{skip:!base},async t=>{
  const p=await browser.newPage({viewport:{width,height:840},reducedMotion:'reduce'})
  const errors=[]
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4000)
  const press=s=>p.locator(s).press('Enter')
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const saved=()=>p.evaluate(()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]))
  await p.goto(base+'practice.html')
  await p.evaluate(()=>localStorage.setItem('panel-test','keep'))
  const before=await saved()
  await press('a[href="engineering/panel/"]')
  await p.waitForURL(base+'engineering/panel/')
  const decide=id=>press('[data-call="'+id+'"]')
  for(const [i,answer] of ['sample','gap','failure','access'].entries()){
   assert.ok(await p.isDisabled('#port'))
   assert.equal(await p.isVisible('#panelRead'),false)
   await fits()
   await press('#inspect')
   await fits()
   if(i<2){
    assert.ok(await p.isVisible('#mismatch'))
    await press('#compare')
    await decide(answer)
    assert.ok(await p.isVisible('#hint'))
    assert.equal(await p.isVisible('#report'),false)
    await press('#correct')
    assert.equal(await p.getAttribute(':focus','id'),i===0?'port':'window')
    if(i===0)await p.selectOption('#port','E1/5')
    else await p.selectOption('#window','ticket')
    assert.equal(await p.isVisible('#panelRead'),false)
    assert.equal(await p.isVisible('#direct'),false)
    await press('#inspect')
    assert.equal(await p.isVisible('#mismatch'),false)
   }
   if(i===1){
    await press('#compare')
    await press('#control')
    assert.match(await p.innerText('#neighbor'),/42%/)
   }
   if(i===2){
    await press('#details summary')
    assert.match(await p.innerText('#expr'),/unknown/i)
   }
   if(i===3){
    assert.match(await p.innerText('#panelRead'),/permission|access/i)
    assert.match(await p.innerText('[data-call="sample"]'),/Both reads/)
   }
   await press('#compare')
   await fits()
   await decide('dispatch')
   assert.equal(await p.isVisible('#report'),false)
   await decide(answer)
   assert.match(await p.innerText('#report'),/unverified/)
   await fits()
   if(i<3)await press('#next')
  }
  assert.ok(await p.isVisible('#finish'))
  await press('#reset')
  assert.equal(await p.isVisible('#report'),false)
  assert.ok(await p.evaluate(()=>document.activeElement.tagName==='H1' && document.activeElement.getBoundingClientRect().bottom<innerHeight))
  assert.equal(await saved(),before)
  await p.goto(base+'engineering/study/')
  await press('a[href="../panel/"]')
  await p.waitForURL(base+'engineering/panel/')
  assert.equal(await saved(),before)
 })
}
