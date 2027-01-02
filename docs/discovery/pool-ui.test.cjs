const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const home=process.env.ROUTE_URL||pathToFileURL(require('./pool-build.cjs')()+'/index.html').href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROME_BIN})})
after(async()=>{await browser?.close()})
async function player(t,width,link=''){
  const p=await browser.newPage({viewport:{width,height:840},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])})
  p.setDefaultTimeout(5500)
  await p.goto(new URL(link,home).href)
  return p
}
async function fit(p){
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 &&
    ['operations','opContent'].every(id=>{
      const n=document.getElementById(id)
      return n.scrollWidth<=n.clientWidth+1
    })))
}
for(const width of [320,390,1366]){
  for(const role of ['team','engineer'])test(role+' · actual decisions across three cases '+width,async t=>{
    const p=await player(t,width,role==='team'?'#operations':'turnover/engineer/index.html')
    const press=s=>p.locator(s).press('Enter')
    if(role==='engineer')await press('a[href*="#operations"]')
    await p.waitForSelector('#operations[open]')
    const text=()=>p.innerText('#opContent')
    for(const [choice,value] of [[1,160],[2,80],[3,240]]){
      await fit(p)
      assert.match(await text(),/8 GPUs held/)
      assert.equal(await p.locator('#opFixed').count(),0)
      if(role==='engineer'){
        await press('#opRead')
        await fit(p)
        await press('.we-choice:nth-child('+(choice%3+1)+')')
        assert.match(await p.innerText('.we-feedback'),/Try again/)
        assert.equal(await p.locator('#opSign').count(),0)
        await press('.we-choice:nth-child('+choice+')')
      }else await press('#opTeam')
      assert.match(await text(),/Still held/i)
      await fit(p)
      assert.equal(await p.locator('#opFixed').count(),0)
      assert.ok((await text()).includes('after signoff · $'+value))
      assert.match(await p.innerText('#opSign'),new RegExp(['','2 hours','4 hours','now'][choice]))
      await press('#opSign')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'opDecision')
      assert.match(await text(),/8 GPUs free/)
      assert.ok((await p.innerText('.op-window')).includes('$'+value))
      await fit(p)
      await press(value>192?'#opFixed':'#opFlex')
      assert.match(await text(),/8 GPUs reserved/)
      assert.ok((await text()).includes('$'+Math.max(value,192)+' booked'))
      assert.equal(await p.innerText('.op-stats div:last-child b'),'$0')
      assert.equal(await p.locator('#opFlex').count(),0)
      await fit(p)
      if(choice===3)assert.match(await text(),/All three complete/)
      await press('#opAgain')
    }
    assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0])
  })
}
for(const width of [320,1366])test('company card, Lumen isolation and reset '+width,async t=>{
  const p=await player(t,width)
  await p.evaluate(()=>Math.random=()=>.1)
  const press=s=>p.locator(s).press('Enter')
  if(process.env.ROUTE_URL)await press('#openKite')
  await press('#startCEO')
  assert.ok(await p.isHidden('#poolCard'))
  await press('#readyRoute')
  for(const i of [1,2,2,1,1,1,1,1])await press('#supply #actions button:nth-child('+i+')')
  for(let i=0;i<3;i++)await press('#next button:first-child')
  await press('#saveInvite')
  await p.waitForSelector('.saveInvite :text("Saved.")')
  const facts=()=>p.evaluate(()=>[localStorage.getItem('neocloud-tycoon:lumen:1'),...['fleet','record','position','receiptFacts'].map(id=>document.getElementById(id).textContent)])
  const saved=await facts()
  assert.ok(saved[0])
  async function open(){
    if(!await p.isVisible('#poolOpen'))await press('#companyBoard summary')
    await press('#poolOpen')
  }
  await open()
  await press('#opTeam')
  await p.keyboard.press('Escape')
  await open()
  await press('#opSign')
  await press('#opFixed')
  await press('#poolClose')
  assert.match(await p.innerText('#poolCard'),/\$160 booked/)
  assert.deepEqual(await facts(),saved)
  await p.reload()
  await press('#resumeInvite')
  await open()
  assert.match(await p.innerText('#poolTitle'),/held/)
  assert.deepEqual(await facts(),saved)
})
test('home and Lark desk open the same board',async t=>{
  const p=await player(t,390)
  if(process.env.ROUTE_URL)await p.click('#galleryLink')
  await p.click('#poolHome')
  await p.click('#poolClose')
  if(process.env.ROUTE_URL)await p.click('#galleryLink')
  await p.click('a[href="turnover/index.html"]')
  await p.click('a[href*="#operations"]')
  await p.waitForSelector('#opTeam')
  assert.match(await p.innerText('#poolTitle'),/held/)
})
test('returning from the leasing desk cannot lose an early CEO click',async t=>{
  const p=await player(t,320,'market/index.html')
  let resume
  const gate=new Promise(resolve=>{resume=resolve})
  await p.route('**/campaign.js*',async route=>{await gate;await route.continue()})
  const homeward=p.click('#exit')
  try{
    await p.waitForSelector('#startCEO',{state:'attached'})
    assert.ok(await p.isDisabled('#startCEO'))
  }finally{resume();await homeward}
  if(process.env.ROUTE_URL){
    await p.click('#openKite')
    await p.click('#startCEO')
    await p.waitForSelector('#readyRoute')
    assert.equal(await p.locator('#tryMarket').count(),0)
    return
  }
  await p.click('#startCEO')
  await p.waitForSelector('#task a[href*="turnover"]')
})
