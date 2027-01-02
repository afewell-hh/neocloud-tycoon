const hallRules=(()=>{

const premium=500000, strike=20000000, opening=25000000, contribution=24000000
const market=[19000000,21000000,null]
function draw(u){
  if(!(u>=0 && u<1))throw Error('outside draw')
  return u<.6?0:u<.9?1:2
}
function choose(held){
  if(typeof held!=='boolean')throw Error('select a plan')
  return Object.freeze({held,fee:held?premium:0,cash:opening-(held?premium:0),hosts:0})
}
function result(plan,index,action){
  if(plan.hosts!==0 || plan.closed || ![0,1,2].includes(index))throw Error('closed or invalid')
  const price=market[index]
  if(action==='auto')action=plan.held && (price===null || strike<=price)?'exercise':price===null?'expire':'spot'
  let payment=0
  if(action==='exercise' && plan.held)payment=strike
  else if(action==='spot' && price!==null)payment=price
  else if(action!=='expire')throw Error('invalid purchase')
  return Object.freeze({...plan,closed:true,action,payment,cash:plan.cash-payment,hosts:payment?32:0,
    delta:(payment?contribution:0)-payment-plan.fee})
}
function average(held){
  return [6,3,1].reduce((v,w,i)=>v+w*result(choose(held),i,'auto').delta,0)/10
}
// Reproduce with require('./scenarios/company-time/reconnect.cjs').frames() from the repo root.
// Cents in one fictional account. Close, paid one hour later, still pending one hour later.
const snapshots=[
  {
    "campaign": 3,
    "selling": 1,
    "hours": 730,
    "host": 17,
    "hosts": 32,
    "hostRate": 5780,
    "minutes": 15,
    "lossHour": 1,
    "gross": 135020800,
    "credit": 1445,
    "invoice": 135019355,
    "expense": 40131953,
    "collected": 0,
    "due": 135019355,
    "cash": -40131953,
    "unbilled": 0
  },
  {
    "campaign": 4,
    "selling": 2,
    "hours": 1,
    "host": 17,
    "hosts": 32,
    "hostRate": 5780,
    "minutes": 15,
    "lossHour": 1,
    "gross": 135020800,
    "credit": 1445,
    "invoice": 135019355,
    "expense": 40131953,
    "collected": 135019355,
    "due": 0,
    "cash": 94887402,
    "unbilled": 184960
  },
  {
    "campaign": 4,
    "selling": 2,
    "hours": 1,
    "host": 17,
    "hosts": 32,
    "hostRate": 5780,
    "minutes": 15,
    "lossHour": 1,
    "gross": 135020800,
    "credit": 1445,
    "invoice": 135019355,
    "expense": 40131953,
    "collected": 0,
    "due": 135019355,
    "cash": -40131953,
    "unbilled": 184960
  }
]
const stages={
  held:{read:'sample',crew:'verified'}, sample:{submit:'hold',match:'verified'},
  hold:{match:'verified'},verified:{sign:'active'},active:{report:'loss'},
  loss:{close:'close'},close:{pending:'pending',paid:'paid'},pending:{comparePaid:'paid'},paid:{comparePending:'pending'}
}
function move(order,stage,step){
  if(!order?.closed || order.hosts!==32 || !Object.hasOwn(stages,stage) ||
     !Object.hasOwn(stages[stage],step))throw Error('Action unavailable')
  return stages[stage][step]
}
function books(order,stage){
  if(!order?.closed || order.hosts!==32 || !Object.hasOwn(stages,stage))throw Error('No delivery')
  const frame=snapshots[['close','paid','pending'].indexOf(stage)]
  const {hostRate,hosts}=snapshots[0]
  const serving=stage==='loss'?hosts-1:frame||stage==='active'?hosts:0
  return {bank:order.cash*100+(frame?.cash??0),rate:hostRate*serving,serving,
    due:frame?.due??0,unbilled:frame?.unbilled??(stage==='loss'?hostRate*hosts:0),frame}
}
// The campaign stores purchase inputs and decisions only. Classroom comparisons
// branch off at close and cannot appear in a campaign history.
function replayOrder(save){
  if(!save || Object.keys(save).sort().join('|')!=='command|edition|held|id|market|steps' ||
     save.edition!=='ready-hall/1' || typeof save.id!=='string' || !/^[a-f0-9-]{36}$/.test(save.id) ||
     !['auto','exercise','spot'].includes(save.command) ||
     !Array.isArray(save.steps) || save.steps.length>7)throw Error('Unsupported order')
  const plan=choose(save.held)
  const order=result(plan,save.market,save.command)
  if(!order.hosts)throw Error('No purchase')
  let phase='held'
  for(const step of save.steps){
    if(!['crew','read','submit','match','sign','report','close','paid'].includes(step))throw Error('Unknown decision')
    phase=move(order,phase,step)
  }
  return {plan,order,phase,operator:save.steps[0],book:books(order,phase)}
}

function playHall(root,chapter){
const el=id=>root.getElementById(id)
const usd=v=>(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US')
const millions=v=>(v<0?'−':'')+'$'+(Math.abs(v)/1e6).toFixed(1)+'M'
const names=['$19M spot','$21M spot','Sold out']
let plan, index, auto, outcome, lastClick, operator
function screen({title,lead,stage,clock,stock,mode,ask,body,cash=opening,hosts=0},focus=true){
  for(const [id,value] of Object.entries({title,lead,stage,clock,stock,ask,hosts,
    spent:usd(opening-cash),cash:usd(cash)}))el(id).textContent=value
  el('hall').classList.remove('service')
  el('summary').hidden=false
  el('phase').textContent=chapter?'Northstar · Ready hall':'CEO practice · 32 hosts'
  if(chapter)chapter.progress(plan,outcome,phase)
  el('meter').hidden=el('serviceLedger').hidden=true
  el('hall').dataset.mode=mode
  el('hall').classList.toggle('compact',!!plan)
  el('body').innerHTML=body
  el('actions').replaceChildren()
  el('compare').hidden=true
  if(focus) {
    el('title').focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}
function action(label,fn,primary=false){
  const btn=document.createElement('button')
  btn.type='button'
  btn.textContent=label
  if(primary)btn.className='primary'

  btn.onclick=e=>{
    if(!btn.isConnected || e.detail>1)return
    if(e.detail>0){
      const hit=[e.clientX,e.clientY,e.timeStamp]
      if(lastClick && hit[2]-lastClick[2]<400 && Math.hypot(hit[0]-lastClick[0],hit[1]-lastClick[1])<12)return
      lastClick=hit
    }
    fn()
  }
  el('actions').append(btn)
}
function begin(focus=true){
  phase=plan=outcome=index=null
  auto=false
  screen({title:'Hold the hall?',lead:'Kite Robotics needs 256 GPUs tomorrow. Secure 32 servers before noon and win acceptance. The contract could yield $24M after running costs, before equipment and fees.',
    stage:'Ready stock',clock:'Today · 12:00 UTC',stock:'One hall available',mode:'stock',
    ask:'Is certainty worth $500,000?',
    body:'<p>Pay <strong>$500,000 today</strong> for the right to buy at <strong>$20M tomorrow</strong>. The fee is nonrefundable and separate from the price. You can still shop for a cheaper block.</p>'+
      '<div class="odds"><div class="subtag">Tomorrow’s spot market · Fictional odds</div><div aria-hidden="true" class="rail"><span style="flex:6;background:var(--mint)"></span><span style="flex:3;background:var(--sky)"></span><span style="flex:1;background:var(--gold)"></span></div>'+
      '<div class="key"><span><b class="highlight">60%</b> $19M</span><span><b style="color:var(--sky)">30%</b> $21M</span><span><b class="gold">10%</b> Sold out</span></div></div>'+
      '<p class="note">Spot prices appear at 08:00 UTC. Buy before noon tomorrow or lose Kite’s contract. '+(chapter?'Skip ahead in simulated time. Your purchase carries into Hall 02.':'Practice only. No campaign cash moves.')+'</p>'},focus)
  action('Reserve for $500,000',()=>prepare(true))
  action('Wait for the spot market',()=>prepare(false))
  if(chapter)action('Back to sourcing',chapter.back)
  chapter?.slot?.offer(el('body'))
}
function prepare(held){
  chapter?.slot?.select()
  plan=choose(held)
  screen({title:held?'Your block is held.':'You kept the cash.',
    lead:held?'You paid $500,000. You have the right to buy this hall for $20M. No servers have changed hands.':'You paid no fee and have no guaranteed capacity. Tomorrow’s second supplier is your only route to Kite.',
    stage:held?'Held until noon':'No reservation',mode:held?'held':'stock',cash:plan.cash,
    stock:held?'Exclusive purchase right':'No guaranteed hosts',clock:'Today · 12:00 UTC',ask:'Who approves the order?',
    body:'<p>Spot stock opens in 20 hours. You have four hours after that to act.</p><p><strong>Manual</strong> lets you choose after the price appears. Come back late and the chance to buy expires.</p>'+
    '<p><strong>Standing order</strong> buys the cheapest available block at 08:00, even while you’re away. '+(held?'Maximum purchase $20M.':'Maximum purchase $21M. No stock means no order.')+'</p>'})
  action(chapter?'Advance to tomorrow and decide':'I’ll decide tomorrow',()=>reveal(false))
  action('Authorize a standing order',()=>reveal(true))
}
function reveal(standing){
  auto=standing
  index=draw(Math.random())
  if(auto)return finish('auto')
  const price=market[index]
  const missed=!plan.held && price===null
  if(missed)chapter?.slot?.missed()
  screen({title:price===null?'Spot stock sold out.':'Spot price · '+usd(price),
    lead:plan.held?'The original supplier still holds your 32 hosts for $20M. Your $500,000 fee is sunk.':missed?'The spot supplier has no stock. No other supplier has a block before noon.':'The spot supplier can deliver all 32 hosts. You have no reservation fee to cover.',
    stage:'Market open',clock:'Tomorrow · 08:00 UTC',cash:plan.cash,
    mode:plan.held?'held':missed?'gone':'stock',stock:plan.held?'Original offer still held':missed?'No stock':'Spot offer available',
    ask:missed?'No hosts for Kite':'Four hours to deliver',
    body:'<p>'+(missed?'Without servers, Northstar cannot take this contract. See what the reservation would have changed.':'Only one 32-host block can serve Kite. Buying closes this round. Missing the noon cutoff forfeits the contract.')+'</p>'})
  if(plan.held)action('Buy reserved block for $20M',()=>finish('exercise'))
  if(price!==null)action('Buy spot for '+usd(price),()=>finish('spot'))
  action(missed?'See the outcome':'Let the noon deadline pass',()=>finish('expire'))
}
function finish(command){
  outcome=result(plan,index,command)
  if(outcome.hosts && chapter?.slot?.enabled){
    return chapter.slot.purchase(plan.held,index,command,()=>showPurchase(command))
  }
  showPurchase(command)
}
function showPurchase(command){
  const bought=outcome.hosts>0
  if(!bought)chapter?.slot?.missed()
  const missed=command==='expire' && (plan.held||market[index]!==null)
  const why=bought?(outcome.action==='exercise'?'You bought the reserved hall.':'You bought from the spot supplier.'):(missed?'The buying window closed.':'There were no spot servers left.')
  screen({title:bought?'You own 32 servers.':'Kite went elsewhere.',
    lead:(auto?'Standing order · ':'Manual decision · ')+names[index]+'. '+why+(plan.held?' The $500,000 fee stays paid.':''),
    stage:bought?'Delivered':missed?'Window closed':'Spot sold out',mode:bought?'owned':'gone',clock:'Tomorrow · '+(missed?'12:00':'08:00')+' UTC',
    stock:bought?'Awaiting handover · $0/h':'No equipment acquired',cash:outcome.cash,hosts:outcome.hosts,
    ask:'Projected gain · '+usd(outcome.delta),
    body:'<p>'+(bought?'$24M projected over the term − '+usd(outcome.payment)+' equipment'+(plan.held?' − $500,000 fee':'')+'.':'No contract proceeds. '+(plan.held?'The fee is your only loss.':'You kept the opening cash.'))+'</p>'+
      '<p class="note">Only equipment and fees affect cash today. No service payment has arrived.</p>'})
  const box=el('compare')
  box.tabIndex=-1
  if(bought){
    phase='held'
    action('Check Kite’s network as engineer',()=>service('read'),true)
    action('Delegate the checks to the crew',()=>service('crew'))
  }
  action('Compare both choices',()=>{box.focus();box.scrollIntoView({block:'start'})},!bought)
  if(!chapter)action('Play another round',()=>begin())
  else if(!bought)action('Start a new run',()=>location.reload())
  box.hidden=false
  box.innerHTML='<div class="tag">Decision review</div><h2>What if you had chosen differently?</h2><p>The table holds the original odds fixed. Compare both starting choices using the cheapest available purchase at 08:00. These are projected project gains, including the fee where applicable.</p>'+
    '<table><thead><tr><th>Spot market</th><th>Reserve</th><th>Wait</th></tr></thead><tbody>'+
    names.map((n,i)=>'<tr'+(i===index?' class="highlight"':'')+'><td>'+n+' · '+[60,30,10][i]+'%</td><td>'+millions(result(choose(true),i,'auto').delta)+'</td><td>'+millions(result(choose(false),i,'auto').delta)+'</td></tr>').join('')+
    '<tr><th>Weighted mean</th><th>'+millions(average(true))+'</th><th>'+millions(average(false))+'</th></tr></tbody></table>'+
    '<p id="gap"></p><p class="note">A reservation lets you shop. Always using the $20M block would project $3.5M after the fee. Buying the cheaper available block instead projects $4.1M on average. One lucky outcome cannot tell you which policy works better over time.</p>'+
    '<div class="compare"><strong>How does sellout risk change the choice?</strong><div id="risks"></div><p id="forecast" aria-live="polite"></p></div>'
  const gap=result(plan,index,'auto').delta-outcome.delta
  el('gap').textContent=!bought && !missed?
    'Without a hold there was nothing to buy at 08:00. Reserving and exercising would have projected a $3.5M gain after the fee.':gap?'With your original choice, buying the cheapest available block in time would have improved the outcome by '+usd(gap)+'.':'You achieved the best available result for your starting choice in this market.'
  for(const pct of [0,5,10,20]){
    const b=document.createElement('button')
    b.textContent=pct+'% sold out'
    b.onclick=()=>{
      for(const node of el('risks').children)node.setAttribute('aria-pressed',node===b)
      const weighted=held=>[70-pct,30,pct].reduce((v,w,i)=>v+w*result(choose(held),i,'auto').delta,0)/100
      const r=weighted(true),w=weighted(false)
      el('forecast').textContent=(70-pct)+'% at $19M, 30% at $21M. Reserving projects '+usd(r)+' versus '+usd(w)+' for waiting. '+(r===w?'They tie.':(r>w?'Reserving':'Waiting')+' leads by '+usd(Math.abs(r-w))+'.')
    }
    el('risks').append(b)
    if(pct===10)b.click()
  }
}
// The supplier decision and the first service period share one purchase.
// The whole-term projection is never a posting. The two bank outcomes are alternatives.
let phase
const money=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
const line=(label,value)=>'<div class="row"><span>'+label+'</span><b>'+value+'</b></div>'
function service(step){
  if(chapter?.slot?.enabled)return chapter.slot.advance(step,restore)
  phase=move(outcome,phase,step)
  if(step==='crew'||step==='read')operator=step
  showService(books(outcome,phase))
}
function restore(save){
  const state=replayOrder(save)
  plan=state.plan
  outcome=state.order
  index=save.market
  auto=save.command==='auto'
  phase=state.phase
  operator=state.operator
  if(phase==='held')showPurchase(save.command)
  else showService(state.book)
}
function showService(book){
  const {frame,bank,rate,serving}=book
  const bill=snapshots[0]
  const follow=(label,next,primary=true)=>action(label,()=>service(next),primary)
  const choices=[]
  const next=(...args)=>choices.push(args)
  let title,lead,ask,body,clock
  if(phase==='sample'||phase==='hold'){
    const hold=phase==='hold'
    title=hold?'One check is still missing.':'Can another tenant reach Kite?'
    lead='Kite’s worker needs its model service. Other tenants must be blocked. The team has attached both hosts to Kite’s private network.'
    clock='Engineering · Simulated readback'
    ask=hold?'A timeout has several causes.':'Read the handover report.'
    body='<details><summary>Trace the worker in YAML</summary><p class="note">A VPCAttachment links a server connection to a subnet. Here server 04 joins the workers subnet.</p><pre>kubectl get vpcattachments -o yaml\n# Selected fields · simulated\nkind: VPCAttachment\nmetadata:\n  name: worker-04\nspec:\n  connection: server-04--unbundled--leaf-02\n  subnet: kite-practice/workers</pre></details>'+
      '<div class="trace"><strong>Model service · Server 03</strong><p>Worker 04 received the expected reply.</p><p>Outside test client · Request 82 timed out.</p><p>Policy log · Request <b>81</b> denied.</p></div>'+
      (hold?'<p>The client might never have sent request 82. A denial for 81 cannot explain it. Ask for the policy record for the exact test.</p>':'<p>Look for a denial tied to the same request, client, service and time. Is the timeout explained?</p>')
    next('Get the record for request 82','match')
    if(!hold)next('Submit the timeout as proof','submit',false)
  }else if(phase==='verified'){
    const crew=operator==='crew'
    title='Kite can review the handover.'
    clock=crew?'Operations · Delegated report':'Engineering · Evidence matched'
    lead=crew?'The installation crew completed the tenant checks under the original purchase. You owe no extra fee.':'The team found the matching policy record. It explains why the outside test timed out.'
    ask='Ready for Kite’s signature'
    body='<div class="trace"><strong>Simulated acceptance report</strong><p>Worker 04 reached the model service on server 03.</p><p>Request 82 from the assigned outside client to that same service was denied at the test time.</p></div><p>These checks cover two requests. The crew reports that the remaining cluster checks passed separately in this story.</p><p class="note">Rent starts when Kite signs. No deposit is due.</p>'
    next('Hand over and receive Kite’s signature','sign')
  }else if(phase==='active'){
    title='All 256 GPUs are earning rent.'
    clock='Service begins · Hour 0'
    lead=chapter?'Kite signed at the end of month 2. Service starts in month 3 and runs through month 36.':'Kite signed. You own the same 32 servers you purchased, and the first rental period starts now.'
    ask='What will Kite owe?'
    body=line('Contract price','$8.50 / GPU-hour')+line('Billable share','85%')+line('One host · 8 GPUs',money(bill.hostRate)+'/h')+line('730 hours without credits',money(bill.gross))+
      '<p>The billing share is fixed by this fictional contract. Actual GPU activity can vary.</p><p class="note">At close, Northstar pays '+money(bill.expense)+' in operating costs even if Kite pays later.</p>'
    next('Advance one hour','report')
  }else if(phase==='loss'){
    title='Server 17 stopped serving Kite.'
    clock='Service hour 1 · Incident opened'
    lead='Monitoring confirms a customer interruption on one host. The other 31 keep earning. The service team is restoring access.'
    ask='What does the outage cost?'
    body=line('Full hourly rent',money(bill.hostRate*32))+line('One host offline','−'+money(bill.hostRate)+'/h')+line('Current hourly rent',money(rate))+
      '<p>Kite gets a credit for the time that one host is out. The credit ends when recovery is verified.</p><p class="note">The crew’s simulated repair takes 15 minutes, regardless of how long you spend here.</p>'
    next('See recovery and close the first bill','close')
  }else{
    const closed=phase==='close',paid=phase==='paid'
    clock=closed?'Hour 730 · First invoice':'Hour 731 · Next billing period'
    title=closed?'The bill is out. Cash is down.':paid?'Kite’s payment cleared.':'The bank still shows no payment.'
    lead=closed?'Server 17 recovered after 15 minutes. Northstar paid its operating costs. Kite owes the adjusted rent.':paid?'The bank received the first invoice amount once. One more hour of rent is unbilled.':'Kite still owes the first invoice. One more hour of rent is unbilled.'
    ask=closed?'Why did the bank balance fall?':'From opening funds to cash now'
    const bridge=line('Opening funds',money(opening*100))+line('Reservation fee',(outcome.fee?'−':'')+money(outcome.fee*100))+line('32 servers','−'+money(outcome.payment*100))+line('Operations','−'+money(frame.expense))+line('Payment received',(frame.collected?'+':'')+money(frame.collected))+line(chapter?'Bank balance':'Spendable cash',money(bank))
    const invoice=line('Gross rent · 730 hours',money(frame.gross))+line('Host 17 · 15 min × $57.80/h','−'+money(frame.credit))+line('First invoice',money(frame.invoice))
    body=closed?invoice+'<p>Operating costs of '+money(frame.expense)+' left the bank. The invoice is still unpaid.</p><details><summary>Reconcile cash since purchase</summary>'+bridge+'</details>':
      bridge+'<details><summary>Trace the first invoice</summary>'+invoice+'</details>'
    body+='<p class="note">The $24M estimate covers the whole term after operations. Only money received or spent changes your balance.</p>'
    if(chapter){
      if(closed){
        body+='<p>Kite pays one hour into month 4. Only then will the supplier open a new slot for Hall 02.</p>'
        next('Advance one hour and collect payment','paid')
      }else{
        body+=line('Above the $1M cash floor',money(bank-chapter.floor))+'<p>Lumen Weather needs another fleet. You can now reserve a production slot or keep your cash.</p>'
      }
    }else if(closed){
      body+='<p>Compare two possible bank reports one hour later.</p>'
      next('Payment clears','paid')
      next('Payment is still pending','pending',false)
    }else{
      body+='<p>Could you cover a $5M deposit today? <strong class="highlight">'+(bank>=500000000?'Yes, with '+money(bank-500000000)+' left.':'You’re '+money(500000000-bank)+' short.')+'</strong> This is a cash check only.</p>'
      next(paid?'Compare with a late payment':'Compare with a cleared payment',paid?'comparePending':'comparePaid')
    }
  }
  screen({title,lead,clock,ask,body,mode:'owned',hosts:32,cash:bank/100,
    stage:'',stock:frame?'Billing summary':'Hall 01 · 32 servers owned'})
  el('cash').textContent=money(bank)
  el('hall').classList.add('service')
  el('summary').hidden=true
  el('phase').textContent=(chapter?'Northstar · ':'Northstar practice · ')+(frame && phase!=='close'?'Next rental period':serving?'First rental period':'Tenant handover')
  el('meter').hidden=false
  el('meter').innerHTML='<div class="between"><span class="tag">Hall 01 · '+serving+' / 32 earning</span><b class="highlight">'+money(rate)+'/h</b></div>'+
    '<div class="bar" aria-hidden="true">'+Array.from({length:32},(_,i)=>{
      const status=serving===0?'':serving===31&&i===16?'down':'up'
      return '<span class="'+status+'">'+String(i+1).padStart(2,'0')+'</span>'
    }).join('')+'</div><p>'+(serving===31?'Server 17 offline · Credit running':serving?'All hosts in service':'Awaiting customer signature · No rent yet')+'</p>'
  el('serviceLedger').hidden=false
  el('serviceLedger').innerHTML=line('Unbilled service',money(book.unbilled))+line('Invoice outstanding',money(book.due))
  for(const args of choices)follow(...args)
  if(chapter && phase==='paid'){
    action('Plan Hall 02 with this balance',()=>chapter.continue({order:outcome,book,operator}),true)
  }else if(!chapter && (phase==='paid'||phase==='pending'))action('Try another purchase',()=>begin())
}

if(!chapter)el('reset').onclick=()=>begin()
if(chapter?.slot?.saved){
  restore(chapter.slot.saved)
  chapter.slot.resumed()
}else begin(!!chapter)
}

function openReadyHall(root,chapter){
root.innerHTML="<style>\n*{box-sizing:border-box}\n:host{color-scheme:dark;--mint:#73f1cf;--ink:#f3f7fc;--sky:#97c4ff;--muted:#afc3d6;--gold:#ffce83;--line:#304158}\n:host{margin:0;background:#08101d;color:var(--ink);font:16px/1.5 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums}\nmain,header,footer{width:min(1110px,92%);margin:auto}\nheader,.between,footer{display:flex;align-items:center;justify-content:space-between;gap:14px}\nheader{height:74px;border-bottom:1px solid var(--line)}\na{color:var(--mint);text-underline-offset:4px}\n.brand{display:flex;gap:10px;align-items:center;color:white;text-decoration:none;font-weight:750;font-size:18px;letter-spacing:-.5px}\n.brand svg{width:31px}\nnav{display:flex;gap:18px;align-items:center}\nbutton{border:1px solid #536c86;background:#17283d;color:var(--ink);cursor:pointer;border-radius:10px;padding:13px 16px;min-height:46px;font:inherit;font-weight:650}\nbutton:hover{background:#233d56;border-color:var(--mint)}\nbutton:focus-visible,summary:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid var(--gold);outline-offset:3px}\n#reset{padding:7px 12px;min-height:40px;background:transparent;font-size:14px}\nbutton.primary{color:#071d20;background:var(--mint);border-color:var(--mint)}\nbutton.primary:hover{background:#b4ffe7}\nbutton[disabled]{cursor:default;opacity:.62}\n.intro{padding:30px 0 22px;flex-wrap:wrap;align-items:flex-start}\n.tag,dt,.subtag{font:600 12px/1.4 ui-monospace,Menlo,monospace;letter-spacing:1.3px;text-transform:uppercase;color:var(--muted)}\n.tag{color:var(--mint)}\nh1{font-size:clamp(32px,4vw,52px);line-height:1.08;letter-spacing:-.045em;margin:9px 0 12px}\nh2{font-size:25px;line-height:1.22;letter-spacing:-.7px;margin:6px 0 12px}\np{color:#c4d3e3;margin:8px 0}\n.intro p{max-width:710px;margin:0}\n.cash{text-align:right;padding:10px 0}\n.cash strong{font-size:clamp(22px,3vw,31px);display:block;letter-spacing:-1px}\n.grid{display:grid;grid-template-columns:1.1fr 1fr;gap:20px}\n.card,.details{background:#101d2e;border-radius:18px;border:1px solid var(--line);min-width:0;overflow:hidden}\n.card{display:flex;flex-direction:column}\n.scene{position:relative;background:radial-gradient(ellipse at 55% 56%,#234561 0,#112840 48%,#0d1d31 85%);flex:1;display:grid;align-items:center;min-height:250px}\n.scene svg{width:100%;display:block}\n.scene .chip{position:absolute;top:16px;left:18px;color:var(--sky);border:1px solid #466277;background:#0c1d30;border-radius:30px;padding:5px 12px;font-size:13px;font-weight:600}\n#hall{--led:#88bbda}\n#hall[data-mode=\"held\"]{--led:var(--gold)}\n#hall[data-mode=\"owned\"]{--led:var(--mint)}\n#hall[data-mode=\"gone\"] #row{opacity:.25}\n#row{transition:opacity .35s}\n#hall .lamp{fill:var(--led);transition:fill .3s}\n.readout{padding:16px 22px 20px;border-top:1px solid var(--line)}\n.readout strong{font-size:18px}\n.readout .subtag{font-size:11px;color:var(--sky)}\ndl{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:18px 0 0}\ndd{font-size:22px;font-weight:650;margin:3px 0 0;letter-spacing:-.5px}\n.panel{padding:25px}\n.panel .tag{color:var(--gold)}\n.note{font-size:14px;color:var(--muted)}\n#actions{display:grid;gap:10px;margin-top:auto;padding-top:15px}\n#actions button{text-align:left;display:flex;align-items:center;justify-content:space-between;gap:8px}\n#actions button:after{content:'→'}\nlabel.policy{display:flex;align-items:flex-start;gap:10px;margin-top:14px;font-size:15px;cursor:pointer}\n.policy input{margin:2px 0 0;width:19px;height:19px;flex:none;accent-color:var(--mint)}\n.odds{margin:16px 0 3px}\n.rail{display:flex;height:8px;gap:3px;margin:10px 0 12px}\n.rail span{border-radius:3px}\n.key{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;font-size:14px}\n.key b{margin-right:4px}\n.details{margin:20px 0;padding:16px 22px}\nsummary{cursor:pointer;font-weight:650}\ntable{width:100%;border-collapse:collapse;text-align:right;margin-top:10px;font-size:15px}\nth,td{padding:10px 4px;border-bottom:1px solid var(--line)}\nth:first-child,td:first-child{text-align:left}\nth{color:var(--muted);font-weight:600}\n.highlight{color:var(--mint)}\n.gold{color:var(--gold)}\n.compare{margin-top:18px}\n.compare button{font-size:14px;margin:4px 4px 2px 0}\n.compare button[aria-pressed=true]{border-color:var(--mint);color:var(--mint)}\nfooter{border-top:1px solid var(--line);padding:20px 0 32px;flex-wrap:wrap;font-size:14px}\nfooter p{margin:0;max-width:660px}\n[hidden]{display:none!important}\n@media(max-width:840px){\n.grid{grid-template-columns:1fr}\n.scene svg{max-height:300px}\n.compact .scene{min-height:0;flex:none}\n.compact .scene svg{display:none}\n.compact .scene .chip{position:static;justify-self:start;margin:8px 12px}\n.intro{padding:20px 0 15px;gap:8px}\n.cash{display:flex;width:100%;justify-content:space-between;align-items:center;padding:0}\n}\n@media(max-width:560px){\nheader{height:60px}\n.brand{font-size:16px;gap:6px}\n.brand svg{width:24px}\nh2{font-size:22px}.intro p{font-size:15px}\n.panel,.details{padding:16px}.readout{padding:10px 15px 14px}\n.scene{min-height:0}.scene .chip{font-size:11px;top:8px;left:9px;padding:4px 8px}\ndl{margin-top:9px;gap:8px}dd{font-size:17px}dt,.subtag{font-size:10px}\n.grid{gap:12px}.key{font-size:13px}\nth,td{font-size:13px;padding:9px 2px}\n.readout .between{gap:6px;flex-wrap:wrap}\n}\n@media(prefers-reduced-motion:reduce){*{transition:none!important}}\n.cash strong{white-space:nowrap}\n#meter{padding:20px;background:linear-gradient(145deg,#102739,#0c1929)}\n#meter .between{flex-wrap:wrap;gap:5px}\n#meter b{font-size:22px;letter-spacing:-.5px}\n#meter .bar{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;margin:16px 0}\n.bar span{border:1px solid #405371;color:#b1c6dd;background:#14263b;text-align:center;border-radius:5px;padding:7px 0;font:600 13px/1.25 ui-monospace,monospace}\n.bar .up{color:var(--mint);border-color:#28635f;background:#103936}\n.bar .down{color:var(--gold);border-color:var(--gold);background:#563719}\n#meter p{font-size:14px;margin:2px 0}\n#hall.service .scene{display:none}\n.service .readout{margin-top:auto}\n.service dd{font-size:clamp(16px,2vw,21px)}\n.row{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--line);font-size:15px;color:#c8daee}\n.row b{white-space:nowrap;color:var(--ink)}\n.row:last-child{border:none}\n.trace{padding:12px 14px;border-left:3px solid var(--sky);background:#0a1525;border-radius:4px;margin:13px 0}\n.trace strong{color:var(--sky)}\npre{font:13px/1.55 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;color:#c7e6fd;margin:5px 0}\n.panel details{padding:9px 0}\n.panel summary{color:var(--mint)}\n@media(max-width:840px){\n #meter{padding:12px 15px}\n #meter .bar{gap:3px;margin:8px 0}\n .bar span{font-size:11px;padding:2px 0}\n #meter b{font-size:18px}\n .service .readout{padding:10px 15px}\n .service .readout strong{font-size:15px}\n .service dl{margin-top:6px}\n .row{font-size:14px;flex-wrap:wrap;gap:2px 8px}\n}\n:host{display:block;background:transparent}main{width:100%}#title:focus{outline:none}</style><main>\n<section class=\"between intro\">\n<div><span id=\"phase\" class=\"tag\">CEO practice &nbsp; / &nbsp; 32 hosts</span>\n<h1 id=\"title\" tabindex=\"-1\">Hold the hall?</h1>\n<p id=\"lead\">Kite Robotics needs 256 GPUs tomorrow. Pay to guarantee the servers now or risk shopping when the price changes.</p></div>\n<div class=\"cash\"><span class=\"subtag\">Company cash</span><strong id=\"cash\">$25,000,000</strong></div>\n</section>\n<div class=\"grid\">\n<section class=\"card\" id=\"hall\" aria-label=\"Capacity and cash\">\n<div class=\"scene\">\n<svg viewBox=\"0 0 560 306\" aria-hidden=\"true\">\n<defs>\n<pattern id=\"grid\" width=\"56\" height=\"28\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 14 28 0 56 14 28 28Z\" fill=\"none\" stroke=\"#4b6f88\" stroke-opacity=\".3\" stroke-width=\".8\"/></pattern>\n<linearGradient id=\"floor\" x2=\"0\" y2=\"1\"><stop stop-color=\"#345877\"/><stop offset=\"1\" stop-color=\"#172e46\"/></linearGradient>\n<linearGradient id=\"metal\"><stop stop-color=\"#526e84\"/><stop offset=\".45\" stop-color=\"#2a4058\"/><stop offset=\"1\" stop-color=\"#193146\"/></linearGradient>\n<pattern id=\"grill\" width=\"3\" height=\"3\" patternUnits=\"userSpaceOnUse\"><rect width=\"3\" height=\"3\" fill=\"#051321\"/><path d=\"M0 0H2V1H0Z\" fill=\"#405b6d\"/></pattern>\n<filter id=\"blur\" x=\"-50%\" y=\"-80%\" width=\"200%\" height=\"260%\"><feGaussianBlur stdDeviation=\"3\"/></filter>\n<g id=\"host\">\n<rect width=\"68\" height=\"12\" rx=\"1\" fill=\"url(#metal)\" stroke=\"#50708a\" stroke-width=\".5\"/>\n<rect x=\"4\" y=\"2\" width=\"48\" height=\"8\" fill=\"url(#grill)\"/>\n<path d=\"M16 2v8m12-8v8m12-8v8\" stroke=\"#071524\" stroke-width=\"2\"/>\n<rect x=\"56\" y=\"4\" width=\"7\" height=\"4\" fill=\"var(--led)\" filter=\"url(#blur)\"/>\n<rect x=\"56\" y=\"5\" width=\"7\" height=\"2.8\" fill=\"var(--led)\"/>\n<rect x=\"64\" y=\"3\" width=\"1\" height=\"6\" fill=\"#c3cfdd\"/>\n</g>\n<g id=\"rack\">\n<path d=\"M0 0 39 -19 119 -6 80 13Z\" fill=\"#58748c\" stroke=\"#849db0\"/>\n<path d=\"M14 0 40 -13 105 -4 79 8Z\" fill=\"url(#grill)\"/>\n<path d=\"M80 13 119 -6V144L80 163Z\" fill=\"#0b1c2c\" stroke=\"#36516b\"/>\n<path d=\"M86 21 113 8V133L86 147Z\" fill=\"#142b41\"/><path d=\"M92 24V135M99 21V131M106 18V127\" stroke=\"#0e2030\" stroke-width=\"3\"/>\n<g transform=\"skewY(9.23)\">\n<rect width=\"80\" height=\"150\" fill=\"#081221\" stroke=\"#6c889f\"/>\n<path d=\"M3 4V146M77 4V146\" stroke=\"#435975\" stroke-width=\"2\"/>\n<rect x=\"8\" y=\"7\" width=\"64\" height=\"7\" rx=\"1\" fill=\"#223c55\"/>\n<path d=\"M12 10H41\" stroke=\"#8fa7bc\" stroke-width=\"2\"/>\n<g transform=\"translate(6 20)\">\n<use href=\"#host\"/><use href=\"#host\" y=\"14\"/><use href=\"#host\" y=\"28\"/><use href=\"#host\" y=\"42\"/>\n<use href=\"#host\" y=\"56\"/><use href=\"#host\" y=\"70\"/><use href=\"#host\" y=\"84\"/><use href=\"#host\" y=\"98\"/>\n</g>\n<rect x=\"7\" y=\"136\" width=\"66\" height=\"8\" fill=\"url(#grill)\"/>\n</g></g>\n</defs>\n<path fill=\"url(#grid)\" d=\"M0 0H560V306H0Z\"/>\n<g transform=\"translate(24 14)\">\n<path d=\"M12 182 115 132 502 195V207L400 260 12 197Z\" fill=\"#071321\" stroke=\"#507492\"/>\n<path d=\"M12 182 115 132 502 195 400 247Z\" fill=\"url(#floor)\" stroke=\"#6996b2\"/>\n<path d=\"M26 191 400 253 483 212\" stroke=\"var(--led)\" stroke-width=\"2\" fill=\"none\"/>\n<g id=\"row\"><use href=\"#rack\" x=\"306\" y=\"61\"/><use href=\"#rack\" x=\"222\" y=\"47\"/><use href=\"#rack\" x=\"138\" y=\"33\"/><use href=\"#rack\" x=\"54\" y=\"19\"/></g>\n</g>\n</svg>\n<span class=\"chip\" id=\"stage\"></span>\n</div>\n<div id=\"meter\" hidden></div>\n<div class=\"readout\">\n<div class=\"between\"><strong id=\"stock\"></strong><span class=\"subtag\">32 × 8 GPUs</span></div>\n<div id=\"serviceLedger\" hidden></div>\n<dl id=\"summary\"><div><dt>Paid so far</dt><dd id=\"spent\"></dd></div><div><dt>Hosts owned</dt><dd id=\"hosts\"></dd></div></dl>\n</div>\n</section>\n<section class=\"card panel\">\n<div class=\"tag\" id=\"clock\"></div>\n<h2 id=\"ask\" tabindex=\"-1\"></h2><div id=\"body\"></div>\n<div id=\"actions\"></div>\n</section></div>\n<div class=\"details\" id=\"compare\" hidden></div>\n<details class=\"details\"><summary>How the deal works</summary>\n<p>Both offers cover the same 32 ready B300 servers. The first supplier charges $500,000 today to hold its block until noon tomorrow. The $20 million purchase price is additional. You may use another supplier instead, but you lose the fee.</p>\n<p>The second supplier reveals its price at 08:00 UTC tomorrow. Either purchase must complete before noon. A standing order automatically buys the cheapest available block at 08:00. If you choose manual approval and miss noon, the chance to buy expires.</p>\n<p>Secure the servers before noon, provision Kite and obtain a signature. Assume Kite then pays enough to leave $24 million after operating costs over the contract. Subtract equipment and any reservation fee to estimate the project gain. No residual value, financing, tax or advance payment. Odds and amounts are fictional.</p>\n</details>\n</main>"
playHall(root,chapter)
}
return {choose,result,books,market,strike,replayOrder,openReadyHall}})()
const openReadyHall=hallRules.openReadyHall
// All prices enter the campaign in cents. Only the shared runner can produce
// the cleared frame. These checks protect the in-memory handoff from drift.
const readyFloor=100000000
function hallDecision({order,book,operator},slot) {
  const frame=book.frame
  if(typeof slot!=='boolean' || !order.closed || order.hosts!==32 ||
     !['crew','read'].includes(operator) || book.serving!==32 ||
     !frame || frame.campaign!==4 || frame.hours!==1 || frame.hosts!==32 ||
     frame.due!==0 || frame.collected<=0 || frame.collected!==frame.invoice ||
     frame.gross-frame.credit!==frame.invoice || book.due!==0 ||
     book.unbilled!==frame.unbilled || book.bank!==order.cash*100+frame.collected-frame.expense ||
     order.payment<=0 || order.fee!==(order.held?500000:0) ||
     order.cash!==25000000-order.fee-order.payment)throw Error('No cleared first receipt')
  const choice=capitalStudy.options.find(o=>o.key===(slot?'full':'wait'))
  const floor=readyFloor
  const closing=book.bank-choice.now
  if(!Number.isSafeInteger(closing)||closing<floor)throw Error('Insufficient reserves')
  const delivery=Object.freeze({hosts:order.hosts,equipment:order.payment*100,fee:order.fee*100,
    bank:book.bank,collected:frame.collected,outstanding:book.due,expense:frame.expense,credit:frame.credit,unbilled:book.unbilled})
  return {
    forecast:Object.freeze({month:3,paidIn:4,floor,closing,credit:choice.now,
      offer:choice,finance:{fee:0},delivery}),
    books:Object.freeze({collected:frame.collected,outstanding:frame.due})
  }
}

// One browser slot. A fresh identifier distinguishes identical purchases after
// discard. Every mutation, including retirement, compares the entire prior record.
const readyOrders=(()=>{
  const key='neocloud-tycoon:ready-order'
  const changed='The saved order changed in another tab. Reload to see the latest order.'
  const unavailable='Saving is unavailable in this browser. You can play a new run without saving.'
  const read=()=>localStorage.getItem(key)
  // One ready-hall panel can be open. Keep the return link even if
  // another tab removes the order while this panel is still visible.
  let displayedOrder
  window.addEventListener('storage',event=>{
    if(event.key!==key && event.key!==null)return
    const home=document.getElementById('supply')?.shadowRoot?.getElementById('savedHome')
    if(!home)return
    try{
      if(read()!==displayedOrder)home.parentNode.replaceChildren(changed,home)
    }catch{home.parentNode.replaceChildren(unavailable,home)}
  })
  function availableSlot(){
    if(!navigator.locks?.request || !crypto.randomUUID)throw Error()
    return read()
  }
  function replace(expected,next){
    return navigator.locks.request(key,()=>{
      if(read()!==expected)return false
      if(next===null)localStorage.removeItem(key)
      else localStorage.setItem(key,next)
      if(read()!==next)throw Error('Write interrupted')
      window.dispatchEvent(new Event('ready-order-changed'))
      return true
    })
  }
  function list(box=el('orderCard'),onDiscard){
    let raw
    try{
      raw=availableSlot()
    }catch{
      if(!onDiscard || hasOrderSave())box.textContent='Kite order · '+unavailable
      return
    }
    if(raw===null)return
    if(!onDiscard)box.className='serviceWindow'
    box.innerHTML='<div class="tag">Hall 01 · Ready hall</div><h3>Kite order</h3>'+
      '<div class="savedBank"></div><p></p><div class="actions"><button>Discard order</button></div><p role="status"></p>'
    const summary=box.querySelector('p')
    const status=box.querySelector('[role=status]')
    const remove=box.querySelector('button')
    remove.id=onDiscard?'discardKite':'discardOrder'
    try{
      if(raw.length>512)throw Error()
      const save=JSON.parse(raw)
      const {order,phase,operator,book}=hallRules.replayOrder(save)
      const [stage,next]={
        held:['32 servers purchased','Check tenant access yourself or delegate to the crew.'],
        sample:['Checks underway','Decide if the timeout proves isolation.'],
        hold:['Missing evidence','Get the policy record for request 82.'],
        verified:['Checks complete','Hand over the hall for Kite’s signature.'],
        active:['Service started','Advance an hour to see the first rent earned.'],
        loss:['Server 17 offline','Review recovery and close the first bill.'],
        close:['Invoice issued','Advance an hour to collect '+dollars(book.due)+'.'],
        paid:['Payment received','Compare a $2.4M slot with keeping cash. Opening Hall 02 ends this save.']
      }[phase]
      box.querySelector('h3').textContent='Kite · '+stage
      box.querySelector('.savedBank').textContent=dollars(book.bank)+' in the bank'
      summary.textContent=(order.action==='spot'?'Spot':'Reserved')+' purchase'+
        (operator==='crew'?' · Field crew':operator==='read'?' · Your checks':'')+'. '+next
      if(phase==='paid'){
        const room=document.createElement('div')
        room.textContent=order.hosts+' servers · '+dollars(book.bank-readyFloor)+' above the $1M floor'
        summary.before(room)
      }
      const resume=document.createElement('button')
      resume.id=onDiscard?'resumeKite':'resumeOrder'
      resume.className='primary'
      resume.textContent='Resume Kite →'
      remove.before(resume)
      resume.onclick=()=>{
        try{if(read()!==raw){status.textContent=changed;return}}
        catch{status.textContent=unavailable;return}
        lead='CEO'
        el('opening').hidden=true
        readyRoute(raw,save)
      }
    }catch{
      summary.textContent='This order is damaged or from another edition. You can still play a new run.'
    }
    remove.onclick=async()=>{
      if(!confirm('Discard this ready-hall order? Engineering progress and saved invitations stay here.'))return
      try{
        if(!await replace(raw,null)){status.textContent=changed;return}
        if(onDiscard){onDiscard();return}
        if(!box.isConnected || el('desk').hidden)return
        sourcing()
        el('orderCard').textContent='Order discarded.'
      }catch{status.textContent='Could not discard this order. Reload to check your save.'}
    }
  }
  function session(root,raw,saved,back){
    const get=id=>root.getElementById(id)
    function notice(message){
      if(!get('orderStatus'))get('body').insertAdjacentHTML('afterend','<p class="note" role="status" id="orderStatus"></p>')
      get('orderStatus').textContent=message
    }
    function savedNote(){
      displayedOrder=raw
      const paid=hallRules.replayOrder(saved).phase==='paid'
      notice(paid?
        'Opening Hall 02 ends this save. Your fleet and balance carry forward in this tab. To keep this receipt for later, return home instead.':
        'Order saved in this browser. Resume it from the homepage.')
      const home=document.createElement('a')
      home.id='savedHome'
      home.href='./'
      home.textContent='← Return to saved runs'
      home.style.cssText='display:block;width:fit-content;color:#8af1cc;padding:12px 0;font-weight:600'
      get('orderStatus').append(home)
    }
    async function commit(next,done){
      const actions=get('actions')
      actions.replaceChildren()
      notice(next?'Saving your order…':'Closing your saved order…')
      if(next)hallRules.replayOrder(next)
      const value=next && JSON.stringify(next)
      let error
      try{
        if(!await replace(raw,value))error=changed
      }catch{error='Could not confirm this change. Reload to check the saved order.'}
      if(error){
        notice(error)
        const button=document.createElement('button')
        button.textContent='Back to sourcing'
        button.onclick=back
        actions.append(button)
        return
      }
      saved=next
      raw=value
      if(next)savedNote()
      done(next)
    }
    return {
      saved,enabled:!!saved,
      resumed(){savedNote()},
      missed(){if(this.enabled)notice('No servers purchased. No order was saved.')},
      offer(body){
        try{
          if(availableSlot()!==null){
            notice('This run is unsaved. Your earlier order stays available under CEO.')
            return
          }
        }catch{notice(unavailable);return}
        body.insertAdjacentHTML('beforeend','<label class="policy"><input id="saveOrder" type="checkbox" autocomplete="off">'+
          '<span>Save my purchase and each decision through Kite’s first payment in this browser.</span></label>'+
          '<p class="note">One unranked order. Saving starts when you buy servers and ends when you open Hall 02. Resume or discard on the homepage.</p>')
      },
      select(){
        this.enabled=!!get('saveOrder')?.checked
        if(this.enabled)notice('Saving starts when you buy the servers.')
      },
      purchase(held,market,command,done){
        commit({edition:'ready-hall/1',id:crypto.randomUUID(),held,market,command,steps:[]},done)
      },
      advance(step,done){
        commit({...saved,steps:[...saved.steps,step]},done)
      },
      retire(done){
        if(saved)commit(null,done)
        else done()
      }
    }
  }
  return {list,session,read}
})()

function hasOrderSave(){
  try{return readyOrders.read()!==null}catch{return false}
}

// In-page campaign branch. The user can return to the bid only before ordering.
function sourcing(){
  lead='CEO'
  scene(0,'CEO · Kite Robotics · Hall 01','How will you secure 32 servers?',
    '<p>Kite wants all 256 GPUs. Your first customer pays only after acceptance. Your first receipt can help you pursue Lumen Weather in Hall 02.</p>'+
    '<div id="orderCard" role="status"></div>'+
    '<div class="supplyCards">'+
    '<button id="readyRoute"><small>01 · Prebuilt fleet</small><strong>Buy a ready hall →</strong>'+
    '<span>Jump to the eve of month 3. Pay $500,000 for the right to buy at $20M or wait for tomorrow’s price.</span>'+
    '<em>Buy → verify service → collect rent</em></button>'+
    '<button id="customRoute"><small>02 · Design and build</small><strong>Commission a build →</strong>'+
    '<span>Check a $21.26M estimate, qualify the fabric and decide how to fund service.</span>'+
    '<em>Quote → commission → finance</em></button></div>'+
    '<p class="note">Choose one plan for this run. Both start with $25M. Collect rent to unlock Lumen’s proposal. New runs leave existing saves alone.</p>')
  readyOrders.list()
  el('readyRoute').onclick=()=>readyRoute()
  el('customRoute').onclick=bid
  action('Return to role selection',()=>{el('desk').hidden=true;el('opening').hidden=false;el('chooseRole').click()})
}
function readyRoute(raw=null,saved=null){
  const mount=el('supply')
  const root=mount.shadowRoot||mount.attachShadow({mode:'open'})
  const reset=()=>{root.replaceChildren();mount.hidden=true}
  mount.hidden=false
  el('desk').hidden=true
  chapters.splice(0,5,'Source','Buy','Verify','Accept','Earn')
  let released=false
  const back=()=>{reset();chapters.splice(0,5,'Bid','Design','Deploy','Accept','Grow');sourcing()}
  const slot=readyOrders.session(root,raw,saved,back)
  openReadyHall(root,{
    slot,back,
    floor:readyFloor,
    progress(plan,order,phase){
      const step=!plan?0:!order||!order.hosts?1:phase==='verified'?3:
        ['active','loss','close','paid'].includes(phase)?4:2
      trail(step)
    },
    continue(state){
      if(released || receipt)return
      const keep=hallDecision(state,false)
      const reserve=hallDecision(state,true)
      released=true
      slot.retire(()=>{
        reset()
        design=state.order.action==='spot'?'Ready · Spot supplier':'Ready · Held supplier'
        crew=state.operator==='read'?'You · Tenant checks':'Field crew'
        slotDecision(keep,reserve)
      })
    }
  })
}
function slotDecision(keep,reserve){
  // While deciding, the board shows the settled bank before any second deposit.
  const bank=keep.forecast.closing
  const slot=reserve.forecast.credit
  settlement=keep.forecast

  scene(4,'CEO · Month 4 · Kite paid','Reserve a second hall for Lumen?',
    '<p>Kite has all 256 GPUs through month 36. Lumen Weather will consider a separate 32-server fleet or an eight-server pilot. Neither contract is signed.</p>'+
    '<div class="task">'+line('Cash at collection',dollars(bank))+
    line('Protected cash floor',dollars(keep.forecast.floor))+
    line('New Hall 02 slot',dollars(slot))+
    line('Cash if you reserve',dollars(reserve.forecast.closing))+'</div>'+
    '<p>Pay now to qualify for the full proposal by month 4 close. The supplier applies the entire slot payment to your next fleet. It buys no servers today.</p>'+
    '<p>Keep the cash and you can still pitch the pilot with $1M above your floor by month 6. Your earlier Hall 01 purchase gives no Hall 02 credit.</p>')
  function commit(event,choice){
    if(!event.currentTarget.isConnected || event.detail>1 || receipt)return
    recordReceipt(choice.forecast,choice.books)
  }
  action('Pay $2.4M for the production slot',e=>commit(e,reserve),true)
  action('Keep cash for the pilot',e=>commit(e,keep))
}
