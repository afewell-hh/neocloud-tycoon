// Read-only snapshots. The only completed cash event carried into Hall 02 is Kite's settlement.
function companyBoard({run,start,settlement,declined,field=false}){
  const board=el('companyBoard')
  const host=field?el('fieldBoard'):el('desk')
  if(board.parentElement!==host){
    host.prepend(board)
    board.open=!field && !matchMedia('(max-width:760px)').matches
  }
  if(!field && matchMedia('(max-width:760px)').matches) board.open=false
  const installed=settlement ? 32 : run?.installed || 0
  const devices=settlement?installed*8:run?lab.diagnostics(run).reduce((sum,n)=>sum+n.gpus,0):0
  const status=declined?'Bid declined':start?'Signed · M'+start+' service':
    run?.signature?'Offer expired':run?.stage===5?'Awaiting signature':run?'Commissioning':'Bid open'
  const cash=settlement?settlement.closing:start?figures.plans.oc[start-1].cash.at(-2):
    run?figures.plans.oc[2].cash[0]:2500000000
  const date=settlement?'M'+settlement.paidIn+' · After settlement':start?'After commissioning':
    run?'After equipment · Before operating costs':'Starting balance'
  el('boardSummary').textContent=installed+' nodes · '+(start?'1 customer':'0 customers')+(settlement?' · '+dollars(cash):'')
  el('fleet').innerHTML=`
    <div class="boardTop"><small>Hall 01</small><strong>${installed} / 32 nodes</strong></div>
    <div class="nodeMap" aria-hidden="true">${Array.from({length:32},(_,i)=>'<i class="'+(i<installed?'installed':'')+'"></i>').join('')}</div>
    <div class="boardTop"><span>GPUs detected</span><strong>${devices}</strong></div>
    <div class="boardTop"><span>GPUs committed</span><strong>${start?256:0}</strong></div>
    <div class="boardTop"><span>Kite Robotics</span><strong>${status}</strong></div>`
  el('position').innerHTML=`
    <small>Cash · ${date}</small><div class="bank">${dollars(cash)}</div>
    ${settlement?line('Above floor',dollars(cash-settlement.floor))+line('Kite owes',dollars(receipt?.outstanding??settlement.delivery.outstanding))+line('Supplier credit',dollars(settlement.credit)):''}
    ${line('Founder ownership','100%')}`
  el('proposal').hidden=!settlement
  if(el('poolCard')) el('poolCard').hidden=!settlement
  if(el('poolBadge')) el('poolBadge').hidden=!settlement
  if(settlement) el('proposal').innerHTML='<small>Hall 02 · No fleet</small><h3>'+(settlement.credit?'Supplier slot reserved':'No slot reserved')+'</h3><p>No signed Lumen contract.</p>'
}

function draftBoard(nodes,status,stake=null,plan=null,runway=null){
  const proposal=el('proposal')
  const breach=runway?.breach
  const low=runway?.minimum
  const short=plan && !runway && plan.margin<0
  const cashLabel=short?'Needed incl. floor + startup':plan?.cash<0?'Equipment only · before reserves':'Cash after purchase'
  proposal.innerHTML=`
    <small>Hall 02 · Unsigned proposal</small>
    <h3>${breach?'Floor breach · M'+breach.month:status}</h3>
    ${runway?line(breach?'Funding gap':'Above floor',dollars(Math.abs(runway.margin)))+
      line('Low · M'+runway.lowMonth,(low<0?'−':'')+dollars(Math.abs(low))):''}
    ${runway?.advance?line(runway.refund?'Refund due':'Advance applied',dollars(runway.advance)):''}
    ${line('Proposed fleet',nodes+' nodes · '+nodes*8+' GPUs')}
    ${plan?line(cashLabel,dollars(Math.abs(short?plan.margin:plan.cash)))+line('Founder if funded',(100-stake)+'%')+
      '<div class="ownership" aria-hidden="true"><i style="width:'+(100-stake)+'%"></i></div>':''}`
  el('boardAlert').textContent=breach?'Forecast · M'+breach.month+' floor breach':''
}
