// Isolated Hall 02 stress case. All cash flows use integer USD cents.
function runwayTerms(full){
  const target=full?9:12
  const setup=full?15000000:5000000
  const service=full?30000000:10000000
  const rent=full?128000000:32000000
  return {target,setup,service,rent}
}
function projectRunway(full,cash,floor,{install=false,retest=false,late=false}={}){
  const {target,setup,service,rent}=runwayTerms(full)
  const rows=[]
  let month=target-1
  function spend(label,cost){
    cash-=cost
    rows.push({month:month++,label,cost,cash})
  }
  if(install) spend('Installation delay',setup)
  if(retest) spend('Installed · acceptance failed',setup)
  spend(retest?'Retest passed · signed':'Installed · accepted and signed',setup)
  const start=month
  spend('Service · invoice 1',service)
  if(late) spend('Service · invoice 2',service)
  const breach=rows.find(row=>row.cash<floor)
  return {rows,target,start,setup,service,rent,breach,minimum:cash,margin:cash-floor,
    collection:month-1,closing:breach?null:cash+rent,outstanding:breach?null:late?rent:0}
}

function showRunway(f,full,draft){
  const base=runwayTerms(full)
  const signedMoney=n=>n<0?'−'+dollars(-n):dollars(n)
  scene('Runway','Hall 02 · Optional stress test','Can you reach Lumen’s first payment?',`
    <p>Assume Lumen proceeds and accepts a later start. Carry your projected purchase cash to M${base.target-1} opening. Kite funds its own operations. Ignore all other cash flows.</p>
    <div class="task"><div id="purchaseCash"></div>${line('Protected floor',dollars(f.floor))}
    <p class="note">The startup buffer is available to spend. Each installation or retest month costs ${dollars(base.setup)}. Each service month costs ${dollars(base.service)} before collection.</p></div>
    <div class="shocks" role="group" aria-label="Add one month for each delay">
      <button id="install" aria-pressed="false">Installation slips</button>
      <button id="retest" aria-pressed="false">Acceptance fails</button>
      <button id="late" aria-pressed="false">Payment slips</button>
    </div>
    <p class="note">Each selected event adds one month. A failed test requires a passing rerun and signature. Service continues during a payment delay.</p>
    ${comparisonPanel}
    <div id="lowPoint" aria-live="polite"></div>
    <details id="trace"><summary>Trace monthly costs and cash</summary><div id="schedule"></div></details>
    <p class="note">Fictional equipment and operating forecast. No new contract, ownership change or cash posting.</p>`)
  const shocks={install:false,retest:false,late:false,...draft.shocks}
  for(const key of Object.keys(shocks)) el(key).setAttribute('aria-pressed',String(shocks[key]))
  function refresh(){
    const p=lumen.size(f,full,draft.cages,draft.links,draft.offer)
    const stake=lumen.stakes[draft.offer]
    el('purchaseCash').innerHTML=line('After equipment',dollars(p.cash))+line('Founder retains',(100-stake)+'%')
    paintOffers(f,full,{...draft,shocks},next=>{
      draft.offer=next
      refresh()
    })
    const r=projectRunway(full,p.cash,f.floor,shocks)
    const risk=r.breach
    draftBoard(lumen.terms(full).nodes,'Floor protected',stake,p,r)
    el('lowPoint').innerHTML=`<h3>${risk?'First floor breach · M'+risk.month:'Floor protected through M'+r.collection}</h3>
      <div class="amount">${dollars(Math.abs(r.margin))} ${risk?'needed':'to spare'}</div>
      <p>${risk?'Hold before committing. The gap covers all costs through the first planned collection. Later rent cannot repair an earlier breach.':'Minimum cash stays at or above your floor before the first receipt.'}</p>
      ${line('Service target → forecast','M'+r.target+' → M'+r.start)}
      ${line('Low before M'+r.collection+' collection',signedMoney(r.minimum))}
      ${risk?line('Collection','Blocked'):line('Invoice 1 paid at M'+r.collection+' close',dollars(r.rent))+line('Closing cash',dollars(r.closing))+line('Still owed by Lumen',dollars(r.outstanding))}`
    el('schedule').innerHTML='<p>Pay costs at opening. Accept and sign at close before service. Rows after a breach assume unfunded spending to show the total gap.</p>'+
      r.rows.map(row=>line('M'+row.month+' · '+row.label+' (−'+dollars(row.cost)+')',signedMoney(row.cash))).join('')
    el('next').replaceChildren()
    if(!risk) action('Keep this forecast',()=>{
      stop('Runway review · M'+r.collection,
      '<p>Service starts in M'+r.start+'. The first payment clears after operating costs. Confirm the delivery window and buyer terms before committing.</p>'+
      line('Lowest cash',dollars(r.minimum))+line('Projected closing cash',dollars(r.closing))+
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
