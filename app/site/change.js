// Two fixed, fictional changes to the pinned OPG-256 server-facing map.
// Keep the baseline audit strict. Only the explicitly requested permutation is allowed here.
const changeStudy = (() => {
  const {sheet, audit} = typeof module === 'undefined' ? window : require('./kite.js')
  const cases = [
    {id:'B01',plane:'b',leaf:1,nodes:[17,24]},
    {id:'A03',plane:'a',leaf:3,nodes:[6,29]}
  ]
  function legIndices(c) {
    return c.nodes.flatMap(node=>[0,1].map(lane=>
      (node-1)*16 + (c.leaf-1)*4 + lane*2 + Number(c.plane==='b')))
  }
  function draft(base,c,cages) {
    if (audit(base)) throw Error('Start from the checked reference.')
    const plan = base.map(row=>({...row}))
    legIndices(c).forEach((index,j)=>{
      plan[index].iface = 'E1/'+cages[j]+'/'+(j%2+1)
    })
    return plan
  }
  function review(plan,c) {
    const base = sheet()
    if (plan.length!==base.length) return 'Check the sheet length. All 512 legs are required.'
    const targets = new Set()
    const affected = legIndices(c)
    for (const [i,r] of plan.entries()) {
      const before = base[i]
      if (before.server!==r.server || before.nic!==r.nic || before.device!==r.device)
        return 'Preserve the server, GPU, plane and leaf on every row.'
      const target = r.device+'/'+r.iface
      if (targets.has(target)) return 'Collision at '+target+'. Two legs claim one breakout. Move the other server’s matching leg too.'
      targets.add(target)
      if (!affected.includes(i) && before.iface!==r.iface) return 'An unrelated breakout changed. Restore line '+(i+1)+'.'
    }
    if (affected.some((i,j)=>plan[i].iface!==base[affected[(j+2)%4]].iface))
      return 'Move both legs of each node to the other cage. Preserve breakout 1 and 2 in order.'
    return ''
  }
  function connection(row) {
    return `apiVersion: wiring.githedgehog.com/v1beta1
kind: Connection
metadata:
  name: ${row.server}-${row.nic}--unbundled--${row.device}
  namespace: default
spec:
  unbundled:
    link:
      server:
        port: ${row.server}/${row.nic}
      switch:
        port: ${row.device}/${row.iface}`
  }
  function wiring(plan,c) {
    const reason = review(plan,c)
    if (reason) throw Error(reason)
    return '# DESIGN_HOLD | Northstar '+c.id+' | review only | four changed Connections\n'+
      '# Hedgehog https://hedgehog.cloud | https://github.com/githedgehog\n'+
      '# OPG-256 reference 9e39c73ae6d98d5f35e62640ad22240c9c462230 | fictional revision\n'+
      legIndices(c).map(i=>'---\n'+connection(plan[i])).join('\n')+'\n'
  }
  // Both alternatives assume all tests pass and signing follows the last dependency.
  // Each clock includes the remaining checks on its path. The deadline is inclusive.
  function forecast(networkHours,otherHours) {
    if (![networkHours,otherHours].every(h=>Number.isInteger(h)&&h>=0&&h<=24)) throw Error('Expected hours from 0 to 24.')
    const ready = Math.max(networkHours,otherHours)
    const start = ready<=8 ? 3 : 4
    const months = 37-start
    let grossCents = 0
    for (let m=0;m<months;m++) grossCents += Math.round(135020800 * .9 ** Math.floor(m/12))
    return {ready,start,months,grossCents}
  }
  return {cases,legIndices,draft,review,connection,wiring,forecast}
})()
if (typeof module!=='undefined') module.exports = changeStudy
