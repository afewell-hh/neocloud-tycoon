// One browser slot. A fresh identifier distinguishes identical purchases after
// discard. Every mutation, including retirement, compares the entire prior record.
const readyOrders=(()=>{
  const key='neocloud-tycoon:ready-order'
  const changed='The saved order changed in another tab. Reload to see the latest order.'
  const unavailable='Saving is unavailable in this browser. You can play a new run without saving.'
  const read=()=>localStorage.getItem(key)
  function availableSlot(){
    if(!navigator.locks?.request || !crypto.randomUUID)throw Error()
    return read()
  }
  function replace(expected,next){
    return navigator.locks.request(key,()=>{
      if(read()!==expected)return false
      if(next===null)localStorage.removeItem(key)
      else localStorage.setItem(key,next)
      if(read()!==next)throw Error('Write interrupted')
      window.dispatchEvent(new Event('ready-order-changed'))
      return true
    })
  }
  function list(){
    const box=el('orderCard')
    let raw
    try{
      raw=availableSlot()
    }catch{
      box.textContent=unavailable
      return
    }
    if(raw===null)return
    box.className='serviceWindow'
    box.innerHTML='<div class="tag">Saved in this browser · Unranked</div><p></p>'+
      '<div class="actions"><button id="discardOrder">Discard order</button></div><p role="status"></p>'
    const summary=box.querySelector('p')
    const status=box.querySelector('[role=status]')
    const remove=el('discardOrder')
    try{
      if(raw.length>512)throw Error()
      const save=JSON.parse(raw)
      const {order,phase,operator,book}=hallRules.replayOrder(save)
      const stage={held:'Choose a crew',sample:'Review the checks',hold:'Find the missing record',
        verified:'Awaiting signature',active:'Service started',loss:'Server 17 offline',
        close:'Invoice issued',paid:'Payment received'}
      summary.textContent='Kite · '+stage[phase]+' · '+dollars(book.bank)+' in the bank. '+
        (order.action==='spot'?'Spot':'Reserved')+' purchase'+
        (operator==='crew'?' · Field crew':operator==='read'?' · Your checks':'')+'.'
      remove.insertAdjacentHTML('beforebegin','<button class="primary" id="resumeOrder">Resume ready hall →</button>')
      el('resumeOrder').onclick=()=>{
        try{if(read()!==raw){status.textContent=changed;return}}
        catch{status.textContent=unavailable;return}
        readyRoute(raw,save)
      }
    }catch{
      summary.textContent='This order is damaged or from another edition. You can still play a new run.'
    }
    remove.onclick=async()=>{
      if(!confirm('Discard this ready-hall order? Engineering progress and saved invitations stay here.'))return
      try{
        if(!await replace(raw,null)){status.textContent=changed;return}
        if(!box.isConnected || el('desk').hidden)return
        sourcing()
        el('orderCard').textContent='Order discarded.'
      }catch{status.textContent='Could not discard this order. Reload to check your save.'}
    }
  }
  function session(root,raw,saved,back){
    const get=id=>root.getElementById(id)
    function notice(message){
      if(!get('orderStatus'))get('body').insertAdjacentHTML('afterend','<p class="note" role="status" id="orderStatus"></p>')
      get('orderStatus').textContent=message
    }
    const savedNote='Saved in this browser · Resume under CEO. Opening Hall 02 clears this order.'
    async function commit(next,done){
      const actions=get('actions')
      actions.replaceChildren()
      notice(next?'Saving your order…':'Closing your saved order…')
      if(next)hallRules.replayOrder(next)
      const value=next && JSON.stringify(next)
      let error
      try{
        if(!await replace(raw,value))error=changed
      }catch{error='Could not confirm this change. Reload to check the saved order.'}
      if(error){
        notice(error)
        const button=document.createElement('button')
        button.textContent='Back to sourcing'
        button.onclick=back
        actions.append(button)
        return
      }
      saved=next
      raw=value
      if(next)notice(savedNote)
      done(next)
    }
    return {
      saved,enabled:!!saved,
      resumed(){notice(savedNote)},
      missed(){if(this.enabled)notice('No servers purchased. No order was saved.')},
      offer(body){
        try{
          if(availableSlot()!==null){
            notice('This run is unsaved. Your earlier order stays available under CEO.')
            return
          }
        }catch{notice(unavailable);return}
        body.insertAdjacentHTML('beforeend','<label class="policy"><input id="saveOrder" type="checkbox" autocomplete="off">'+
          '<span>Save my purchase and each decision through Kite’s first payment in this browser.</span></label>'+
          '<p class="note">One unranked order. Saving starts when you buy servers and ends when you open Hall 02. Resume or discard under CEO.</p>')
      },
      select(){
        this.enabled=!!get('saveOrder')?.checked
        if(this.enabled)notice('Saving starts when you buy the servers.')
      },
      purchase(held,market,command,done){
        commit({edition:'ready-hall/1',id:crypto.randomUUID(),held,market,command,steps:[]},done)
      },
      advance(step,done){
        commit({...saved,steps:[...saved.steps,step]},done)
      },
      retire(done){
        if(saved)commit(null,done)
        else done()
      }
    }
  }
  return {list,session,read}
})()

function hasOrderSave(){
  try{return readyOrders.read()!==null}catch{return false}
}

// In-page campaign branch. The user can return to the bid only before ordering.
function sourcing(){
  lead='CEO'
  scene(0,'CEO · Kite Robotics · Hall 01','How will you secure 32 servers?',
    '<p>Kite wants all 256 GPUs. Your first customer pays only after acceptance. Your first receipt can help you pursue Lumen Weather in Hall 02.</p>'+
    '<div id="orderCard" role="status"></div>'+
    '<div class="supplyCards">'+
    '<button id="readyRoute"><small>01 · Prebuilt fleet</small><strong>Buy a ready hall →</strong>'+
    '<span>Jump to the eve of month 3. Pay $500,000 for the right to buy at $20M or wait for tomorrow’s price.</span>'+
    '<em>Buy → verify service → collect rent</em></button>'+
    '<button id="customRoute"><small>02 · Design and build</small><strong>Commission a build →</strong>'+
    '<span>Check a $21.26M estimate, qualify the fabric and decide how to fund service.</span>'+
    '<em>Quote → commission → finance</em></button></div>'+
    '<p class="note">Choose one plan for this run. Both start with $25M. Collect rent to unlock Lumen’s proposal. New runs leave existing saves alone.</p>')
  readyOrders.list()
  el('readyRoute').onclick=()=>readyRoute()
  el('customRoute').onclick=bid
  action('Return to role selection',()=>{el('desk').hidden=true;el('opening').hidden=false;el('kiteTitle').focus({preventScroll:true});window.scrollTo(0,0)})
}
function readyRoute(raw=null,saved=null){
  const mount=el('supply')
  const root=mount.shadowRoot||mount.attachShadow({mode:'open'})
  const reset=()=>{root.replaceChildren();mount.hidden=true}
  mount.hidden=false
  el('desk').hidden=true
  chapters.splice(0,5,'Source','Buy','Verify','Accept','Earn')
  let released=false
  const back=()=>{reset();chapters.splice(0,5,'Bid','Design','Deploy','Accept','Grow');sourcing()}
  const slot=readyOrders.session(root,raw,saved,back)
  openReadyHall(root,{
    slot,back,
    floor:readyFloor,
    progress(plan,order,phase){
      const step=!plan?0:!order||!order.hosts?1:phase==='verified'?3:
        ['active','loss','close','paid'].includes(phase)?4:2
      trail(step)
    },
    continue(state){
      if(released || receipt)return
      const keep=hallDecision(state,false)
      const reserve=hallDecision(state,true)
      released=true
      slot.retire(()=>{
        reset()
        design=state.order.action==='spot'?'Ready · Spot supplier':'Ready · Held supplier'
        crew=state.operator==='read'?'You · Tenant checks':'Field crew'
        slotDecision(keep,reserve)
      })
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
