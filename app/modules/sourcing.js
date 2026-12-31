// In-page campaign branch. The user can return to the bid only before ordering.
function sourcing(){
  lead='CEO'
  scene(0,'CEO · Kite Robotics · Hall 01','How will you secure 32 servers?',
    '<p>Kite wants all 256 GPUs. Your first customer pays only after acceptance. Your first receipt can help you pursue Lumen Weather in Hall 02.</p>'+
    '<div class="supplyCards">'+
    '<button id="readyRoute"><small>01 · Prebuilt fleet</small><strong>Buy a ready hall →</strong>'+
    '<span>Jump to the eve of month 3. Pay $500,000 for the right to buy at $20M or wait for tomorrow’s price.</span>'+
    '<em>Buy → verify service → collect rent</em></button>'+
    '<button id="customRoute"><small>02 · Design and build</small><strong>Commission a build →</strong>'+
    '<span>Check a $21.26M estimate, qualify the fabric and decide how to fund service.</span>'+
    '<em>Quote → commission → finance</em></button></div>'+
    '<p class="note">Choose one plan for this run. Both start with $25M. Collect rent to unlock Lumen’s proposal. Reload to start over.</p>')
  el('readyRoute').onclick=readyRoute
  el('customRoute').onclick=bid
  action('Return to role selection',()=>{el('desk').hidden=true;el('opening').hidden=false;el('kiteTitle').focus({preventScroll:true});window.scrollTo(0,0)})
}
function readyRoute(){
  const mount=el('supply')
  const root=mount.shadowRoot||mount.attachShadow({mode:'open'})
  const reset=()=>{root.replaceChildren();mount.hidden=true}
  mount.hidden=false
  el('desk').hidden=true
  chapters.splice(0,5,'Source','Buy','Verify','Accept','Earn')
  let released=false
  openReadyHall(root,{
    floor:readyFloor,
    progress(plan,order,phase){
      const step=!plan?0:!order||!order.hosts?1:phase==='verified'?3:
        ['active','loss','close','paid'].includes(phase)?4:2
      trail(step)
    },
    back(){reset();chapters.splice(0,5,'Bid','Design','Deploy','Accept','Grow');sourcing()},
    continue(state){
      if(released || receipt)return
      const keep=hallDecision(state,false)
      const reserve=hallDecision(state,true)
      released=true
      reset()
      design=state.order.action==='spot'?'Ready · Spot supplier':'Ready · Held supplier'
      crew=state.operator==='read'?'You · Tenant checks':'Field crew'
      slotDecision(keep,reserve)
    }
  })
}
function slotDecision(keep,reserve){
  // While deciding, the board shows the settled bank before any second deposit.
  const bank=keep.forecast.closing
  const slot=reserve.forecast.credit
  settlement=keep.forecast

  scene(4,'CEO · Month 4 · Kite paid','Reserve a second hall for Lumen?',
    '<p>Kite has all 256 GPUs through month 36. Lumen Weather will consider a separate 32-server fleet or an eight-server pilot. Neither contract is signed.</p>'+
    '<div class="task">'+line('Cash at collection',dollars(bank))+
    line('Protected cash floor',dollars(keep.forecast.floor))+
    line('New Hall 02 slot',dollars(slot))+
    line('Cash if you reserve',dollars(reserve.forecast.closing))+'</div>'+
    '<p>Pay now to qualify for the full proposal by month 4 close. The supplier applies the entire slot payment to your next fleet. It buys no servers today.</p>'+
    '<p>Keep the cash and you can still pitch the pilot with $1M above your floor by month 6. Your earlier Hall 01 purchase gives no Hall 02 credit.</p>')
  function commit(event,choice){
    if(!event.currentTarget.isConnected || event.detail>1 || receipt)return
    recordReceipt(choice.forecast,choice.books)
  }
  action('Pay $2.4M for the production slot',e=>commit(e,reserve),true)
  action('Keep cash for the pilot',e=>commit(e,keep))
}
