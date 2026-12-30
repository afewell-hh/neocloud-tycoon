const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const url=pathToFileURL(path.resolve(__dirname,'reconnect.html')).href

for(const width of [320,390,1280]) test('offline comparison at '+width,async t=>{
  const b=await chromium.launch({executablePath:process.env.CHROME_BIN})
  const p=await b.newPage({offline:true,viewport:{width,height:width===1280?900:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith('file:')) errors.push(r.url())})
  p.setDefaultTimeout(3000)
  t.after(async()=>{await b.close();assert.deepEqual(errors,[])})
  async function check(){
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  async function go(selector){
    const previous=p.url()
    await p.locator(selector).press('Enter')
    await p.waitForFunction(old=>location.href!==old,previous)
    await p.waitForSelector('nav [aria-current=step][href="'+new URL(p.url()).hash+'"]')
    await check()
  }
  async function shot(name){
    if(process.env.RECONNECT_SHOTS && width!==320){
      await p.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)})
      await p.screenshot({path:path.join(process.env.RECONNECT_SHOTS,width+'-'+name+'.png'),fullPage:true})
    }
  }
  await p.goto(url+'#close')
  const read=()=>p.innerText('article')
  assert.match(await read(),/Kite owes \$1,350,193\.55/)
  assert.match(await read(),/−\$401,319\.53/)
  assert.match(await read(),/opening cash/)
  await check()
  await shot('close')
  assert.equal(await p.isVisible('#events'),false)
  await p.locator('summary').press('Enter')
  assert.match(await p.innerText('#events'),/Host 17.*\$57\.80.*\$14\.45/)
  await check()
  await p.keyboard.press('Escape')
  assert.equal(await p.isVisible('#events'),false)
  assert.ok(await p.locator('summary').evaluate(el=>document.activeElement===el))
  await go('[href="#paid"]')
  const paid=await read()
  assert.match(paid,/since M3 closed is \+\$1,350,193\.55/)
  assert.match(paid,/\+\$948,874\.02/)
  assert.match(paid,/Kite still owes\s*\$0\.00/)
  assert.match(paid,/\$1,849\.60 earned/)
  await shot('paid')
  await go('[href="#pending"]')
  assert.match(await read(),/since M3 closed is \$0\.00/)
  assert.match(await read(),/Kite still owes\s*\$1,350,193\.55/)
  assert.match(await read(),/−\$401,319\.53/)
  assert.match(await read(),/\$1,849\.60 earned/)
  await go('[href="#paid"]')
  await p.reload()
  await p.evaluate(()=>window.dispatchEvent(new Event('northstar:practice-complete')))
  assert.equal(await read(),paid)
})
