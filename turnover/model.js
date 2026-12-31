// One synthetic order. Amounts in USD cents. No account writes or external inputs.
const turnover=(()=>{
  const rate=8*8*700
  const stop=36
  function requireValid(valid){if(!valid)throw RangeError('Unknown turnover terms')}
  function compare(term,event){
    requireValid(term==='full'||term==='short')
    requireValid(event==='clear'||event==='retest')
    const minimum=term==='full'?24:18
    const delay=event==='retest'?6:0
    function offer(target,fee){
      const start=target+delay
      const available=stop-start
      const hours=available>=minimum?available:0
      const rent=hours*rate
      return Object.freeze({target,start,available,hours,rent,fee,cash:fee?-fee:0,net:rent-fee})
    }
    const standard=offer(18,0)
    const priority=offer(12,300000)
    return Object.freeze({term,minimum,event,delay,standard,priority,edge:priority.net-standard.net})
  }
  function forecast(term,risk){
    requireValid(Number.isInteger(risk)&&risk>=0&&risk<=100)
    const clear=compare(term,'clear')
    const retest=compare(term,'retest')
    const mean=key=>(clear[key].net*(100-risk)+retest[key].net*risk)/100
    const early=mean('priority'),normal=mean('standard')
    return Object.freeze({clear,retest,risk,early,normal,expectedEdge:early-normal})
  }
  function play(term,risk,crew,u){
    requireValid(crew==='standard'||crew==='priority')
    requireValid(Number.isFinite(u)&&u>=0&&u<1)
    const f=forecast(term,risk)
    const result=u<risk/100?f.retest:f.clear
    return Object.freeze({...f,...result,crew,selected:result[crew]})
  }
  return {compare,forecast,play,rate,stop}
})()
if(typeof module!=='undefined')module.exports=turnover
