// One fictional period, in whole dollars. Rebuild from the opening balance on every replay.
function rehearse(partnerDay, settle = false) {
  if (![12, 20].includes(partnerDay) || typeof settle !== 'boolean') throw new RangeError('Invalid payment choice')
  const rows = []
  let bank = 0, owed = 525000, paidOn = null
  function post(day, event, change) {
    bank += change
    rows.push({day, event, change, bank})
  }
  function pay(day) {
    post(day, 'Loan paid', -owed)
    paidOn = day
    owed = 0
  }

  post(0, 'Opening cash', 250000)
  post(5, 'Lease A', 397120)
  post(5, 'Lease B', 175200)
  post(8, 'Operating costs', -400000)
  if (partnerDay === 12) post(12, 'Partner pays', 210240)
  const shortfall = Math.max(0, owed - bank)
  if (shortfall) post(15, 'Payment missed', 0)
  else pay(15)
  if (partnerDay === 20) post(20, 'Partner pays', 210240)
  if (settle && owed) pay(20)
  return {rows, shortfall, paidOn, bank, owed, net: bank - owed}
}

if (typeof module !== 'undefined') module.exports = rehearse
