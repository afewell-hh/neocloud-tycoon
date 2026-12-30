const test = require('node:test')
const assert = require('node:assert/strict')
const {company} = require('../scenarios/company-time/eligibility.cjs')
const {project} = require('../scenarios/company-time/account.cjs')

const H = 3600000, M = 730 * H, start = 2 * M + H
const incident = 'kite-1/hall-01/m3/move-17'
const loss = incident + '/loss', returnToService = incident + '/verified'
const full = 135020800 // 256 GPUs × 730 hours × 85% × $8.50, in cents

test('either solo route can deliver the same service and settle one identical invoice', () => {
  const outcomes = ['engineer', 'ceo'].map(role => {
    const run = signedHall(role)
    const outage = run.send(loss, start)
    assert.deepEqual(run.send(loss, start + 1), outage)
    const restored = run.send(returnToService, start + H / 4)
    assert.deepEqual(run.send(returnToService, start + H / 2), restored)
    assert.equal(restored.outage, null)
    const closed = project(restored, 3 * M)
    assert.equal(closed.cash, 0)
    assert.deepEqual(closed.postings.map(p => [p.id, p.cents]), [['invoice:3', full - 1445]])
    const paid = run.send('payment', 3 * M + H)
    assert.equal(paid.cash, full - 1445)
    assert.equal(paid.points, 0)
    assert.deepEqual(run.send('payment', 3 * M + H), paid)
    assert.throws(() => run.send('another-payment', 3 * M + H), /already paid/)
    assert.deepEqual(run.read(), paid)
    return paid.postings
  })
  assert.deepEqual(outcomes[0], outcomes[1])
})

test('the retired port can go dark without loss of tenant service', () => {
  for (const role of ['ceo', 'engineer']) {
    const run = signedHall(role)
    run.refuse('retired-port-alarm')
    assert.equal(run.send('payment', 3 * M + H).cash, full)
  }
})

test('neither funding nor finishing a lesson proves recovery', () => {
  for (const role of ['ceo', 'engineer']) {
    const run = signedHall(role)
    run.send(loss, start)
    for (const id of ['approved-help', 'lesson-completed', 'link-up', 'wrong-host']) run.refuse(id)
    assert.equal(project(run.read(), start + H - 1).outage.host, 17)
    assert.equal(project(run.read(), start + H).outage, null)
    assert.throws(() => run.send(returnToService, start + H), /no matching outage/)
    assert.equal(run.send('payment', 3 * M + H).cash, full - 5780)
  }
})

// Two isolated solo replays. These pre-authorized facts stand in for a
// verifier. The account consumes service facts, never alarms or button clicks.
function signedHall(role) {
  const scope = {role, company:'northstar', hall:'01', customer:'kite', season:'pilot',
    rules:'pilot-1', economics:'2026-12-21.1', capital:25000000}
  const route = role === 'engineer'
    ? ['installation', 'operations'].map(skill => [skill, {kind:'skill', skill, edition:1}])
    : [['bid', {kind:'funded-bid'}]]
  const setup = [...route, ...['deploy','provision','accepted','sign'].map(kind => [kind, {kind}])]
  const facts = new Map([...setup,
    [loss, {kind:'down', host:17, lossId:loss}],
    ['repeat-loss', {kind:'down', host:17, lossId:loss}],
    [returnToService, {kind:'restore', host:17, lossId:loss}],
    ['second-loss', {kind:'down', host:17, lossId:'second-loss'}],
    ['second-verified', {kind:'restore', host:17, lossId:'second-loss'}],
    ['wrong-host', {kind:'restore', host:18, lossId:loss}],
    ['payment', {kind:'settle', month:3}],
    ['another-payment', {kind:'settle', month:3}]
  ])
  let now = 0
  // Proposed check at the trusted lookup boundary for this serial pilot.
  // Only one host can be down at once. Never correlate by host alone.
  const account = company(scope, () => now, id => {
    const fact = facts.get(id)
    if (!fact) return null
    // The issuer assigns one canonical command ID to each verified loss.
    if (fact.kind === 'down' && fact.lossId !== id) return null
    if (fact.kind === 'restore') {
      const latest = account.read().commands.findLast(c => c.fact.kind === 'down')
      if (!latest || fact.lossId !== latest.id) return null
    }
    return {scope, ...fact}
  })
  function send(id, at) {
    now = at
    return account.command({id, revision:account.read().revision})
  }
  for (const [id] of setup) send(id, 2 * M)
  function refuse(id) {
    const before = account.read()
    assert.throws(() => send(id, start + H / 4),
      id === 'wrong-host' ? /no matching outage/ : /ineligible company event/)
    assert.deepEqual(account.read(), before)
  }
  return {send, refuse, read:account.read}
}

test('a fictional monthly support option can reverse at renewal without changing this invoice', () => {
  const monthlyFee = 30000 // synthetic comparison only, never posted
  function invoice(fast) {
    const run = signedHall('ceo')
    run.send(loss, start)
    if (fast) run.send(returnToService, start + H / 4)
    return project(run.read(), 3 * M).postings.find(p => p.id === 'invoice:3').cents
  }
  const avoided = invoice(true) - invoice(false)
  assert.equal(avoided, 4335)
  assert.equal(6 * avoided - monthlyFee, -3990)
  assert.equal(7 * avoided - monthlyFee, 345)
})

test('an unconsumed report for a relieved incident cannot close the next loss on host 17', () => {
  const run = signedHall('engineer')
  run.send(loss, start)
  // The automatic relief crew covered the first outage. Its delayed proof
  // has never been submitted, so command ID deduplication alone cannot help.
  const later = start + 2 * H
  const active = run.send('second-loss', later)
  assert.equal(active.outage.host, 17)
  assert.throws(() => run.send(returnToService, later + 1), /ineligible company event/)
  assert.deepEqual(run.read(), active)
  assert.equal(run.send('second-verified', later + H / 4).outage, null)
  assert.equal(run.send('payment', 3 * M + H).cash, full - 5780 - 1445)
})

test('a new command ID for the same verified loss cannot reopen a restored host', () => {
  const run = signedHall('ceo')
  run.send(loss, start)
  const recovered = run.send(returnToService, start + H / 4)
  assert.throws(() => run.send('repeat-loss', start + H / 2), /ineligible company event/)
  assert.deepEqual(run.read(), recovered)
  assert.equal(run.send('payment', 3 * M + H).cash, full - 1445)
})
