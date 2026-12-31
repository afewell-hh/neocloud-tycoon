// USD cents, one hypothetical quote at a single deadline. No ledger writes.
function fundingCheck({bank,quote,floor,buffer,choice,transfer,fee=0}) {
  const money=x=>Number.isSafeInteger(x)&&x>=0&&x<=1e12
  if (![bank,quote,floor,buffer,fee].every(money)||!quote||
      !['cash','loan','advance'].includes(choice)||
      (choice==='advance'&&!['pledged','late','paid','released','held'].includes(transfer))) {
    throw Error('Incomplete funding terms')
  }
  const requested=choice==='loan'?Math.floor(quote*4/5):0
  const eligible=requested>=500000000
  // Even an eligible application is not a disbursement.
  // Both held transfers clear at 11:50. The supplier accepts a noon release.
  const advance=choice==='advance'&&['paid','released','held'].includes(transfer)?15000000:0
  const serviceOwed=advance
  const balance=bank+advance
  const restricted=transfer==='held'?advance:0
  const usable=balance-restricted
  const after=usable-quote-fee
  const margin=after-floor-buffer
  return {bank,quote,fee,advance,balance,restricted,usable,serviceOwed,requested,eligible,after,margin,ready:margin>=0}
}

// One hypothetical period per rehearsal. Funding already includes the advance
// and deducts both equipment and installation. Reserves stay in the bank.
fundingCheck.firstBill=function(funding,seek,hours){
  if(seek!==true||!funding.ready||funding.restricted||funding.serviceOwed!==15000000||
     !Number.isSafeInteger(funding.after)||!Number.isSafeInteger(funding.margin)||
     ![24000,30000,36000].includes(hours)){
    throw Error('Request approval on a funded advance and select an accepted workload')
  }
  const opening=funding.after
  const charge=hours*500
  const applied=Math.min(funding.serviceOwed,charge)
  const unused=funding.serviceOwed-applied
  const due=charge-applied
  let issued=false
  let received=0
  let term='carry'
  let refunded=0
  let forecastAccepted=false
  const target=opening-funding.margin // Compare with noon only as a hypothetical board target.
  const refund=()=>term==='return'?unused:0
  const projectedBank=()=>opening+received-refund()
  function requireUnused(){
    if(!issued||!unused)throw Error('No unused credit on an issued statement')
  }
  return {
    charge,applied,due,
    get term(){return term},
    get owed(){return unused-refund()},
    get refundDue(){return refund()-refunded},
    get refunded(){return refunded},
    get projectedBank(){return projectedBank()},
    get projectedMargin(){return projectedBank()-target},
    get bank(){return opening+received-refunded},
    get received(){return received},
    // Rebuild the trail from this rehearsal. Credit changes obligations only.
    get cashSummary(){
      if(!issued)return null
      const {bank,advance,balance,quote,fee}=funding
      const events=[
        {kind:'kite',change:null,bank},
        {kind:'advance',change:advance,bank:balance},
        {kind:'equipment',change:-quote,bank:balance-quote}
      ]
      if(fee)events.push({kind:'installation',change:-fee,bank:opening})
      events.push({kind:'usage',change:0,bank:opening})
      if(received)events.push({kind:'collection',change:received,bank:this.bank})
      if(refunded)events.push({kind:'refund',change:-refunded,bank:this.bank})
      const invoice=due-received
      const projection=invoice?this.bank+invoice:this.refundDue?this.projectedBank:null
      return {events,credit:this.owed,invoice,refund:this.refundDue,projection}
    },
    issue(amount){
      if(issued)throw Error('Statement already issued')
      issued=amount===due
      return issued
    },
    settle(){
      if(!issued||!due||received)throw Error('No open invoice')
      received=due
    },
    // A different agreement replays the same invoice from before clearance.
    switchTerm(next){
      requireUnused()
      if(!['carry','return'].includes(next))throw Error('Unknown agreement')
      if(next===term)return
      term=next
      refunded=0
      forecastAccepted=false
    },
    forecast(covered){
      requireUnused()
      if(forecastAccepted||typeof covered!=='boolean')throw Error('Invalid forecast')
      forecastAccepted=covered===(projectedBank()>=target)
      return forecastAccepted
    },
    clearRefund(){
      if(!forecastAccepted||!refund()||refunded)throw Error('No pending refund to clear')
      refunded=refund()
    }
  }
}
if(typeof module!=='undefined')module.exports=fundingCheck
