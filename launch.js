// A sealed, scripted example. Neither the choices nor the outcomes mutate the bid.
const launchWindow=(()=>{
  const c=launchCase
  const money=n=>(n<0?'−':'')+'$'+Math.round(Math.abs(n)).toLocaleString('en-US')
  const delta=n=>(n>0?'+':'')+money(n)
  const labels={priority:'Priority slot',standard:'Standard slot',pass:'Pass on bid'}
  const clauses=['fixed','full']
  const names={fixed:'Fixed end',full:'Full term'}
  const news={
    ready:'Kite could sign on schedule for either slot. A priority order starts in month 3 and a standard order in month 4.',
    delayed:'Kite needed another month to validate its workload. Either order would start in month 4. Only a priority buyer pays the fee.',
    expired:'Kite missed the signature deadline. No service starts. Only a purchased fleet incurs expenses.'
  }
  const modal=el('launchWindow'), body=el('windowBody')
  let picks=[]
  const report='ready'

  function render(html,focus=true){
    body.innerHTML=html
    if(focus){
      modal.scrollTop=0
      body.querySelector('h2').focus({preventScroll:true})
    }
  }
  function calendar(full){
    // One tick per month. Every row begins at month 1 and ends at month 37.
    return `<div class="lc-calendar">
      <small>Potential service · if approved on time</small>
      ${[3,4].map(start=>{
        const end=full?start+33:36
        return `<div><span>${start===3?'Priority':'Standard'}</span><span class="lc-track" aria-hidden="true">${Array.from({length:37},(_,i)=>`<i class="${i+1>=start&&i+1<=end?'on':''}"></i>`).join('')}</span><b>M${start}–${end} · ${end-start+1} mo</b></div>`
      }).join('')}
    </div>`
  }
  function decide(){
    const full=picks.length===1
    const term=full?'full':'fixed'
    const gain=c.early-c[term]
    const left=c.opening-c.capex
    render(`<small class="tag">Kite Robotics &nbsp; / &nbsp; Offer ${picks.length+1} of 2</small>
      <h2 tabindex="-1">${full?'One clause changed. Same choice?':'Is an earlier launch worth '+money(c.fee)+'?'}</h2>
      <p data-practice><strong>Practice only. Your campaign cash stays unchanged.</strong></p>
      <p>${full?`You chose <strong>${labels[picks[0]]}</strong> on the first draft. Start again with the same budget and equipment. Only the end date changes.`:`You run Northstar Compute. Kite wants 256 GPUs at $8.50 per billed GPU-hour. Your installer has one early test slot. Kite may need extra time to sign.`}</p>
      <div class="lc-clause"><small>${names[term]} · ${full?'Draft B':'Draft A'}</small>
        <strong>${full?'Kite buys 34 selling months, whenever service starts.':'Kite leaves after month 36, even if service starts late.'}</strong>
      </div>
      ${calendar(full)}
      <p>${money(c.opening)} less ${money(c.capex)} of equipment leaves <strong>${money(left)}</strong> before commissioning. Priority costs ${money(c.fee)} today, even if Kite delays.</p>
      <details id="windowMath">
        <summary>Ask finance · What would have to go right?</summary>
        <p>Starting in month 3 instead of 4 adds <strong>${money(gain)}</strong> in today’s dollars before the slot fee. ${gain>c.fee?`Priority pays off if it improves the chance of a month 3 start by more than ${(c.fee*100/gain).toFixed(2)} percentage points. We don’t know the odds.`:'Even a certain one-month gain cannot cover the fee. You still get 34 months of sales.'}</p>
        <p>At 85% assumed billing, sales start at $1,350,208 per month. Commissioning costs about $376,951 per month before service. This comparison assumes acceptance in time for a month 3 or 4 start. Net present value (NPV) measures project value after costs and a 12% required return.</p>
      </details>
      <div class="lc-options">
        <button data-pick="priority">Try priority<span>Would leave ${money(left-c.fee)}</span></button>
        <button data-pick="standard">Try standard<span>Would leave ${money(left)}</span></button>
        <button data-pick="pass">Pass on bid<span>Would keep ${money(c.opening)}</span></button>
      </div>
      <p class="lc-note">Two fictional bids for the same hall. Choose both before you see the buyer’s report.</p>`)
    for(const button of body.querySelectorAll('[data-pick]'))button.onclick=()=>{
      picks.push(button.dataset.pick)
      if(picks.length===1)decide()
      else results(report)
    }
  }
  function card(term,i,view){
    const choice=picks[i], pass=choice==='pass', paid=choice==='priority'
    const expired=view==='expired', early=paid&&view==='ready'
    const premium=view==='ready'?c.early-c[term]-c.fee:-c.fee
    const advantage=paid?premium:-premium
    const balance=pass?c.opening:c.beforeRent[early?0:1]/100-(paid?c.fee:0)
    const value=pass?0:(early?c.early:c[term])-(paid?c.fee:0)
    return `<article>
      <small>${names[term]}</small><h3>${labels[choice]}</h3>
      <b class="lc-amount ${value<0?'loss':'gain'}">${pass?'No purchase':expired?'$0 collected':money(value)}</b>
      <p>${pass?'No contract or new capacity':expired?'Idle hall · future value unknown':`Project NPV · month ${early?3:4} start`}</p>
      <p>${money(balance)} ${pass?'retained':expired?'cash at month 3 close':'cash before first service'}</p>
      <p>Fee paid · ${money(paid?c.fee:0)}</p>
      ${pass||expired?'':`<hr><p>${paid?'Priority vs standard':'Standard vs priority'} · NPV<br><strong class="${advantage<0?'loss':'gain'}">${delta(advantage)}</strong></p>`}
    </article>`
  }
  function results(view,focus=true){
    const declined=picks.every(choice=>choice==='pass')
    render(`<small class="tag">${view===report?'Buyer report · choices locked':'What if · same choices'}</small>
      <h2 tabindex="-1">${view==='ready'?'Kite was ready on time.':view==='delayed'?'The early slot went unused.':'The deal fell through.'}</h2>
      <div class="lc-tabs" role="group" aria-label="Compare buyer outcomes">${[['ready','On time'],['delayed','One month late'],['expired','No signature']].map(([key,title])=>`<button data-view="${key}" aria-pressed="${view===key}">${title}</button>`).join('')}</div>
      <p data-report role="status">${declined?'You passed on both drafts. No equipment was ordered or contract signed. The slot comparison below is hypothetical.':news[view]} ${declined||view==='expired'?'':'Project NPV is forecast value above the required return. No cash has been collected.'}</p>
      <div class="lc-grid">${clauses.map((k,i)=>card(k,i,view)).join('')}</div>
      <p>${view==='ready'?'With a fixed end, priority saves a selling month. With a full term it only shifts sales earlier and avoids a month of commissioning. Those savings fall short of the fee.':view==='delayed'?'The fee bought an opportunity. With no earlier service, both options deliver the same rent.':'Cash includes commissioning through month 3 on any purchased fleet. With no replacement tenant or resale estimate, a lifetime return would be speculation.'}</p>
      <details><summary>Check the numbers and assumptions</summary>
        <p>Fictional $8.50 × 256 GPUs × 730 hours × 85% assumed billed share = $1,350,208 in the first selling month. Rate falls 10% after each 12 selling months. Payment at month end, no debt or resale. The fee comes out once, today.</p>
        <p>Net present value discounts monthly cash flows at 12% annually. Each comparison shows your slot’s value minus the other slot’s value under the same draft. Commissioning costs about $376,951 per month before service.</p>
        <p>OCP fleet · <a href="https://afewell-hh.github.io/neocloud-economics/releases/${c.edition}.json" target="_blank" rel="noopener">NeoCloud Economics ${c.edition} inputs ↗</a>. The model stops at month 36. For a delayed full term Tycoon adds one month at the final selling rate and operating cost. ${money(c.tail)} net in month 37 is worth ${money(c.extra)} today. Outcomes are scripted examples, with no market odds assigned.</p>
      </details>
      <div class="lc-tabs"><button id="returnBid">Return to the CEO bid →</button><button id="windowReplay">Try different choices</button></div>`,focus)
    for(const b of body.querySelectorAll('[data-view]'))b.onclick=()=>{
      const choice=b.dataset.view
      results(choice,false)
      const selected=body.querySelector('[data-view][aria-pressed="true"]')
      selected.focus({preventScroll:true})
      selected.parentElement.scrollIntoView({block:'nearest'})
    }
    el('returnBid').onclick=()=>modal.close()
    el('windowReplay').onclick=()=>{picks=[];decide()}
  }
  function open(){
    if(modal.open)return
    modal.showModal()
    picks=[]
    decide()
  }
  modal.addEventListener('close',()=>{
    if(location.hash==='#launch') history.replaceState(null,'',location.pathname+location.search)
    if(document.activeElement===document.body)el('playWindow')?.focus()
  })
  return {open}
})()
