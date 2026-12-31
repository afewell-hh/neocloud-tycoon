// Optional, local design rehearsal. No fabric or ledger writes.
let work = null
function discardWork() {
  clearQuote()
  work = null
  el('workbench').replaceChildren()
}
function newWork(c) {
  const sample = completed < 4
  return {c, sample, base:sample ? sheet() : rows.map(r=>({...r})),
    cages:c.nodes.flatMap(n=>[n,n]), other:6, selected:null}
}
function openBench() {
  if (!work || work.sample !== (completed < 4)) {
    if (work) clearQuote()
    work = newWork(changeStudy.cases[0])
  }
  const {c,sample} = work
  const [left,right] = c.nodes
  for (const id of ['job','intro','shortcut','rackBoard','commission']) el(id).hidden = true
  el('finance').setAttribute('aria-pressed','false')
  el('build').setAttribute('aria-pressed','true')
  el('prompt').textContent = 'Return to either job at any time'
  const root = el('workbench')
  root.hidden = false
  root.innerHTML = `
    <section>
      <div class="row"><div class="tag">Engineering · Change ${c.id}</div><small>${sample?'Sample plan · Separate from your draft':'Based on your checked cut sheet'}</small></div>
      <h2 id="resultChange" tabindex="-1">Two cable groups are crossed</h2>
      <p>A site check found a mismatch on <strong>plane ${c.plane.toUpperCase()}, leaf 0${c.leaf}</strong>. You can wait for a physical correction or revise the wiring plan. Keep every GPU on both planes.</p>
      <div class="task"><strong>Exchange cages ${left} and ${right}</strong>
      <p>Move both 400G legs shown for each server to the other cage. Keep each leg’s breakout number. Set the destination cages below. Keep the other 508 assignments unchanged.</p></div>
      <div class="row"><small>Server · GPU</small><small>Leaf ${c.id} · Breakout</small></div>
      <div class="wires" id="wires"></div>
      <div class="ports" id="ports"></div>
      <output id="audit" aria-live="polite"></output>
      <div class="actions"><button id="resetPlan">Restore original</button><button id="alternate">Try change ${c===changeStudy.cases[0]?'A03':'B01'} ↗</button></div>
      <details open><summary>Inspect the four destinations</summary>
      <table><thead><tr><th>Server NIC</th><th>Before</th><th>Draft</th></tr></thead><tbody id="difference"></tbody></table></details>
      <h3>Generate wiring for review</h3>
      <p>${platform}</p>
      <p>Four Connection objects only. Review them with the full fabric, physical routes and supported parts before any deployment. No hardware or Fabricator validation ran here.</p>
      <details id="preview" hidden><summary>Inspect generated YAML</summary><pre id="yaml"></pre></details>
      <div class="actions"><button id="exportChange" disabled>Download wiring for review ↓</button></div>
    </section>
    <aside>
      <div class="tag">Kite · Timing rehearsal</div>
      <h2>Eight hours to the month 2 cutoff</h2>
      <p>Imagine the cluster is installed. Acceptance requires both the network and a separate buyer authorization. Model both paths from now. Only the slower one sets the date.</p>
      <div class="task"><small>Fictional completion times</small>
      <div class="row"><span>Physical correction</span><strong>12 h</strong></div>
      <div class="row"><span>Reviewed plan change</span><strong>6 h</strong></div>
      <hr><label>Independent buyer authorization<select id="other"><option value="6">6 h · Ready early</option><option value="8">8 h · Exactly at cutoff</option><option value="10">10 h · Delayed</option></select></label></div>
      <p>Both paths include wiring review, physical checks and workload retest. Buyer approval proceeds in parallel. Either toolchain can use either path. These numbers do not measure a vendor’s speed.</p>
      <table><thead><tr><th>Forecast</th><th>Physical</th><th>Revised</th></tr></thead><tbody id="dates"></tbody></table>
      <output id="impact" aria-live="polite"></output>
      <details><summary>How the offer works</summary><p>Assume all tests pass and Kite signs as soon as both prerequisites are ready. A miss rolls to month 4 service. The term still ends in month 36. Rent starts at $1,350,208 per full month and falls 10% every 12 operating months. Gross rent excludes all costs and discounting.</p></details>
      <h3>What should the CEO plan for?</h3>
      <p>Choose a recommendation. The purchase stays on hold. You can revise your draft.</p>
      <div class="actions"><button class="primary" id="sendDraft" disabled>Recommend revised wiring →</button><button id="keep">Keep original and wait →</button></div>
      <p id="hold"></p>
      <hr><button id="leave">Return to engineering</button>
    </aside>`
  changeStudy.legIndices(c).forEach((index,j)=>{
    const row = work.base[index]
    const label = document.createElement('label')
    label.textContent = row.server.slice(-3)+' · GPU '+row.nic[6]+' · /'+(1+j%2)
    label.innerHTML += select('cage'+j,c.nodes,work.cages[j])
    el('ports').append(label)
    el('cage'+j).onchange = e=>{
      work.cages[j] = Number(e.target.value)
      clearQuote()
      work.selected = null
      renderChange()
    }
  })
  el('other').value = work.other
  el('other').onchange = e=>{
    work.other = Number(e.target.value)
    clearQuote()
    work.selected = null
    renderChange()
  }
  el('resetPlan').onclick = ()=>{
    work.cages = c.nodes.flatMap(n=>[n,n])
    work.cages.forEach((v,j)=>{el('cage'+j).value=v})
    clearQuote()
    work.selected = null
    renderChange()
  }
  el('alternate').onclick = ()=>{
    clearQuote()
    work = newWork(changeStudy.cases.find(item=>item!==c))
    openBench()
  }
  el('exportChange').onclick = ()=>{
    const file = changeStudy.wiring(changeStudy.draft(work.base,c,work.cages),c)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([file],{type:'text/yaml'}))
    link.download = 'kite-'+c.id+'-DESIGN-HOLD.yaml'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  el('sendDraft').onclick = ()=>{clearQuote();work.selected='revised'; show('ceo')}
  el('keep').onclick = ()=>{clearQuote();work.selected='original'; show('ceo')}
  el('leave').onclick = ()=>show('engineer')
  renderChange()
  el('resultChange').focus({preventScroll:true})
  root.scrollIntoView({block:'start'})
}
function drawWires(plan,c,indices) {
  const ys = [26,64,128,166]
  let paths='', labels=''
  indices.forEach((idx,j)=>{
    const k = 2*c.nodes.indexOf(work.cages[j])+j%2
    const y = ys[j], end = ys[k]
    const color = j<2?'#85ebc6':'#92ceff'
    const r = plan[idx]
    paths += `<path d="M110 ${y} C180 ${y} 180 ${end} 250 ${end}" fill="none" stroke="${color}" stroke-width="3" />`
    labels += `<text x="2" y="${y+5}" fill="${color}">${r.server.slice(-3)} · GPU ${r.nic[6]}</text>
      <circle cx="110" cy="${y}" r="4" fill="${color}"/><circle cx="250" cy="${y}" r="4" fill="#dbeef7"/>
      <text x="263" y="${y+5}" fill="#dbeef7">${work.base[idx].iface}</text>`
  })
  el('wires').innerHTML = `<svg aria-hidden="true" viewBox="0 0 352 192" font-size="15" font-family="monospace">${paths}${labels}</svg>`
}
const money = cents=>'$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:2})
function renderChange() {
  const {c,base,cages,other} = work
  const plan = changeStudy.draft(base,c,cages)
  const indices = changeStudy.legIndices(c)
  const error = changeStudy.review(plan,c)
  drawWires(plan,c,indices)
  el('difference').innerHTML = indices.map(i=>`<tr><td>${plan[i].server.slice(-3)} · ${plan[i].nic}</td><td>${base[i].iface}</td><td>${plan[i].iface}</td></tr>`).join('')
  el('audit').textContent = error || 'Logical check passed · Four legs reassigned, 508 unchanged. Physical review still required.'
  el('preview').hidden = el('exportChange').disabled = el('sendDraft').disabled = Boolean(error)
  el('yaml').textContent = error ? '' : changeStudy.wiring(plan,c)
  const physical = changeStudy.forecast(12,other), revised = changeStudy.forecast(6,other)
  el('dates').innerHTML = [
    ['Ready in',physical.ready+' h',revised.ready+' h'],
    ['Start','M'+physical.start,'M'+revised.start],
    ['Paid months',physical.months,revised.months]
  ].map(([name,a,b])=>`<tr><th>${name}</th><td>${a}</td><td>${b}</td></tr>`).join('')
  const diff = revised.grossCents-physical.grossCents
  el('impact').textContent = diff ?
    'If approved, the revision preserves one selling month. Additional gross rent through M36 is '+money(diff)+' at the final rate.' :
    'Both paths miss the cutoff. A faster network handoff adds $0 in rent.'
  el('hold').textContent = error ? 'Correct the draft before recommending it, or keep the original.' : 'Either recommendation is available.'
}
function renderHandoff() {
  if (!work) return
  const box = el('handoff')
  box.className = 'task'
  if (!work.selected) {
    box.textContent = 'Wiring change '+work.c.id+' · No current recommendation. Revisit the workbench to choose a plan.'
    return
  }
  const revised = work.selected==='revised'
  const f = changeStudy.forecast(revised?6:12,work.other)
  box.textContent = (work.sample?'Separate sample':'Checked design')+' · '+work.c.id+' · '+
    (revised?'Review four revised connections. ':'Wait for physical correction. ')+
    'Assuming all checks pass, sign in '+f.ready+' h with buyer authorization at '+work.other+
    ' h. First service M'+f.start+', '+f.months+' paid months through M36. Gross forecast '+money(f.grossCents)+'. No cash posted.'
}
