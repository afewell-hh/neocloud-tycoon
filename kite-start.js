;(()=>{
  const get=id=>document.getElementById(id)
  const read=key=>{try{return localStorage.getItem('nct.studio.'+key)==='yes'}catch{get('storageNotice').hidden=false;return false}}
  const foundation=()=>read('practice.v1.connection')&&read('path.v1.handover')
  const reviewed=()=>foundation()&&read('practice.v1.shift')&&read('path.v1.kite')
  const intro=get('kitePitch').querySelector('h1')
  const story=get('kitePitch').querySelector('p')
  const original=[intro.innerHTML,story.innerHTML]
  const briefPanel=get('kiteBrief')
  const terms=briefPanel.querySelector('dl')
  const openingTerms=terms.innerHTML
  const description=briefPanel.querySelector('p')
  const ceoPlan=get('startCEO').querySelector('span')
  const originalPlan=ceoPlan.textContent
  const offer=description.textContent
  const question=briefPanel.querySelector('h2')
  const openingQuestion=question.textContent
  function receipt(){
    const button=get('openKite')
    get('storageNotice').hidden=true
    const mapped=read('practice.v1.connection')
    const takeover=mapped&&!read('path.v1.handover')
    const underway=foundation()
    const confirmed=reviewed()
    const awaiting=underway&&!confirmed&&read('practice.v1.shift')
    get('chooseRole').hidden=!confirmed
    get('offerNote').hidden=underway||takeover
    get('kitePitch').querySelector('.k-label').textContent=underway||takeover?
      'Northstar Compute · Engineering · Hall 01':'Northstar Compute · Your first customer'
    const saved=hasOrderSave()
    const returning=saved||!get('savedInvite').hidden
    const status=confirmed?'Training confirmed':awaiting?'Awaiting Kite':'Access pending'
    const hall=get('hallProgress')
    hall.hidden=!underway
    get('hallState').textContent=status
    get('hallResume').textContent=confirmed?'Return to operations →':awaiting?'Read Kite’s reply →':'Operate the fabric →'
    intro.innerHTML=original[0]
    story.innerHTML=original[1]
    if(takeover){
      intro.innerHTML='Map checked.<br><em>Take over Hall 01.</em>'
      story.textContent='You found the planned switch port. Review the installation handover from Professional Services before connecting Kite.'
    }else if(confirmed){
      intro.innerHTML='Kite is training.<br><em>What’s next?</em>'
      story.textContent='All 32 servers are reserved. Check a maintenance ticket for Kite or explore how Northstar could fund a second hall.'
    }else if(awaiting){
      intro.innerHTML='Access restored.<br><em>Did training resume?</em>'
      story.textContent='Your network tests passed after the move. Only Kite can confirm that the training job is running again.'
    }else if(underway){
      intro.innerHTML='Hall 01 installed.<br><em>Bring Kite online.</em>'
      story.textContent='Your crew handed over the servers. Connect Kite to its private network and check that other tenants stay out.'
    }
    get('kiteTitle').textContent=underway?'Kite Robotics · Your first deal':'Can you deliver 32 servers?'
    get('startEngineer').querySelector('small').textContent=underway?'Engineer · Continue learning':'Engineer · Guided learning'
    get('startCEO').querySelector('small').textContent=underway?'CEO · Start a separate run':'CEO · Business simulation'
    button.textContent=confirmed?'Hall 01 · Next move →':underway?'Review roles':takeover?'Continue the Kite deal →':'Review Kite’s offer →'
    get('engineeringAction').textContent=confirmed?'Return to operations →':
      awaiting?'Read Kite’s reply →':
      foundation()?'Operate the fabric →':takeover?'Take over Hall 01 →':'Check the installation →'
    get('startEngineer').querySelector('span').textContent=reviewed()?
      'Pick up your next task in Hall 01 or continue the topic you chose in Learn.':
      awaiting?'Only the customer can confirm that the training job is running again.':
      foundation()?'Your team installed 32 servers. Pick up the Hedgehog operations path and verify service for Kite.':
      takeover?'Your map lookup is saved. Review the installation handover and take responsibility for tenant access.':
      'Follow a GPU to the switch as Professional Services builds the hall. Then operate the Hedgehog fabric and connect Kite.'
    if(returning && !underway && !takeover){
      intro.textContent='Start another run'
      const keep=saved && !get('savedInvite').hidden?'ready-hall order and Lumen invitation stay':
        saved?'ready-hall order stays':'Lumen invitation stays'
      story.textContent='Try a new Kite deal or explore engineering. Your '+keep+' saved.'
      button.textContent='Review Kite’s offer →'
      get('kiteTitle').textContent='Kite Robotics · Your first deal'
    }
    if(saved)get('startCEO').querySelector('small').textContent='CEO · Check saved order'
    ceoPlan.textContent=saved?
      'Check your saved order or compare two ways to start a new run. Each run keeps its own cash.':
      underway?'Replay Northstar before Kite’s first order. Start with $25M and no servers. Your engineering progress stays saved.':originalPlan
    if(underway){
      const reply=confirmed?'Confirmed':status
      get('kiteTitle').textContent='Hall 01 · Engineering progress'
      description.textContent=confirmed?
        'Kite confirmed training resumed on all 32 servers. Your next job is to keep the service running.':
        awaiting?'You checked access after the move. Read Kite’s reply to find out if training resumed.':
        'The installation team handed over the servers. Connect Kite and verify service before asking for confirmation.'
      terms.innerHTML=`<div><dt>Installed</dt><dd>256 GPUs</dd></div><div><dt>B300 servers</dt><dd>32</dd></div><div><dt>Customer</dt><dd>Kite Robotics</dd></div><div><dt>Training</dt><dd>${reply}</dd></div>`
      question.textContent='Continue engineering or open a separate CEO run'
    }else{
      description.textContent=offer
      question.textContent=openingQuestion
      terms.innerHTML=openingTerms
      if(returning){
        const labels=terms.querySelectorAll('dt')
        labels[0].textContent='At founding'
        labels[1].textContent='Starting cash'
        labels[3].textContent='Opening rent'
      }
    }
  }
  function brief(show){
    get('kitePitch').hidden=show
    get('kiteBrief').hidden=!show
    if(show)get('returnCard').hidden=true
    else{invitation.home();receipt()}
    get(show?'kiteTitle':'openKite').focus({preventScroll:true})
    window.scrollTo(0,0)
  }
  get('openKite').onclick=()=>{
    if(reviewed())location.hash='growth'
    else brief(true)
  }
  get('chooseRole').onclick=()=>brief(true)
  get('backToHall').onclick=()=>brief(false)
  function growth(){
    const dialog=get('growth')
    if(location.hash!=='#growth'){
      if(dialog.open)dialog.close()
      return
    }
    if(document.querySelector('dialog[open]:not(#growth)'))return
    const box=get('growthBody')
    if(!reviewed()){
      box.innerHTML='<h2 id="growthTitle">Kite comes first.</h2><p>Review the installation handover and the operations shift before planning growth. Standalone study can count when you reach the matching step. This preview needs browser storage to remember your path.</p><a href="engineering/">Go to Kite’s engineering path →</a>'
    }else{
      const cost=lumen.size({credit:0,closing:0,floor:0},false,32,4,0).equipment
      const usd=c=>'$'+(c/100).toLocaleString('en-US')
      box.innerHTML=`<small>Northstar Compute · After handover</small>
        <h2 id="growthTitle">Kite has all 256 GPUs. What’s next?</h2>
        <p>All 32 servers are reserved. Keep the hall running or see whether you can afford eight more servers for Lumen Weather.</p>
        <button id="jumpLumen">Plan Hall 02 with sample funds ↓</button>
        <section class="hallTicket">
          <small>Hall 01 · Optional maintenance</small>
          <h3>Kite moved its image processing job</h3>
          <p>The ticket lists the old server. Find the new worker’s switch port and check whether Kite’s service replied after a link alert. This practice ticket starts over each time.</p>
          <a id="kiteMaintenance" href="engineering/trace/?case=3&from=growth">Review ticket →</a>
        </section>
        <section class="hallTicket">
          <small>CEO practice · Separate scenario</small>
          <h3>Can Northstar repay its loan on time?</h3>
          <p>A rental partner wants to pay five days after the loan is due. See what changing one payment date does to your cash.</p>
          <a id="repayment" href="principal/?from=kite">Compare loan payments →</a>
        </section>
        <h3 id="lumenPlan" tabindex="-1">A second hall for Lumen Weather</h3>
        <p>Eight more servers and a separate fabric cost ${usd(cost)} in the CEO scenario. Test how much Northstar would need to contribute before startup reserves and fees.</p>
        <label for="share">If financing were approved</label>
        <select id="share"><option value="0">0% · Self-funded</option><option value="60">60% financed</option><option value="80">80% financed</option></select>
        <div role="status" id="gap"></div>
        <p class="note">What-if only. No lender offer or purchase. A loan this size may fall below a lender’s minimum. Budget separately for repayments, installation and operating reserves.</p>
        <a href="growth/?from=kite">Can you fund eight servers by noon? →</a>
        <p class="note">Try a supplied CEO balance after Kite pays. Nothing carries over to your company.</p>
        <h3>Another route · Improve service for Kite</h3>
        <p>A managed service could raise revenue on existing hardware. First find out what Kite would pay, what software and support cost, and whether the contract allows it.</p>
        <a href="engineering/">Return to your engineering path →</a>`
      const forecast=()=>{
        const debt=cost*Number(get('share').value)/100
        get('gap').textContent='Northstar contributes '+usd(cost-debt)+' · Borrowed '+usd(debt)
      }
      get('jumpLumen').onclick=()=>{
        get('lumenPlan').focus({preventScroll:true})
        get('lumenPlan').scrollIntoView({block:'start'})
      }
      get('share').onchange=forecast
      forecast()
    }
    if(!dialog.open)dialog.showModal()
  }
  get('growth').onclose=()=>{
    // Back can queue a close event that arrives after Forward has reopened this dialog.
    if(!get('growth').open&&location.hash==='#growth')history.replaceState(null,'',location.pathname+location.search)
  }
  function sync(){
    if(!get('opening').hidden && get('kiteBrief').hidden)invitation.home(true)
    receipt()
    growth()
  }
  window.addEventListener('pageshow',sync)
  window.addEventListener('storage',sync)
  window.addEventListener('ready-order-changed',receipt)
  window.addEventListener('ceo-save-removed',receipt)
  window.addEventListener('hashchange',growth)
  sync()
  get('openKite').disabled=false
})()
