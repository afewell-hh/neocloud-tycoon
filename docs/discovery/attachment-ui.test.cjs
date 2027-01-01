const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const base=process.env.ROUTE_URL
let browser
before(async()=>{if(base)browser=await require('playwright-core').chromium.launch({executablePath:process.env.CHROME_BIN})})
after(async()=>browser?.close())
for(const width of [320,390,1366]){
  test('Kite · distinguish missing, stale, usable and incomplete reads at '+width,{skip:!base},async t=>{
    const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
    const errors=[]
    t.after(async()=>{await p.close();assert.deepEqual(errors,[])})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(7000)
    const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    const enter=selector=>p.locator(selector).press('Enter')
    const submit=async command=>{await p.fill('#command',command);await enter('#command')}
    const saved=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
    const decide=value=>enter('[data-action="'+value+'"]')
    const read=async id=>{
      await enter('[data-read="'+id+'"]')
      assert.equal(await p.isVisible('#record'),false)
      await enter('#run')
      assert.equal(await p.isVisible('#record'),true)
      assert.ok((await p.innerText('#target')).includes(await p.innerText('#host')))
      await fits()
    }
    await p.goto(base+'practice.html')
    await p.evaluate(()=>localStorage.setItem('practice-test','leave this intact'))
    const before=await saved()
    await enter('a[href="engineering/attachment/"]')
    await p.waitForURL(base+'engineering/attachment/')
    await fits()
    assert(await p.locator('[data-read]').evaluateAll(nodes=>nodes.length===5&&nodes.every(n=>n.getBoundingClientRect().height>=44)))
    await submit('kubectl get vpcattachment -n other -o yaml')
    assert.equal(await p.isVisible('#record'),false)
    assert.match(await p.innerText('#error'),/namespace|scope/)
    const steps=['missing','stale','test','retry']
    for(const [i,answer] of steps.entries()){
      assert.equal(await p.isVisible('#handoff'),false)
      assert.equal(await p.textContent('#count'),'0 of 5 attempted')
      await decide(answer)
      assert.equal(await p.isVisible('#handoff'),false)
      assert.ok(await p.innerText('#hint'))
      await submit('  kubectl    config current-context  ')
      assert.match(await p.innerText('#record'),/hall-01/)
      if(i>0)assert.equal(await p.getAttribute('#compact','aria-pressed'),'true')
      await enter('#again')
      assert.equal(await p.getAttribute(':focus','data-read'),'context')
      await read('attachments')
      await enter('#compact')
      await fits()
      await enter('#yaml')
      if(i!==3){
        await read('connection')
        await read('vpc')
        if(i!==0){
          await read('agent')
          assert.match(await p.innerText('#record'),/lastHeartbeat/)
        }
      }
      await decide(steps[(i+1)%4])
      assert.equal(await p.isVisible('#handoff'),false)
      await decide(answer)
      assert.equal(await p.isVisible('#handoff'),true)
      await fits()
      if(answer==='test')assert.equal(await p.isVisible('#serviceTest'),true)
      else assert.equal(await p.isVisible('#serviceTest'),false)
      if(i<3){await enter('#compact');await enter('#next')}
    }
    assert.equal(await saved(),before)
    await enter('#finish')
    await p.waitForURL(base+'engineering/study/')
    await enter('a[href="../attachment/"]')
    await p.waitForURL(base+'engineering/attachment/')
    assert.equal(await p.textContent('#count'),'0 of 5 attempted')
    assert.equal(await saved(),before)
  })
}
