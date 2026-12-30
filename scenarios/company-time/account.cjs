// Local contract model. All instants are integer milliseconds. An amount in
// exact units is a tenth of a cent/hour multiplied by elapsed milliseconds.
const HOUR=3600000, MONTH=730*HOUR, DEN=10n*BigInt(HOUR)
const integer=n=>Number.isSafeInteger(n) && n>=0
const key=s=>typeof s==='string' && s.length>0
function requireThat(ok,message){
  if(!ok) throw Error(message)
}
function open(options={}){
  const {origin=0,costs=[]}=options
  requireThat(Object.keys(options).every(k=>['origin','costs'].includes(k)) &&
    integer(origin) && integer(origin+36*MONTH) && Array.isArray(costs),'invalid terms')
  const seen=new Set()
  for(const c of costs){
    requireThat(key(c.id) && !seen.has(c.id) && integer(c.at) && c.at>origin &&
      integer(c.cents) && c.cents>0,'invalid cost')
    seen.add(c.id)
  }
  const ordered=structuredClone(costs).sort((a,b)=>a.at-b.at || (a.id<b.id?-1:1))
  return {revision:0,through:origin,terms:{edition:'kite-1',origin,expiry:origin+36*MONTH,
    hosts:32,month:MONTH,relief:HOUR,costs:ordered},signedAt:null,start:null,rates:[],
    outage:null,gross:0n,credits:0n,remainder:0n,cash:0,points:0,postings:[],commands:[]}
}
function post(s,kind,key,at,amount={}){
  const id=kind+':'+key
  requireThat(!s.postings.some(p=>p.id===id),kind==='receipt'?'already paid':'already granted')
  if(kind==='cost') s.cash-=amount.cents
  if(kind==='receipt') s.cash+=amount.cents
  if(kind==='grant') s.points+=amount.points
  requireThat(Number.isSafeInteger(s.cash) && integer(s.points),'balance overflow')
  s.postings.push({id,kind,at,...amount})
}
function accrue(s,end){
  const {hosts}=s.terms
  const from=s.through
  if(s.start!==null && from>=s.start && from<s.terms.expiry){
    const rate=s.rates.findLast(r=>r.at<=from).tenths
    const units=BigInt(rate)*BigInt(end-from)
    s.gross+=units*BigInt(hosts)
    s.remainder+=units*BigInt(hosts)
    if(s.outage){
      s.credits+=units
      s.remainder-=units
    }
  }
  s.through=end
}
function project(snapshot,now){
  requireThat(integer(now) && now>=snapshot.through,'clock rollback')
  const s=structuredClone(snapshot)
  const {origin,month,expiry,costs}=s.terms
  const cycle=s.terms.edition==='kite-delivery-1'?s.start:origin
  const boundaries=new Set([now])
  if(s.start!==null){
    // Every scheduled reprice and expiry also falls on a month boundary.
    for(let t=s.start;t<=expiry;t+=month) boundaries.add(t)
  }
  if(s.outage) boundaries.add(s.outage.until)
  for(const c of costs) boundaries.add(c.at)
  for(const end of [...boundaries].sort((a,b)=>a-b)){
    if(end<=s.through || end>now) continue
    accrue(s,end)
    if(s.outage && (end===s.outage.until || end===expiry)) s.outage=null
    for(const c of costs) if(c.at===end) post(s,'cost',c.id,end,{cents:c.cents})
    if(s.start!==null && end>s.start && end<=expiry && (end-cycle)%month===0){
      const cents=(s.remainder+DEN/2n)/DEN
      s.remainder-=cents*DEN
      post(s,'invoice',(end-cycle)/month,end,{cents:Number(cents)})
    }
  }
  return s
}

// Only trusted domain facts reach this reducer. A receipt requires confirmation
// of a particular closed invoice, independent of its service month.
function apply(s,fact){
  const {origin,expiry,month,hosts,relief}=s.terms
  const now=s.through
  switch(fact?.kind){
    case 'milestone':
      // Authorization has verified the transition. Recording it moves no funds.
      requireThat(key(fact.milestone),'invalid milestone')
      break
    case 'purchase':
      requireThat(s.terms.edition==='kite-delivery-1' && s.start===null &&
        integer(fact.cents) && fact.cents>0 && s.cash>=fact.cents,'insufficient capital')
      post(s,'cost','staged-hall',now,{cents:fact.cents})
      break
    case 'sign':
      if(s.terms.edition==='kite-delivery-1'){
        requireThat(s.start===null && s.postings.some(p=>p.id==='cost:staged-hall') &&
          integer(now+34*month),'invalid delivery')
        s.signedAt=s.start=now
        s.terms.expiry=now+34*month
      } else {
        requireThat(s.start===null && now<=origin+3*month,'signed or expired')
        s.signedAt=now
        s.start=origin+(now<=origin+2*month?2:3)*month
      }
      s.rates=[57800,52020,46818].map((tenths,i)=>({at:s.start+12*i*month,tenths}))
      break
    case 'down':
      requireThat(s.start!==null && now>=s.start && now<expiry && !s.outage &&
        integer(fact.host) && fact.host>=1 && fact.host<=hosts,'ineligible outage')
      s.outage={host:fact.host,until:Math.min(expiry,now+relief)}
      break
    case 'restore':
      requireThat(s.outage && s.outage.host===fact.host,'no matching outage')
      s.outage=null
      break
    case 'settle': {
      const invoice=s.postings.find(p=>p.id==='invoice:'+fact.month)
      requireThat(integer(fact.month) && invoice,'missing invoice')
      post(s,'receipt',fact.month,now,{cents:invoice.cents})
      break
    }
    case 'grant':
      requireThat(key(fact.key) && integer(fact.points) && fact.points>0,'invalid grant')
      post(s,'grant',fact.key,now,{points:fact.points})
      break
    default: throw Error('missing trusted decision')
  }
}

// Synchronous single-account transaction model, not a persistent store.
// Server supplies both dependencies. A request can only reference a stable,
// independently authorized fact for this account. No client state import.
function ranked(options,clock,authorize){
  return transactions(open(options),clock,authorize)
}

// Separate experimental terms. Only the trusted delivery resolver can supply
// the purchase amount. The legacy campaign keeps its original signing window.
function deliveryAccount(origin,capital,clock,authorize){
  requireThat(integer(capital),'invalid opening balance')
  const s=open({origin})
  s.terms.edition='kite-delivery-1'
  s.cash=capital
  return transactions(s,clock,authorize)
}

function transactions(initial,clock,authorize){
  let current=initial
  const read=()=>structuredClone(current)
  function command(request){
    const {id,revision}=request
    requireThat(key(id) && integer(revision) && Object.keys(request).length===2 &&
      Object.hasOwn(request,'id') && Object.hasOwn(request,'revision'),'invalid command')
    const base=current
    if(base.commands.some(c=>c.id===id)) return read()
    requireThat(revision===base.revision,'revision conflict')
    const next=project(base,clock())
    const fact=structuredClone(authorize(id,structuredClone(next)))
    apply(next,fact)
    next.commands.push({id,base:revision,at:next.through,fact})
    next.revision++
    requireThat(current===base,'revision conflict')
    current=next
    return read()
  }
  return {read,command}
}
module.exports={open,project,ranked,deliveryAccount}
