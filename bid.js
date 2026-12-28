let recommendation = ''
function designChanged(count) {
  discardWork()
  completed=count
  el('message').textContent=''
  refresh()
}
const ceoOptions = [
  ['Request a qualified quote', 'Request a matched quote for 32 B300 nodes, dual-plane Ethernet and support. Require the adapter, breakout, optics and delivery evidence before committing.'],
  ['Hold for a technical review', 'Ask engineering to reconcile the proposed parts with the 400G wiring plan. No delivery promise.'],
  ['Decline the bid', 'Keep the $25M. No equipment order and no prospective Kite rent.']
]
function refresh() {
  el('status').textContent = completed === 4 ? 'Design review complete' : completed + ' of 4 checks complete'
  el('record').textContent = outcomes[completed]
  el('resumeChange').hidden = !work
  el('bid').textContent = recommendation || 'No decision yet.'
}
function advance() {
  step++
  // Never promote a sample wiring change or its quote into a checked design.
  if (step === 4 && completed < 4) discardWork()
  completed = Math.max(completed, step)
  show('engineer')
}
function show(job) {
  const ceo = job === 'ceo'
  el('commission').hidden = true
  el('rackBoard').hidden = true
  el('workbench').hidden = true
  el('shortcut').hidden = true
  el('intro').hidden = true
  el('job').hidden = false
  el('prompt').textContent = 'Switch jobs to inspect the same bid'
  el('finance').setAttribute('aria-pressed', String(ceo))
  el('build').setAttribute('aria-pressed', String(!ceo))
  el('stage').textContent = ceo ? 'CEO / Bid review' : 'Engineering / ' + (step === 4 ? 'Report' : 'Task ' + (step+1) + ' of 4')
  el('progress').style.width = (ceo ? (recommendation ? 100 : 0) : step*25) + '%'
  el('back').hidden = ceo || step===0
  el('taskTitle').textContent = ceo ? 'Should Northstar pursue the order?' : titles[step]
  el('message').textContent = ''
  el('next').replaceChildren()
  refresh()
  if (ceo) commercial()
  else [size, repair, supply, boot, report][step]()
  el('taskTitle').focus({preventScroll:true})
  el('taskTitle').scrollIntoView({block:'center'})
}
el('finance').onclick = () => show('ceo')
el('build').onclick = () => show('engineer')
el('back').onclick = () => { step--; show('engineer') }

function estimate() {
  const {cost,hour,saved} = answers
  const ready = [cost,hour,saved].every(v=>v && Number.isFinite(+v)) && +hour>0
  const delta = hour*saved-cost
  el('estimate').textContent = ready && Number.isFinite(delta) ?
    'Hypothetical Hedgehog advantage vs existing automation · $' + delta.toLocaleString('en-US',{maximumFractionDigits:2}) +
    '. Break-even hours avoided · ' + (cost/hour).toFixed(2) + '. Staff time is only cash if spending changes.' :
    'Enter all three assumptions with a positive hourly value. Negative hours mean extra work.'
}
function commercial() {
  el('task').innerHTML = `
    <p>Kite wants 32 eight-GPU B300 servers. Each month of delay costs a selling month. Your team proposes two Ethernet planes for training. The supplier has yet to confirm compatible parts.</p>
    <div class="task"><small>Planning allowance · USD</small>
    <div class="row"><span>Starting cash</span><strong>$25,000,000</strong></div>
    <div class="row"><span>Illustrative OCP purchase</span><strong>−$21,260,800</strong></div>
    <hr><div class="row"><span>Left before commissioning</span><strong>$3,739,200</strong></div></div>
    <p>This earlier campaign estimate assumes a shared media budget. It does not price this exact design or establish a Hedgehog discount.</p>
    <h3>Engineering update</h3><p>${outcomes[completed]}</p>
    <div id="labCEO"></div>
    <div id="rackHandoff"></div>
    <div id="handoff"></div>
    <p>${platform}</p>
    <details><summary>What would justify Hedgehog?</summary><p>Price the same hardware and service level twice. Compare existing automation with Hedgehog wiring and validation. Include training, migration and support. Only count earlier rent if acceptance and paid service actually move forward.</p></details>
    <details><summary>Test a break-even estimate</summary>
    <p>Assume equal delivery dates and accepted performance. Enter your own scenario for one deployment. Include migration, training and support in the added cost. Leave the comparison open without evidence.</p>
    <div class="actions"><label>Net added cost ($)<input type="number" id="cost"></label><label>Value per hour ($)<input type="number" id="hour"></label><label>Hours avoided<input type="number" id="saved"></label></div>
    <output id="estimate" aria-live="polite"></output></details>
    <h3>Choose a recommendation</h3>`
  renderHandoff()
  quoteToCEO()
  labCEO()
  for (const id of ['cost','hour','saved']) {
    el(id).value = answers[id] || ''
    el(id).oninput = e => { answers[id] = e.target.value; estimate() }
  }
  estimate()
  ceoOptions.forEach(([label, decision], i) => action(label, () => {
    recommendation = decision
    refresh()
    el('progress').style.width = '100%'
    explain('Draft recorded. ' + decision + ' End of bid rehearsal. You can revise this decision.')
  }, i===0))
  action('Review the engineering plan →', () => show('engineer'))
  action('Review the rack estimate →',openRacks)
  if (rehearsal) action('Return to commissioning →',openCommission)
  if (work) action('Revisit the wiring change →', openBench)
}
function report() {
  el('task').innerHTML = `
    <div class="task"><small>Engineering decision · Hold purchase</small>
    <h3>Design checked · 512 logical legs</h3><p>Eight backend leaves and four spines. A surviving plane offers 102.4 Tb/s of aggregate server line rate. No physical speed, isolation or failover result exists.</p></div>
    <p>Request the exact B300 server configuration, qualified media and a dated delivery commitment. Reconcile inventory before boot. Use node 02 as the proposed first test in the rehearsal.</p>
    <h3>After a real first boot</h3><p>Check image version, all eight GPUs, NIC identities, link modes and paths against the cut sheet. Test recovery before rolling out in batches. Require cluster workload results and a buyer signature before service.</p>`
  action('Review a late wiring change →',openBench,true)
  action('Rehearse commissioning →',openCommission)
  action('Plan the racks and quote →',openRacks)
  action('Return to the bid as CEO →',()=>show('ceo'))
  action('Download logical cut sheet ↓',download)
}

el('resumeChange').onclick = openBench
el('tryLab').onclick = el('openLab').onclick = openCommission
if (location.hash === '#commission') openCommission()
el('tryChange').onclick = openBench
el('tryRacks').onclick = el('openRacks').onclick = openRacks
if (location.hash === '#racks') openRacks()
if (location.hash === '#workbench') openBench()
window.addEventListener('hashchange',()=>{
  if (location.hash === '#commission' && el('commission').hidden) openCommission()
  if (location.hash === '#racks' && el('rackBoard').hidden) openRacks()
  if (location.hash === '#workbench' && el('workbench').hidden) openBench()
})
