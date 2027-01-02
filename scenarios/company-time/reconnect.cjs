// Build read-only return scenarios from a single account. No execution in the browser.
const {ranked,project}=require('./account.cjs')
const H=3600000,M=730*H
function study(){
  const decisions=new Map([
    ['sign',{kind:'sign'}],
    ['loss',{kind:'down',host:17}],
    ['recovery',{kind:'restore',host:17}],
    ['paid',{kind:'settle',month:3}],
    ['stale',{kind:'settle',month:3}],
    ['laterFault',{kind:'down',host:17}]
  ])
  let now
  const account=ranked({costs:[{id:'ops-3',at:3*M,cents:40131953}]},()=>now,id=>decisions.get(id))
  function at(t,id,revision=account.read().revision){
    now=t
    return account.command({id,revision})
  }
  at(2*M,'sign')
  at(2*M+H,'loss')
  at(2*M+H+H/4,'recovery')
  return {read:account.read,at}
}
function cents(units){
  if(units%36000000n) throw Error('Expected exact cents for this fixture')
  return Number(units/36000000n)
}
function frames(){
  const {read,at}=study()
  const close=project(read(),3*M)
  const pending=project(close,close.through+H)
  const paid=at(pending.through,'paid')
  const [,loss,restored]=close.commands
  const item=(state,id)=>state.postings.find(p=>p.id===id)
  const invoice=item(close,'invoice:3').cents
  return [close,paid,pending].map(state=>{
    const selling=Math.ceil((state.through-state.start)/M)
    const collected=item(state,'receipt:3')?.cents??0
    return {
      campaign:Math.ceil((state.through-state.terms.origin)/M),selling,
      hours:(state.through-state.start-(selling-1)*M)/H,
      host:loss.fact.host,hosts:close.terms.hosts,hostRate:close.rates[0].tenths/10,
      minutes:(restored.at-loss.at)/60000,
      lossHour:(loss.at-state.start)/H,
      gross:cents(close.gross),credit:cents(close.credits),invoice,
      expense:item(state,'cost:ops-3').cents,collected,due:invoice-collected,
      cash:state.cash,unbilled:cents(state.gross-state.credits)-invoice
    }
  })
}
const script=()=>'// Generated from scenarios/company-time/reconnect.cjs\nconst checkpoints = '+JSON.stringify(frames(),null,2)+'\n'
if(require.main===module) process.stdout.write(script())
module.exports={study,frames,script}
