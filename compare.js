// Both columns share the selected design, settlement, protected floor and delay settings.
function compareOffers(f,full,cages,links,shocks,prepay=false){
  return [1,2].map(offer=>{
    const plan=lumen.size(f,full,cages,links,offer)
    const runway=plan.issues.length || plan.margin<0 ? null :
      projectRunway(full,plan.cash,f.floor,shocks,prepay)
    return {offer,plan,runway}
  })
}

const comparisonPanel=`<details id="compare"><summary>Compare investor offers</summary>
  <div id="offerGrid"></div></details>`

function paintOffers(f,full,draft,select){
  const {cages,links,offer,shocks={}}=draft
  const {offers,nodes}=lumen.terms(full)
  const {stakes}=lumen
  const pair=compareOffers(f,full,cages,links,shocks,draft.prepay)
  const delays=[shocks.install?'installation':null,shocks.retest?'acceptance':null,shocks.late?'payment':null].filter(Boolean)
  const signed=n=>(n<0?'−':'')+dollars(Math.abs(n))
  const grid=el('offerGrid')
  const focus=grid.contains(document.activeElement)
  const row=(label,value)=>`<tr><th scope="row">${label}</th>${pair.map(item=>'<td>'+value(item)+'</td>').join('')}</tr>`
  const run=pair.find(item=>item.runway)?.runway
  const outcome=({plan,runway})=>{
    if(plan.issues.length) return 'Revise fabric'
    if(!runway) return 'Purchase blocked'
    return runway.breach?'Breach · M'+runway.breach.month:'Covered to M'+runway.collection
  }
  grid.innerHTML=`
    <p>${nodes} nodes · ${cages}-cage switches · ${dollars(f.floor)} floor<br>
      ${delays.length?'Delayed by one month · '+delays.join(', '):'On schedule · No delays'}<br>
      ${draft.prepay?'40% advance · 5% off invoice one':'Standard billing'}</p>
    <table aria-label="Conditional Hall 02 funding comparison">
      <thead><tr><th scope="col">Investor stake</th>${pair.map(item=>`<th scope="col">${stakes[item.offer]}%</th>`).join('')}</tr></thead>
      <tbody>
      ${row('Founder keeps',item=>(100-stakes[item.offer])+'%')}
      ${row('Equity raised',item=>dollars(offers[item.offer]))}
      ${row('Cash after equipment',item=>signed(item.plan.cash))}
      ${row('Purchase margin',item=>signed(item.plan.margin))}
      ${draft.prepay?row('Advance less refund',item=>item.runway?dollars(item.runway.advance-item.runway.refund):'—'):''}
      ${row(draft.prepay?'Before final balance':'Cash before payment',item=>item.runway?signed(item.runway.beforeSettlement):'—')}
      ${run?.minimum<run?.beforeSettlement?row('Low before advance',item=>item.runway?dollars(item.runway.minimum):'—'):''}
      ${row('Margin over floor',item=>item.runway?signed(item.runway.margin):'—')}
      ${row('Result',item=>`<strong class="${item.runway && !item.runway.breach?'covered':'short'}">${outcome(item)}</strong>`)}
      </tbody>
    </table>
    <p class="note">Purchase margin reserves the floor and startup buffer. ${run?
      'Then spend '+dollars(run.rows.reduce((total,r)=>total+r.cost,0))+' through M'+run.collection+' before settlement. '+(shocks.late?'That includes two service months. ':'')+
      'Negative margins show the full funding gap.':'Runway requires a valid design and a funded purchase.'}</p>
    <p>The extra 10% of Northstar raises ${dollars(offers[2]-offers[1])} more.</p>
    <div class="offerActions">${pair.map(item=>`<button data-equity="${item.offer}" aria-pressed="${item.offer===offer}" ${item.runway?'':'disabled'}>${item.offer===offer?'Selected':'Try'} ${stakes[item.offer]}%</button>`).join('')}</div>
    <p class="note">Choosing an offer updates the draft only. You can still hold the build.</p>`
  for(const button of grid.querySelectorAll('button')) button.onclick=()=>{
    const next=Number(button.dataset.equity)
    if(next!==offer) select(next)
  }
  if(focus) grid.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
}
