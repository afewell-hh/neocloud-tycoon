// Isolated Hall 02 stress case. All cash flows use integer USD cents.
function runwayTerms(full){
  const target=full?9:12
  const setup=full?15000000:5000000
  const service=full?30000000:10000000
  const rent=full?128000000:32000000
  return {target,setup,service,rent,deposit:rent*40/100,concession:rent*5/100}
}
function projectRunway(full,cash,floor,{install=false,retest=false,late=false}={},prepay=false){
  const {target,setup,service,rent,deposit,concession}=runwayTerms(full)
  const advance=prepay?deposit:0
  const discount=prepay?concession:0
  const refund=install||retest?advance:0
  const balance=rent-discount-(advance-refund)
  const opening=cash
  const rows=[]
  let month=target-1
  // The equipment gate has already cleared. Only the balance can be delayed.
  if(advance){
    cash+=advance
    rows.push({month,label:'Advance received',cost:0,change:advance,cash})
  }
  function spend(label,cost){
    if(refund && month===target){
      cash-=refund
      rows.push({month,label:'Missed start · Refund',cost:0,change:-refund,cash})
    }
    cash-=cost
    rows.push({month:month++,label,cost,change:-cost,cash})
  }
  if(install) spend('Installation delay',setup)
  if(retest) spend('Installed · acceptance failed',setup)
  spend(retest?'Retest passed · signed':'Installed · accepted and signed',setup)
  const start=month
  spend('Service · invoice 1',service)
  if(late) spend('Service · invoice 2',service)
  // A full-build advance can exceed all costs before the first settlement.
  const initial={cash:opening,month:target-1,label:'Before advance'}
  const breach=opening<floor?initial:rows.find(row=>row.cash<floor)
  const minimum=Math.min(opening,cash)
  const lowMonth=opening<cash?initial.month:month-1
  return {rows,target,start,setup,service,rent,advance,refund,discount,balance,breach,lowMonth,minimum,beforeSettlement:cash,margin:minimum-floor,
    collection:month-1,closing:breach?null:cash+balance,outstanding:breach?null:late?rent:0}
}

function showRunway(f,full,draft){
  const base=runwayTerms(full)
  const signedMoney=n=>n<0?'−'+dollars(-n):dollars(n)
  scene('Runway','Hall 02 · Optional stress test','Can you fund service until Lumen settles?',`
    <p>Assume Lumen agrees to the selected terms before installation and will accept a later start. Carry your projected purchase cash to M${base.target-1} opening. Kite funds its own operations. Ignore all other cash flows.</p>
    <div class="task"><div id="purchaseCash"></div>${line('Protected floor',dollars(f.floor))}
    <p class="note">The startup buffer is available to spend. Each installation or retest month costs ${dollars(base.setup)}. Each service month costs ${dollars(base.service)} before collection.</p></div>
    <div class="customerTerms">
      <small>Lumen’s counteroffer</small>
      <p>“We’ll advance ${dollars(base.deposit)} after equipment funding for ${dollars(base.concession)} off our first month. Miss M${base.target} and return the advance in full. We keep the discount.”</p>
      <div class="actions" role="group" aria-label="Lumen payment terms">
        <button id="standardBill">Standard billing</button>
        <button id="prepay">Preview 40% upfront</button>
      </div>
      <div id="deal" aria-live="polite"></div>
    </div>
    <button id="mapDraft">Inspect switches and simulate outages →</button>
    <details id="readiness">
      <summary>Check the Hall 02 uplinks</summary>
      <div id="checkBody"></div>
    </details>
    <p id="refundTest" role="status"></p>
    <div class="shocks" role="group" aria-label="Add one month for each delay">
      <button id="install" aria-pressed="false">Installation slips</button>
      <button id="retest" aria-pressed="false">Acceptance fails</button>
      <button id="late" aria-pressed="false">Payment slips</button>
    </div>
    <p class="note">Each selected event adds one month. A failed test requires a passing rerun and service acceptance. A payment delay affects the balance only. Service continues.</p>
    ${comparisonPanel}
    <div id="lowPoint" aria-live="polite"></div>
    <details id="trace"><summary>Trace monthly costs and cash</summary><div id="schedule"></div></details>
    <p class="note">Fictional equipment and operating forecast. No new contract, ownership change or cash posting.</p>`)
  const shocks={install:false,retest:false,late:false,...draft.shocks}
  setupReadiness(full,draft,refresh)
  for(const key of Object.keys(shocks)) el(key).setAttribute('aria-pressed',String(shocks[key]))
  for(const id of ['standardBill','prepay']) el(id).onclick=()=>{
    draft.prepay=id==='prepay'
    refresh()
  }
  function refresh(){
    const p=lumen.size(f,full,draft.cages,draft.links,draft.offer)
    const stake=lumen.stakes[draft.offer]
    el('purchaseCash').innerHTML=line('After equipment',dollars(p.cash))+line('Founder retains',(100-stake)+'%')
    paintOffers(f,full,{...draft,shocks},next=>{
      draft.offer=next
      refresh()
    })
    const r=projectRunway(full,p.cash,f.floor,shocks,draft.prepay)
    el('standardBill').setAttribute('aria-pressed',String(!draft.prepay))
    el('prepay').setAttribute('aria-pressed',String(!!draft.prepay))
    const deal=r.advance?
      line('M'+(base.target-1)+' advance',dollars(r.advance))+
      (r.refund?line('M'+base.target+' refund due',dollars(r.refund)):'')+
      line('First month after 5% discount',dollars(r.rent-r.discount))+
      line('Balance due at M'+r.collection+' close',dollars(r.balance)):
      line('Full price due at M'+r.collection+' close',dollars(r.rent))
    el('deal').innerHTML=deal+(r.refund?'<p>Delivery slipped. Refund at M'+r.target+' opening before paying costs. The first month stays discounted.</p>':'')
    const reviewed=draft.review===readinessKey(full,draft)
    el('mapDraft').onclick=()=>openTopology({full,draft,plan:p,floor:f.floor,shocks,reviewed})
    const needsCheck=draft.prepay && !reviewed
    el('readiness').querySelector('summary').textContent=reviewed?'Uplink plan checked · Commissioning pending':
      needsCheck?'Review uplinks to keep the advance forecast':'Check the Hall 02 uplinks'
    const stress=projectRunway(full,p.cash,f.floor,{...shocks,retest:true},true)
    el('refundTest').textContent=draft.prepay?
      'Commissioning pending. With one failed acceptance test and the other selected delays, refund at M'+base.target+
      ' opening. '+dollars(Math.abs(stress.margin))+(stress.breach?' short of the floor.':' above the floor.'):''
    const risk=r.breach
    draftBoard(lumen.terms(full).nodes,'Floor protected',stake,p,r)
    el('lowPoint').innerHTML=`<h3>${risk?'First floor breach · M'+risk.month:'Floor protected through M'+r.collection}</h3>
      <div class="amount">${dollars(Math.abs(r.margin))} ${risk?'needed':'to spare'}</div>
      <p>${risk?'Hold before committing. The gap covers all costs through the first planned collection. Later rent cannot repair an earlier breach.':'Minimum cash stays at or above your floor before final settlement of invoice one.'}</p>
      ${line('Service target → forecast','M'+r.target+' → M'+r.start)}
      ${line('Lowest cash · M'+r.lowMonth+(r.minimum<r.beforeSettlement?' before advance':''),signedMoney(r.minimum))}
      ${r.minimum<r.beforeSettlement?line('Before M'+r.collection+' settlement',signedMoney(r.beforeSettlement)):''}
      ${risk?line('Collection','Blocked'):line('Balance paid at M'+r.collection+' close',dollars(r.balance))+line('Closing cash',dollars(r.closing))+line('Still owed by Lumen',dollars(r.outstanding))}`
    el('schedule').innerHTML='<p>Apply any advance or refund before opening costs. Confirm service acceptance at close before service starts. Rows after a breach assume unfunded spending to show the total gap.</p>'+
      r.rows.map(row=>line('M'+row.month+' · '+row.label+' ('+(row.change>0?'+':'−')+dollars(Math.abs(row.change))+')',signedMoney(row.cash))).join('')
    el('next').replaceChildren()
    if(needsCheck) action('Review the uplink plan',()=>{
      el('readiness').open=true
      el('readiness').querySelector('summary').focus()
      el('readiness').scrollIntoView({block:'start'})
    },true)
    if(!risk && !needsCheck) action('Keep this forecast',()=>{
      stop('Runway review · M'+r.collection,
      '<p>Service starts in M'+r.start+'. Invoice one settles after operating costs. Confirm the delivery window and buyer terms before committing.</p>'+
      (draft.prepay?'<p>Uplink plan R2 checked. '+el('refundTest').textContent+'</p>':'')+
      deal+line('Lowest cash',dollars(r.minimum))+line('Projected closing cash',dollars(r.closing))+
      line('Still owed by Lumen',dollars(r.outstanding))+'<p>No signed Lumen contract or funds posted.</p>','Closed')
      draftBoard(lumen.terms(full).nodes,'Forecast reviewed',stake,p,r)
    },true)
    action('Revise equipment or equity',()=>planLumen(f,full,{...draft,shocks}))
    action('Hold the expansion',()=>stop('Hall 02 remains on hold.',
      '<p>No equipment or equity changes.</p>'+line('Cash unchanged',dollars(f.closing))+
      line('Additional funding needed for this forecast',dollars(Math.max(0,-r.margin))),'Closed'))
  }
  for(const key of Object.keys(shocks)) el(key).onclick=()=>{
    shocks[key]=!shocks[key]
    el(key).setAttribute('aria-pressed',String(shocks[key]))
    refresh()
  }
  refresh()
}
