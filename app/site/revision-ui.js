function openRevision(file='C') {
  const lab=revisionStudy
  let s=lab.start(file)
  const dialog=document.getElementById('closeReview')
  const body=document.getElementById('closeBody')
  const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
  function paint(engineering=false) {
    const status=lab.review(s)
    const changed=s.file==='C'
    const summary=changed?'The crew swapped four legs between cages 17 and 24.':'The crew corrected a drawing label. No connections moved.'
    const routeRows=lab.routes(s.file).map(r=>`<tr><td>${r.server.slice(-3)} / ${r.nic.split('-')[1].slice(3)}</td>
      <td>${r.previous}</td><td>${r.iface}</td></tr>`).join('')
    const evidence=(label,r)=>`<tr><td>${label}</td><td>${r.id}</td><td>${clock(r.at)}</td></tr>`
    const rows=s.reports.map((r,i)=>({...r,label:lab.checks[i]+' pass'}))
      .concat(s.signatures.map(r=>({...r,label:'Kite signed'})))
      .sort((a,b)=>a.at-b.at).map(r=>evidence(r.label,r)).join('')
    let task
    if(s.closed) {
      task=`<small>M3 closed</small>
        <h3>${status.accepted?'Schedule M4 service':'Bid expired · No service'}</h3>
        <p>${status.accepted?(changed?'Kite signed R2 at 17:58 after the final R2 check at 17:20.':'The drawing edit left R1 intact. The 15:10 signature still covers the installed system.')+' There are 33 selling months through M36.':
          'No valid acceptance covered '+s.installed+' by 18:00. Reopen terms with Kite.'}</p>
        <hr><div class="gross">$0 collected</div><p>First gross rent of $1,350,208 requires delivery and settlement.</p>`
    } else if(engineering) {
      task=`<small>Deployment engineer</small><h3>Which passes need replacing?</h3>
        <p>Compare the installation with each report. Select only checks that need fresh evidence. A survey verifies the physical paths.</p>
        <fieldset><legend>Commissioning checks</legend>
        ${lab.checks.map((k,i)=>`<label><input type="checkbox" value="${k}">${['Field survey · 768 routes','Tenant access · 4 checks','Training · 256 GPUs'][i]}</label>`).join('')}</fieldset>
        <div class="choices"><button id="runChecks">Run selected checks →</button>
        <button id="backCEO">Back to CEO</button></div>`
    } else {
      task=`<small>CEO decision</small><h3>Can you keep the M4 start?</h3>
        <p>Kite requires survey, access and training passes for the installed version, followed by its matching signature by 18:00.</p>
        ${changed && status.ready?`<div class="task"><strong>Engineering · R2</strong><p>Four access checks passed. Training after recovery with one uplink down reached 101%, 100% and 104% of target across three minutes. Each must reach 100%.</p></div>`:''}
        <div class="choices">
          <button id="keepStart">Confirm M4 service</button>
          ${s.now===16*60?'<button id="askEngineer">Send to engineering →</button>':''}
          <button id="correctSignature">Request a signature for ${s.installed}</button>
          ${!status.accepted?'<button id="letExpire">Hold through cutoff · Let offer expire</button>':''}
        </div>`
    }
    dialog.querySelector('.tag').textContent='Northstar / '+(engineering?'Engineering':'CEO')+' · Simulated M3 close'
    body.innerHTML=`
      <h2 id="closeTitle" tabindex="-1">${engineering?'Select the checks to rerun':s.closed?'Kite’s service decision':s.now===16*60?'Did the installation change?':'Does Kite’s signature match?'}</h2>
      <p>File ${s.file} · M3 at ${clock(s.now)} · Independent simulation. No bid or cash changes.</p>
      <div class="closeGrid">
        <section><small>Ticket B01 · 15:30</small>
          <h3>Installed version · ${s.installed}</h3><p>${summary}</p>
          <details ${engineering?'open':''}><summary>Compare four leaf ports</summary>
          <p>Plane B · Leaf 01 · GPU port 1</p>
          <table><thead><tr><th>Node / GPU</th><th>R1</th><th>Installed</th></tr></thead>
          <tbody>${routeRows}</tbody></table></details>
          <table><thead><tr><th>Record</th><th>ID</th><th>Time</th></tr></thead><tbody>${rows}</tbody></table>
        </section>
        <section>${task}<output aria-live="polite" id="revisionNote"></output></section>
      </div>
      <div class="actions">
        ${s.closed && status.accepted?'<button class="primary" id="fundRevision">Plan M4 working capital →</button>':''}
        <button id="compareRevision">Compare file ${changed?'D':'C'} →</button>
        <button id="restartRevision">Restart file ${s.file}</button>
        <button id="timingOnly">Review the cutoff exercise</button>
      </div>`
    const bind=(id,fn)=>{const b=body.querySelector('#'+id);if(b)b.onclick=fn}
    function explain(text) {
      const note=body.querySelector('output')
      note.textContent=text
      note.scrollIntoView({block:'nearest'})
    }
    function advance(action,selected) {
      s=lab.step(s,action,selected)
      paint()
    }
    bind('askEngineer',()=>paint(true))
    bind('backCEO',()=>paint())
    bind('runChecks',()=>{
      const selected=Array.from(body.querySelectorAll('input:checked'),b=>b.value)
      if(!status.stale.length) return explain('All passes still cover R1. Return to the CEO without repeating checks.')
      if(status.stale.some(k=>!selected.includes(k))) return explain('A pass still belongs to the earlier installation. Compare the IDs again.')
      if(selected.length>status.stale.length) return explain('The field crew already verified the revised peers. Keep the current survey.')
      advance('test',selected)
    })
    bind('keepStart',()=>{
      if(!status.ready) return explain('Hold. Link records alone cannot establish tenant access or training performance. Check the installed version with engineering.')
      if(!status.accepted) return explain('The 17:35 signature names R1. Kite must accept R2 before close.')
      advance('close')
    })
    bind('correctSignature',()=>{
      if(status.accepted) return explain('Kite already signed the installed version after qualification. No additional signature is needed.')
      if(!status.ready) return explain('First qualify the installed version. A premature signature cannot authorize service.')
      advance('correct')
    })
    bind('letExpire',()=>advance('close'))
    bind('fundRevision',()=>openCapital(status.service))
    bind('compareRevision',()=>openRevision(changed?'D':'C'))
    bind('restartRevision',()=>openRevision(s.file))
    bind('timingOnly',openAcceptance)
    if(!dialog.open) dialog.showModal()
    body.querySelector('h2').focus({preventScroll:true})
    dialog.scrollTop=0
  }
  paint()
}
