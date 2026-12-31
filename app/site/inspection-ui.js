;(()=>{
  const dialog=document.getElementById('inspection')
  const {plan,inspect}=Inspection
  const choices={
    test:'Release the slot for path tests',
    wait:'Hold the slot and recheck at +20',
    escalate:'Hold and open a fault ticket',
    refresh:'Hold and request fresh evidence'
  }
  const reasons={
    test:'All 16 expected sessions are established. Use the reserved slot to test actual traffic. Routing alone cannot prove isolation, training speed or failover.',
    wait:'The peer may still be starting. Keep the first report and notify the crew. Recheck before declaring a persistent fault.',
    escalate:'The deadline has arrived with a session still down. Send both reports and the endpoint pair to network operations. The cause is still unknown.',
    refresh:'The report cannot establish current readiness. Ask for a complete, current inspection of this fabric revision before spending the test slot.'
  }
  function open(campaign=false,provideShift=simulatedShift){
    let index=0,step=0,selected='',done=false
    dialog.innerHTML='<div class="shiftHead"><small>Northstar Compute · Shift rehearsal</small><button id="leaveShift"></button></div><div class="shiftBody"></div>'
    const body=dialog.querySelector('.shiftBody')
    const leave=dialog.querySelector('#leaveShift')
    leave.textContent=campaign?'Return to quote':'Exit to game'
    leave.onclick=()=>dialog.close()
    let frames=provideShift(plan,index)
    function paint(){
      const {now,report}=frames[step]
      const result=inspect(plan,now,report)
      const first=inspect(plan,frames[0].now,frames[0].report)
      const previous=first.down[0]
      const matrix=plane=>`<div class="plane"><strong>Plane ${plane}</strong><small>Spine 1</small><small>Spine 2</small>
        ${[1,2,3,4].map(leaf=>`<span>Leaf ${leaf}</span>`+[1,2].map(spine=>{
          const peer=plane+' · L'+leaf+' ↔ S'+spine
          const up=report.sessions.find(s=>s.peer===peer)?.state==='established'
          const label=up?'Up':'Down'
          return `<button class="${up?'up':'down'}" aria-label="${peer} · ${label}" data-peer="${peer}" aria-pressed="${peer===selected}" ${step?'disabled':''}>${up?'✓':'×'} ${label}</button>`
        }).join('')).join('')}</div>`
      body.innerHTML=`<h2 id="shiftTitle" tabindex="-1">${done?'Shift handoff':step?'Can the crew start path tests?':'The console is up. Is the fabric ready?'}</h2>
        <p>Northstar rents GPU clusters. Kite Robotics needs 256 B300 GPUs. Your crew has one test slot before sign-off. Missing a month of service puts $1,350,208 in gross rent at risk.</p>
        <p class="shiftPrompt">${done?'':step?'Compare report time and session state against the crew’s deadline.':'Select the down session in the grid, then choose what to tell the crew.'}</p>
        <div class="shiftGrid"><div>
        <div class="shiftStamp"><small>${report.source} · ${plan.fabric} / ${plan.revision}</small><b>Clock +${now} min</b></div>
        <p>Report +${report.minute} min · Expires +${report.expires} min · Console online</p>
        <div class="planes">${matrix('A')}${matrix('B')}</div>
        <p>Each cell shows one modeled BGP routing session between a leaf and a spine. Up means the switches established a session. Traffic still needs testing.</p>
        </div><section>
        <small>Drill 0${index+1} / 03 · ${done?'Decision logged':step?'02 / Recheck':'01 / Inspect'}</small>
        ${step?`<p class="shiftLog">+6 min · ${previous} down. Crew notified. Slot held.</p>`:''}
        ${done?`<h3>${choices[result.action]}</h3><p>${reasons[result.action]}</p>
          <p>Send the +${report.minute} min report with the +6 min finding. Kite still needs separate test results and a signature. No change to cash or service dates.</p>
          <button class="primary" id="anotherShift">${index===2?'Replay first drill':'Try a different report'} →</button>`:
          `<h3>${step?'Choose the next action':'Select the down session'}</h3>
          <p>Northstar’s rule requires all 16 sessions up on a current report. Allow 20 minutes from boot for startup. Open a fault ticket if a peer is still down then.</p>
          <p class="shiftPick">${step?'':selected||'Choose a cell in the grid, then decide.'}</p>
          <div class="shiftChoices">${Object.entries(choices).map(([key,label])=>`<button data-call="${key}">${label}</button>`).join('')}</div>`}
        <p class="shiftFeedback" role="status"></p></section></div>
        <p class="note">Fictional timing and evidence · Practice only · No order, billing or certification</p>`
      const feedback=body.querySelector('.shiftFeedback')
      body.querySelectorAll('[data-peer]').forEach(b=>b.onclick=()=>{
        selected=b.dataset.peer
        body.querySelectorAll('[data-peer]').forEach(cell=>cell.setAttribute('aria-pressed',String(cell===b)))
        body.querySelector('.shiftPick').textContent='Selected · '+selected
        feedback.textContent=''
      })
      body.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>{
        if(!step && selected!==previous) feedback.textContent='Identify the down session first. Read the plane, leaf row and spine column.'
        else if(b.dataset.call!==result.action) {
          const risk=b.dataset.call==='test'?'A premature release risks wasting the crew’s test slot. ':
            result.action==='test'?'Holding a ready fabric could lose the slot. ':'Keep the slot on hold. '
          feedback.textContent=risk+reasons[result.action]+' Try again.'
        }
        else {
          if(step) done=true
          else step=1
          return paint()
        }
        feedback.scrollIntoView({block:'nearest'})
      })
      if(done) body.querySelector('#anotherShift').onclick=()=>{
        index=(index+1)%3
        frames=provideShift(plan,index)
        step=0
        selected=''
        done=false
        paint()
      }
      dialog.scrollTop=0
      body.querySelector('h2').focus({preventScroll:true})
    }
    dialog.showModal()
    paint()
  }
  document.getElementById('tryInspection').onclick=()=>open()
  document.getElementById('task').addEventListener('click',e=>{
    if(e.target.id==='inspectQuote') open(true)
  })
  function shortcut(){
    if(location.hash==='#inspect' && !document.getElementById('opening').hidden && !document.querySelector('dialog[open]')) open()
  }
  dialog.onclose=()=>{
    if(location.hash==='#inspect') history.replaceState(null,'',location.pathname+location.search)
  }
  window.addEventListener('hashchange',shortcut)
  shortcut()
})()
