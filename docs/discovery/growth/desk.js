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
    const f=fundingCheck({bank,fee,quote,buffer,floor:readyFloor,choice,transfer:get('when').value})
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.id===choice)))
    get('transfer').hidden=choice!=='advance'
    const text={
      cash:'Kite’s first payment is already in the bank. The next invoice won’t clear by noon.',
      loan:'The requested '+usd(f.requested)+' falls below this fictional lender’s $5M minimum loan. The lender declines. No loan proceeds are available.',
      advance:f.advance?'The unrestricted funds cleared in time. Lumen gets a $150,000 credit against future service. This is cash with an obligation.':
        get('when').value==='late'?'The transfer arrives after the quote expires. Ask the supplier to renew the price before reconsidering.':'Lumen has signed. Check the bank before counting the advance. You can change the transfer time above.'
    }
    get('terms').textContent=text[choice]
    get('bridge').innerHTML=row('Cash after Kite paid',bank)+row('New cash by noon',f.advance)+
      row('New equipment',-quote)+(fee?row('Extra installation',-fee):'')+row('Left after purchase',f.after)+
      row('Minimum cash',-readyFloor)+row('Startup reserve',-buffer)
    get('result').textContent=usd(Math.abs(f.margin))+(f.ready?' above reserves':' short')
    const threshold=readyFloor+buffer
    get('coverage').textContent=(f.ready?'Reserves covered':'Below minimum')+' · '+
      (100*f.after/threshold).toFixed(2)+'% of '+usd(threshold)
    get('desk').classList.toggle('pass',f.ready)
    get('explain').textContent=f.ready?'Both reserves are covered. Would you take the proposal to the board?':
      'You need $1,100,000 left after buying. Try another plan or hold the order.'
    const btn=get('decide')
    btn.textContent=f.ready?'Send for approval →':'Hold the order →'
    get('answer').hidden=true
    btn.onclick=()=>{
      get('answer').textContent=f.ready?
        'Board review requested in this example. Only '+usd(f.margin)+' remains above reserves. Use “Test an extra installation cost” to see what would reverse this decision. No order placed.':
        'Order held. At noon you have '+usd(bank+f.advance)+' in cash. Negotiate more upfront or seek a new quote. You can still compare the options.'
      get('answer').hidden=false
      get('answer').scrollIntoView({block:'nearest'})
    }
  }
  buttons.forEach(b=>b.onclick=()=>{choice=b.id; render()})
  get('when').onchange=render
  get('fee').oninput=render
  render()
  get('desk').hidden=false
})()
