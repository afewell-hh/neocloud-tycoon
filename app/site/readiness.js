// Fictional pre-installation schedule. Each row counts native 800G uplinks on one leaf.
function supplierSheet(full,cages,corrected=false){
  const {nodes}=lumen.terms(full)
  const each=nodes/2
  const rows=['A1','A2','A3','A4','B1','B2','B3','B4'].map(leaf=>({leaf,s1:each,s2:each}))
  if(!corrected){
    rows[3].s2=null
    rows[5].s1++
    rows[5].s2--
    rows[6].s1--
    rows[6].s2++
  }
  return {nodes,cages,each,rows}
}

function inspectLeaf(sheet,row){
  if(row.s1==null || row.s2==null) return 'request'
  if(row.s1!==sheet.each || row.s2!==sheet.each || sheet.nodes+row.s1+row.s2>sheet.cages) return 'repair'
  return 'match'
}

function checkSheet(sheet,counts,decisions){
  if(counts!==sheet.each) return 'Count one 800G server-facing cage per node on each leaf. Divide that bandwidth equally between two 800G spine paths.'
  for(const row of sheet.rows){
    const expected=inspectLeaf(sheet,row)
    if(decisions[row.leaf]!==expected){
      const hint={request:'A blank is unknown. Ask the supplier for the missing count.',
        repair:'Check each spine separately. A correct total can hide an uneven split.',
        match:'Both paths match the required split. Keep this row.'}
      return row.leaf+' · '+hint[expected]
    }
  }
  return ''
}

function readinessKey(full,draft){
  return [full?'full':'pilot',draft.cages,draft.links,'R2'].join('/')
}

function setupReadiness(full,draft,refresh){
  const key=readinessKey(full,draft)
  const sheet=supplierSheet(full,draft.cages)
  const panel=el('readiness')
  const body=el('checkBody')
  function renderTable(data,edit){
    return `<table><caption>Plane and leaf · Links to each spine</caption>
      <thead><tr><th>Leaf</th><th>S1</th><th>S2</th>${edit?'<th>Action</th>':''}</tr></thead>
      <tbody>${data.rows.map(row=>`<tr><th scope="row">${row.leaf}</th>
        <td>${row.s1}</td><td>${row.s2??'?'}</td>${edit?`<td><select aria-label="Leaf ${row.leaf} action" data-leaf="${row.leaf}">
          <option value="match">Keep</option><option value="repair">Rewire</option><option value="request">Ask for count</option>
        </select></td>`:''}</tr>`).join('')}</tbody></table>`
  }
  function approved(){
    body.innerHTML='<p>R2 checked · '+sheet.nodes+' nodes · '+sheet.cages+' cages per switch · '+sheet.each+' links per leaf to each spine. Physical commissioning and buyer acceptance remain open.</p>'
  }
  if(draft.review===key) return approved()
  body.innerHTML=`<h3>R1 · Check the supplier’s uplink schedule</h3>
    <p>Each of ${sheet.nodes} nodes sends eight 400G links into each plane, evenly across four leaves. Each leaf must match that total bandwidth with native 800G uplinks split equally between two spines in its plane.</p>
    <label>Expected links per leaf to each spine<input id="perSpine" type="number" min="1" step="1" inputmode="numeric"></label>
    <p>Keep correct rows. Request a missing count or flag a route for rewiring before installation. A and B are separate planes.</p>
    ${renderTable(sheet,true)}
    <button id="reviewSheet">Submit corrections</button><p id="sheetHint" role="status"></p>`
  el('reviewSheet').onclick=()=>{
    const choices=Object.fromEntries([...body.querySelectorAll('[data-leaf]')].map(b=>[b.dataset.leaf,b.value]))
    const error=checkSheet(sheet,el('perSpine').valueAsNumber,choices)
    if(error){
      el('sheetHint').textContent=error
      return
    }
    const revised=supplierSheet(full,draft.cages,true)
    body.innerHTML=`<h3 tabindex="-1" id="revised">R2 · Supplier revision</h3>
      <p>A4 now has both counts. B2 and B3 had opposite errors. Each leaf had enough uplinks in total, but losing one spine would leave one leaf below half capacity.</p>
      ${renderTable(revised,false)}
      <p>Assume the supplier made the corrections before installation. What does this evidence support?</p>
      <div class="actions"><button id="promiseDate">Guarantee the service date</button>
      <button id="clearSheet">Clear the plan only</button></div>
      <p id="sheetHint" role="status"></p>`
    el('revised').focus()
    el('promiseDate').onclick=()=>{el('sheetHint').textContent='The counts describe intent. Verify physical links and workload recovery before promising service.'}
    el('clearSheet').onclick=()=>{
      if(revised.rows.some(row=>inspectLeaf(revised,row)!=='match')) return
      draft.review=key
      approved()
      refresh()
      panel.querySelector('summary').focus()
    }
  }
}
