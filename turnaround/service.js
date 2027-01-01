// Fixed practice terms. Only the accepted service interval has a value here.
// No payment data or writable account exists in these snapshots.
const asterReview = (() => {
  const gpuCount=64, rate=5
  const cases={
    late:{number:1,minutes:0,record:'Aster accepted all 64 GPUs at 12:30. The crew finished the last check then.',next:'noon'},
    noon:{number:2,minutes:30,record:'Aster accepted all 64 GPUs at noon and had continuous service through 12:30.',next:'unknown'},
    unknown:{number:3,minutes:null,record:'All eight servers were ready at noon. The report has no customer acceptance or usage record.',next:'late'}
  }
  function review(id,minute){
    if(!Object.hasOwn(cases,id)||![15,30].includes(minute)) throw Error('Unsupported report or time')
    const minutes=minute===30?cases[id].minutes:null
    if(minutes===null)return {service:null,value:null,decision:'hold'}
    const service=gpuCount*minutes/60
    return {service,value:rate*service,decision:service===0?'exclude':'count'}
  }
  function open(id){
    if(!Object.hasOwn(cases,id))return false
    const get=name=>document.getElementById(name)
    get('offer').hidden=true
    get('evidence').hidden=false
    document.title='Aster’s first half hour · CEO review | NeoCloud Tycoon'
    const item=cases[id]
    const self='../engineering/start-time/?case='
    get('historyNumber').textContent='History '+item.number+' of 3'
    get('sourceReport').href=self+id
    get('nextReport').textContent=(item.next==='late'?'Replay':'Try')+' History '+cases[item.next].number+' as engineer →'
    get('nextReport').href=self+item.next
    let asOf
    function show(minute){
      asOf=minute
      const early=minute===15
      get('beforeReport').setAttribute('aria-pressed',String(early))
      get('atReport').setAttribute('aria-pressed',String(!early))
      get('sourceReport').hidden=early
      get('observation').textContent=early?'12:15 · No report yet':'12:30 · Report received'
      get('record').textContent=early?'The first half hour is still in progress. The booking calendar is the only record you have.':item.record
      get('hint').textContent=''
      get('reconciled').hidden=true
      get('work').hidden=false
    }
    function decide(action){
      const result=review(id,asOf)
      if(action!==result.decision){
        const hint=result.decision==='hold'
          ? 'There’s no confirmed start. A full charge and a zero charge both require evidence.'
          : result.decision==='count'
            ? 'Aster confirms uninterrupted service from noon. Check when service started, even if the report came later.'
            : 'Aster first accepted service at 12:30. How many minutes of service did they get before that?'
        get('hint').textContent=hint
        get('hint').scrollIntoView({block:'nearest'})
        return
      }
      get('work').hidden=true
      get('amount').textContent=result.value===null?'Pending':'$'+result.value
      get('calculation').textContent=asOf===15
        ? 'You can’t close an interval still in progress. Move to 12:30 for the report.'
        : result.decision==='hold'
          ? 'Request Aster’s acceptance and the usage record. The possible range is $0–$160. Leave the amount open.'
          : result.decision==='exclude'
            ? 'Service started just as this interval ended. The first 32 GPU-hours were lost. The fixed end leaves at most 46,688 GPU-hours.'
            : '64 GPUs × ½ hour × $5 = $160. The first 32 GPU-hours count. Only the report arrived late.'
      get('recap').hidden=asOf!==30||id!=='unknown'
      get('nextReport').hidden=asOf!==30
      get('advanceReport').hidden=asOf!==15
      get('reconciled').hidden=false
      get('reconciled').focus()
    }
    for(const id of ['count','exclude','hold']) get(id).onclick=()=>decide(id)
    get('beforeReport').onclick=()=>show(15)
    get('atReport').onclick=()=>show(30)
    get('advanceReport').onclick=()=>{show(30);get('atReport').focus()}
    show(30)
    return true
  }
  return {open,review}
})()
if(typeof module!=='undefined')module.exports=asterReview
