// Optional development check. Requires playwright-core with a compatible Chromium browser.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {chromium}=require('playwright-core')
test('Founder and engineer see one outcome for each plan and schedule',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined})
  t.after(()=>browser.close())
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(process.env.PREVIEW_URL||pathToFileURL(path.join(__dirname,'site/index.html')).href)
  const act=async (...actions)=>{
    for(const a of actions) {
      await page.locator(a==='reset'?'#reset':'[data-action="'+a+'"]').evaluate(el=>el.click(),null,{timeout:2000})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow after '+a)
    }
  }
  const cash=()=>page.locator('.hud strong').first().innerText()
  const text=()=>page.locator('section').innerText()
  const shots=process.env.SHOTS
  const save=async name=>{if(shots)await page.screenshot({path:path.join(shots,name+'.png'),fullPage:true})}
  for(const width of [320,390,1280]){
    await page.setViewportSize({width,height:844})
    await act('reset')
    if(width===390)await save('opening')
    assert.equal(await cash(),'$25,000,000')
    await act('offer','decline','counter','offer','plan','book','priority','decline')
    assert.equal(await cash(),'$25,000,000')
    for (const [k,delta] of [['sx',0],['ib',10725000],['oc',69120000]]){
      for(const timing of ['priority','standard','slip']){
        let delegated
        for(const engineer of [false,true]){
          const capture=width===390&&k==='sx'&&timing==='priority'&&!engineer
          const quick=timing==='priority',fee=timing==='standard'?0:25000000
          const display=v=>((v+delta)/100).toLocaleString('en-US',{style:'currency',currency:'USD'}).replace(/\.00$/,'')
          await act('reset','offer','plan','pick-'+k,'book',fee?'priority':'standard')
          if(capture)await save('order')
          assert.equal(await cash(),'$25,000,000')
          await act('order')
          assert.equal(await cash(),display(304800000-fee))
          await act('work')
          if(timing==='slip')await act('slip')
          if(capture)await save('blocker')
          const before=display((quick?229409873:191714810)-fee)
          assert.equal(await cash(),before)
          if(engineer){
            await act('predict','guessB')
            assert.match(await text(),/no path/)
          }
          await act('report')
          assert.match(await text(),/100 . 100 . 100%/)
          await act('signed')
          assert.equal(await cash(),before)
          await act('invoice')
          const final=(quick?324298720:286603656)-fee
          assert.equal(await cash(),display(final-135020800))
          await act('paid')
          if(capture)await save('receipt')
          assert.equal(await cash(),display(final))
          assert.equal(await page.locator('[data-action="paid"]').count(),0)
          if(!engineer)delegated=await text()
          else assert.equal(await text(),delegated)
          await act('next')
          if(capture)await save('decision')
          await act(engineer?'seek':'stay')
          assert.equal(await cash(),display(final))
          await act('restart')
        }
      }
    }
  }
  assert.deepEqual(errors,[])
})
