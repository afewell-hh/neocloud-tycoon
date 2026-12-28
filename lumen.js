// Tycoon scenario assumptions. Monetary amounts are USD cents.
const lumen=(()=>{
  function screen(f,full){
    const reasons=[]
    if(full && !f.credit) reasons.push('No production slot was reserved.')
    if(full && f.paidIn>4) reasons.push('The M4 deadline passed before collection. Your supplier terms are unchanged.')
    const gap=100000000-(f.closing-f.floor)
    if(!full && gap>0) reasons.push('Available cash falls '+dollars(gap)+' short of the $1M requirement.')
    if(!full && f.paidIn>6) reasons.push('The M6 pilot deadline has passed.')
    return reasons
  }

  function terms(full){
    return full
      ? {nodes:32,buffer:25000000,offers:[0,1800000000,1875000000]}
      : {nodes:8,buffer:10000000,offers:[0,210000000,290000000]}
  }

  function size(f,full,cages,links,offer){
    const {nodes,buffer,offers}=terms(full)
    const issues=[]
    const leaf=nodes+2*links,spine=4*links
    if(2*links!==nodes) issues.push('Match '+nodes+' × 800G of server capacity per leaf with equal uplinks to two spines. Price assumes exactly 1:1.')
    if(leaf>cages) issues.push('Each leaf needs '+leaf+' cages including the server breakouts.')
    if(spine>cages) issues.push('Each spine needs '+spine+' cages for four leaves.')
    // Price the required wiring, even when the proposed link count fails.
    const equipment=nodes*65000000+12*(cages===32?2400000:3840000)
    const due=equipment-f.credit
    const cash=f.closing+offers[offer]-due
    const margin=cash-f.floor-buffer
    return {issues,leaf,spine,equipment,due,cash,margin}
  }
  return {screen,terms,size,stakes:[0,20,30]}
})()

function planLumen(f,full,draft){
  const {nodes,buffer,offers}=lumen.terms(full)
  const {stakes}=lumen
  scene('Plan','Hall 02 · Conditional equipment plan',nodes+' nodes for Lumen Weather',`
    <p>Design a separate two-plane fabric. Keep your cash floor plus ${dollars(buffer)} for startup. Test how much of Northstar you would give up to fund the equipment.</p>
    <div class="proposals">
      <div class="task"><small>01 · Backend per plane</small>
        <p>Each node sends eight 400G legs across four leaves. Each leaf uses one 800G breakout cage per node. Match that bandwidth exactly with native 800G links split equally between two spines.</p>
        <label>800G links from each leaf to each spine
          <select id="links">${[2,4,8,16,32].map(n=>`<option>${n}</option>`).join('')}</select></label>
        <label>Switch package · all 12 switches
          <select id="cages"><option value="32">32 cages · $24,000 each</option><option value="64">64 cages · $38,400 each</option></select></label>
        <div id="ports"></div>
      </div>
      <div class="task"><small>02 · Funding at purchase</small>
        <p>Allow $650,000 per node including media, plus switches. Apply any paid slot credit once. Assume a new investor funds at purchase for a stake in the whole company.</p>
        <label>Conditional equity offer
          <select id="stake">${offers.map((amount,i)=>`<option value="${i}">${i?dollars(amount)+' for '+stakes[i]+'%':'Use cash only'}</option>`).join('')}</select></label>
        <div id="funding"></div>
      </div>
    </div>
    ${comparisonPanel}
    <div id="assessment" aria-live="polite"></div>
    <p class="note">Fictional allowances. No order or equity changes. Excludes future rent, invoices and ongoing costs. A balanced design still needs OEM, site, schedule and acceptance review.</p>`)
  function recalculate(){
    const links=Number(el('links').value), cages=Number(el('cages').value), offer=Number(el('stake').value)
    if(draft && (draft.cages!==cages || draft.links!==links)) draft.review=null
    const p=lumen.size(f,full,cages,links,offer)
    paintOffers(f,full,{cages,links,offer,shocks:draft?.shocks,prepay:draft?.prepay},next=>{
      el('stake').value=next
      recalculate()
    })
    el('ports').innerHTML=line('Cages per leaf',p.leaf+' / '+cages)+line('Cages per spine',p.spine+' / '+cages)+
      line('Per leaf · down / up',nodes*800+' / '+links*1600+' Gb/s')
    el('funding').innerHTML=line('Equipment estimate',dollars(p.equipment))+line('Credit',dollars(f.credit))+
      line('Still to fund',dollars(p.due))+line('Bank cash',dollars(f.closing))+line('Protected floor',dollars(f.floor))
    const status=p.issues.length?'Revise the fabric':p.margin<0?'Funding gap':'Ready for diligence'
    draftBoard(nodes,status,stakes[offer],p)
    el('assessment').innerHTML='<h3>'+status+'</h3>'+p.issues.map(issue=>'<p>'+issue+'</p>').join('')+
      line(p.margin<0?'Short of floor and startup buffer':'Above floor and startup buffer',dollars(Math.abs(p.margin)))+
      line('Ownership retained',(100-stakes[offer])+'%')
    el('next').replaceChildren()
    if(!p.issues.length && p.margin>=0) action('Recommend for diligence',()=>{
      scene('Runway','Hall 02 · Equipment plan ready','Planning brief · '+nodes+' nodes',
      '<p>Request a delivery and financing review for M'+(full?9:12)+'. Keep Kite’s fleet dedicated.</p>'+
      line('Switches','12 × '+cages+' cages')+line('Links per leaf to each spine',links)+
      line('Equipment after credit',dollars(p.due))+line('Proposed equity',dollars(offers[offer])+' for '+stakes[offer]+'%')+
      (draft?.prepay?line('After funding','40% refundable advance · 5% off invoice one'):'')+
      line('Projected cash after purchase',dollars(p.cash))+line('Floor plus startup buffer',dollars(f.floor+buffer))+
      '<p>Verify power, cooling, optics, delivery and operating runway before promising service. No new order, ownership change or contract.</p>')
      draftBoard(nodes,status,stakes[offer],p)
      action('Test operating runway →',()=>showRunway(f,full,{links,cages,offer,review:draft?.review,shocks:draft?.shocks,prepay:draft?.prepay}))
      action('Start a new run',()=>location.reload())
    },true)
    action('Hold the build',()=>stop('Hall 02 remains on hold.',
      '<p>You kept the proposal open for review. No new order or equity issued.</p>'+line('Cash unchanged',dollars(f.closing))+line('Supplier credit',dollars(f.credit)),'Closed'))
  }
  if(draft){
    el('links').value=draft.links
    el('cages').value=draft.cages
    el('stake').value=draft.offer
  }
  for(const id of ['links','cages','stake']) el(id).onchange=recalculate
  recalculate()
}
