// The desk reads a frozen scenario table. It cannot update the bid or ledger.
const bidDesk=(()=>{
  const {schedules,offer,first,gpus,fill,hours,months,hurdle,decay,edition}=offerRisk
  const price=cents=>'$'+(cents/100).toFixed(2)
  const money=usd=>(usd<0?'−':'')+'$'+Math.abs(usd).toLocaleString('en-US')
  const value=(month,rate)=>schedules[month].npv[rate-first]
  const volume=gpus*hours*fill/100
  let explored=false

  function mount(parent){
    parent.insertAdjacentHTML('beforeend',`
      <details id="bidRisk">
        <summary>CEO analysis · Would a discount still clear ${hurdle}%?</summary>
        <p>What if Kite asked for 25¢ off each billed GPU-hour? Test the discount against a one-month delay. Your bid stays at ${price(offer)}. This forecast excludes the priority fee in launch practice.</p>
        <div class="rate-control">
          <label for="trialRate">Test net price per GPU-hour</label>
          <strong id="testPrice"></strong>
          <input type="range" id="trialRate" min="${first}" max="${offer}" value="${offer}" step="1">
          <button id="cutRate">Try ${price(offer-25)}</button>
          <button id="restoreRate">Kite offer · ${price(offer)}</button>
        </div>
        <div id="riskResult" aria-live="polite" aria-atomic="true"></div>
        <details><summary>How to read this forecast</summary>
          <p>Net present value (NPV) discounts future project cash flows at a ${hurdle}% annual hurdle. Positive means the project clears that return. The floor is the lowest whole-cent opening price that clears it. Total cost of ownership (TCO) includes the equipment and operating costs through month ${months}.</p>
          <p>Northstar’s OCP plan · ${gpus} GPUs × ${hours} hours × ${fill}% billed = ${volume.toLocaleString('en-US')} GPU-hours per selling month. Rates fall ${decay}% each operating anniversary. Both schedules end in month ${months}. The later start loses a selling month.</p>
          <p>Assumes successful acceptance and same-month payment. Excludes missed bids, financing, service credits and Hall 02. Actual collection timing in your run can differ.</p>
          <p>Fictional offer and assumed billed share · <a href="https://afewell-hh.github.io/neocloud-economics/releases/${edition}.json" target="_blank" rel="noopener">NeoCloud Economics ${edition} inputs ↗</a> · <a href="https://afewell-hh.github.io/neocloud-economics/#method" target="_blank" rel="noopener">Current methodology ↗</a></p>
        </details>
      </details>`)
    const slider=el('trialRate')
    function show(rate){
      slider.value=String(rate)
      slider.setAttribute('aria-valuetext',price(rate)+' per billed GPU-hour')
      el('testPrice').textContent=price(rate)
      const early=value(3,rate), late=value(4,rate)
      const advice=rate<schedules[3].floor?'Neither start clears the required return. Ask for a higher price or walk away.':
        rate<schedules[4].floor?'Only month 3 clears the required return. Secure the earlier start or hold out for the month 4 floor.':
        'Both starts clear the required return. Check whether cash lasts until Kite pays.'
      const card=(month,amount)=>`<div><small>Start month ${month}</small>
        <b class="${amount<0?'loss':'gain'}">${money(amount)}</b>Project NPV
        <span>Price floor ${price(schedules[month].floor)}</span><span>TCO ${money(schedules[month].tco)}</span></div>`
      el('riskResult').innerHTML=`<p>First full month · ${money(volume*rate/100)} gross</p>
        <div class="risk-grid">${card(3,early)}${card(4,late)}</div>
        <p><strong>Analyst’s take</strong> · ${advice}</p>`
    }
    show(offer)
    el('bidRisk').ontoggle=()=>{explored=true}
    slider.oninput=()=>show(slider.valueAsNumber)
    el('cutRate').onclick=()=>show(offer-25)
    el('restoreRate').onclick=()=>show(offer)
  }
  function debrief(start){
    return explored?`<p class="note">Your bid stayed at ${price(offer)}. With a month ${start} start, the original same-month collection forecast was ${money(value(start,offer))} in project NPV. Your next decision affects cash timing.</p>`:''
  }
  return {mount,debrief}
})()
