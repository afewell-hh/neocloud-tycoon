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
    const offset=selector=>p.locator(selector).evaluate(node=>node.getBoundingClientRect().top)
    let menuTop,actionOffset
    const read=async id=>{
      await enter('[data-read="'+id+'"]')
      assert.equal(await p.isVisible('#record'),false)
      await enter('#run')
      assert.equal(await p.isVisible('#record'),true)
      if(width<=390){
        const top=await offset('#menu')
        menuTop??=top
        assert.ok(top>=0 && Math.abs(top-menuTop)<2,'Keep lookup controls visible at a fixed position across reads')
      }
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
    const cite=id=>p.locator('input[name=cite][value="'+id+'"]').press('Space')
    const steps=['missing','stale','test','retry']
    for(const [i,answer] of steps.entries()){
      assert.equal(await p.isVisible('#handoff'),false)
      assert.equal(await p.textContent('#count'),'0 of 5 attempted')
      assert.equal(await p.locator('#evidence:visible,#snapshot:visible,#rows input,input:checked').count(),0)
      assert.equal(await p.textContent('#sample'),'')
      assert.equal(await p.innerText('#requestedName'),await p.innerText('#connection'))
      await decide(answer)
      assert.equal(await p.isVisible('#handoff'),false)
      assert.ok(await p.innerText('#hint'))
      await submit('  kubectl    config current-context  ')
      assert.match(await p.innerText('#record'),/hall-01/)
      if(i>0)assert.equal(await p.getAttribute('#compact','aria-pressed'),'true')
      await enter('#again')
      assert.equal(await p.getAttribute(':focus','data-read'),'context')
      assert.equal(await p.isVisible('#evidence'),false)
      await read('attachments')
      await enter('#review')
      assert.equal(await p.getAttribute(':focus','id'),'reviewTitle')
      assert.equal(await p.locator('#rows input').count(),i===3?0:2)
      assert.equal(await p.isVisible('#snapshot'),false)
      assert.ok(await p.locator('#rows label').evaluateAll(labels=>labels.every(label=>{
        const [name,connection,subnet]=label.querySelectorAll('b,code')
        const box=el=>el.getBoundingClientRect()
        return box(label).height>=44 && box(connection).top>=box(name).bottom &&
          box(subnet).top>=box(connection).bottom && label.scrollWidth<=label.clientWidth
      })), 'An attachment needs its own touch target and separate name, Connection and subnet lines')
      await enter('#lookups')
      assert.equal(await p.getAttribute(':focus','data-read'),'context')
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
      if(i===1||i===2)assert.ok((await p.innerText('#sample')).includes(i===1?'12:06:59':'12:07:00'))
      if(width<=390 && i<3){
        const relative=await offset('.options')-await offset('#reviewTitle')
        actionOffset??=relative
        assert.ok(Math.abs(relative-actionOffset)<2,'A switch reading should not displace the action buttons')
      }
      await decide(answer)
      assert.equal(await p.isVisible('#handoff'),false)
      assert.match(await p.innerText('#hint'),/evidence/)
      await cite(['kite-worker','kite-worker','kite-worker-26','absent'][i])
      if(width<=390 && i<3){
        const relative=await offset('.options')-await offset('#reviewTitle')
        actionOffset??=relative
        assert.ok(Math.abs(relative-actionOffset)<2,'A switch reading should not displace the action buttons')
      }
      await decide(answer)
      assert.equal(await p.isVisible('#handoff'),false)
      assert.match(await p.innerText('#hint'),i===3?/timed out/:/Connection/)
      const id=['absent','kite-worker-26','kite-worker','unknown'][i]
      await cite(id)
      await enter('#compact')
      await enter('#yaml')
      assert.equal(await p.locator('input:checked').inputValue(),id)
      await decide(steps[(i+1)%4])
      assert.equal(await p.isVisible('#handoff'),false)
      await decide(answer)
      assert.equal(await p.isVisible('#handoff'),true)
      await fits()
      assert.match(await p.innerText('#note'),[/configuration team/,/Attachment kite-worker-26 .*12:06:59/,/Attachment kite-worker .*12:07:00/,/unknown/][i])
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
