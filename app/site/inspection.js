// A report is a snapshot. The expected inventory and clock belong to the
// inspection plan, never to the report claiming to satisfy it.
const Inspection=(()=>{
  const peers=['A','B'].flatMap(plane=>[1,2,3,4].flatMap(leaf=>
    [1,2].map(spine=>plane+' · L'+leaf+' ↔ S'+spine)))
  const plan={fabric:'Hall 01',revision:'R7',peers,deadline:20}
  function inspect(expected,now,report) {
    const unknown={action:'refresh',down:[]}
    if(!report || !['simulated','recorded','live'].includes(report.source) ||
        report.fabric!==expected.fabric || report.revision!==expected.revision ||
        ![now,report.minute,report.expires].every(Number.isFinite) ||
        report.minute<0 || report.minute>now || report.expires<=now ||
        !Array.isArray(report.sessions) || report.sessions.length!==expected.peers.length) return unknown
    const down=[]
    for(const peer of expected.peers){
      const session=report.sessions.find(s=>s?.peer===peer)
      if(!session || !['established','down'].includes(session.state)) return unknown
      if(session.state==='down') down.push(peer)
    }
    if(!down.length) return {action:'test',down}
    // A pre-deadline sample cannot prove a fault persisted at the cutoff.
    if(now>=expected.deadline && report.minute<expected.deadline) return unknown
    return {action:now<expected.deadline?'wait':'escalate',down}
  }
  return {plan,inspect}
})()
if(typeof module!=='undefined') module.exports=Inspection
