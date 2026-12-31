// This later shift exists only for the life of this page.
;(()=>{
  const id=name=>document.getElementById(name)
  const panel=id('operations')
  const names=['uncertain','exposed','clear']
  const reports={
    uncertain:['Recheck · 2 hours','Server-09 got no reply to R42. The denial belongs to R41. Operations will repeat the check and match the new request.'],
    exposed:['Support repair · 4 hours','Server-09 still reached Lark’s catalog on R42. Support must remove access and verify the fix.'],
    clear:['Confirm now · 0 hours','The denial matches server-09’s R42 request. The new worker reached the catalog. This access check passes.']
  }
  let s=poolShift.start(names[0])
  const index=()=>names.indexOf(s.kind)
  function title(){
    return s.held?'Server-09 · 8 GPUs held':s.free?'Server-09 · 8 GPUs free':'Server-09 · 8 GPUs reserved'
  }
  function summary(){
    id('poolStatus').textContent=title()
    id('poolHint').textContent=s.held?'Check former tenant access · $40 per hour at stake':
      s.free?'Cleared · Compare two offers':'$'+s.gross+' booked · $0 collected'
  }
  function schedule(){
    const flex=s.stage==='flex'
    const hours=flex?6:6-s.elapsed
    const rate=flex?32:40
    const blocks=Array.from({length:s.elapsed+hours},(_,i)=>
      '<i class="'+(i<s.elapsed?'lost':s.held?'pending':'open')+'">'+(i<s.elapsed?'Held':'$'+rate)+'</i>').join('')
    return `<div class="op-window">
      <div class="op-line"><strong>${flex?'Flexible booking':'Fixed deadline · Hour 6'}</strong>
      <span>Hour ${s.elapsed} · ${s.held?'Potential if cleared now':s.free?'Offer':'Booked'} $${hours*rate}</span></div>
      <div class="op-hours" aria-hidden="true">${blocks}</div>
      <p>${flex?'6 hours from clearance at $4 per GPU-hour.':'8 GPUs × $5 per GPU-hour × '+hours+' h left.'}
        ${s.elapsed?'The '+s.elapsed+' h hold cut $'+(40*s.elapsed)+' from the fixed offer.':'Each hour held cuts $40 from this offer.'}</p>
      </div>`
  }
  function actions(){
    if(s.stage==='hold')return `
      <h3>Can the old worker still reach Lark’s catalog?</h3>
      <p>Only server-17 should get through. Choose who checks. Both routes take the same simulated time.</p>
      <div class="op-pair">
        <button id="opTeam">CEO · Ask operations<span>Get the team’s report</span></button>
        <button id="opRead">Engineer · Inspect results<span>Read YAML and request records</span></button>
      </div><div id="opEvidence" tabindex="-1"></div>`
    if(s.stage==='report'){
      const [label,why]=reports[s.kind]
      const projection=poolShift.step(s,'signoff')
      return `<small>Report filed · Still held</small><h3>${label}</h3><p>${why}</p>
        <p>Operations will verify both workers and complete routine reuse checks. Expected deadline offer after signoff · $${projection.offer}.</p>
        <button id="opSign">${projection.elapsed?'Advance '+projection.elapsed+' hours to signoff':'Get team signoff now'} →</button>`
    }
    if(s.stage==='ready')return `<small>Operations signed off · Hour ${s.elapsed}</small>
      <h3 id="opDecision" tabindex="-1">Which booking is worth more?</h3>
      <p>${s.elapsed?'After '+s.elapsed+' hours, the':'The'} team confirmed a matching denial for the old worker, a successful check for the new one and all other reuse checks. You can accept one offer.</p>
      <p>One buyer leaves at hour 6. A second pays less per hour but takes six full hours from now. Assume no other demand through hour 10 and ignore costs.</p>
      <div class="op-pair">
        <button id="opFixed">Keep the deadline<span>$5 per GPU-hour · ${6-s.elapsed} h</span></button>
        <button id="opFlex">Take the flexible job<span>$4 per GPU-hour · 6 h</span></button>
      </div>`
    const other=s.stage==='offer'?s.flex:s.offer
    return `<small>One booking · Service starts at hour ${s.elapsed}</small>
      <h3>$${s.gross} booked · $${Math.abs(s.gross-other)} ${s.gross>other?'more':'less'} than the alternative</h3>
      <p>The deadline offer pays $${s.offer} for ${6-s.elapsed} hours. The flexible job pays $192 for six hours. ${s.elapsed?'The delay made the lower rate worth more.':'With six hours left, the higher rate wins.'}</p>
      <p>These are gross contract amounts. Service and payment come later. Nothing has accrued or reached the bank.</p>
      <button id="opAgain">${index()===2?'All three complete · Replay':'Try another report →'}</button>`
  }
  function draw(){
    summary()
    id('opContent').innerHTML=`
      <small>Later shift · Case ${index()+1} of 3 · Simulated</small>
      <h2 id="poolTitle" tabindex="-1">${title()}</h2>
      <p>Lark moved to server-17. A buyer wants the old worker for up to six hours. This practice fleet is separate from Kite.</p>
      <div class="op-stats">
        <div><small>Held GPUs</small><b>${s.held} / 8</b></div>
        <div><small>Booked</small><b>$${s.gross}</b></div>
        <div><small>Collected</small><b>$0</b></div>
      </div>
      ${schedule()}
      <div class="op-action">${actions()}</div>
      <p class="op-note">Fictional terms · Only actions advance time. Your bank is unchanged. Close to keep this shift on this page. Reload to reset.</p>`
    const current=s
    function step(action){
      if(s!==current)return
      s=poolShift.step(s,action)
      draw()
    }
    if(s.stage==='hold'){
      id('opTeam').onclick=()=>step('check')
      id('opRead').onclick=()=>{
        const host=id('opEvidence')
        if(!window.WorkerEvidence){
          host.textContent='The practice records did not load. Try the team report.'
        }else{
          id('opRead').disabled=true
          window.WorkerEvidence.render(host,s.kind,kind=>{
            if(kind===s.kind)step('check')
          })
        }
        host.focus()
        host.scrollIntoView({block:'start'})
      }
    }else if(s.stage==='report')id('opSign').onclick=()=>step('signoff')
    else if(s.stage==='ready'){
      id('opFixed').onclick=()=>step('offer')
      id('opFlex').onclick=()=>step('flex')
    }else id('opAgain').onclick=()=>{
      s=poolShift.start(names[(index()+1)%names.length])
      draw()
    }
    if(panel.open){
      const heading=id('opDecision')||id('poolTitle')
      heading.focus({preventScroll:true})
      panel.scrollTop=0
    }
  }
  function show(){
    if(!panel.open)panel.showModal()
    panel.scrollTop=0
  }
  id('poolOpen').onclick=show
  id('poolHome').onclick=e=>{e.preventDefault();show()}
  draw()
  function shortcut(){
    if(location.hash==='#operations'&&!document.querySelector('dialog[open]'))show()
  }
  window.addEventListener('hashchange',shortcut)
  shortcut()
})()
