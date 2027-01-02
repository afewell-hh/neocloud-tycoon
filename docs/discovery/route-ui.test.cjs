const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const base=process.env.ROUTE_URL||pathToFileURL(path.join(require('./route-build.cjs')(),'index.html')).href

for(const width of [320,390,1366]) test('from role choice through the second pitch at '+width,async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
  t.after(()=>browser.close())
  const p=await browser.newPage({viewport:{width,height:820}})
  p.setDefaultTimeout(3500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const fits=async()=>{
    assert.deepEqual(errors,[])
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),
      'Overflow on '+(await p.title())+' '+(await p.locator('h2:visible').allTextContents()).join('/'))
  }
  const press=async selector=>{await p.locator(selector).press('Enter');await fits()}
  const desk=n=>press('#next button:nth-child('+n+')')
  const hall=n=>press('#supply #actions button:nth-child('+n+')')
  const start=async random=>{
    await p.goto(base)
    await p.evaluate(r=>Math.random=()=>r,random)
    if(process.env.ROUTE_URL)await press('#openKite')
    await press('#startCEO')
    await press('#readyRoute')
  }
  for(const reserveSlot of [false,true]){
    await start(reserveSlot ? 0.1 : 0.99)
    await hall(1)
    assert.match(await p.innerText('#supply #actions'),/Advance to tomorrow/)
    await hall(2)
    await hall(reserveSlot?1:2)
    if(reserveSlot){
      await hall(2)
      assert.match(await p.innerText('#supply #meter'),/0 \/ 32 EARNING/)
      await hall(1)
    }
    await hall(1)
    await hall(1)
    await hall(1)
    assert.match(await p.innerText('#supply #serviceLedger'),/1,350,193.55/)
    assert.equal(await p.locator('#supply #actions button').count(),1)
    await hall(1)
    assert.match(await p.innerText('#supply #body'),/Above the \$1M cash floor/)
    assert.ok((await p.innerText('#supply #body')).includes(reserveSlot?'$5,448,874.02':'$4,448,874.02'))
    await hall(1)
    assert.match(await p.textContent('#record'),/1,350,193.55/)
    assert.equal(await p.textContent('#position .bank'),reserveSlot?'$6,448,874.02':'$5,448,874.02')
    const click=await p.locator('#next button').nth(reserveSlot?0:1).elementHandle()
    await click.evaluate(b=>{b.click();b.click()})
    const bank=reserveSlot?'$4,048,874.02':'$5,448,874.02'
    assert.equal(await p.textContent('#position .bank'),bank)
    await desk(2)
    assert.equal(await p.locator('#next button',{hasText:'Pitch 32 nodes'}).count(),Number(reserveSlot))
    assert.match(await p.textContent('#receiptFacts'),/1,849.60/)
    assert.equal(await p.locator('.nodeMap .installed').count(),32)
    assert.match(await p.textContent('#fleet'),/GPUs committed256/)
    await press('#next button:last-child')
    assert.equal(await p.textContent('#position .bank'),bank)
    await desk(2)
    await desk(1)
    await desk(1)
    assert.match(await p.innerText('#heading'),reserveSlot?/32 nodes/:/8 nodes/)
    assert.equal(await p.textContent('#position .bank'),bank)
    assert.ok((await p.textContent('#funding')).includes(bank))
    if(reserveSlot){
      await p.locator('#links').selectOption('16')
      await p.locator('#cages').selectOption('64')
      assert.match(await p.textContent('#proposal'),/Needed incl. floor/)
      const required=await p.locator('#assessment .row strong').first().innerText()
      assert.ok((await p.textContent('#proposal')).includes(required))
      await fits()
    }
  }
  await start(.99)
  await hall(2)
  await hall(2)
  assert.match(await p.innerText('#supply #title'),/elsewhere/)
  assert.doesNotMatch(await p.innerText('#supply #actions'),/Lumen|Hall 02/)
  await start(.4)
  await hall(3)
  await press('#customRoute')
  assert.match(await p.innerText('#heading'),/first contract/)
  for(const i of [1,1,2,1,1,1])await desk(i)
  await press('[data-fund="wait"]')
  await press('#settleKite')
  await press('#finishChapter')
  assert.match(await p.innerText('#heading'),/first rent/)
  await desk(2)
  assert.match(await p.innerText('#heading'),/Lumen/)
  await p.goto(base)
  assert.equal(await p.getAttribute('#startEngineer','href'),'engineering/')
  await p.goto(base.split('#')[0]+'#launch')
  assert.ok(await p.locator('#launchWindow').isVisible())
  await fits()
})

for (const width of [320,390,1366]) test('A break on the cable check returns to the handover at '+width,{skip:!process.env.ROUTE_URL},async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
  t.after(()=>browser.close())
  const p=await browser.newPage({viewport:{width,height:780}})
  p.setDefaultTimeout(6000)
  const order=()=>p.getByRole('button',{name:'10 Work order'}).press('Enter')
  const enter=sel=>p.locator(sel).press('Enter')
  const within=async sel=>p.waitForFunction(s=>{
    const el=document.querySelector(s)
    if(!el)return false
    const rect=el.getBoundingClientRect()
    return document.activeElement===el && rect.height>0 && rect.top>=-1 && rect.bottom<=innerHeight+1
  },sel)
  await p.goto(base+'engineering/connection/')
  await order()
  await p.reload()
  assert.ok(await p.isVisible('#job'))
  assert.equal(await p.isVisible('#priorLookup'),false)
  if(width===1366){
    await enter('#offline summary')
    await p.selectOption('#serverFilter','compute-021')
    await p.focus('#serverFilter')
    for(let i=0;i<13;i++)await p.keyboard.press('Tab')
    for(let i=0;i<11;i++){
      await p.keyboard.press('Shift+Tab')
      assert.ok(await p.evaluate(()=>document.activeElement.matches('#offline tbody button') &&
        document.activeElement.getBoundingClientRect().top>=document.querySelector('#offline th').getBoundingClientRect().bottom))
    }
  }
  await p.fill('#sw','scaleout-plane-b-leaf-03')
  await p.fill('#port','E1/21/2')
  await enter('#job button[type=submit]')
  await within('#complete a[data-return]')
  await p.reload()
  await within('#priorLookup a')
  assert.match(await p.innerText('#priorLookup'),/installation handover/)
  await p.getByRole('button',{name:'01 Topology'}).press('Enter')
  await p.reload()
  assert.ok(await p.isVisible('#atlas'))
  await order()
  await enter('#priorLookup a')
  await p.waitForURL(base+'engineering/')
  await enter('[data-decision=handover]')
  assert.match(await p.innerText('[data-step=shift] a'),/shift briefing/i)
  await enter('[data-step=shift] a')
  await p.waitForURL(base+'engineering/shift/')
  const action=p.locator('#job .go').first()
  await action.waitFor()
  assert.match(await action.innerText(),/Inspect server 17/)
  assert.match(await p.innerText('#job'),/frontend-leaf-01.*host-17-front.*0\.96\.0/s)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await action.press('Enter')
  await p.getByRole('button',{name:'Run kubectl get switches'}).waitFor()
  assert.equal(await p.innerText('#rate'),'$0.00')
})

for(const width of [320,390,1366])test('Kite · planned port, reported link and tenant tests at '+width,{skip:!process.env.ROUTE_URL},async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
  t.after(()=>browser.close())
  const p=await browser.newPage({viewport:{width,height:780},reducedMotion:'reduce'})
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const enter=sel=>p.locator(sel).press('Enter')
  const read=()=>enter('#task button[onclick="run()"]')
  const next=()=>enter('#result .go')
  const locked=async()=>{
    assert.equal(await p.locator('#result .go:visible').count(),0)
    assert.equal(await p.innerText('#rate'),'$0.00')
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  }
  await p.goto(base+'engineering/shift/')
  await enter('#job .go')
  await read();await next()
  await read()
  assert.ok(await p.isVisible('#result pre'))
  assert.match(await p.textContent('#result pre'),/spec:\n  unbundled:\n    link:\n      server:\n        port: server-17\/enp2s1\n      switch:\n        port: frontend-leaf-01\/E1\/23/)
  const indent=await p.locator('#result pre span').evaluate(el=>el.getBoundingClientRect().left-el.parentElement.getBoundingClientRect().left)
  assert.ok(indent>50,'Wrapped switch endpoint stays under its YAML key')
  await locked()
  const check=async value=>{await p.fill('#plannedPort',value);await enter('#plannedPort')}
  for(const value of ['enp2s1','E1/17','E1/18','17','frontend-leaf-02/E1/23']){
    await check(value);await locked()
    assert.ok(await p.innerText('#portHint'))
  }
  await check(' e1/23 ')
  assert.ok(await p.isVisible('#result .go'))
  await p.fill('#plannedPort','E1/18');await locked()
  await p.reload();await read();await locked()
  await check('frontend-leaf-01/E1/23');await next()
  await read()
  assert.match(await p.innerText('#result'),/frontend-leaf-01/)
  await next()
  await read();await locked()
  await enter('[data-port="E1/18"]');await locked()
  assert.match(await p.innerText('#portHint'),/different|another|neighbor/i)
  await enter('[data-port="E1/23"]')
  await enter('[data-finding=ready]');await locked()
  await enter('[data-finding=link]')
  assert.match(await p.innerText('#result'),/isolation/)
  await enter('[data-port="E1/17"]');await locked()
  assert.equal(await p.locator('[data-finding]:visible').count(),0)
  await p.reload()
  await read();await locked()
  await enter('[data-port="E1/23"]');await enter('[data-finding=link]');await next()
  await read();await next()
  assert.match(await p.innerText('#job'),/Give Kite a private network/)
  assert.equal(await p.innerText('#rate'),'$0.00')
  assert.equal(await p.locator('[data-practice=shift]:visible').count(),0)
  const provision=async()=>{
    await enter('#job .go')
    assert.match(await p.innerText('#legend'),/0 attached/)
    assert.equal(await p.locator('#hall path').count(),0)
    const draft=async(connection,subnet)=>{
      await p.selectOption('#draftConnection',connection)
      await p.selectOption('#draftSubnet',subnet)
      assert.ok((await p.textContent('#proposal')).includes('connection: '+connection+'\n  subnet: '+subnet))
      await enter('#checkDraft')
      await locked()
    }
    await draft('host-17-front','kite/staging')
    assert.match(await p.innerText('#draftHint'),/subnet/i)
    await draft('host-23-front','kite/training')
    assert.match(await p.innerText('#draftHint'),/23/)
    assert.equal(await p.locator('#applyOrder').count(),0)
    await draft('host-17-front','kite/training')
    assert.ok(await p.isVisible('#applyOrder'))
    await p.selectOption('#draftConnection','host-23-front')
    assert.equal(await p.locator('#applyOrder').count(),0)
    await p.reload()
    assert.equal(await p.inputValue('#draftConnection'),'host-23-front')
    assert.equal(await p.inputValue('#draftSubnet'),'kite/training')
    assert.match(await p.innerText('#legend'),/0 attached/)
    assert.equal(await p.locator('#applyOrder').count(),0)
    await draft('host-17-front','kite/training')
    await enter('#applyOrder')
    assert.match(await p.innerText('#legend'),/32 attached.*tests pending/i)
    assert.equal(await p.locator('#hall path').count(),8)
    await locked()
    await enter('#job .go')
    assert.match(await p.innerText('#legend'),/awaiting Kite/)
    await locked()
    assert.equal(await p.locator('[data-practice=shift]:visible').count(),0)
  }
  await provision()
  // A mid-shift save from before the second cable plan keeps its original endpoint.
  // Leave the shift first so its pagehide checkpoint cannot overwrite the fixture.
  await p.goto(base+'engineering/')
  await p.evaluate(()=>{
    const key='nct.engineering.shift.v1'
    const save=JSON.parse(localStorage.getItem(key))
    delete save.tourPlan
    localStorage.setItem(key,JSON.stringify({...save,step:1,view:1}))
  })
  await p.goto(base+'engineering/shift/');await read()
  assert.match(await p.textContent('#result pre'),/frontend-leaf-01\/E1\/17/)
  await check('E1/23');await locked()
  await check('E1/17');await next()
  await read();await next();await read()
  await enter('[data-port="E1/23"]');await locked()
  await enter('[data-port="E1/17"]');await enter('[data-finding=link]');await next()
  await read()
  assert.match(await p.innerText('#result'),/frontend-leaf-01 \/ E1\/17/)
  await next()
  await provision()
  await enter('#job .go')
  assert.equal(await p.innerText('#rate'),'$1,849.60')
  assert.deepEqual(errors,[])
})

// Return to the month already in progress without replaying the earlier switch tour.
for(const width of [320,1366])for(const end of ['retest','skip','relief','late','expired']){
 test('Kite · shift close · '+end+' at '+width,{skip:!process.env.ROUTE_URL},async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width,height:780},reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  const now=Date.UTC(2026,11,28),hour=3600000
  const click=name=>page.getByRole('button',{name}).press('Enter')
  const body=()=>page.innerText('body')
  await page.clock.setFixedTime(new Date(now))
  await page.goto(base+'engineering/')
  const incident=end==='expired'||end==='relief'
  await page.evaluate(save=>localStorage.setItem('nct.engineering.shift.v1',JSON.stringify(save)),{
   step:incident?7:6,view:4,tourPlan:2,started:now,jump:hour*({expired:731,relief:2,late:729}[end]||0),
   down:incident?hour:null,fix:null,last:0,day:31,extra:null,history:[],lastDrill:-1
  })
  await page.goto(base+'engineering/shift/')
  const completed=end==='retest'||end==='relief'
  if(completed){
   if(end==='relief'){
    assert.match(await page.innerText('#task h2'),/replay/i)
    assert.match(await page.innerText('#task p'),/relief crew restored/i)
    await click('Just refresh the dashboard')
    assert.doesNotMatch(await page.innerText('#note'),/still cannot reach/)
    await click('Review the attachment fix')
    assert.match(await page.innerText('#task h2'),/replay/i)
   }else{
    await click('Take the next shift')
    await click('Update the attachment')
   }
   await click('Retest access')
   assert.match(await body(),/Shift practiced/)
   await click('Settle at month end')
  }else if(end!=='expired'){
   if(end==='late'){
    assert.doesNotMatch(await body(),/Jump ahead one selling hour|Take the next shift/)
    assert.match(await body(),/final hour/i)
   }
   if(end==='late')assert.doesNotMatch(await body(),/Skip the move/)
   await click(end==='late'?'Settle at month end':'Skip the move')
   assert.match(await page.innerText('dialog'),/no practice mark/i)
   await click(end==='late'?'Collect the invoice':'Skip and collect')
  }
  for(const reload of [false,true]){
   if(reload)await page.reload()
   await page.getByRole('heading',{name:'First rent collected'}).waitFor()
   const text=await body()
   assert.match(await page.innerText('#task p:first-of-type'),completed?/Shift practiced/:/no practice mark/)
   assert.doesNotMatch(await page.innerText('#legend'),/32 serving/)
   await click('Explain earnings')
   assert.ok(await page.getByRole('button',{name:'Back to settlement'}).isVisible())
   await page.keyboard.press('Escape')
   assert.doesNotMatch(text,/take the server move|one task remains|Jump ahead one selling hour/i)
   if(completed){
    assert.match(text,/Shift practiced/)
    assert.doesNotMatch(text,/no practice mark|Restart to practice|path has no saved mark/)
   }else{
    assert.match(text,/no practice mark/)
    assert.match(text,/Restart to practice/)
    if(end==='expired')assert.match(text,/relief crew restored/i)
   }
   assert.equal(await page.innerText('#cash'),incident?'$1,350,150.20':'$1,350,208.00')
   assert.equal(await page.locator('#job a[href="../"]').count(),1)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  }
 })
}

for(const fault of ['expired button','failed mark'])test('Kite · shift close · '+fault,{skip:!process.env.ROUTE_URL},async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
 t.after(()=>browser.close())
 const p=await browser.newPage({viewport:{width:390,height:780}})
 const now=Date.UTC(2026,11,28),hour=3600000
 await p.clock.setFixedTime(new Date(now))
 await p.goto(base+'engineering/')
 await p.evaluate(save=>localStorage.setItem('nct.engineering.shift.v1',JSON.stringify(save)),
  {step:8,view:4,tourPlan:2,started:now,jump:hour,down:hour,fix:null,last:0,day:0,extra:null,history:[],lastDrill:-1})
 await p.goto(base+'engineering/shift/')
 await p.getByRole('button',{name:'Retest access'}).waitFor()
 // Force the decision and time change into one browser task, before the next tick.
 await p.evaluate(({fault,closed})=>{
  if(fault==='expired button')Date.now=()=>closed
  else{
   const write=Storage.prototype.setItem
   Storage.prototype.setItem=function(key,v){
    if(key.startsWith('nct.studio.practice.')&&key.endsWith('.shift'))throw new Error('storage full')
    write.call(this,key,v)
   }
  }
  document.querySelector('#job .go').click()
 },{fault,closed:now+731*hour})
 if(fault==='expired button'){
  assert.match(await p.innerText('#job'),/no practice mark/)
  assert.equal(await p.locator('[data-practice=shift]:visible').count(),0)
 }else{
  await p.getByRole('button',{name:'Settle at month end'}).click()
  for(const reload of [false,true]){
   if(reload)await p.reload()
   assert.match(await p.innerText('#job'),/path has no saved mark/)
   assert.doesNotMatch(await p.innerText('#job'),/without repeating/)
  }
 }
})

test('Kite · shift close dismisses an unpaid prompt when the month ends',{skip:!process.env.ROUTE_URL},async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
 t.after(()=>browser.close())
 const p=await browser.newPage({viewport:{width:390,height:780}})
 const now=Date.UTC(2026,11,28),hour=3600000
 await p.clock.setFixedTime(new Date(now))
 await p.goto(base+'engineering/')
 await p.evaluate(save=>localStorage.setItem('nct.engineering.shift.v1',JSON.stringify(save)),
  {step:6,view:4,tourPlan:2,started:now,jump:729*hour,down:null,fix:null,last:0,day:31,extra:null,history:[],lastDrill:-1})
 await p.goto(base+'engineering/shift/')
 await p.getByRole('button',{name:'Settle at month end'}).click()
 assert.ok(await p.getByRole('dialog').isVisible())
 await p.clock.setFixedTime(new Date(now+hour))
 await p.getByRole('heading',{name:'First rent collected'}).waitFor()
 assert.equal(await p.getByRole('dialog').count(),0)
 assert.equal(await p.innerText('#cash'),'$1,350,208.00')
})
