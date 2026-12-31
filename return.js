// Local, unranked invitation. Store choices only. Replay against this edition's rules.
const invitation=(()=>{
  const key='neocloud-tycoon:lumen:1'
  const hour=3600000
  const rate=184960 // cents per hour for all 32 servers
  function check(ok){if(!ok)throw Error('Invalid invitation')}
  function encode(f,full,at){
    const common={edition:1,at,full,design,crew}
    const d=f.delivery
    return JSON.stringify(d
      ? {...common,route:'ready',held:!!d.fee,price:d.equipment/100,slot:!!f.credit}
      : {...common,route:'custom',month:f.month,offer:f.offer.key,delay:f.paidIn-f.month,
         fixed:f.before,floor:f.floor,borrow:f.finance.draw>0})
  }
  function decode(raw){
    check(typeof raw==='string' && raw.length<=600)
    const s=JSON.parse(raw)
    check(s?.edition===1 && Number.isSafeInteger(s.at) && s.at>0 && s.at<=8640000000000000 &&
      typeof s.full==='boolean')
    let f,b
    if(s.route==='ready'){
      const {market,strike,choose,result,books}=hallRules
      const heldPrice=s.price===strike
      const order=result(choose(s.held),heldPrice?0:market.indexOf(s.price),heldPrice?'exercise':'spot')
      check(s.design===(heldPrice?'Ready · Held supplier':'Ready · Spot supplier'))
      check(['Field crew','You · Tenant checks'].includes(s.crew))
      const operator=s.crew==='Field crew'?'crew':'read'
      const decision=hallDecision({order,book:books(order,'paid'),operator},s.slot)
      f=decision.forecast
      b=decision.books
    }else{
      check(s.route==='custom' && ['You · 512 legs','Crew · 512 legs'].includes(s.design) &&
        ['Field crew','You'].includes(s.crew) && [0,1,2].includes(s.delay) &&
        typeof s.fixed==='boolean' && typeof s.borrow==='boolean' && capitalStudy.floors.includes(s.floor))
      f=capitalStudy.forecast(figures,s.month,s.offer,['same','next','extended'][s.delay],
        s.fixed?'fixed':'linked',s.floor,s.borrow)
      b=capitalStudy.position(f,2)
    }
    check(!f.shortfall && b.collected>0 && !lumen.screen(f,s.full).length)
    return {s,f,b,nodes:lumen.terms(s.full).nodes}
  }

  // Absolute elapsed time. Never feed this estimate into a decision, invoice or balance.
  function estimate(at,now,included){
    const limit=730*hour
    const elapsed=Math.max(0,Math.min(now-at,limit-included*hour))
    const extra=Math.round(elapsed*rate/hour)
    return {extra,total:included*rate+extra,ms:elapsed+included*hour,
      capped:elapsed+included*hour===limit,early:now<at}
  }
  function resume({s,f,b,nodes}){
    lead='CEO'
    design=s.design
    crew=s.crew
    recordReceipt(f,b,false)
    const included=f.delivery?1:0
    const e=estimate(s.at,Date.now(),included)
    scene('Plan','Northstar Compute · Saved invitation','Kite is running. Lumen is waiting.',`
      <p>All 256 GPUs in Hall 01 serve Kite. Lumen Weather invited you to plan a separate ${nodes}-server ${s.full?'fleet':'pilot'}. You still have one signed customer.</p>
      <div class="task">${line('Bank at save · unchanged',dollars(f.closing))}
        ${line('Protected cash',dollars(f.floor))}${line('Available above floor',dollars(f.closing-f.floor))}
        ${line('Hall 02 supplier credit',dollars(f.credit))}${line('Kite still owes',dollars(b.outstanding))}</div>
      <div class="serviceWindow">
        <div class="tag">Since saving · Gross service estimate</div>
        <strong class="growth" id="extraService">${dollars(e.extra)}</strong>
        <p>${e.early?'Your clock is earlier than the save. Elapsed service is paused.':e.capped?'Estimate capped at one selling month.':'Assuming uninterrupted service at $1,849.60 per hour.'} No new cash or invoices.</p>
        <progress aria-label="Estimated service within 730 hours" max="${730*hour}" value="${e.ms}"></progress>
        ${included?line('First hour already on record',dollars(f.delivery.unbilled)):''}
        ${line('Estimated gross this window',dollars(e.total))}
        <p>One real hour counts as one service hour, up to 730 hours${included?' including the first hour':' after saving'}. This snapshot uses your device clock when you return. Expenses, deadlines and funding stay at the invitation.</p>
      </div>
      <h3>Can Northstar afford Hall 02?</h3>
      <p>Try a financing plan. Only your saved bank balance and supplier credit carry into the calculation. Drafts reset when you leave.</p>`)
    draftBoard(nodes,'Invited to plan')
    action('Plan Hall 02 →',()=>planLumen(f,s.full),true)
    marketPreview()
    action('Return home',()=>location.reload())
  }
  const read=()=>localStorage.getItem(key)
  // Only an explicit delete can free a slot. Coordinate two open tabs on the same origin.
  async function write(expected,next){
    return navigator.locks.request(key,()=>{
      if(read()!==expected)return false
      if(next===null)localStorage.removeItem(key)
      else localStorage.setItem(key,next)
      return read()===next
    })
  }
  function offer(f,b,full){
    const box=document.createElement('div')
    box.className='saveInvite'
    box.innerHTML=`<div class="tag">Pick up here later</div>
      <p>Keep this invitation and Kite’s receipt in this browser. Planning drafts stay in this tab. You can delete the save on the homepage.</p>
      <button id="saveInvite">Save invitation on this device</button>
      <p role="status"></p>`
    el('task').append(box)
    marketPreview()
    const button=box.querySelector('button')
    const status=box.querySelector('[role=status]')
    button.onclick=async()=>{
      button.disabled=true
      status.textContent='Saving… Keep this tab open until you see confirmation.'
      try{
        const raw=encode(f,full,Date.now())
        const restored=decode(raw)
        for(const field of ['closing','credit','floor','paidIn','month'])check(restored.f[field]===f[field])
        check(restored.b.collected===b.collected && restored.b.outstanding===b.outstanding)
        if(await write(null,raw)){
          status.textContent='Saved. Return to the homepage to continue Northstar.'
          button.textContent='Invitation saved'
          return
        }
        status.textContent='A save already exists. Keep playing here or delete the earlier invitation on the homepage in another tab first.'
      }catch{
        status.textContent='Could not save in this browser. You can keep playing in this tab.'
      }
      button.disabled=false
    }
  }
  function home(){
    const card=el('returnCard')
    let raw
    try{raw=read()}catch{return}
    card.hidden=raw===null
    if(card.hidden)return
    card.innerHTML='<div class="tag">Saved on this device · CEO</div><h2></h2><p></p><div class="actions"></div><p role="status"></p>'
    const status=card.querySelector('[role=status]')
    const actions=card.querySelector('.actions')
    const changed='This save changed in another tab. Reload to see the current invitation.'
    const unavailable='Storage unavailable. You can still start a new run.'
    try{
      const data=decode(raw)
      card.querySelector('h2').textContent='Northstar Compute · '+dollars(data.f.closing)+' in the bank'
      card.querySelector('p').textContent='256 GPUs serving Kite · Lumen Weather · '+data.nodes+'-server invitation · '+new Date(data.s.at).toLocaleString()
      actions.innerHTML='<button id="resumeInvite">Continue Northstar →</button>'
      el('resumeInvite').onclick=()=>{
        try{if(read()!==raw){status.textContent=changed;return}}catch{status.textContent=unavailable;return}
        resume(data)
      }
    }catch{
      card.querySelector('h2').textContent='This saved invitation could not be read.'
      card.querySelector('p').textContent='You can still start a new company below.'
    }
    const remove=document.createElement('button')
    remove.textContent='Delete save'
    actions.append(remove)
    remove.onclick=async()=>{
      if(!confirm('Delete this saved Northstar invitation? Engineering practice will stay on this device.'))return
      try{
        if(!await write(raw,null)){status.textContent=changed;return}
        card.replaceChildren()
        card.hidden=true
        el('startCEO').focus()
      }catch{status.textContent=unavailable}
    }
  }
  return {offer,home,estimate,decode}
})()
