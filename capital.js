// First Rent OCP snapshot plus fictional Hall 02 terms. Cash postings are USD cents.
const capitalStudy=(()=>{
  const rent=158848*850
  const deposit=240000000
  const premium=6000000
  const options=[
    {key:'full',label:'Pay upfront',now:deposit,later:0},
    {key:'split',label:'Split the deposit',now:deposit/2,later:deposit/2+premium},
    {key:'wait',label:'Keep the cash',now:0,later:0}
  ]
  const limit=100000000
  const floors=[0,50000000,100000000,110000000]
  // Project the minimum draw once, before commitment. No rollover or second draw.
  function bridge(unfunded,netReceipt,floor,enabled) {
    if(!Number.isSafeInteger(floor)||floor<0||typeof enabled!=='boolean')
      throw RangeError('Invalid reserve policy')
    const needed=Math.max(0,floor-unfunded)
    const draw=enabled && needed<=limit ? needed : 0
    const fee=Math.floor((draw+50)/100)
    const low=unfunded+draw
    const payoff=draw+fee
    const final=low+netReceipt-payoff
    const reason=low<floor ? (enabled?'limit':'cash') : final<floor?'repayment':null
    const minimum=Math.min(low,final)
    return {needed,draw,fee,payoff,low,final,minimum,reason,shortfall:Math.max(0,floor-minimum)}
  }
  function forecast(snapshot,month,key,collection='same',supplier='linked',floor=0,enabled=false) {
    const offer=options.find(o=>o.key===key)
    if(!offer || ![3,4].includes(month) || snapshot.edition!=='2026-12-21.1' ||
       !['same','next','extended'].includes(collection) || !['fixed','linked'].includes(supplier))
      throw RangeError('Unknown offer, terms, service month or campaign edition')
    const plan=snapshot.plans.oc
    const balances=plan[month-1].cash
    const opening=balances.at(-2)
    // Campaign cash is rounded cumulatively. Use the unrounded operating expense
    // for first-month project profit, before any separate Hall 02 commitment.
    const cost=opening+rent-balances.at(-1)
    const depreciation=plan.price/(37-month)
    const expense=401319.5315
    const profit=Math.round(rent-100*(expense+depreciation))
    const extended=collection==='extended'
    // Both pinned OCP paths post $401,319.53 for the second service month.
    const secondCost=extended?Math.round(expense*100):0
    const paidIn=month+({same:0,next:1,extended:2})[collection]
    const dueIn=offer.later?(supplier==='fixed'?month:paidIn):null
    const before=offer.later>0 && dueIn<paidIn
    if(!floors.includes(floor)) throw RangeError('Unknown reserve')
    const unfunded=opening-offer.now-cost-(before?offer.later:0)-secondCost
    const finance=bridge(unfunded,rent-(before?0:offer.later),floor,enabled)
    const {draw,low,shortfall,final}=finance
    const afterDeposit=opening+draw-offer.now
    const afterService=afterDeposit-cost
    const firstClose=afterService-(before?offer.later:0)
    const afterPayment=shortfall?null:low+rent
    const closing=shortfall?null:final
    return {month,offer,opening,cost,afterDeposit,afterService,low,shortfall,afterPayment,closing,rent,
      floor,unfunded,finance,extended,secondCost,firstClose,
      paidIn,dueIn,before,profit,expense:Math.round(expense*100),depreciation:Math.round(depreciation*100),
      credit:shortfall||key==='wait'?0:deposit}
  }
  // A forecast may show why a proposal fails before any simulated delivery.
  // The only receipt inside this horizon covers the first invoice.
  function position(f,stage) {
    if(!Number.isInteger(stage)||stage<0||stage>2 || (stage===1&&!f.extended) ||
       (stage!==0 && f.shortfall)) throw RangeError('Unavailable service step')
    const months=f.shortfall?0:f.extended && stage>0?2:1
    const paid=stage===2
    const invoices=Array.from({length:months},(_,i)=>({
      month:f.month+i,amount:f.rent,received:paid && i===0?f.paidIn:null
    }))
    const revenue=months*f.rent
    const collected=paid?f.rent:0
    return {invoices,revenue,collected,outstanding:revenue-collected,profit:months*f.profit}
  }
  return {options,forecast,position,limit,floors,bridge}
})()
if(typeof module!=='undefined') module.exports=capitalStudy
