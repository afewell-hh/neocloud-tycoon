// Hall 01 integration example. The resolver supplies verified, account-bound
// facts from trusted records. There is no browser event or course importer.
const {isDeepStrictEqual}=require('node:util')
const {ranked}=require('./account.cjs')
function check(ok){if(!ok)throw Error('ineligible company event')}
function standingsKey(scope){
  const {role,season,rules,economics,capital}=scope
  check(['ceo','engineer'].includes(role) && Number.isSafeInteger(capital) && capital>0)
  check([season,rules,economics].every(v=>typeof v==='string' && v.trim().length))
  return JSON.stringify([role,season,rules,economics,capital])
}
function company(context,clock,lookup){
  const scope=structuredClone(context)
  const division=standingsKey(scope)
  check(scope.hall==='01' && scope.customer==='kite' && scope.rules==='pilot-1' &&
    scope.capital===25000000 && scope.economics==='2026-12-21.1' &&
    typeof scope.company==='string' && scope.company.trim().length)
  const engineer=scope.role==='engineer'
  const milestones=['deploy','provision','accepted','sign']
  const account=ranked({},clock,(id,s)=>{
    const event=lookup(id)
    check(isDeepStrictEqual(event?.scope,scope))
    const {kind,skill,edition}=event
    // Derive progress from committed facts only. An invalid transition, stale
    // command or failed posting cannot advance a parallel progress counter.
    const completed=new Set(s.commands.map(c=>c.fact.milestone).filter(Boolean))
    const record=milestone=>{
      check(!completed.has(milestone))
      return {kind:'milestone',milestone}
    }
    if(kind==='skill'){
      check(engineer && edition===1)
      if(skill==='operations')return record('operations')
      check(['installation','installation-alternate'].includes(skill))
      return record('installation')
    }
    if(kind==='funded-bid'){
      check(!engineer)
      return record(kind)
    }
    const index=milestones.indexOf(kind)
    if(index>=0){
      check(completed.has(engineer?'installation':'funded-bid'))
      if(index>0 && engineer)check(completed.has('operations'))
      check(milestones.slice(0,index).every(step=>completed.has(step)))
      if(kind==='sign')return {kind}
      return record(kind)
    }
    // Keep invoice and outage validation in the ledger. No external grants.
    if(kind==='settle')return {kind,month:event.month}
    check(kind==='down'||kind==='restore')
    return {kind,host:event.host}
  })
  return {...account,division}
}
module.exports={company,standingsKey}
