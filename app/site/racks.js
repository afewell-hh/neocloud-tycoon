// Physical planning exercise. Logical identifiers follow the pinned OPG-256 composition.
// Rack limits, route geometry, pricing and the reserve are fictional. See racks.md.
const rackStudy = (() => {
  const {sheet,audit} = typeof module === 'undefined' ? window : require('./kite.js')
  const changes = typeof module === 'undefined' ? changeStudy : require('./change.js')
  const server = n=>'compute-'+String(n).padStart(3,'0')
  const sw = (plane,role,n)=>'be-plane-'+plane+'-'+role+'-0'+n
  const leaves = ['a','b'].flatMap(p=>[1,2,3,4].map(n=>sw(p,'leaf',n)))
  const spines = ['a','b'].flatMap(p=>[1,2].map(n=>sw(p,'spine',n)))
  const switches = [...leaves,...spines]
  const servers = Array.from({length:32},(_,i)=>server(i+1))
  const rates = {400:[500,650,850],800:[780,940,1190]}
  const offers = {
    reference:{label:'DS5000 · 64 × 800G',ports:64,units:12,price:38400},
    spare:{label:'DS5000 · 12 + 1 cold spare',ports:64,units:13,price:38400},
    small:{label:'Generic · 32 × 800G',ports:32,units:12,price:24000}
  }
  function initial() {
    return {slots:[...servers],positions:[1,2,3,4,5,6,7,8,1,1,1,8],offer:'reference',reach:10}
  }
  // Every server occupies one reserved slot. Moving it exchanges the occupants.
  function move(state,id,to) {
    const s = state.slots.indexOf(id)
    const k = switches.indexOf(id)
    if (!Number.isInteger(to) || to<1 || to>(s>=0?32:8) || (s<0 && k<0)) throw Error('Unknown destination')
    if (s>=0) [state.slots[s],state.slots[to-1]]=[state.slots[to-1],state.slots[s]]
    else state.positions[k]=to
  }
  function fabric(revision) {
    const original = sheet()
    if (audit(original)) throw Error('Reference map unavailable')
    let links = original
    if (revision) {
      const c = changes.cases.find(t=>t.id===revision)
      if (!c) throw Error('Unverified change')
      const [a,b]=c.nodes
      links = changes.draft(original,c,[b,b,a,a])
      if (changes.review(links,c)) throw Error('Invalid revision')
    }
    const routes = links.map(r=>[r.server,r.nic,r.device,r.iface,400])
    for (const plane of ['a','b']) for(let leaf=1;leaf<=4;leaf++)
      for(let j=0;j<32;j++) routes.push([
        sw(plane,'leaf',leaf),'E1/'+(33+j),
        sw(plane,'spine',j<16?1:2),'E1/'+((leaf-1)*16+j%16+1),800
      ])
    return routes
  }
  function plan(state,revision='') {
    const offer = offers[state.offer]
    if (!offer || ![10,15].includes(state.reach) ||
        state.slots.length!==32 || !servers.every(n=>state.slots.includes(n)) ||
        state.positions.length!==12 || state.positions.some(r=>!Number.isInteger(r)||r<1||r>8))
      throw Error('Invalid equipment plan')
    const blockers=[]
    const locations={}
    const racks = Array.from({length:8},(_,i)=>{
      const rack=i+1
      const devices=switches.filter((s,j)=>state.positions[j]===rack)
      const nodes=state.slots.slice(i*4,i*4+4)
      const kw=64+2*devices.length
      const used=32+2*devices.length
      if (kw>70) blockers.push('R'+rack+' exceeds the 70 kW planning cap by '+(kw-70)+' kW. Move a switch.')
      if (used>42) blockers.push('R'+rack+' needs '+used+'U in a 42U rack.')
      for (const p of ['a','b']) if ([1,2].every(n=>devices.includes(sw(p,'spine',n))))
        blockers.push('Separate plane '+p.toUpperCase()+' spines. Both are in R'+rack+'.')
      nodes.forEach((id,j)=>locations[id]={rack,low:j*8+1,high:j*8+8})
      devices.forEach((id,j)=>locations[id]={rack,low:41-2*j,high:42-2*j})
      return {rack,devices,nodes,kw,used}
    })
    if (offer.ports<64) blockers.push('32 cages cannot cover 32 split server cages plus 32 uplinks per leaf. Each spine also needs 64 cages.')
    const groups = []
    for(const speed of [400,800]) for(const [i,m] of [5,10,15].entries())
      groups.push({speed,m,price:rates[speed][i],qty:0})
    const routes = fabric(revision).map(([a,from,b,to,speed])=>{
      const src=locations[a], dst=locations[b]
      // Millimetres. Route via a common overhead tray, including local runs.
      const mm=1500+1250*Math.abs(src.rack-dst.rack)+
        45*(84-(src.low+src.high-1)/2-(dst.low+dst.high-1)/2)
      const bin=groups.find(g=>g.speed===speed && g.m*1000>=mm)
      if (bin) bin.qty++
      return {a,from,b,to,speed,src,dst,mm,length:bin?.m}
    })
    const short=routes.filter(r=>!r.length || r.length>state.reach).length
    if (short) blockers.push(short+' routes exceed the '+state.reach+' m stock limit. Review longer media or move equipment.')
    const media=groups.reduce((n,g)=>n+g.qty*g.price,0)
    const hardware=offer.units*offer.price
    const total=20360000+hardware+media
    const cash=25000000-total
    if (cash<3600000) blockers.push('Below the fictional $3.6M reserve by $'+(3600000-cash).toLocaleString('en-US')+'. Revisit the design or hold.')
    return {racks,locations,groups,routes,blockers,hardware,media,total,cash,revision,
      longest:Math.max(...routes.map(r=>r.mm)),offer,short}
  }
  function csv(state,revision='') {
    const p=plan(state,revision)
    if (p.blockers.length) throw Error('Unresolved rack plan')
    const columns=['revision','source','source_port','source_rack','source_U_low','source_U_high','destination','dest_port','dest_rack','dest_U_low','dest_U_high','Gbps','route_mm','stock_m','illustrative_USD','release']
    return [columns,...p.routes.map(r=>[revision||'OPG-256',r.a,r.from,r.src.rack,r.src.low,r.src.high,
      r.b,r.to,r.dst.rack,r.dst.low,r.dst.high,r.speed,r.mm,r.length,
      p.groups.find(g=>g.speed===r.speed && g.m===r.length).price,'DESIGN_HOLD'])].map(row=>row.join(',')).join('\r\n')
  }
  return {servers,switches,offers,initial,move,plan,csv}
})()
if (typeof module!=='undefined') module.exports=rackStudy
