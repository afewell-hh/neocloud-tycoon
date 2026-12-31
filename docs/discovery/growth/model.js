// USD cents, one hypothetical quote at a single deadline. No ledger writes.
function fundingCheck({bank,quote,floor,buffer,choice,transfer,fee=0}) {
  const money=x=>Number.isSafeInteger(x)&&x>=0&&x<=1e12
  if (![bank,quote,floor,buffer,fee].every(money)||!quote||
      !['cash','loan','advance'].includes(choice)||
      (choice==='advance'&&!['pledged','late','paid'].includes(transfer))) {
    throw Error('Incomplete funding terms')
  }
  const requested=choice==='loan'?Math.floor(quote*4/5):0
  const eligible=requested>=500000000
  // Even an eligible application is not a disbursement.
  const advance=choice==='advance'&&transfer==='paid'?15000000:0
  const after=bank+advance-quote-fee
  const margin=after-floor-buffer
  return {advance,requested,eligible,after,margin,ready:margin>=0}
}
if(typeof module!=='undefined')module.exports=fundingCheck
