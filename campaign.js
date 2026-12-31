// One unranked run. Only the signed service month crosses into the capital forecast.
const chapters=['Bid','Design','Deploy','Accept','Grow']
const expansion=['Pitch','Plan','Runway']
const openingGoal=el('companyGoal').textContent
const dollars=cents=>'$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const line=(label,value)=>`<div class="row"><span>${label}</span><strong>${value}</strong></div>`
let lead,design,crew,receipt,settlement,declined=false
el('companyBoard').open=!matchMedia('(max-width:760px)').matches
function trail(stage) {
  const hall=typeof stage==='string'
  const steps=hall?expansion:chapters
  const index=hall?expansion.indexOf(stage):stage
  const closed=hall && stage==='Closed'
  el('chapter').textContent=hall?'Chapter 02 / Hall 02 · Optional':'Chapter 01 / First rent'
  el('companyGoal').textContent=hall?'Keep Kite running. Check whether a second fleet can reach its first payment without breaking your cash floor. Lumen has no signed contract.':openingGoal
  el('kiteReceipt').hidden=!hall
  el('trail').hidden=closed
  el('trail').classList.toggle('expansion',hall)
  el('trail').setAttribute('aria-label',hall?'Hall 02 planning progress':'First rent progress')
  el('trail').innerHTML=closed?'':steps.map((name,i)=>
    `<li ${i===index?'aria-current="step"':i<index?'class="past"':''}><b>${i<index?'✓':'0'+(i+1)}</b>${name}</li>`).join('')
}
function refreshBoard(field=false){
  const m=settlement ? settlement.month : rehearsal && lab.service(rehearsal)
  el('boardAlert').textContent=''
  companyBoard({run:rehearsal,start:m,settlement,declined,field})
  el('record').innerHTML=line('Starting role',lead)+line('Design',design||'Pending')+
    line('Deployment',crew||'Pending')+line('Service',m?'M'+m:rehearsal?.signature?'Expired':'Unconfirmed')+
    line('Rent collected',dollars(receipt?.collected??settlement?.delivery?.collected??0))
}
function scene(index,role,title,content) {
  trail(index)
  el('opening').hidden=true
  el('commission').hidden=true
  el('desk').hidden=false
  el('heading').textContent=title
  el('role').textContent=role
  el('task').innerHTML=content
  if(el('readyRoute'))marketPreview()
  el('next').replaceChildren()
  el('message').textContent=''
  refreshBoard()
  el('heading').focus({preventScroll:true})
  window.scrollTo(0,0)
}
function stop(title,copy,index) {
  scene(index,'End of rehearsal',title,copy)
  action('Start a new run',()=>location.reload(),true)
}
function decline() {
  declined=true
  stop('You kept the hall open.', '<p>You declined Kite before committing. Northstar retains $25 million and has no contracted rent. Look for another customer or revisit the offer in a new run.</p>',0)
}
function bid() {
  lead='CEO'
  scene(0,lead+' · Kite request for proposals','Is the first contract worth pursuing?',`
    <p>Kite wants exclusive use of 256 GPUs through month 36. Every month lost before service costs a selling month. The supplier sent a generic parts list.</p>
    <div class="task">${line('Starting equity','$25,000,000')}${line('OCP equipment estimate','$21,260,800')}${line('Cash left before deployment','$3,739,200')}${line('First full month of service','$1,350,208 gross')}</div>
    <p>First, verify the design and request a matched quote. Kite pays only after qualification, acceptance and delivery.</p>`)
  bidDesk.mount(el('task'))
  el('task').insertAdjacentHTML('beforeend','<button id="playWindow"><small>CEO practice · 2 minutes</small>Would you pay $750,000 to launch early? →</button>')
  el('playWindow').onclick=launchWindow.open
  action('Request a quote with the crew’s plan →',()=>quote(false),true)
  action('Take the technical review yourself',designStep)
  action('Decline the bid',decline)
}
function designStep() {
  scene(1,'Deployment engineer · '+(step+1)+' of 4',titles[step],'')
  ;[size,repair,supply,boot][step]()
}
function designChanged(count) {
  completed=count
  el('message').textContent=''
}
function advance() {
  completed=++step
  if(step===4) quote(true)
  else designStep()
}
function quote(personal) {
  if(personal && (completed!==4 || audit(rows))) return
  design=personal?'You · 512 legs':'Crew · 512 legs'
  scene(1,'CEO · Quote review','Who will commission Hall 01?',`
    <p>${personal?'You checked the cut sheet and selected a first boot.':'Your crew checked 512 server legs across two Ethernet planes and selected a first boot.'} Neither proves the installed cluster works.</p>
    <div class="task"><small>Fictional supplier response</small>
    <h3>32 eight-GPU B300 servers · $21,260,800</h3>
    <p>Assume the supplier confirms the server build, compatible 400G media and delivery at the original OCP allowance. Use the starter rack plan. No live order is placed.</p></div>
    <p>Continue to a simulated installation. Both paths require the same evidence. Delegation changes who checks the work, with no assumed time or cost advantage.</p><button id="inspectQuote">Rehearse the fabric inspection · Optional ↗</button>`)
  action('Delegate to the field crew →',()=>deploy(false),true)
  action('Commission the cluster yourself',()=>deploy(true))
  action('Decline before ordering',decline)
}
function deploy(personal) {
  crew=personal?'You':'Field crew'
  rehearsal=lab.begin(lab.sampleLayout(),'',true)
  if(personal) return field()
  // The crew follows the same base-plan checks. It cannot clear the failed workload.
  const s=rehearsal
  s.selected=lab.differences(s)
  lab.run(s,0)
  lab.run(s,1,{mode:'2x400G',target:s.expected[s.indices[1]]})
  lab.run(s,2,{node:2,network:'provisioning'})
  lab.run(s,3,{node:5,action:'isolate'})
  delegatedReview()
}
function field() {
  el('desk').hidden=true
  el('commission').hidden=false
  paintLab({progress:()=>{
    trail(2)
    refreshBoard(true)
  },brief:brief})
}
function delegatedReview() {
  const s=rehearsal
  const w=s.tested.windows
  scene(2,'CEO · Crew report','Can the crew hand this to Kite?',`
    <p>The crew corrected two cables, verified the wiring intent, booted node 002 and serviced node 005. All 256 GPUs now appear. Access passed all four checks.</p>
    <div class="task"><small>Training · After recovery with one uplink down</small>
    <h3>${w.reduce((a,b)=>a+b)/3}% average</h3>
    ${w.map((v,i)=>line('Minute '+(i+1),v+'%')).join('')}</div>
    <p>Kite requires at least 100% in every minute. No rent has been collected.</p>`)
  action('Send the report to Kite',()=>{
    lab.run(s,4,'qualify')
    if(s.stage===5) brief()
    else explain(s.issue)
  },!!s.attempts)
  if(!s.attempts) action('Investigate and repeat the full test',()=>{
    lab.run(s,4,'retest')
    delegatedReview()
  })
  action('Hold for review',brief)
}
function brief() {
  const s=rehearsal
  if(s.stage!==5 || lab.evaluate(s)) {
    scene(2,'CEO · Delivery on hold','No service commitment yet',`<p>${s.stage===4?lab.evaluate(s)||'Review the passing rerun before release.':'Pending work · '+lab.names[s.stage]} No signature or rent is available.</p>`)
    action('Resume deployment →',crew==='You'?field:delegatedReview,true)
    action('End with a hold',()=>stop('Delivery remains on hold','<p>No service date or rent. Installation costs are unresolved.</p>',2))
    return
  }
  s.sent=true
  scene(3,'CEO · Customer acceptance','When does Kite sign?',`
    <p>${crew==='You'?'You':'The field crew'} qualified the corrected installation. The original 89% minute blocked acceptance. The rerun reached ${s.tested.windows.join('%, ')}%. All four access checks passed.</p>
    <div class="task"><small>Technical pass · Awaiting Kite</small><h3>$0 collected</h3>
    <p>Assume reports arrived before M2 close. Choose a simulated buyer response. Service starts the following month. Without a signature by M3 close, the offer expires.</p></div>`)
  for(const [month,label] of [[2,'Kite signs at M2 close'],[3,'Kite signs at M3 close'],[4,'Kite misses the deadline']]){
    action(label,()=>{
      lab.sign(s,month)
      const start=lab.service(s)
      if(!start) return stop('Kite’s offer expired.','<p>All tests passed, but no valid signature arrived by M3 close. You cannot invoice Kite. The installed fleet needs another customer.</p>',3)
      funding(start)
    })
  }
}
function funding(start) {
  const cash=figures.plans.oc[start-1].cash.at(-2)
  scene(4,'CEO · Working capital','Protect first rent. Can you grow?',`
    <p>Kite signed at M${start-1} close. You have ${37-start} selling months through M36.</p>
    <div class="task">${line('Service begins','M'+start)}${line('After commissioning',dollars(cash))}${line('Kite cash received','$0')}</div>
    ${bidDesk.debrief(start)}
    <p>Fund service before collection. A supplier offers a slot for Hall 02. Compare deposits or keep cash. No second tenant has signed. Use the forecast to simulate the first payment.</p>
    <p class="note">Market lead · Lumen opens its screening at first collection. Apply for its full build with a paid slot by M4 close. Its pilot requires $1M above your cash floor at application by M6 close. You may submit only one proposal.</p>`)
  action('Plan M'+start+' and collect rent →',()=>{
    if(lab.service(rehearsal)!==start) return
    openCapital(start,false,false,false,finish)
  },true)
  action('Stop before committing',()=>stop('Funding decision deferred.','<p>The accepted date alone earns no cash. Delivery and collection remain open.</p>',4))
}
function finish(f,books) {
  if(f.month!==lab.service(rehearsal)||f.shortfall||!books.collected||receipt) return
  recordReceipt(f,books)
}
function recordReceipt(f,books,display=true){
  if(receipt)return
  receipt=books
  settlement=f
  el('receiptAmount').textContent=dollars(books.collected)+' · M'+f.paidIn
  el('receiptFacts').innerHTML=line(f.delivery?'Bank after slot decision':'Cash after settlement',dollars(f.closing))+
    line('Protected floor',dollars(f.floor))+line('Still owed by Kite',dollars(books.outstanding))+
    line('Supplier credit',dollars(f.credit))
  if(f.delivery){
    el('receiptFacts').insertAdjacentHTML('beforeend',
      line('Hall 01 hold fee',dollars(f.delivery.fee))+line('Hall 01 equipment',dollars(f.delivery.equipment))+
      line('Operating costs',dollars(f.delivery.expense))+line('Service credit to Kite',dollars(f.delivery.credit))+
      line('Unbilled service · M4',dollars(f.delivery.unbilled))+line('Bank before Hall 02 slot',dollars(f.delivery.bank)))
  }
  if(display)showReceipt(f,books)
}
function showReceipt(f,books) {
  scene(5,'First rent · Forecast complete','Northstar collected its first rent.',`
    <div class="amount">${dollars(books.collected)}</div>
    ${f.delivery?line('Bank at collection',dollars(f.delivery.bank))+line('Hall 02 slot paid',dollars(f.credit)):''}
    <p>Kite paid for M${f.month} in M${f.paidIn}. Your service started with ${37-f.month} selling months available.</p>
    <div class="task">${line(f.delivery?'Bank after slot decision':'Cash after settlement',dollars(f.closing))}${line('Still owed by Kite',dollars(books.outstanding))}${line('Hall 02 decision',f.offer.label)}${line('Bridge fee',dollars(f.finance.fee))}</div>
    <h3>${f.credit?'A slot is reserved. Who will fill it?':'You kept your options open.'}</h3>
    <p>${f.credit?'You have $2.4M in purchase credit, no second tenant and no new hall yet. Secure demand before deciding whether to build.':'You have no second slot. Can you secure demand before risking another deposit?'}</p>
    <div class="handoff"><small>Optional · Hall 02</small><h3>Lumen Weather is looking for a fleet.</h3>
    <p>Pitch once on your own or check which offers qualify first. An invitation lets you design a second fleet and test its cash needs.</p></div>
    <p class="note">First rent is complete. Stop here or continue below. Restarting clears this run.</p>`)
  action('Review without hints →',()=>inquiry(f,books))
  action('Check eligibility first',()=>inquiry(f,books,true))
  action('Restart from scratch',()=>location.reload())
}

function inquiry(f,books,summary=false) {
  const available=f.closing-f.floor
  const fullReasons=lumen.screen(f,true), pilotReasons=lumen.screen(f,false)
  const verdict=reasons=>summary?'<h3>'+(reasons.length?'Ineligible':'Eligible to pitch')+'</h3>'+reasons.join(' '):''
  const proof=line(f.delivery?'Bank after slot decision':'Cash after settlement',dollars(f.closing))+
    line('Protected floor',dollars(f.floor))+line('Available above floor',dollars(available))+
    line('Unpaid invoices',dollars(books.outstanding))+line('Supplier credit',dollars(f.credit))
  const blocked=summary && fullReasons.length>0 && pilotReasons.length>0
  scene(blocked?'Closed':'Pitch','M'+f.paidIn+' · Optional prospect',blocked?'Neither proposal qualifies this round.':'Which proposal will Lumen review?',`
    ${blocked?'<p>Return to your receipt to finish, or restart to try a different deposit or payment date. Checking eligibility used no pitch.</p>':''}
    <p>Lumen Weather wants a dedicated B300 fleet. Kite has all 256 GPUs in Hall 01 through M36. You can pitch one plan for Hall 02. A failed screen closes this round.</p>
    <div class="proposals">
      <div class="task"><small>32 nodes · Full build</small><h3>Target M9</h3>
      <p>Show a paid production slot and apply by M4 close. Lumen will review your delivery plan.</p>${verdict(fullReasons)}</div>
      <div class="task"><small>8 nodes · Pilot</small><h3>Target M12</h3>
      <p>Show at least $1M above your cash floor when applying by M6 close. Lumen will review a smaller trial. No slot required.</p>${verdict(pilotReasons)}</div>
    </div>
    ${proof}
    <p class="note">Only cash counts toward the pilot. Applying costs nothing. Neither plan promises a delivery date or commits the slot.</p>`)
  if(!summary || !fullReasons.length) action('Pitch 32 nodes',()=>reply('full'))
  if(!summary || !pilotReasons.length) action('Pitch 8 nodes',()=>reply('pilot'))
  action('Pass on Lumen',()=>reply('pass'))
  action('Back to receipt',()=>showReceipt(f,books))

  function reply(choice) {
    const full=choice==='full'
    const passed=choice==='pass'
    const reasons=passed?[]:full?fullReasons:pilotReasons
    const title=passed?'Northstar passed on Lumen.':reasons.length?'Lumen declined the proposal.':
      full?'Lumen shortlisted the 32-node build.':'Lumen invited an 8-node pilot plan.'
    const result=passed?'You kept the team focused on Kite. Lumen will look elsewhere this round.':
      reasons.length?reasons.join(' ')+' Lumen accepts one proposal per round.':
      full?'Your paid slot qualified in time. Lumen wants a financing plan and a delivery schedule before considering M9.':
      'Your cash met the screen. Lumen wants a separate eight-node design and cost estimate before considering M12.'
    scene(passed || reasons.length?'Closed':'Plan','Lumen · Screening result',title,`<p>${result}</p>
      <div class="task">${line('Signed customers','1 · Kite')}${line('Unassigned GPUs','0')}${line('Cash unchanged',dollars(f.closing))}${line('Supplier credit',dollars(f.credit))}</div>
      <p>No new contract, equipment or rent. Hall 02 still needs funding, installation and its own acceptance tests.</p>`)
    if(!passed && !reasons.length){
      draftBoard(lumen.terms(full).nodes,'Invited to plan')
      invitation.offer(f,books,full)
      action('Plan Hall 02 →',()=>planLumen(f,full),true)
    }
    action('Start a new run',()=>location.reload())
  }
}
trail(0)
el('startCEO').onclick=sourcing
el('startCEO').disabled=false

function launchShortcut(){
  if(location.hash!=='#launch'||el('opening').hidden)return
  bid()
  launchWindow.open()
}
window.addEventListener('hashchange',launchShortcut)
launchShortcut()
invitation.home()
