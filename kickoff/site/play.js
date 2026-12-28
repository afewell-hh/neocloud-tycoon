// A branching storyboard. Each screen reads a frozen outcome, never a live account.
const screenEl = document.querySelector('#screen')
const steps=['Meet your buyer','Price the build','Commit capital','Prove readiness','Collect rent','Decide what’s next']
const usd = (n,places=0)=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:places,maximumFractionDigits:places})
const row=(label,text)=>'<div class="row"><span>'+label+'</span><b>'+text+'</b></div>'
const btn=(action,text,alt=false)=>'<button data-action="'+action+'" class="'+(alt?'alt':'')+'">'+text+'</button>'
const info=(title,text)=>'<details><summary>'+title+'</summary><div class="note">'+text+'</div></details>'
const title=(k,t)=>'<div class="eyebrow">'+k+'</div><h2 tabindex="-1">'+t+'</h2>'
const para=t=>'<p>'+t+'</p>'
const cashText=c=>usd(c/100,2)
const amount=135020800
// Static destinations only. The external site can have its own saved inputs.
function research(question,action,destination,body) {
  return '<details class="research"><summary><span>'+question+
    '</span><small>NeoCloud <b>Economics</b></small></summary><div class="note">'+body+
    '<div class="edition">Model reference · '+figures.edition+'</div>'+
    '<a class="current" target="_blank" rel="noopener noreferrer" href="https://afewell-hh.github.io/neocloud-economics/'+destination+'">'+action+' ↗</a>'+
    '<div class="fine">Current research opens in a new tab. Its assumptions may differ. Your game stays here.</div></div></details>'
}
let key,early,late,choice
function restart(){
  key='sx';early=false;late=false;choice=''
  show('start')
}
function show(page) {
  const plan=figures.plans[key],fee=early?figures.fee:0,delay=early&&!late?2:3
  const outcome=plan[delay],bank=m=>outcome.cash[m]-fee*100
  const prior=bank(delay),close=bank(delay+1),expense=prior+amount-close
  const c=delay+1, slot=early?'Priority':'Standard'
  let step=0,body='',date='Before order',cash=2500000000,mode='empty',earning=0,status='Empty hall',due='No payments due'
  const hallPlan=()=>{mode='plan';status='Plan · no order'}
  function installed(){
    mode='hold';status='Sign-off blocked';date='Month '+delay;cash=prior;step=3
    due='No invoice yet'
  }
  function paid(){
    step=5;date='Month '+c;cash=close;mode='live';status='Kite · paid';earning=256;due='Next month ≈ $401,320'
  }
  const costs=()=>research('What drives this price?', 'Review the sources', '#method',
    row('32 B300-class servers',usd(plan.servers))+
    row(plan.count+' switches × '+usd(plan.switches/plan.count),usd(plan.switches))+
    row('Optics & cabling allowance',usd(plan.media))+
    row('Other equipment & delivery',usd(plan.other))+
    row(plan.name+' total',usd(plan.price))+
    para('Other costs include $80k freight, $360k frontend, $240k fit-out and $480k storage. Peak IT load is 540 kW of 1,000 kW reserved.')+
    para('<b>What to verify</b> · '+(key==='ib'?'The switch price is a listing. Six switches are a port estimate. Confirm the design and specialist coverage.':'Both Ethernet options use the same media allowance. Check the actual optics, quantities and support terms.')+
    ' This exercise assumes equal delivery time, $75k monthly payroll and $12k monthly support across plans. No supplier quote or qualification is implied.'))
  const explain=()=>info('Ask your advisor · scripted', 'A month earlier adds about $1,077,448 in project value before the fee. Pay only if the chance of starting in month 3 improves by more than 23.203 percentage points, assuming month 4 otherwise. We have no measured odds. '+(key==='sx'?'Spectrum-X needs about a 29.1% chance of month 3 for the paid project itself to break even. ':'')+'Check readiness before you book.')
  const receipt=()=>info('Trace the cash · '+plan.name, row('Founder equity',usd(25000000))+row('Equipment',usd(-plan.price))+row(slot+' slot',usd(-fee))+
    Array.from({length:delay},(_,i)=>row('Month '+(i+1)+' · site & operations',cashText(bank(i+1)-bank(i)))).join('')+
    row('Month '+c+' · expenses',cashText(-expense))+row('Before settlement',cashText(close-amount))+row('INV-01 · received',cashText(amount))+row('Bank balance',cashText(close))+
    'Closing balances round to cents. A carried fraction can move the last expense by a cent. Source edition '+figures.edition+' with a fictional contract.')
  switch(page){
    case 'start':
      body=title('Founder · First rent','You founded Northstar Compute.')+para('Kite Robotics wants a 256-GPU training cluster. You have an empty hall and <b>$25 million</b>. Kite pays only after it accepts your build.')+
        para('Collect your first rent payment without running out of cash.')+btn('offer','Review Kite’s offer →')+info('Inspect the empty hall','You have room for a 32-server build. No equipment or site charges until you commit.')
      break
    case 'offer':
      body=title('Kite Robotics · Fictional offer','Can you start in month 3?')+para('Kite wants all 256 GPUs. It pays for 85% of the hours and keeps exclusive access through month 36.')+
        row('Opening net rate','$8.50 / billed GPU-h')+row('Billed GPU-hours / month','158,848')+row('First month’s rent','$1,350,208')+
        para('Pass access and full-cluster tests, then get Kite’s signature. Start in month 4 and lose a selling month. Miss both slots and the offer expires.')+
        info('How and when do we get paid?', 'Sign by the previous month’s close. Invoice and collect at each service month’s end. 256 × 730 hours × 85% billed. The net rate drops 10% every 12 selling months. No further discount. Terms are synthetic.')+
        btn('plan','Plan the hall →')+btn('decline','Decline and keep my cash',true)
      break
    case 'decline':
      body=title('No commitments','Your $25 million is intact.')+para('You passed on Kite’s terms. No order was placed. Ask for a fresh offer with a longer launch window.')+btn('counter','Request a flexible start')+btn('start','Return to the hall',true)
      break
    case 'counter':
      body=title('Buyer reply','Kite needs the original end date.')+para('Kite will reopen the same bid through month 4. You can compare builds without spending or walk away.')+btn('offer','Reopen the offer')+btn('start','Stay uncommitted',true)
      break
    case 'plan':
      step=1;hallPlan()
      body=title('32 × 8 GPUs · No spend','Choose a build to preview.')+
        Object.entries(figures.plans).map(([id,p])=>'<button class="alt plan '+(key===id?'chosen':'')+'" aria-pressed="'+(key===id)+'" data-action="pick-'+id+'"><span>'+p.name+'<br><small>'+usd(25000000-p.price)+' left</small></span>'+usd(p.price)+'</button>').join('')+
        costs()+btn('book','Compare test slots →')+btn('offer','Back to the offer',true)
      break
    case 'book':
      step=2;hallPlan()
      body=title(plan.name+' · No spend','Buy a month of opportunity?')+
        para('The included slot targets month 4. Pay $250,000 now for a shot at month 3. If you miss, keep the month 4 slot. No refund.')+
        row('36-month value · standard',usd(plan[3].npv))+row('Priority · on time',usd(plan[2].npv-figures.fee))+row('Priority · slip',usd(plan[3].npv-figures.fee))+
        info('What does value mean?', 'Net present value discounts project cash flows at 12% per year. Negative means the project misses that hurdle even if rent comes in. The same slot terms apply to every build.')+explain()+
        btn('priority','Review priority · $250,000')+btn('standard','Review standard · included',true)+btn('plan','Compare builds',true)+
        research('What if delivery slips?', 'Compare server delivery scenarios', '#procurement',
          para('The $250,000 test slot is fictional. It buys a chance at earlier acceptance. If parts or qualified staff arrive too late, a test reservation alone cannot save the month.')+
          para('Kite’s contract ends in month 36. A delay costs selling time. Explore a separate supplier comparison to see how a fixed end date changes the decision.'))
      break
    case 'confirm':
      step=2;hallPlan()
      body=title('Purchase order · 01','Commit capital?')+row('Cash now',usd(25000000))+row(plan.name,usd(-plan.price))+row(slot+' slot',usd(-fee))+row('Cash after purchase',usd(bank(0)/100))+
        para('Site expenses start next month at about $376,951 per commissioning month. No rent until Kite signs and service begins.')+
        btn('order','Commit '+usd(plan.price+fee))+btn('book','Change slot',true)+btn('decline','Decline without spending',true)
      break
    case 'order':
      step=2;mode='hold';status='Installing · 32 servers';cash=bank(0);due='Next ≈ $376,951';date='Order placed'
      body=title('Purchase recorded','Your hall is taking shape.')+para(plan.name+' and the '+slot.toLowerCase()+' test slot cost '+usd(plan.price+fee)+'. You still have zero GPUs earning rent.')+
        btn('work','Advance to month '+delay+' checks →')
      break
    case 'work':
      installed()
      body=title('WO-01 · Acceptance blocked','Kite can connect. Is it safe to sign?')+para('Both access links run through switch A. Kite needs access even if either switch fails. You’ve paid '+cashText(bank(0)-prior)+' in commissioning costs so far.')+
        btn('report','Delegate to Relay Works · included')+btn('predict','Take the engineering work order',true)+
        (early&&!late?btn('slip','Wait for the standard slot',true):'')+
        info('Ask your advisor · scripted','Hold billing. INV-01 needs a signed acceptance. A full month of rent is $1,350,208. Check switch loss first. Network access alone cannot prove training performance.')
      break
    case 'predict':
      installed()
      body=title('WO-01 · Engineer','Predict the outage.')+para('Two links connect the Kite servers to switch A. Switch B has no link. Which single outage would disconnect Kite?')+
        btn('guessA','Loss of A')+btn('guessB','Loss of B',true)+btn('guessNone','Neither',true)
      break
    case 'failed':
      installed()
      body=title('WO-01 · Simulated checks',choice==='guessA'?'Correct. A is the only path.':'Losing A cuts both paths.')+
        row('Kite reachable','Pass')+row('Other tenant isolated','Pass')+row('A offline','Fail · no path')+row('B offline','Pass')+
        para('Each switch must carry Kite on its own. Change the second link, then retest.')+
        btn('report','Move link 2 to B and retest')+btn('work','Return to the founder',true)
      break
    case 'report':
      installed();status='Awaiting signature';mode='clear'
      body=title('WO-01 · Simulated evidence','Ready for Kite’s signature.')+
        para((choice?'You':'Relay Works')+' split the links across A and B. Access, isolation and both single-switch outages now pass.')+
        row('Access · revision 2','4 / 4 pass')+row('Training · 256 GPUs','100 / 100 / 100%')+
        info('What was actually proven?', 'The fictional separate training report covers three one-minute windows with an uplink out after recovery. Each must reach 100% of target. An average can hide a failed window. No hardware was tested.')+
        para('Kite must still sign before the month closes. No invoice yet.')+btn('signed','Request Kite’s sign-off →')
      break
    case 'signed':
      installed();mode='clear';status='Accepted · service next';due='Next ≈ $401,320'
      body=title('ACC-01 · Signed at month '+delay+' close','Kite accepts the cluster.')+para('All 256 GPUs start service next month. Your bank balance has not changed. Service expenses come out before Kite pays.')+
        btn('invoice','Run month '+c+' and invoice →')
      break
    case 'invoice':
      step=4;cash=close-amount;earning=256;mode='live';status='Service delivered';date='Month '+c;due='Invoice pending'
      body=title('INV-01 · Awaiting payment','You’ve earned the rent.')+row('Opening cash',cashText(prior))+row('Service costs',cashText(-expense))+row('158,848 hours × $8.50',usd(amount/100))+
        para('Kite settles at month-end. The invoice is still outstanding.')+btn('paid','Collect $1,350,208 →')
      break
    case 'paid':
      paid();step=4
      body=title('INV-01 · Settled','Your first rent is in.')+row('Kite paid',usd(amount/100))+row('This month’s cash gain',cashText(close-prior))+row('Projected 36-month value',usd(outcome.npv-fee))+
        para((outcome.npv-fee)<0?'You gained cash this month, but the project still misses its 12% return target.':'The project clears its 12% hurdle if the remaining assumptions hold.')+receipt()+btn('next','Read Kite’s next request →')+
        research('How does Kite’s rate compare?', 'Explore cash, profit and return', '#method',
          row('256 GPUs × 730 hours × 85%', '158,848 billed GPU-h')+
          row('Reference · $6.30 net', '$1,000,742.40')+
          row('Kite · $8.50 net',usd(amount/100))+
          para('The reference uses $7 less 10%. Kite’s fictional offer pays $8.50 net for the same hours. This receipt pays for one month. Project value also includes the equipment purchase and future costs and receipts.'))
      break
    case 'next':
      paid()
      body=title('Kite Robotics · Next decision','Should you sell a managed service?')+para('Kite asks about a managed cluster. They haven’t promised a premium. Your existing fleet is fully committed through month 36.')+
        row('License setup estimate','$300,000')+row('Build setup estimate','$1,087,840')+
        para('Both add ongoing costs. Choose what to investigate before spending.')+btn('seek','Ask for a signed commitment')+btn('stay','Keep the wholesale plan',true)+
        research('Would a managed service pay?', 'Compare wholesale, license and build', 'services.html',
          para('Keep wholesale as the baseline. What premium would cover the launch delay, software and staffing if fewer hours sold? Kite has made no commitment.')+
          para('Explore the tradeoff separately. Your fleet stays allocated to Kite through month 36.'))
      break
    case 'seek':case 'stay':
      paid()
      body=title('Next month · Preview ends',page==='seek'?'A price is still missing.':'Your reserve stays liquid.')+
        para(page==='seek'?'Kite will discuss a premium next month. What minimum price would cover licensing and support?':'You keep serving Kite. Next month, test how much a lower renewal price would cost you.')+
        para('No new expense or sale. Your original contract stands.')+receipt()+btn('restart','Try another strategy')
      break
    default:throw Error('Unknown screen')
  }
  document.querySelector('#steps').innerHTML=steps.map((s,i)=>'<li class="'+(i===step?'on':'')+'"><i>0'+(i+1)+'</i>'+s+'</li>').join('')
  screenEl.dataset.page=page
  screenEl.innerHTML='<div class="hud"><div><small>Cash · USD</small><strong>'+cashText(cash).replace(/\.00$/,'')+'</strong></div><div><small>GPUs earning</small><strong>'+earning+'</strong></div></div><div class="tag"><span>'+date+'</span><span>'+due+'</span></div>'+
    hall(mode)+'<div class="tag" style="margin:0 0 13px"><span>Hall 01 · '+(mode==='empty'?'0':mode==='plan'?'256 planned':'256')+' GPUs</span><span class="'+(mode==='hold'?'warn':'good')+'">'+status+'</span></div><section class="sheet">'+body+'</section>'
}
function route(e) {
  const control=e.target.closest('button')
  if(!control)return
  let action=control.dataset.action||'restart'
  if(action==='restart')restart()
  else{
    if(action.startsWith('pick-')){key=action.slice(5);action='plan'}
    if(action==='priority'||action==='standard'){early=action==='priority';action='confirm'}
    if(action==='slip'){late=true;action='work'}
    if(action==='work')choice=''
    if(action==='decline'){early=false;late=false}
    if(action.startsWith('guess')){choice=action;action='failed'}
    show(action)
  }
  screenEl.querySelector('h2').focus({preventScroll:true})
  window.scrollTo(0,0)
}
document.querySelector('article').addEventListener('click',route)
document.querySelector('#begin').addEventListener('click',()=>{
  document.querySelector('#welcome').hidden=true
  document.querySelector('#campaign').hidden=false
  restart()
  screenEl.querySelector('h2').focus({preventScroll:true})
  window.scrollTo(0,0)
})
