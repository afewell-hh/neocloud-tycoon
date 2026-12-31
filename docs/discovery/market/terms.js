// Last eight, edition 1. Fictional gross service, USD cents. No campaign transactions.
const market=(()=>{
  const fixed=24*8*48*600
  const gpus=8*8
  const certain=gpus*24*500
  const rates=Object.freeze({high:700,low:300,none:0})
  function check(ok){if(!ok)throw RangeError('Invalid market scenario')}
  function probability(pct){check(Number.isInteger(pct) && pct>=0 && pct<=100)}
  function forecast(pct,start){
    probability(pct)
    check(start===12||start===18)
    const duration=36-start
    const high=gpus*duration*rates.high
    const low=gpus*duration*rates.low
    const expected=(3*high+low)*pct/400
    return Object.freeze({pct,start,duration,fixed,certain,expected,high,low,edge:expected-certain})
  }
  function draw(pct,u){
    probability(pct)
    check(Number.isFinite(u) && u>=0 && u<1)
    return u<3*pct/400?'high':u<pct/100?'low':'none'
  }
  function settle(choice,pct,start,offer){
    const terms=forecast(pct,start)
    check(choice==='sell'||choice==='wait')
    check(typeof offer==='string' && Object.hasOwn(rates,offer))
    check(offer==='none'?pct<100:pct>0)
    const sell=choice==='sell'
    const wait=gpus*terms.duration*rates[offer]
    const block=sell?certain:wait
    const other=sell?wait:certain
    return Object.freeze({...terms,choice,offer,wait,block,other,delta:block-other,
      hours:sell?24:wait?terms.duration:0,total:fixed+block,cash:0})
  }
  return {forecast,draw,settle}
})()
if(typeof module!=='undefined')module.exports=market
