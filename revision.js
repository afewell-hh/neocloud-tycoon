// Independent B01 histories. Times are local minutes on the last day of M3.
const revisionStudy=(()=>{
  const wiring=typeof module==='undefined'?changeStudy:require('./change.js')
  const base=typeof module==='undefined'?sheet:require('./kite.js').sheet
  const at=(hour,minute)=>hour*60+minute
  const cutoff=at(18,0)
  const checks=['Field survey','Tenant access','Training']
  function routes(file) {
    const change=wiring.cases.find(c=>c.id==='B01')
    const original=base()
    const plan=file==='C'?wiring.draft(original,change,[24,24,17,17]):original
    if(file==='C' && wiring.review(plan,change)) throw Error('Invalid B01 revision')
    return wiring.legIndices(change).map(i=>({...plan[i],previous:original[i].iface}))
  }
  function pass(id,hour,minute) { return {id,at:at(hour,minute),passed:true} }
  function start(file) {
    if(!['C','D'].includes(file)) throw RangeError('Unknown installation')
    const moved=file==='C'
    return {file,installed:moved?'R2':'R1',now:16*60,closed:false,
      reports:[moved?pass('R2',15,55):pass('R1',14,40),pass('R1',14,50),pass('R1',15,0)],
      signatures:[{id:'R1',at:at(15,10)}]}
  }
  function review(s) {
    const stale=checks.filter((_,i)=>{
      const report=s.reports[i]
      return report?.passed!==true || report.id!==s.installed || !Number.isInteger(report.at) || report.at>s.now
    })
    const ready=stale.length===0
    const last=ready?Math.max(...s.reports.map(r=>r.at)):null
    const accepted=ready && s.signatures.some(sig=>sig.id===s.installed &&
      Number.isInteger(sig.at) && sig.at>last && sig.at<=cutoff && sig.at<=s.now)
    return {stale,ready,accepted,service:accepted?4:null,cash:0}
  }
  function step(s,action,selected=[]) {
    const status=review(s)
    if(s.closed) return s
    if(action==='close') return {...s,now:cutoff,closed:true}
    if(action==='test' && s.file==='C' && s.now===16*60 && status.stale.length && selected.length===status.stale.length &&
      status.stale.every(k=>selected.includes(k))) {
      return {...s,now:at(17,35),
        reports:[s.reports[0],pass('R2',16,40),pass('R2',17,20)],
        signatures:[...s.signatures,{id:'R1',at:at(17,35)}]}
    }
    if(action==='correct' && status.ready && !status.accepted && s.now===at(17,35)) {
      return {...s,now:at(17,58),signatures:[...s.signatures,{id:s.installed,at:at(17,58)}]}
    }
    return s
  }
  return {start,step,review,routes,checks}
})()
if(typeof module!=='undefined') module.exports=revisionStudy
