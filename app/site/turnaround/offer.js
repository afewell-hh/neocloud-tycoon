'use strict'
;(()=>{
  const get=id=>document.getElementById(id)
  const query=new URLSearchParams(location.search)
  if(query.get('report')==='noon'){
    get('offer').hidden=true
    get('report').hidden=false
    document.title='Aster’s handover · CEO debrief | NeoCloud Tycoon'
    const hosts=Array.from({length:8},(_,i)=>i+24)
    function compare(separate){
      const waiting=hosts.filter(host=>!separate||host===29)
      const lost=waiting.length*8*0.5
      get('together').setAttribute('aria-pressed',String(!separate))
      get('partial').setAttribute('aria-pressed',String(separate))
      document.querySelector('.units').replaceChildren(...hosts.map(host=>{
        const unit=document.createElement('span')
        unit.textContent=String(host)
        unit.className=waiting.includes(host)?'waiting':''
        return unit
      }))
      get('loss').textContent=lost+' GPU-hours lost · '+(separate?'1 server waits':'8 servers wait')
      get('held').textContent=separate?'Only host 29 would wait. The other seven could start at noon.':'All eight hosts waited until 12:30. Seven current receipts could not start a single 64-GPU run.'
      get('volume').textContent=(64*730-lost).toLocaleString('en-US')+' GPU-hours'
      get('math').textContent=waiting.length*8+' GPUs × ½ hour = '+lost+' GPU-hours lost from the original 46,720.'
    }
    get('together').onclick=()=>compare(false)
    get('partial').onclick=()=>compare(true)
    compare(false)
    return
  }
  if(query.has('evidence')){
    asterReview.open(query.get('evidence'))
    return
  }
  let forward
  function showTerms(useForward){
    forward=useForward
    get('strict').setAttribute('aria-pressed',String(!forward))
    get('forward').setAttribute('aria-pressed',String(forward))
    get('terms').textContent=forward
      ? '“Accept before 11:00 UTC to reserve all eight for noon. The booking is binding. We’ll check readiness at handover.”'
      : '“Prove all eight servers are ready before you accept. We must receive your acceptance before 11:00 UTC.”'
    get('outcome').hidden=true
    get('inspect').hidden=true
  }
  function decide(accept){
    const booked=forward && accept
    const title=forward
      ? (accept?'Reserved for noon · $0 collected':'You give up the noon booking')
      : (accept?'You cannot accept before expiry':'Walk away from this offer')
    const reason=forward
      ? (accept
          ? 'Aster has a claim on all eight servers. The window holds up to 46,720 GPU-hours (64 × 730). No service has started. At noon, check whether operations can hand over the entire group.'
          : 'You keep the servers available for other buyers. Aster would have let you commit now and check readiness at noon. Try accepting to see what operations inherits.')
      : 'Even on schedule, the crew finishes at noon, an hour after the offer expires. An empty booking calendar can’t prove the servers are ready. Ask Aster to let you book ahead.'
    get('decisionTitle').textContent=title
    get('reason').textContent=reason
    get('inspect').hidden=!booked
    get('compare').textContent=forward?'Compare with Ready first':'Try Book ahead'
    get('outcome').hidden=false
    get('outcome').focus()
  }
  get('strict').onclick=()=>showTerms(false)
  get('forward').onclick=()=>showTerms(true)
  get('compare').onclick=()=>{
    showTerms(!forward)
    get(forward?'forward':'strict').focus()
  }
  get('reserve').onclick=()=>decide(true)
  get('pass').onclick=()=>decide(false)
  showTerms(query.get('case')==='forward')
})()
