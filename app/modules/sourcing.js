// One browser slot. A fresh identifier distinguishes identical purchases after
// discard. Every mutation, including retirement, compares the entire prior record.
const readyOrders=(()=>{
  const key='neocloud-tycoon:ready-order'
  const changed='The saved order changed in another tab. Reload to see the latest order.'
  const unavailable='Saving is unavailable in this browser. You can play a new run without saving.'
  const read=()=>localStorage.getItem(key)
  // One ready-hall panel can be open. Keep the return link even if
  // another tab removes the order while this panel is still visible.
  let displayedOrder
  window.addEventListener('storage',event=>{
    if(event.key!==key && event.key!==null)return
    const home=document.getElementById('supply')?.shadowRoot?.getElementById('savedHome')
    if(!home)return
    try{
      if(read()!==displayedOrder)home.parentNode.replaceChildren(changed,home)
    }catch{home.parentNode.replaceChildren(unavailable,home)}
  })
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
  function list(box=el('orderCard'),onDiscard){
    let raw
    try{
      raw=availableSlot()
    }catch{
      if(!onDiscard || hasOrderSave())box.textContent='Kite order · '+unavailable
      return
    }
    if(raw===null)return
    if(!onDiscard)box.className='serviceWindow'
    box.innerHTML='<div class="tag">Hall 01 · Ready hall</div><h3>Kite order</h3>'+
      '<div class="savedBank"></div><p></p><div class="actions"><button>Discard order</button></div><p role="status"></p>'
    const summary=box.querySelector('p')
    const status=box.querySelector('[role=status]')
    const remove=box.querySelector('button')
    remove.id=onDiscard?'discardKite':'discardOrder'
    try{
      if(raw.length>512)throw Error()
      const save=JSON.parse(raw)
      const {order,phase,operator,book}=hallRules.replayOrder(save)
      const [stage,next]={
        held:['32 servers purchased','Check tenant access yourself or delegate to the crew.'],
        sample:['Checks underway','Decide if the timeout proves isolation.'],
        hold:['Missing evidence','Get the policy record for request 82.'],
        verified:['Checks complete','Hand over the hall for Kite’s signature.'],
        active:['Service started','Advance an hour to see the first rent earned.'],
        loss:['Server 17 offline','Review recovery and close the first bill.'],
        close:['Invoice issued','Advance an hour to collect '+dollars(book.due)+'.'],
        paid:['Payment received','Compare a $2.4M slot with keeping cash. Opening Hall 02 ends this save.']
      }[phase]
      box.querySelector('h3').textContent='Kite · '+stage
      box.querySelector('.savedBank').textContent=dollars(book.bank)+' in the bank'
      summary.textContent=(order.action==='spot'?'Spot':'Reserved')+' purchase'+
        (operator==='crew'?' · Field crew':operator==='read'?' · Your checks':'')+'. '+next
      if(phase==='paid'){
        const room=document.createElement('div')
        room.textContent=order.hosts+' servers · '+dollars(book.bank-readyFloor)+' above the $1M floor'
        summary.before(room)
      }
      const resume=document.createElement('button')
      resume.id=onDiscard?'resumeKite':'resumeOrder'
      resume.className='primary'
      resume.textContent='Resume Kite →'
      remove.before(resume)
      resume.onclick=()=>{
        try{if(read()!==raw){status.textContent=changed;return}}
        catch{status.textContent=unavailable;return}
        lead='CEO'
        el('opening').hidden=true
        readyRoute(raw,save)
      }
    }catch{
      summary.textContent='This order is damaged or from another edition. You can still play a new run.'
    }
    remove.onclick=async()=>{
      if(!confirm('Discard this ready-hall order? Engineering progress and saved invitations stay here.'))return
      try{
        if(!await replace(raw,null)){status.textContent=changed;return}
        if(onDiscard){onDiscard();return}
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
    function savedNote(){
      displayedOrder=raw
      const paid=hallRules.replayOrder(saved).phase==='paid'
      notice(paid?
        'Opening Hall 02 ends this save. Your fleet and balance carry forward in this tab. To keep this receipt for later, return home instead.':
        'Order saved in this browser. Resume it from the homepage.')
      const home=document.createElement('a')
      home.id='savedHome'
      home.href='./'
      home.textContent='← Return to saved runs'
      home.style.cssText='display:block;width:fit-content;color:#8af1cc;padding:12px 0;font-weight:600'
      get('orderStatus').append(home)
    }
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
      if(next)savedNote()
      done(next)
    }
    return {
      saved,enabled:!!saved,
      resumed(){savedNote()},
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
          '<p class="note">One unranked order. Saving starts when you buy servers and ends when you open Hall 02. Resume or discard on the homepage.</p>')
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
  action('Return to role selection',()=>{el('desk').hidden=true;el('opening').hidden=false;el('chooseRole').click()})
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
