'use strict'

const get = id => document.getElementById(id)
const money = amount => '$' + amount.toLocaleString('en-US')

if (new URLSearchParams(location.search).get('from') === 'kite') {
  get('back').href = '../#growth'
  get('back').textContent = '← Growth plans'
}

function reveal(id) {
  get(id).focus({preventScroll: true})
  get(id).scrollIntoView({block: 'center'})
}

function show(day, settle = false) {
  const run = rehearse(day, settle)
  get('plan').hidden = true
  get('outcome').hidden = false
  get('date').textContent = 'Partner paid on day ' + day
  get('result').textContent = run.owed ? 'Day 20 · Deposit received' :
    run.shortfall ? 'Day 20 · Paid five days late' : 'Day 15 · Paid on time'
  get('history').textContent = run.shortfall ?
    'Missed day 15. We had $422,320, short by ' + money(run.shortfall) + '. The partner’s money arrived five days after the deadline.' :
    'The partner’s money arrived three days before the deadline. With $632,560 in the bank, we sent the full $525,000 on day 15.'
  get('history').classList.toggle('missed', Boolean(run.shortfall))
  for (const key of ['bank', 'owed', 'net']) get(key).textContent = money(run[key])
  get('check').hidden = !run.owed
  get('settle').hidden = true
  get('coach').textContent = run.owed ? '' : run.shortfall ?
    'We paid the overdue loan. Cash and debt both dropped by $525,000, so the difference stayed the same. Paying today can’t undo the missed deadline.' :
    'A day 20 deposit would leave us short on day 15. Moving the same payment forward covered the loan in time.'

  const body = get('ledger').tBodies[0]
  body.replaceChildren()
  for (const {day, event, change, bank} of run.rows) {
    const row = body.insertRow()
    if (day === 15) row.className = run.shortfall ? 'missed' : 'paid'
    const sign = change < 0 ? '−' : change && day ? '+' : ''
    for (const value of [day, event, sign + money(Math.abs(change)), money(bank)]) {
      row.insertCell().textContent = value
    }
  }
  const other = day === 12 ? 20 : 12
  get('compare').textContent = 'Try day ' + other + ' instead'
  get('compare').onclick = () => show(other)
  reveal('result')
}

function answer(yes) {
  get('check').hidden = true
  get('coach').textContent = (yes ? 'Check the bank activity. ' : 'Right. ') +
    'Only the partner paid us. The $107,560 is what we’d have left after paying the lender. The full $525,000 is overdue until we send it.'
  get('settle').hidden = false
  reveal('coach')
}

get('yes').onclick = () => answer(true)
get('no').onclick = () => answer(false)
get('settle').onclick = () => show(20, true)
get('late').onclick = () => show(20)
get('early').onclick = () => show(12)
get('replay').onclick = () => {
  get('outcome').hidden = true
  get('plan').hidden = false
  reveal('question')
}
get('plan').hidden = false
