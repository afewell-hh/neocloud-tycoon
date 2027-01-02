// One isolated later shift. Whole hours and whole USD. No access to the campaign ledger.
const poolShift=(()=>{
  const delay={uncertain:2,exposed:4,clear:0}
  function snapshot(kind,stage){
    if(!Object.hasOwn(delay,kind))throw Error('Unknown shift')
    const held=['hold','report'].includes(stage)?8:0
    const free=stage==='ready'?8:0
    const elapsed=held?0:delay[kind]
    const offer=(6-elapsed)*8*5,flex=6*8*4
    const gross=stage==='offer'?offer:stage==='flex'?flex:0
    return Object.freeze({kind,stage,held,free,reserved:8-held-free,elapsed,offer,flex,gross,cash:0})
  }
  function step(state,action){
    if(state.stage==='hold' && action==='check')return snapshot(state.kind,'report')
    if(state.stage==='report' && action==='signoff')return snapshot(state.kind,'ready')
    if(state.stage==='ready' && (action==='offer'||action==='flex'))return snapshot(state.kind,action)
    return state
  }
  return {start:kind=>snapshot(kind,'hold'),step}
})()
if(typeof module!=='undefined')module.exports=poolShift
