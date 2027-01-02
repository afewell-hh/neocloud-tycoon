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
    assert.equal(await p.getAttribute('#tryMove','href'),'?case=move')
    assert.equal(await p.isVisible('#tryMove'),true)
    await enter('#finish')
    await p.waitForURL(base+'engineering/study/')
    await enter('a[href="../attachment/"]')
    await p.waitForURL(base+'engineering/attachment/')
    assert.equal(await p.textContent('#count'),'0 of 5 attempted')
    assert.equal(await saved(),before)
  })
}

for(const width of [320,390,1366]){
  test('Kite · same Connection, separate requested subnet snapshots at '+width,{skip:!base},async t=>{
    const p=await browser.newPage({viewport:{width,height:780},reducedMotion:'reduce'})
    const errors=[]
    t.after(async()=>{await p.close();assert.deepEqual(errors,[])})
    p.on('pageerror',error=>errors.push(error.message))
    p.setDefaultTimeout(6500)
    const key=id=>p.locator(id).press('Enter')
    const cite=name=>p.locator('input[value="'+name+'"]').press('Space')
    const decide=id=>key('[data-action='+id+']')
    const read=async id=>{await key('[data-read='+id+']');await key('#run')}
    const saved=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
    const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    const reverse=width===1366
    await p.goto(base+'engineering/attachment/?case=move'+(reverse?'&first=2':''))
    await p.evaluate(()=>localStorage.setItem('company.cash','unchanged'))
    const initial=await saved()
    assert.match(await p.innerText('#moveIntro'),/server-17.*staging.*workers/s)
    await fits()
    await key('#beginMove')
    for(const index of [0,1]){
      const conflict=!!index===reverse
      const correct=conflict?'conflict':'test'
      assert.match(await p.innerText('#number'),new RegExp('Snapshot '+(index+1)+' of 2','i'))
      assert.equal(await p.locator('#rows input,input:checked,#snapshot:visible,#handoff:visible').count(),0)
      await p.fill('#command','kubectl get vpcattachment -n other -o yaml')
      await key('#command')
      assert.equal(await p.isVisible('#evidence'),false)
      assert.match(await p.innerText('#error'),/default namespace/)
      for(const id of ['context','vpc','connection','attachments'])await read(id)
      if(!index){
        assert.equal(await p.getAttribute(width<=420?'#compact':'#yaml','aria-pressed'),'true')
        assert.ok(await p.locator('#output').evaluate(el=>el.scrollHeight<=el.clientHeight+1 && el.scrollWidth<=el.clientWidth+1))
      }
      for(const mode of ['compact','yaml']){
        await key('#'+mode)
        const list=await p.innerText('#output')
        assert.match(list,/server-26--unbundled--leaf-04.*kite-practice\/workers/s)
        assert.match(list,new RegExp('server-17--unbundled--leaf-03.*kite-practice/'+(conflict?'staging':'workers'),'s'))
      }
      await key('#review')
      assert.equal(await p.locator('#rows input').first().inputValue(),index?'kite-slot-57':'kite-slot-41')
      await fits()
      for(const wrong of ['kite-slot-41','absent','unknown']){
        await cite(wrong)
        await decide(correct)
        assert.equal(await p.isVisible('#handoff'),false)
        assert.ok(await p.innerText('#hint'))
        assert.ok(await p.evaluate(()=>{
          const hint=document.querySelector('#hint')
          const rows=document.querySelector('#rows')
          return document.activeElement===hint && hint.getBoundingClientRect().top>=-1 &&
            rows.getBoundingClientRect().bottom<=innerHeight+1
        }))
      }
      await cite('kite-slot-57')
      if(!conflict){
        await decide(correct)
        assert.match(await p.innerText('#hint'),/Agent/)
      }
      await read('agent')
      assert.match(await p.innerText('#sample'),/12:07:00.*up.*up/s)
      for(const id of ['test','conflict','missing','retry','stale'].filter(id=>id!==correct)){
        await decide(id)
        assert.equal(await p.isVisible('#handoff'),false)
      }
      await decide(correct)
      assert.ok(await p.isVisible('#handoff'))
      const note=await p.innerText('#note')
      assert.match(note,conflict?/kite-slot-57.*staging.*workers.*configuration team/s:/kite-slot-57.*workers.*no staging.*test team/s)
      assert.match(note,/isolation remain unverified/)
      assert.equal(await p.isVisible('#serviceTest'),!conflict)
      assert.equal(await p.isVisible('#tryMove'),false)
      await fits()
      assert.equal(await saved(),initial)
      if(!index)await key('#next')
    }
    await key('#finish')
    await p.waitForURL(base+'engineering/study/')
    assert.equal(await saved(),initial)
  })
}
