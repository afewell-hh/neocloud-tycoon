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
  }
  get('racks').innerHTML='<i><u></u><u></u><u></u></i>'.repeat(8)
  if(quote!==548800000||bank!==644887402||buffer!==10000000||readyFloor!==100000000){
    get('desk').outerHTML='<p>The underlying quote or terms changed. This case needs review.</p>'
    return
  }
  get('cost').textContent=usd(quote)
  get('trace').innerHTML=row('Opening funds',order.cash*100+(order.payment+order.fee)*100)+
    row('First hall reservation',-order.fee*100)+row('First hall purchase',-order.payment*100)+
    row('Kite gross rent',frame.gross)+row('Service credit',-frame.credit)+
    row('Operating expense',-frame.expense)+row('Available after collection',bank)+
    row('New servers · 8 × $650,000',8*65000000)+row('Switches · 12 × $24,000',12*2400000)
  let choice='cash'
  const buttons=[...document.querySelectorAll('.choices button')]
  function render(){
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
      answer.scrollIntoView({block:'nearest'})
    }
    get('hold').onclick=()=>decide(false)
    get('decide').onclick=()=>decide(true)
  }
  buttons.forEach(b=>b.onclick=()=>{choice=b.id; render()})
  get('when').onchange=render
  get('fee').oninput=render
  render()
  get('desk').hidden=false
})()
