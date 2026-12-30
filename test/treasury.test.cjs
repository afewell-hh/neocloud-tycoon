const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync(require.resolve('../docs/discovery/treasury.html'), 'utf8')
const source = html.match(/<script id="scenario">([\s\S]*?)<\/script>/)[1]
const {forecast, choose} = vm.runInNewContext(source + '\n;({forecast, choose})')

test('cents ledger separates pre-debt contribution from a failed payment', () => {
  const {fixed, partner} = forecast()
  assert.equal(fixed.contribution, 35920000)
  assert.equal(partner.contribution, 38256000)
  assert.equal(fixed.margin, 8420000)
  assert.equal(partner.margin, -10268000)
  assert.deepEqual(Array.from(partner.rows, r => r.day), [0,5,8,10,12,15,20])
  const due = partner.rows.at(-2)
  assert.equal(due.change, -52500000)
  assert.equal(due.requiredBalance, -10268000)
  assert.equal(due.cash, 42232000)
  assert.equal(due.unpaid, 52500000)
  assert.equal(partner.rows.at(-1).unpaid, 52500000)
  assert.equal(partner.rows.at(-1).cash, 63256000)
  assert.equal(fixed.rows.at(-1).unpaid, 0)
  assert.equal(fixed.rows.at(-1).cash, 8420000)
})

test('moving settlement alone flips the recommendation and preserves the original choice', () => {
  const saved = choose('partner')
  assert.equal(forecast().best, 'fixed')
  const early = forecast({day:12})
  assert.equal(early.best, 'partner')
  assert.equal(early.partner.margin, 10756000)
  assert.equal(early.partner.contribution, saved.contribution)
  assert.equal(saved.margin, -10268000)
  assert.equal(saved.day, 20)
  assert.equal(saved.accepted, false)
  assert.equal(choose('partner',{day:12}).accepted, true)
  assert.equal(choose('idle').accepted, false)
  assert.ok(Object.isFrozen(saved))
  assert.equal(forecast({fill:80,day:12}).best, 'tie')
  assert.equal(forecast({fill:80}).best, 'fixed')
  assert.equal(choose('idle').margin, -10268000)
  assert.equal(choose('idle').contribution, 17232000)
})

test('existing contracts remain paid and fixed offer holds through every partner stress', () => {
  for (const rate of [500,420]) for (const spare of [true,false]) {
    for (const day of [12,20]) for (let fill=0; fill<=100; fill++) {
      const {partner,fixed} = forecast({rate,spare,day,fill})
      assert.equal(partner.rows[1].change, 57232000)
      assert.equal(fixed.revenue, 18688000)
      assert.equal(partner.revenue, (spare ? 40880 : 46720)*fill*rate/100)
      assert.equal(partner.margin, -10268000 + (day===12 ? partner.revenue : 0))
    }
  }
  assert.equal(forecast({rate:420}).partner.revenue, 17660160)
  assert.equal(forecast({spare:true,day:12}).best, 'fixed')
  assert.ok(forecast({fill:43,day:12}).partner.margin < 0)
  assert.ok(forecast({fill:44,day:12}).partner.margin > 0)
})

test('reject splits, double bookings, malformed terms and external dependencies', () => {
  for (const route of ['both','half','constructor',null]) assert.throws(() => choose(route))
  for (const terms of [{day:15},{rate:5},{fill:-1},{fill:101},{fill:90.1},{fill:'90'},{spare:1}])
    assert.throws(() => forecast(terms))
  assert.doesNotMatch(html, /<script[^>]*\bsrc=|https?:\/\/|localStorage|fetch\(/i)
})

test('changing settlement clears a refusal but keeps an accepted choice', () => {
  const elements = {}
  const element = id => elements[id] ??= {focus(){}, setAttribute(){}}
  const partner = {dataset:{choice:'partner'}}
  const early = {dataset:{day:'12'}, setAttribute(){}}
  const document = {
    getElementById:element,
    querySelectorAll:selector => ({'[data-choice]':[partner], '[data-day]':[early]})[selector] || []
  }
  const ui = html.match(/<script>([\s\S]*?)<\/script>/)[1]
  vm.runInNewContext(source+'\n'+ui, {document, window:{}})
  partner.onclick()
  assert.match(elements.decision.textContent, /refused/)
  early.onclick()
  assert.equal(elements.saved.hidden, true)
  assert.equal(elements.picks.hidden, false)
  assert.match(elements.terms.textContent, /Block C paid \+12/)
  partner.onclick()
  const receipt = elements.record.textContent
  assert.match(receipt, /107,560/)
  elements.reset.onclick()
  assert.equal(elements.saved.hidden, false)
  assert.equal(elements.record.textContent, receipt)
  assert.match(elements.actual.textContent, /Principal missed at \+15/)
})
