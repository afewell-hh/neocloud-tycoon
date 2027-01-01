;(()=>{
  const get=id=>document.getElementById(id)
  const usd=c=>(c<0?'−':'')+'$'+(Math.abs(c)/100).toLocaleString('en-US',{minimumFractionDigits:2})
  const row=(k,v)=>'<div class="row"><span>'+k+'</span><b>'+usd(v)+'</b></div>'
  const order=hallRules.result(hallRules.choose(true),0,'spot')
  const {bank,frame}=hallRules.books(order,'paid')
  const quote=lumen.size({credit:0,closing:bank,floor:readyFloor},false,32,4,0).equipment
  const buffer=lumen.terms(false).buffer
  if(new URLSearchParams(location.search).get('from')==='kite'){
    get('back').href='../#growth'
    get('back').textContent='← Growth plans'
    get('principalCase').href='../principal/?from=kite'
    get('returnGame').href='../#growth'
    get('returnGame').textContent='Back to growth plans →'
  }
  get('racks').innerHTML='<i><u></u><u></u><u></u></i>'.repeat(8)
  if(quote!==548800000||bank!==644887402||buffer!==10000000||readyFloor!==100000000){
    get('desk').outerHTML='<p>The underlying quote or terms changed. This case needs review.</p>'
    return
  }
  get('sampleBank').textContent=usd(bank)
  get('sampleFunds').hidden=false
  get('cost').textContent=usd(quote)
  get('trace').innerHTML=row('Opening funds',order.cash*100+(order.payment+order.fee)*100)+
    row('First hall reservation',-order.fee*100)+row('First hall purchase',-order.payment*100)+
    row('Kite gross rent',frame.gross)+row('Service credit',-frame.credit)+
    row('Operating expense',-frame.expense)+row('Available after collection',bank)+
    '<h2>Hall 02 quote · Still unpaid</h2>'+
    row('New servers · 8 × $650,000',8*65000000)+row('Switches · 12 × $24,000',12*2400000)
  let choice='cash'
  const buttons=[...document.querySelectorAll('.choices button')]
  const workloads=[...document.querySelectorAll('#workload button')]
  const amounts=[...document.querySelectorAll('#amounts button')]
  const billing=get('billing')
  const agreements=[get('original'),get('amended')]
  const forecasts=[get('carry'),get('refund')]
  const outcome=get('outcome')
  const clearRefund=get('clearRefund')
  function showCash(bill,hours){
    const {events,credit,invoice,refund,projection}=bill.cashSummary
    get('cashNow').textContent=usd(bill.bank)
    get('obligation').textContent=invoice?'Lumen owes us '+usd(invoice)+'.':
      refund?'We owe Lumen a '+usd(refund)+' refund.':
      credit?'We owe Lumen '+usd(credit)+' in future service.':
      bill.received?'Payment cleared. Nothing outstanding.':
      bill.refunded?'Refund cleared. Nothing outstanding.':
      'Paid in full by the advance.'
    get('projection').textContent=invoice?'Projected if payment clears · '+usd(projection):
      refund?(clearRefund.hidden?'Set the refund aside. Make your forecast above.':
        'Projected after refund · '+usd(projection)):
      credit?'The credit carries forward without moving cash.':''
    const labels={
      kite:'After Kite paid · Supplied balance',
      advance:'11:50 · Lumen advance cleared',
      equipment:'Noon · Hall 02 equipment',
      installation:'Noon · Extra installation',
      usage:'Period 01 · '+hours.toLocaleString('en-US')+' GPU-hours'+
        '<span class="usageNote">'+usd(bill.charge)+' charge · '+usd(bill.applied)+' prepaid</span>',
      collection:'Later · Lumen payment cleared',
      refund:'Later · Refund cleared'
    }
    get('cashEvents').innerHTML=events.map(({kind,change,bank})=>{
      const delta=change===null?'Opening':change===0?'No transfer':(change>0?'+':'')+usd(change)
      return '<li><span>'+labels[kind]+'</span><b>'+delta+'</b><span>Bank '+usd(bank)+'</span></li>'
    }).join('')
    get('cashSummary').hidden=false
  }
  function clearComparison(){
    get('cashSummary').hidden=true
    get('cashTrail').open=false
    get('unused').hidden=true
    outcome.textContent=''
    clearRefund.hidden=true
    for(const b of [...agreements,...forecasts,clearRefund])b.onclick=null
  }
  function compareTerms(bill,drawStatement){
    const unused=usd(bill.owed+bill.refundDue)
    get('forecastOpening').textContent=usd(bill.bank)
    get('unused').hidden=false
    function showTerm(){
      const carry=bill.term==='carry'
      agreements.forEach(b=>b.setAttribute('aria-pressed',String((b.id==='original')===carry)))
      get('agreement').textContent=carry?
        'Lumen keeps '+unused+' of prepaid service for next period. No money leaves our bank.':
        'In this version both sides agreed in writing to return '+unused+' instead of carrying the credit. Cash leaves the bank only when the refund clears.'
      forecasts.forEach(b=>{
        b.disabled=false
        b.removeAttribute('aria-pressed')
      })
      outcome.textContent=''
      clearRefund.hidden=true
      drawStatement()
    }
    agreements.forEach(b=>{
      const term=b.id==='original'?'carry':'return'
      b.onclick=()=>{
        if(term===bill.term)return
        bill.switchTerm(term)
        showTerm()
      }
    })
    function result(){
      const note=bill.refunded?'Refund cleared. The bank deducted '+unused+' once.':
        bill.refundDue?'Correct. The refund is still in our bank balance. Set it aside before planning any spending.':
        'Correct. We still owe future service. Its cost is outside this cash test.'
      outcome.innerHTML='<p>'+note+'</p>'+row('Bank cash',bill.bank)+
        row('Refund due',bill.refundDue)+(bill.refunded?row('Refund cleared',-bill.refunded):'')+
        (bill.refundDue?row('Cash after refund',bill.projectedBank):'')+
        row('Margin vs. $1.1M target',bill.projectedMargin)
      clearRefund.hidden=!bill.refundDue
      drawStatement()
      outcome.focus({preventScroll:true})
      outcome.parentElement.scrollIntoView({block:'nearest'})
    }
    forecasts.forEach(b=>{
      b.onclick=()=>{
        if(!bill.forecast(b.id==='carry')){
          const hint=bill.refundDue?'Subtract the pending refund from bank cash before comparing with the target.':
            'The credit pays for future work. It triggers no cash transfer.'
          outcome.innerHTML='<p class="feedback">'+hint+' Try again.</p>'
          outcome.scrollIntoView({block:'nearest'})
          return
        }
        forecasts.forEach(other=>{
          other.disabled=true
          other.setAttribute('aria-pressed',String(other===b))
        })
        result()
      }
    })
    clearRefund.onclick=()=>{
      if(!bill.refundDue)return
      bill.clearRefund()
      get('agreement').textContent='Under the signed amendment, the bank returned '+unused+' to Lumen. No credit carries forward.'
      result()
    }
    showTerm()
  }
  function clearBill(){
    clearComparison()
    billing.hidden=true
    get('statement').textContent=''
    get('settle').hidden=true
    for(const b of [...workloads,...amounts,get('settle')])b.onclick=null
  }
  function rehearse(f,fee,seek){
    billing.hidden=false
    get('purchase').textContent=usd(f.balance)+' in the bank − '+usd(quote)+' equipment − '+
      usd(fee)+' extra installation = '+usd(f.after)+' cash, including both reserves.'
    function select(hours){
      clearComparison()
      const bill=fundingCheck.firstBill(f,seek,hours)
      const statement=get('statement')
      const settle=get('settle')
      settle.hidden=true
      settle.onclick=null
      workloads.forEach(b=>{
        b.setAttribute('aria-pressed',String(Number(b.dataset.hours)===hours))
        b.onclick=()=>{if(Number(b.dataset.hours)!==hours)select(Number(b.dataset.hours))}
      })
      const meter=get('meter').firstElementChild
      const utilization=100*hours/(64*720)
      meter.style.width=utilization+'%'
      meter.style.setProperty('--prepaid',100*f.serviceOwed/bill.charge+'%')
      get('meter').style.setProperty('--threshold',100*(30000/(64*720))+'%')
      get('usage').textContent=utilization.toFixed(1)+'% of capacity'
      get('gross').textContent='$'+(bill.charge/100).toLocaleString('en-US')
      const usage=row('Accepted service',bill.charge)
      const preview=usage+row('Prepaid credit',f.serviceOwed)+row('Bank after purchase',bill.bank)
      statement.innerHTML=preview+'<p>Choose a bill amount to close the period.</p>'
      function drawStatement(){
        const open=bill.due-bill.received
        const title=open?' outstanding':bill.received?' collected':' due from Lumen'
        const note=open?'The invoice is open. Cash stays flat until the transfer clears.':
          bill.received?'Payment cleared once. The original advance was already in the bank.':
          bill.refundDue?'We owe Lumen a refund. The bank has yet to deduct it.':
          bill.refunded?'The refund cleared. No unused credit remains.':
          bill.owed?'The credit carries forward. Compare that with an agreed refund below.':
                    'The advance covers this period exactly. No payment remains.'
        statement.innerHTML='<strong>'+usd(open||bill.received)+title+'</strong>'+
          usage+row('Advance applied',-bill.applied)+row('Service still owed',bill.owed)+
          row('New cash received',bill.received)+row(bill.term==='return'?'Balance due from Lumen':'Balance due',open)+
          (bill.term==='return'?row('Refund due',bill.refundDue)+row('Refund cleared',-bill.refunded):'')+
          row('Bank cash',bill.bank)+'<p>'+note+'</p>'
        settle.hidden=!open
        showCash(bill,hours)
      }
      function showBill(){
        if(bill.owed)compareTerms(bill,drawStatement)
        else drawStatement()
        statement.focus({preventScroll:true})
      }
      amounts.forEach(b=>{
        b.disabled=false
        b.removeAttribute('aria-pressed')
        const amount={zero:0,partial:3000000,gross:bill.charge}[b.id]
        b.onclick=()=>{
          if(!bill.issue(amount)){
            const delta=amount-bill.due
            const hint=delta>0?' too high. Deduct prepaid service before billing.':' too low. The advance covers only 30,000 GPU-hours.'
            statement.innerHTML=preview+
              '<p class="feedback">'+usd(Math.abs(delta))+hint+' Try again. No bill issued.</p>'
          }else{
            amounts.forEach(other=>{
              other.disabled=true
              other.setAttribute('aria-pressed',String(other===b))
            })
            showBill()
          }
          statement.parentElement.scrollIntoView({block:'nearest'})
        }
      })
      settle.onclick=()=>{
        bill.settle()
        settle.onclick=null
        showBill()
      }
    }
    select(24000)
  }
  function render(){
    clearBill()
    const fee=Number(get('fee').value)*100
    get('feeValue').textContent='Extra '+usd(fee)
    get('fee').setAttribute('aria-valuetext',usd(fee))
    const transfer=get('when').value
    const assess=transfer=>fundingCheck({bank,fee,quote,buffer,floor:readyFloor,choice,transfer})
    const f=assess(transfer)
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.id===choice)))
    get('transfer').hidden=choice!=='advance'
    const terms={
      cash:'Kite’s first payment is already in the bank. The next invoice won’t clear by noon.',
      loan:'The requested '+usd(f.requested)+' falls below this fictional lender’s $5M minimum loan. The lender declines. No loan proceeds are available.',
      paid:'The bank clears the transfer at 11:50 with no restrictions. You can spend it immediately.',
      pledged:'Lumen signed at 11:00. No money has arrived by noon.',
      late:'The transfer clears at 12:10, ten minutes after the quote expires.',
      released:'The transfer clears at 11:50. The bank completes its review at noon, just in time. What if it takes one more minute?',
      held:'The transfer clears at 11:50. The bank blocks all $150,000 pending review until 12:01. What if it releases the funds at noon?'
    }
    const plan=choice==='advance'?transfer:choice
    get('terms').textContent=terms[plan]
    get('compare').hidden=plan!=='released'&&plan!=='held'
    if(!get('compare').hidden){
      get('margins').innerHTML=row('Noon release',assess('released').margin)+row('12:01 release',assess('held').margin)
    }
    get('bridge').innerHTML=row('Cash after Kite paid',bank)+row('Cleared by noon',f.advance)+
      row('Bank balance',f.balance)+row('On hold at noon',-f.restricted)+row('Usable funds',f.usable)+
      row('New equipment',-quote)+(fee?row('Extra installation',-fee):'')+row('Left after purchase',f.after)+
      row('Minimum cash',-readyFloor)+row('Startup reserve',-buffer)
    get('service').hidden=choice!=='advance'
    get('service').innerHTML=row('Service owed at noon',f.serviceOwed)+
      (f.serviceOwed?'Lumen gets this credit on future invoices even if you delay the order.':
        plan==='late'?'The $150,000 service credit starts at 12:10.':'The service credit starts when the money clears.')
    get('result').textContent=usd(Math.abs(f.margin))+(f.ready?' above reserves':' short')
    const threshold=readyFloor+buffer
    get('coverage').textContent=(f.ready?'Reserves covered':'Below minimum')+' · '+
      (100*f.after/threshold).toFixed(2)+'% of '+usd(threshold)
    get('desk').classList.toggle('pass',f.ready)
    get('explain').textContent='What would you tell the board? Explain whether the funds available at noon protect both reserves.'
    get('answer').hidden=true
    function decide(seek){
      const next={
        cash:'Ask Lumen for an advance that you can use by noon.',
        loan:'The loan was declined. Try a customer advance.',
        pledged:'Confirm receipt and release before counting the advance.',
        late:'Request a new quote for after the transfer clears.',
        held:'Ask the supplier for an extension past 12:01 or secure a noon release.',
        released:'Reduce installation costs or negotiate more upfront.',
        paid:'Reduce installation costs or negotiate more upfront.'
      }
      const answer=get('answer')
      const short='Only '+usd(f.usable)+' is usable at noon. Buying leaves you '+usd(-f.margin)+' short. '+next[plan]
      answer.textContent=f.ready?
        (seek?'Board review requested. Both reserves are covered with '+usd(f.margin)+' to spare. Test an installation overrun before committing.':
          'Order held. The quote fits with '+usd(f.margin)+' to spare, but waiting risks losing that price. Confirm installation costs and ask for an extension.'):
        (seek?'Approval blocked. Order held. ':'Order held. ')+short
      // A different settlement time cannot pay for an overrun on its own.
      if(!f.ready && f.usable===bank){
        const released=fundingCheck({bank,fee,quote,buffer,floor:readyFloor,choice:'advance',transfer:'released'})
        if(!released.ready)answer.textContent+=' Even with the full $150,000 available by noon, you still need to cut costs or raise another '+usd(-released.margin)+'.'
      }
      if(f.serviceOwed)answer.textContent+=' You still owe Lumen '+usd(f.serviceOwed)+' in service.'
      answer.textContent+=' No order placed.'
      answer.hidden=false
      if(seek&&f.ready&&f.serviceOwed){
        if(billing.hidden)rehearse(f,fee,seek)
        get('billTitle').focus({preventScroll:true})
        billing.scrollIntoView({block:'start'})
      }else{
        clearBill()
        answer.scrollIntoView({block:'nearest'})
      }
    }
    get('hold').onclick=()=>decide(false)
    get('decide').onclick=()=>decide(true)
  }
  buttons.forEach(b=>b.onclick=()=>{if(choice!==b.id){choice=b.id; render()}})
  get('when').onchange=render
  get('fee').oninput=render
  render()
  get('desk').hidden=false
})()
