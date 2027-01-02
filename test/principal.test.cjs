const { test } = require('node:test')
const assert = require('node:assert/strict')
const rehearse = require('../docs/discovery/principal/model.js')

test('A day 20 receipt increases the bank without paying any overdue principal', () => {
  const late = rehearse(20)
  assert.deepEqual(late.rows.map(({day, change, bank}) => [day, change, bank]), [
    [0, 250000, 250000],
    [5, 397120, 647120],
    [5, 175200, 822320],
    [8, -400000, 422320],
    [15, 0, 422320],
    [20, 210240, 632560]
  ])
  assert.equal(late.shortfall, 102680)
  assert.equal(late.paidOn, null)
  assert.equal(late.bank, 632560)
  assert.equal(late.owed, 525000)
  assert.equal(late.net, 107560)
})

test('Settling once clears the loan but preserves the missed deadline and net', () => {
  const late = rehearse(20)
  const paid = rehearse(20, true)
  assert.deepEqual(paid.rows.slice(0, -1), late.rows)
  assert.equal(paid.rows.at(-1).change, -525000)
  assert.equal(paid.paidOn, 20)
  assert.equal(paid.shortfall, 102680)
  assert.equal(paid.owed, 0)
  assert.equal(paid.bank, 107560)
  assert.equal(paid.net, late.net)
  assert.deepEqual(rehearse(20, true), paid)
  assert.deepEqual(rehearse(20), late)
})

test('Negotiating only the date funds day 15 and precludes a second payment', () => {
  const early = rehearse(12)
  assert.deepEqual(early.rows.slice(0, 4), rehearse(20).rows.slice(0, 4))
  assert.deepEqual(early.rows.slice(4).map(({day, change, bank}) => [day, change, bank]), [
    [12, 210240, 632560],
    [15, -525000, 107560]
  ])
  assert.equal(early.paidOn, 15)
  assert.equal(early.shortfall, 0)
  assert.equal(early.owed, 0)
  assert.equal(early.net, 107560)
  assert.deepEqual(rehearse(12, true), early)
  for (const day of [15, 21, '20', null]) assert.throws(() => rehearse(day))
  assert.throws(() => rehearse(20, 'false'))
})
