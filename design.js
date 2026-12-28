// Shared design tasks. The host handles progress and edits.
const el = id => document.getElementById(id)
const rows = sheet()
// Fictional transcription errors on compute-017. The reference is intact.
const edits = [257, 262, 271]
rows[257].device = rows[256].device
rows[262].iface = 'E1/16/2'
rows[271].iface = 'E1/17/1'
let step = 0
let completed = 0
const platform = 'Hedgehog fabric platform · <a href="https://hedgehog.cloud" target="_blank" rel="noopener">hedgehog.cloud</a> · <a href="https://github.com/githedgehog" target="_blank" rel="noopener">github.com/githedgehog</a>'
const titles = ['Size the training fabric', 'Repair three cable labels', 'Can procurement place the order?', 'Which server can you bootstrap?', 'Hand the design back to the CEO']
const outcomes = [
  'No design submitted. Confirm a topology before estimating a build.',
  '512 server legs planned. Three cut sheet entries need review.',
  '512 logical assignments checked. Physical media and support remain open.',
  'Quote held. Generic optics and the exact server build need verification.',
  'Logical cut sheet checked. Canary plan ready for review. No hardware tested.'
]
function action(label, handler, primary=false) {
  const button = document.createElement('button')
  button.textContent = label
  button.onclick = handler
  if (primary) button.className = 'primary'
  el('next').append(button)
}
function explain(message) {
  el('message').textContent = message
  el('message').scrollIntoView({block:'nearest'})
}
const answers = {}
function size() {
  el('task').innerHTML = `
    <p>Design the training network for 32 servers with eight B300 GPUs each. Use one ConnectX-8 per GPU with two 400 Gb/s legs, one to each independent plane. This OPG-256 layout reserves 64 server-facing 400G breakouts per leaf switch.</p>
    <div class="task"><small>Design target · Two identical planes</small>
    <p>Allow two spine switches per plane. Count only server-to-leaf legs here. Assume one plane fails completely.</p></div>
    <div class="actions">
    <label>Legs in both planes<input id="legs" inputmode="numeric"></label>
    <label>Leaves per plane<input id="leaves" inputmode="numeric"></label>
    <label>Surviving one-way Tb/s<input id="rate" inputmode="decimal"></label>
    </div>
    <details><summary>Show a sizing hint</summary><p>Each plane gets one leg per GPU. Divide that count by the server ports per leaf. For the surviving plane multiply legs by 400 Gb/s and divide by 1,000. This is line rate, not application throughput.</p></details>`
  for (const id of ['legs','leaves','rate']) {
    el(id).value = answers[id] || ''
    el(id).oninput = e => {
      answers[id] = e.target.value
      designChanged(0)
    }
  }
  action('Check the design →', () => {
    if (+answers.legs !== 512) return explain('Count two separate network legs for each of 256 GPUs.')
    if (+answers.leaves !== 4) return explain('Count one plane’s 256 server legs. The other half of each switch is reserved for uplinks.')
    if (+answers.rate !== 102.4) return explain('Only one 400 Gb/s leg per GPU survives. Use decimal Tb/s and count one direction.')
    advance()
  },true)
}
function select(id, values, value) {
  return '<select id="'+id+'">'+values.map(v=>'<option'+(v===value?' selected':'')+'>'+v+'</option>').join('')+'</select>'
}
function repair() {
  el('task').innerHTML = `
    <p>Correct sizing. Four leaves and two spines per plane leave 102.4 Tb/s of server line rate after one plane fails. Throughput still needs testing.</p>
    <div class="task"><small>Cut sheet · compute-017</small>
    <p>Port 0 goes to A and port 1 to B. GPU pairs 0/1, 2/3, 4/5, 6/7 use leaves 01–04 respectively. The node number selects the cage. Even GPUs use breakout 1 and odd GPUs use 2.</p>
    <p>Example · compute-003 GPU 2 port 0 → A leaf 02, E1/3/1.</p></div>
    <p>Three flagged lines each contain an error. Fix them, then validate all 512 assignments.</p>`
  for (const i of edits) {
    const row = rows[i]
    const item = document.createElement('div')
    item.innerHTML = '<h3>Line '+(i+1)+' · '+row.nic+'</h3><div class="actions"><label>Leaf switch'+
      select('d'+i, ['a','b'].flatMap(p=>[1,2,3,4].map(n=>'be-plane-'+p+'-leaf-0'+n)),row.device)+
      '</label><label>Breakout'+select('p'+i,Array.from({length:64},(_,j)=>'E1/'+(1+Math.floor(j/2))+'/'+(1+j%2)),row.iface)+'</label></div>'
    el('task').append(item)
    for (const [prefix,key] of [['d','device'],['p','iface']]) {
      el(prefix+i).onchange = e => {
        row[key] = e.target.value
        designChanged(1)
      }
    }
  }
  action('Validate all 512 legs →', () => {
    const problem = audit(rows)
    if (problem) return explain(problem)
    advance()
  },true)
}
function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([exportPlan(rows)],{type:'text/csv'}))
  link.download = 'kite-server-legs-DESIGN-HOLD.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function supply() {
  el('task').innerHTML = `
    <p>All 512 assignments match the logical design. ${platform} The OCP repository records successful Hedgehog Fabricator v0.45.5 wiring checks. Those checks cover configuration only.</p>
    <details><summary>Trace your repair into Hedgehog wiring</summary>
    <p>Read the two port fields of a Wiring API v1beta1 Connection for line 258. The server interface and switch breakout must agree with the cut sheet.</p>
    <p><code>spec.unbundled.link.server.port<br>${rows[257].server}/${rows[257].nic}</code></p>
    <p><code>spec.unbundled.link.switch.port<br>${rows[257].device}/${rows[257].iface}</code></p>
    <p>Compare with the <a target="_blank" rel="noopener" href="https://github.com/opencomputeproject/OCP-OCDAI-training-fabric/blob/9e39c73ae6d98d5f35e62640ad22240c9c462230/compositions/opg/opg-256/dual-plane--cx8-2x400g--bf3-2x200g--2p--storage-conv-2x200g/wiring/wiring-backend-plane-b.yaml">plane B reference ↗</a>. This is an excerpt generated from your plan. No fabric was provisioned.</p></details>
    <div class="task"><small>Purchasing desk · Evidence check</small>
    <h3>Design</h3><p>256 ConnectX-8 adapters · 2 × 400G per GPU · DS5000 leaves with 2 × 400G breakouts.</p>
    <h3>Reference parts list</h3><p>Generic servers and placeholder 200G SR2 transceivers. The supplier has given no orderable part numbers or approved cable lengths.</p></div>
    <p>What should the buyer do next?</p>`
  action('Release the order on the wiring check',()=>explain('Hold. A valid wiring file cannot qualify 200G placeholders for these 400G legs. Check both ends, supported modes, distance and media.'))
  action('Request an OEM build and matched 400G media',advance)
  action('Download logical cut sheet ↓',download)
}
function boot() {
  el('task').innerHTML = `
    <p>The purchase stays on hold. Rehearse the rollout using this fictional staging report. Provision one test server before imaging the fleet.</p>
    <div class="task"><small>Northstar boot policy</small><p>Require a reachable management controller, a unique provisioning NIC mapped to the correct serial, an approved image and a rollback image. Network boot uses the provisioning network, separate from the training links.</p></div>
    <h3>Node 01</h3><p>Controller reachable. Boot NIC registered to a retired server. Both images approved.</p>
    <h3>Node 02</h3><p>Controller reachable. Unique boot NIC matches its inventory and serial. Both images approved. Provisioning network ready.</p>
    <h3>Node 03</h3><p>Inventory matched. Controller unreachable. Only the new image is staged.</p>`
  action('Image all 32 servers',()=>explain('Stop. The inventory mismatch can image the wrong host. A rollback path is also missing.'))
  action('Isolate node 01 and stage node 02 only',advance)
  action('Start node 03 through its training NIC',()=>explain('Stop. Restore management access and stage rollback first. The training network is outside the boot plan.'))
}
