// Fictional control-plane samples. No campaign state, credentials or lab access.
function simulatedShift(plan,index) {
  const fault=plan.peers[[13,4,11][index]]
  const snapshot=(minute,failed)=>({
    source:'simulated',fabric:plan.fabric,revision:plan.revision,minute,expires:minute+3,
    sessions:plan.peers.map(peer=>({peer,state:failed && peer===fault?'down':'established'}))
  })
  return [{now:6,report:snapshot(6,true)},
    {now:20,report:snapshot(index===2?14:20,index===1)}]
}
if(typeof module!=='undefined') module.exports=simulatedShift
