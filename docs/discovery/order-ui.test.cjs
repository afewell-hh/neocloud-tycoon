// Run against the assembled site at ROUTE_URL on localhost or HTTPS.
const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const url=process.env.ROUTE_URL
const key='neocloud-tycoon:ready-order'
let browser
before(async()=>{if(url)browser=await chromium.launch({executablePath:process.env.CHROME_BIN})})
after(async()=>browser?.close())

async function player(t,width=320){
  const ctx=await browser.newContext({viewport:{width,height:820}})
  const errors=[]
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
  ctx.setDefaultTimeout(4500)
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[])})
  return ctx.newPage()
}
const saved=p=>p.evaluate(k=>localStorage.getItem(k),key)
const click=(p,id)=>p.locator(id).press('Enter')
const fits=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
async function start(p){
  await p.goto(url)
  await click(p,'#openKite')
  await click(p,'#startCEO')
  await fits(p)
}
async function buy(p){
  await start(p)
  await click(p,'#readyRoute')
  await p.check('#saveOrder')
  await p.evaluate(()=>Math.random=()=>.1)
  await act(p,1)
  assert.equal(await saved(p),null)
}
async function act(p,n=1){
  await click(p,'#supply #actions button:nth-child('+n+')')
  await p.locator('#supply #actions button, #desk:visible').first().waitFor()
  await fits(p)
}
async function resume(p){
  await start(p)
  await p.evaluate(()=>Math.random=()=>{throw Error('New draw during replay')})
  await click(p,'#resumeOrder')
  await fits(p)
}

test('manual purchase, missing evidence and first receipt survive repeated reloads',{skip:!url},async t=>{
  const p=await player(t)
  await buy(p)
  await act(p)
  await act(p,2)
  const initial=JSON.parse(await saved(p))
  assert.deepEqual(initial,{edition:'ready-hall/1',id:initial.id,held:true,market:0,command:'spot',steps:[]})
  await resume(p)
  assert.match(await p.innerText('#supply #lead'),/Manual decision · \$19M spot/)
  await act(p)
  await act(p,2)
  await resume(p)
  assert.match(await p.innerText('#supply #title'),/missing/)
  for(const step of ['match','sign','report','close','paid']){
    await act(p)
    const raw=await saved(p)
    assert.equal(JSON.parse(raw).steps.at(-1),step)
    await resume(p)
    assert.equal(await saved(p),raw)
  }
  await resume(p)
  assert.equal(await p.innerText('#supply #cash'),'$6,448,874.02')
  assert.match(await p.innerText('#supply #serviceLedger'),/1,849.60/)
  await act(p)
  assert.match(await p.textContent('#record'),/You · Tenant checks/)
  assert.equal(await p.textContent('#position .bank'),'$6,448,874.02')
  assert.equal(await saved(p),null)
  assert.equal(await p.evaluate(()=>hasOrderSave()),false)
})

test('a competing purchase, collection or Hall 02 transition cannot replace the winner',{skip:!url},async t=>{
  const a=await player(t,1366),b=await a.context().newPage()
  await Promise.all([buy(a),buy(b)])
  async function compete(n){
    await Promise.all([act(a,n),act(b,n)])
    const stale=[]
    for(const p of [a,b]){
      if(await p.locator('#orderStatus').count() && /another tab/.test(await p.textContent('#orderStatus')))stale.push(p)
    }
    assert.equal(stale.length,1)
    return stale[0]===a?b:a
  }
  const p=await compete(2)
  await act(p,2)
  await resume(p)
  assert.match(await p.innerText('#supply #clock'),/Delegated/i)
  for(let i=0;i<3;i++)await act(p)
  await Promise.all([resume(a),resume(b)])
  await compete(1)
  assert.deepEqual(JSON.parse(await saved(p)).steps,['crew','sign','report','close','paid'])
  await Promise.all([resume(a),resume(b)])
  const winner=await compete(1)
  assert.match(await winner.textContent('#record'),/Field crew/)
  assert.equal(await winner.textContent('#position .bank'),'$6,448,874.02')
  assert.equal(await saved(p),null)
})

test('discard is scoped and stale tabs cannot revive a discarded order',{skip:!url},async t=>{
  const a=await player(t),b=await a.context().newPage()
  await buy(a)
  await act(a,2)
  const original=await saved(a)
  await b.goto(url)
  await b.evaluate(()=>localStorage.setItem('nct.studio.practice.v1.connection','yes'))
  await start(b)
  b.once('dialog',d=>d.dismiss())
  await click(b,'#discardOrder')
  assert.equal(await saved(b),original)
  b.once('dialog',d=>d.accept())
  await click(b,'#discardOrder')
  await b.waitForSelector('#discardOrder',{state:'detached'})
  assert.equal(await saved(b),null)
  await b.getByRole('button',{name:'Return to role selection'}).click()
  assert.doesNotMatch(await b.innerText('#startCEO'),/saved order/i)
  await click(b,'#backToHall')
  assert.doesNotMatch(await b.innerText('#kitePitch'),/ready.hall order/i)
  await buy(b)
  await act(b,2)
  const fresh=await saved(b)
  assert.notEqual(original,fresh)
  await act(a,2)
  assert.match(await a.textContent('#orderStatus'),/another tab/)
  assert.equal(await saved(a),fresh)
  await a.evaluate(k=>localStorage.setItem(k,'<img id="bad">'),key)
  await start(a)
  assert.equal(await a.evaluate(()=>hasOrderSave()),true)
  assert.equal(await a.locator('#resumeOrder,#bad').count(),0)
  a.once('dialog',d=>d.accept())
  await click(a,'#discardOrder')
  await a.waitForSelector('#discardOrder',{state:'detached'})
  assert.equal(await saved(a),null)
  assert.equal(await a.evaluate(()=>localStorage.getItem('nct.studio.practice.v1.connection')),'yes')
})

test('unavailable storage allows a fresh run and failed writes preserve the last decision',{skip:!url},async t=>{
  const p=await player(t)
  await buy(p)
  await act(p,2)
  const raw=await saved(p)
  await p.evaluate(()=>Storage.prototype.setItem=()=>{throw Error('quota')})
  await act(p,2)
  assert.match(await p.textContent('#orderStatus'),/Could not confirm/)
  assert.equal(await saved(p),raw)
  await resume(p)
  assert.match(await p.textContent('#supply #title'),/own 32/)
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}))
  await start(p)
  assert.equal(await p.evaluate(()=>hasOrderSave()),false)
  await click(p,'#readyRoute')
  assert.equal(await p.locator('#saveOrder').count(),0)
  assert.match(await p.textContent('#orderStatus'),/unavailable/)
  for(const n of [1,2,2,1,1,1,1,1])await act(p,n)
  assert.match(await p.textContent('#heading'),/second hall/)
})
