// All prices enter the campaign in cents. Only the shared runner can produce
// the cleared frame. These checks protect the in-memory handoff from drift.
const readyFloor=100000000
function hallDecision({order,book,operator},slot) {
  const frame=book.frame
  if(typeof slot!=='boolean' || !order.closed || order.hosts!==32 ||
     !['crew','read'].includes(operator) || book.serving!==32 ||
     !frame || frame.campaign!==4 || frame.hours!==1 || frame.hosts!==32 ||
     frame.due!==0 || frame.collected<=0 || frame.collected!==frame.invoice ||
     frame.gross-frame.credit!==frame.invoice || book.due!==0 ||
     book.unbilled!==frame.unbilled || book.bank!==order.cash*100+frame.collected-frame.expense ||
     order.payment<=0 || order.fee!==(order.held?500000:0) ||
     order.cash!==25000000-order.fee-order.payment)throw Error('No cleared first receipt')
  const choice=capitalStudy.options.find(o=>o.key===(slot?'full':'wait'))
  const floor=readyFloor
  const closing=book.bank-choice.now
  if(!Number.isSafeInteger(closing)||closing<floor)throw Error('Insufficient reserves')
  const delivery=Object.freeze({hosts:order.hosts,equipment:order.payment*100,fee:order.fee*100,
    bank:book.bank,collected:frame.collected,outstanding:book.due,expense:frame.expense,credit:frame.credit,unbilled:book.unbilled})
  return {
    forecast:Object.freeze({month:3,paidIn:4,floor,closing,credit:choice.now,
      offer:choice,finance:{fee:0},delivery}),
    books:Object.freeze({collected:frame.collected,outstanding:frame.due})
  }
}
