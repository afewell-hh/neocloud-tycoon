function openCapital(service,stress=false,reserveCase=false,extendedCase=false,finish=null) {
  const start=service===undefined?4:service
  const dialog=document.getElementById('closeReview')
  const body=document.getElementById('closeBody')
  const format=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
  const usd=cents=>format.format(cents/100)
  let collection=extendedCase?'extended':stress?'next':'same'
  let supplier=stress?'fixed':'linked'
  let floor=reserveCase?50000000:0
  let borrow=extendedCase
  const plan=(month,key)=>capitalStudy.forecast(figures,month,key,collection,supplier,floor,borrow)
  function draw(month,key,stage=0) {
    const f=plan(month,key||'wait')
    const settled=stage===2
    const books=capitalStudy.position(f,stage)
    const secondShown=f.extended && (stage>0 || f.shortfall)
    const period=secondShown?month+1:month
    const other=month===4?3:4
    const comparison=plan(other,f.offer.key)
    const gap=Math.abs(f.unfunded-comparison.unfunded)
    const loan=f.finance
    const lowText=x=>x.shortfall?usd(x.shortfall)+' short of floor':usd(x.finance.minimum)+' minimum'
    const row=(label,amount)=>`<div class="moneyRow"><span>${label}</span><b>${usd(amount)}</b></div>`
    const header=month!==start?'Alternate start':service===undefined?'Sample · Kite signed':'Accepted start'
    const payment=collection!=='same'?'M'+f.paidIn+' opening':'M'+month+' close'
    const due=supplier==='linked'?'after collection':'at M'+month+' close'
    const controls=`<div class="termGrid">
      <div role="group" class="receiptTerms" aria-label="First Kite payment"><small>First Kite payment</small>
        <button data-collection="same" aria-pressed="${collection==='same'}">M${month} close</button>
        <button data-collection="next" aria-pressed="${collection==='next'}">M${month+1} opening</button>
        <button data-collection="extended" aria-pressed="${collection==='extended'}">M${month+2} opening</button>
      </div>
      <div role="group" aria-label="Split balance due"><small>Split balance due</small>
        <button data-supplier="fixed" aria-pressed="${supplier==='fixed'}">M${month} close</button>
        <button data-supplier="linked" aria-pressed="${supplier==='linked'}">After Kite pays</button>
      </div>
      <div class="reserveChoice">
        <label for="cashFloor">Minimum cash</label>
        <select id="cashFloor">${capitalStudy.floors.map(v=>`<option value="${v}" ${floor===v?'selected':''}>${v?usd(v):'$0 · No buffer'}</option>`).join('')}</select>
      </div>
      <div role="group" aria-label="Funding policy"><small>Funding policy</small>
        <button data-loan="off" aria-pressed="${!borrow}">Cash only</button>
        <button data-loan="on" aria-pressed="${borrow}">Allow bridge</button>
      </div>
    </div>
    <p class="fundFoot">The $1M bridge draws only enough to protect your cash floor. Repay after the first receipt and supplier payment, plus a one-time 1% fee.</p>`
    const terms=`<details><summary>Trace costs and profit</summary>
      <p>First Rent · OCP whitebox · No priority fee. The campaign uses $25,000,000 of equity and a $21,260,800 purchase. This forecast uses the original allowance even if you edited a rack quote.</p>
      ${figures.plans.oc[month-1].cash.slice(0,-1).map((v,i)=>row(i?'After M'+i+' commissioning':'After purchase',v)).join('')}
      <p>At the same close, Kite pays first. Opening receipts precede new costs. The bridge draws before the deposit. The reserve is a minimum bank balance, including borrowed funds. No second draw is available.</p>
      <p>The extra commissioning month uses $376,950.63. Cumulative rounding adds one cent to M4 service costs.</p>
      <small>Per service month</small>
      ${row('Kite service revenue',f.rent)}${row('Operating expense',-f.expense)}${row('Depreciation',-f.depreciation)}${row('Kite operating profit',f.profit)}
      <p>Profit uses unrounded expenses and spreads equipment cost over ${37-month} selling months. It excludes Hall 02 and financing fees. The invoice becomes revenue on delivery. Collection turns it into cash.</p></details>`
    const cards=capitalStudy.options.map(o=>{
      const x=plan(month,o.key)
      return `<button data-fund="${o.key}"><strong>${o.label}</strong>
        <span>${usd(o.now)} now</span><span>${o.later?usd(o.later)+' '+due:'No later payment'}</span>
        <small>Through repayment</small><b class="${x.shortfall?'warning':''}">${lowText(x)}</b>
        ${x.finance.draw?`<span>Draw ${usd(x.finance.draw)} · Fee ${usd(x.finance.fee)}</span>`:''}
        <span>${o.key==='wait'?'No slot reserved':usd(o.now+o.later)+' supplier risk'}</span></button>`
    }).join('')
    const intro=`<p>A supplier can hold a production slot for Hall 02. Either deposit credits $2.4M toward a future order. Split payments cost an extra $60,000. All payments are nonrefundable. No second customer has signed.</p>
      <div class="capitalFacts">
        <div><small>Opening cash</small><b>${usd(f.opening)}</b></div>
        <div><small>M${month} operating costs</small><b>${usd(f.cost)}</b></div>
        <div><small>Per invoice</small><b>${usd(f.rent)}</b></div>
      </div>
      ${f.extended?row('M'+(month+1)+' operating costs',f.secondCost):''}
      <h3>What will you commit before Kite pays?</h3>
      <div class="fundCards">${cards}</div>`
    function blockedReason() {
      if(loan.reason==='limit') return 'The required draw exceeds the $1M limit by '+usd(loan.needed-capitalStudy.limit)+'. No partial draw or deposit.'+(f.before?' Compare paying the supplier after Kite pays.':'')
      if(loan.reason==='repayment') return 'Repaying '+usd(loan.payoff)+' would leave '+usd(loan.final)+', below the floor. A larger draw would increase the fee. No loan or deposit.'
      if(f.low>=0) return 'Bills are covered but cash falls below your floor. Compare a smaller commitment or allow a bridge.'
      return (f.before?'The '+usd(f.offer.later)+' supplier bill comes before Kite pays at '+payment+'. Try terms that follow collection.':'Paying upfront would leave only '+usd(f.afterDeposit)+' to operate the cluster.')+' No overdraft. This proposal is blocked before commitment.'
    }
    const financeNote=loan.draw && !f.shortfall?
      `<p class="fundFoot">Draw ${usd(loan.draw)} · Fee ${usd(loan.fee)}<br>${settled?'Repaid':'Repayment due'} ${usd(loan.payoff)} · M${f.paidIn}</p>`:
      borrow && !loan.needed?'<p class="fundFoot">No draw needed. No fee.</p>':''
    const verdict=f.shortfall?'Funding gap · Deposit blocked':settled?(f.extended?'First invoice paid':'Kite paid · Plan complete'):secondShown?'Two invoices outstanding':'Service funded · Invoice outstanding'
    const balance=(label,amount)=>`<div class="cashPoint">${row(label,amount)}
      <div aria-hidden="true">${floor?`<span class="floorMark" style="left:${(100000000+floor)/500000000*100}%"></span>`:''}<i class="${amount<0?'deficit':''}" style="width:${Math.abs(amount)/500000000*100}%"></i></div></div>`
    const splitBill=f.offer.later && (f.before||settled)?balance('M'+f.dueIn+' · After supplier balance',f.before?f.firstClose:f.afterPayment-f.offer.later):''
    const invoices=f.extended && !f.shortfall?`
      <table id="invoiceBook"><caption>Kite · Service invoices</caption>
        <thead><tr><th>Service</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>${books.invoices.map(i=>`<tr><td>M${i.month}</td><td>${usd(i.amount)}</td><td>${i.received?'Paid M'+i.received:'Unpaid'}</td></tr>`).join('')}</tbody>
      </table>
      ${row('Still owed by Kite',books.outstanding)}`:''
    const nextStep=f.extended && !stage
      ?`<button class="primary" id="deliverNext">Deliver M${month+1} · Pay ${usd(f.secondCost)} →</button>`
      :`<button class="primary" id="settleKite">Collect invoice 1 · M${f.paidIn} →</button>`
    const limitGap=loan.reason==='limit' ? loan.needed-capitalStudy.limit : 0
    const outcome=`<div class="closeGrid">
      <section><small>${f.offer.label} · ${f.shortfall?'Rejected forecast':'Running cash balance'}</small>
        ${balance('M'+month+' · Opening',f.opening)}
        ${loan.draw?balance('With bridge draw',f.opening+loan.draw):''}
        ${f.offer.now?balance('After deposit',f.afterDeposit):''}
        ${balance((f.extended?'M'+month+' · ':'')+'After operating costs',f.afterService)}
        ${f.before?splitBill:''}
        ${secondShown?balance('M'+(month+1)+' · After operating costs',f.low):''}
        ${settled?balance('M'+f.paidIn+' · Kite paid',f.afterPayment)+(f.offer.later&&!f.before?splitBill:''):''}
        ${settled && loan.draw?balance('After repayment',f.closing):''}
        <p class="fundFoot">White line · Zero${floor?' &nbsp; <strong class="warning">Gold · '+usd(floor)+' floor</strong>':''}</p>
      </section>
      <section><small>M${settled?f.paidIn:period} / ${verdict}</small>
        <h3 class="${f.shortfall?'warning':'gross'}">${limitGap?usd(limitGap)+' over limit':f.shortfall?usd(f.shortfall)+' short':settled?usd(f.closing)+' left':usd(books.outstanding)+' unpaid'}</h3>
        <p>${f.shortfall?blockedReason():
          settled?(f.credit?'Slot reserved. '+usd(f.credit)+' counts toward a future purchase. '+(f.offer.later?'The $60,000 fee buys time and gives no purchase credit. ':'')+'Without an order, supplier payments are lost.':'No slot reserved. You retain flexibility and risk losing the slot.') :
          'Kite pays the first invoice at '+payment+'.'+(f.before?' The supplier has already been paid.':f.offer.later?' The supplier receives '+usd(f.offer.later)+' after Kite pays.':'')}</p>
        ${invoices}
        ${financeNote}
        ${!settled&&!f.shortfall?`<div class="actions">${nextStep}</div>`:''}
      </section></div>
      <small>${f.shortfall?'If funded · ':''}Kite service · M${month}${secondShown?'–M'+period:''} earnings</small>
      <div class="capitalFacts">
        <div><small>Revenue</small><b>${usd(f.shortfall?f.rent*(secondShown?2:1):books.revenue)}</b></div>
        <div><small>Operating profit</small><b>${usd(f.shortfall?f.profit*(secondShown?2:1):books.profit)}</b></div>
        <div><small>Cash received · M${settled?f.paidIn:period}</small><b>${usd(books.collected)}</b></div>
      </div>
      <p><strong>Same decision, M${other} start</strong> · ${lowText(comparison)}. Before financing, M4 leaves ${usd(gap)} less before collection and one fewer selling month.</p>`
    dialog.querySelector('.tag').textContent='Northstar / CEO · Working capital'
    body.innerHTML=`<h2 id="closeTitle" tabindex="-1">Can you afford Hall 02?</h2>
      <p class="fundCaption">${header} · M${month} service · ${37-month} selling months through M36 · Simulation only</p>
      ${controls}
      ${f.extended?`<p class="delayNote">Fund M${month} and M${month+1} before Kite pays. Only the first invoice clears at M${f.paidIn} opening. The second stays unpaid.</p>`:''}
      ${key?`<div class="reserveReadout">
        <div><small>Low without loan</small><b class="${f.unfunded<0?'warning':''}">${usd(f.unfunded)}</b></div>
        <div><small>Draw needed</small><b>${usd(loan.needed)}</b></div>
        <div><small>${f.shortfall?'Policy gap':'Lowest cash'}</small><b class="${f.shortfall?'warning':''}">${usd(f.shortfall||loan.minimum)}</b></div>
      </div>
      <p class="fundFoot">${key==='wait'?'No slot reserved.':usd(f.offer.now+f.offer.later)+' nonrefundable if committed. No second tenant signed.'} ${collection==='same'?'Kite pays first at close.':'Collection precedes M'+f.paidIn+' operating costs.'}</p>`+outcome:intro}
      <div class="actions">
        ${key?'<button id="retryFunds">Try another plan</button>':''}
        ${finish?(settled?'<button id="finishChapter" class="primary">Review Northstar’s first receipt →</button>':''):`<button id="compareFunds">${other===start?'Return to':'Compare'} M${other} start</button>`}
      </div>${terms}
      <p class="fundFoot">Fictional terms. Changing terms restarts the forecast. No company cash moves.</p>`
    body.querySelectorAll('[data-fund]').forEach(b=>b.onclick=()=>draw(month,b.dataset.fund))
    body.querySelector('#cashFloor').onchange=e=>{
      floor=Number(e.target.value)
      draw(month,key)
      body.querySelector('#cashFloor').focus()
    }
    body.querySelectorAll('[data-collection],[data-supplier],[data-loan]').forEach(b=>b.onclick=()=>{
      if(b.getAttribute('aria-pressed')==='true') return
      collection=b.dataset.collection||collection
      supplier=b.dataset.supplier||supplier
      if(b.dataset.loan) borrow=b.dataset.loan==='on'
      draw(month,key)
    })
    const deliver=body.querySelector('#deliverNext')
    if(deliver) deliver.onclick=()=>draw(month,key,1)
    const settle=body.querySelector('#settleKite')
    if(settle) settle.onclick=()=>draw(month,key,2)
    if(key) body.querySelector('#retryFunds').onclick=()=>draw(month)
    if(!finish) body.querySelector('#compareFunds').onclick=()=>draw(other,key)
    else if(settled) body.querySelector('#finishChapter').onclick=()=>{
      dialog.close()
      finish(f,books)
    }
    if(!dialog.open) dialog.showModal()
    if(finish && settled) {
      const button=body.querySelector('#finishChapter')
      button.focus({preventScroll:true})
      button.scrollIntoView({block:'end'})
      return
    }
    const focus=body.querySelector(stage?'#invoiceBook caption':'h2') || body.querySelector('h2')
    focus.tabIndex=-1
    focus.focus({preventScroll:true})
    if(stage && f.extended) body.querySelector('.closeGrid').scrollIntoView({block:'start'})
    else dialog.scrollTop=0
  }
  draw(start,stress?'split':undefined)
}
