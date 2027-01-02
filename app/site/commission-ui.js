let rehearsal=null
const lab = commissioning
function invalidateLab() {
  rehearsal=null
  el('commission').replaceChildren()
}
function saveDrill() {
  const report=lab.receipt(rehearsal)
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  const link=document.createElement('a')
  link.href=url
  link.download='kite-'+report.plan+'-SIMULATED.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function openCommission(repeat=false) {
  if (!rehearsal || repeat===true) rehearsal=lab.begin(layout,rackRevision(),completed===4,repeat===true)
  for(const id of ['intro','job','shortcut','rackBoard','workbench']) el(id).hidden=true
  el('finance').setAttribute('aria-pressed','false')
  el('build').setAttribute('aria-pressed','true')
  el('prompt').textContent='Rehearsal only · Company remains before order'
  el('commission').hidden=false
  paintLab()
}
function labBrief(s) {
  if (s.stage<5) {
    const reason=s.stage===4 && s.sent ? lab.evaluate(s) : ''
    return 'Hold · '+lab.names[s.stage]+'. '+(reason?reason+' ':'')+'No service or billing.'
  }
  const reason=lab.evaluate(s)
  if (reason) return 'Hold · '+reason
  if (!s.signature) return 'Tests passed. Awaiting a matching Kite signature. No service or billing.'
  const m=lab.service(s)
  if (!m) return 'Hold · No valid signature by month 3 close. The bid expires without service.'
  return 'Kite signs at month '+s.signature.month+' close. Service can start in month '+m+
    ' with '+(37-m)+' selling months through month 36. First gross rent of $1,350,208 requires delivered service and settlement.'
}
function labCEO() {
  const s=rehearsal
  if (!s?.sent) return
  const box=el('labCEO')
  box.className='task'
  box.innerHTML=`<small>Simulated commissioning · ${s.sample?'Sample':'Checked sheet'} · ${s.key}</small>
    <h3>Engineering handoff</h3><p>${labBrief(s)}</p>
    <p>${s.log.at(-1)||'Field verification pending.'}</p>
    <div class="actions" id="buyerDates"></div>
    <p>Separate timing exercise. No equipment ordered or income posted.</p>
    <div class="actions"><button id="labDownload">Download rehearsal record ↓</button><button id="resumeLab">Return to drill</button></div>`
  el('labDownload').onclick=saveDrill
  el('resumeLab').onclick=openCommission
  if (s.stage===5 && !lab.evaluate(s)) {
    const review=document.createElement('button')
    review.textContent='Practice the M3 signature decision →'
    review.id='reviewClose'
    review.onclick=()=>openAcceptance()
    el('labDownload').after(review)
    const start=lab.service(s)
    if(start) {
      const funding=document.createElement('button')
      funding.textContent='Plan M'+start+' working capital →'
      funding.id='fundHandoff'
      funding.className='primary'
      funding.onclick=()=>openCapital(start)
      el('buyerDates').append(funding)
    }
  }
  if (s.stage===5 && !lab.evaluate(s) && !s.signature) {
    el('buyerDates').before(Object.assign(document.createElement('p'),{textContent:'Assume both reports arrived just before month 2 close. Try a fictional buyer response.'}))
    for(const [i,label] of ['Sign at M2 close','Sign at M3 close','Miss both deadlines'].entries()) {
      const btn=document.createElement('button')
      btn.textContent=label
      btn.dataset.month=i+2
      btn.onclick=()=>{
        lab.sign(s,i+2)
        labCEO()
        box.tabIndex=-1
        box.focus()
      }
      el('buyerDates').append(btn)
    }
  }
}
function handToCEO() {
  rehearsal.sent=true
  show('ceo')
  el('labCEO').tabIndex=-1
  el('labCEO').focus()
  el('labCEO').scrollIntoView({block:'center'})
}
function paintLab(guide=null) {
  const s=rehearsal
  const root=el('commission')
  if(guide) guide.progress(s)
  if(s.blocked) {
    root.innerHTML=`<section><div class="tag">Commissioning on hold</div>
      <h2>Resolve the rack plan first</h2><ul>${s.blocked.map(t=>'<li>'+t+'</li>').join('')}</ul>
      <button id="fixLayout" class="primary">Return to Hall 01 →</button></section>`
    el('fixLayout').onclick=openRacks
    el('fixLayout').focus()
    return
  }
  root.innerHTML=`
    <div class="labCap"><span class="tag">Hall 01 &nbsp; / &nbsp; Commissioning · ${s.key}</span><small>${s.sample?'Sample rehearsal':'Checked design rehearsal'} · Simulated reports</small></div>
    <div class="labGrid">
      <aside class="timeline"><small>Run sheet · 32 nodes</small>
        <ol>${lab.names.map((name,i)=>`<li ${i===s.stage?'aria-current="step"':''}><b>${i<s.stage?'✓':i+1}</b>${name}</li>`).join('')}</ol>
        <hr><p>Assume delivery for this drill. Equipment, time and rent in the company remain unchanged.</p>
        <div class="actions"><button id="labRacks">Inspect rack plan</button></div>
      </aside>
      <section class="exercise">
        <div class="tag">Step ${s.stage+1} of 6 · ${lab.names[s.stage]}</div>
        <h2 id="labTitle" tabindex="-1"></h2>
        <div id="labTask"></div>
        <output id="labFeedback" aria-live="polite"></output>
        <div class="actions" id="labActions"></div>
      </section>
      <aside class="labReceipt"><small>Kite Robotics · First rent</small>
        <h2>$1,350,208</h2><p>Gross per initial service month. Signature by M2 close preserves a month of sales.</p>
        <hr><small>Evidence log</small>
        <ul>${s.log.map(t=>'<li>'+t+'</li>').join('')||'<li>Cut sheet received. Check the field labels.</li>'}</ul>
        <p>${labBrief(s)}</p>
        <details><summary>What counts as proof?</summary>
        <p>These records are fictional. A cable match cannot establish isolation. GPU inventory cannot prove training performance. A technical pass still needs a buyer signature.</p></details>
      </aside>
    </div>`
  if(guide) el('labRacks').remove()
  else el('labRacks').onclick=openRacks
  const task=el('labTask')
  const title=el('labTitle')
  const button=(id,label,fn,primary=false)=>{
    const b=document.createElement('button')
    b.id=id
    b.textContent=label
    b.onclick=fn
    if(primary) b.className='primary'
    el('labActions').append(b)
  }
  const submit=input=>{
    const previous=s.stage,attempts=s.attempts
    lab.run(s,previous,input)
    if (s.stage!==previous || attempts!==s.attempts) paintLab(guide)
    else {
      el('labFeedback').textContent=s.issue
      el('labFeedback').scrollIntoView({block:'nearest'})
    }
  }
  const slot=p=>'R'+p.rack+' · U'+p.low+'–'+p.high
  if(s.stage===0) {
    title.textContent='All links are up. Which two are crossed?'
    task.innerHTML=`<p>The field crew flagged six of 768 connections. Match each server interface to its intended leaf port. Select the two incorrect routes and request a recheck.</p>
      <div class="fieldList">${s.indices.map(i=>{
        const r=s.plan.routes[i]
        return `<button data-leg="${i}" aria-pressed="${s.selected.includes(i)}">
          <strong>${r.a} · ${r.from}</strong><small>${slot(r.src)}</small>
          <span>Plan <b>${r.to}</b></span><span>Field <b>${s.observed[i].split('/').slice(1).join('/')}</b></span></button>`
      }).join('')}</div>
      <p>Destination · ${s.plan.routes[s.indices[0]].b} · ${slot(s.plan.routes[s.indices[0]].dst)}. All six report 400G.</p>`
    task.querySelectorAll('[data-leg]').forEach(b=>b.onclick=()=>{
      const i=Number(b.dataset.leg)
      if(s.selected.includes(i)) s.selected=s.selected.filter(n=>n!==i)
      else if(s.selected.length<2) s.selected.push(i)
      else { el('labFeedback').textContent='Deselect one route to change your pair.';return }
      b.setAttribute('aria-pressed',String(s.selected.includes(i)))
      el('labFeedback').textContent=s.selected.length+' of 2 selected'
    })
    button('repairLinks','Repatch and verify →',()=>submit(),true)
  } else if(s.stage===1) {
    title.textContent='Reconcile the Hedgehog wiring'
    const [a,b]=s.repeat?[0,3]:[1,4]
    const r=s.plan.routes[s.indices[a]]
    const field=s.expected[s.indices[a]],other=s.expected[s.indices[b]]
    task.innerHTML=`<p>${platform}</p>
      <div class="task"><small>Post-repair field record · ${s.key}</small>
      <p><code>${r.a}/${r.from}</code> → <code>${field}</code></p></div>
      <p>One 800G cage serves two 400G legs. Select the switch breakout and reconcile the Connection with the verified route before checking the whole plan.</p>
      <label>Switch port breakout<select id="mode"><option value="">Choose mode</option><option>1x800G</option><option>2x400G</option></select></label>
      <label>Connection · switch port<select id="target"><option value="">Choose destination</option>
      ${(s.repeat?[field,other]:[other,field]).map(v=>'<option>'+v+'</option>').join('')}</select></label>
      <details><summary>Preview wiring fields</summary><pre id="config"></pre></details>
      <p>This checks two fields from the OPG-256 reference. The real <code>hhfab validate</code> step requires the full configuration. This drill runs no commands.</p>`
    const update=()=>{
      el('config').textContent='Switch · portBreakouts\n  '+r.to.split('/').slice(0,2).join('/')+': '+(el('mode').value||'?')+
        '\n\nConnection · spec.unbundled.link\n  server.port: '+r.a+'/'+r.from+'\n  switch.port: '+(el('target').value||'?')
    }
    el('mode').onchange=el('target').onchange=update
    update()
    button('applyIntent','Check intent against the survey →',()=>submit({mode:el('mode').value,target:el('target').value}),true)
  } else if(s.stage===2) {
    title.textContent='Select the first server to image'
    task.innerHTML=`<p>32 chassis discovered. Three are available for the first boot. All three controllers respond. Match the scanned serial to the registered owner of the boot NIC. Require an approved image and rollback.</p>
      <div class="fieldList">${lab.inventory(s).map(n=>`<button data-canary="${n.node}" aria-pressed="false">
        <strong>Node ${lab.tag(n.node)} · ${n.serial}</strong><small>${slot(n.location)}</small>
        <span>${n.boot} → ${n.registered}</span><span>Rollback · ${n.recovery?'Ready':'Missing'}</span></button>`).join('')}</div>
      <label>Boot path<select id="bootPath"><option value="">Choose network</option><option value="training">Training plane A</option><option value="provisioning">Provisioning network · PXE</option><option value="management">Management controller network</option></select></label>
      <p>The approved image is staged for all three. Northstar reserves the management network for controllers and a separate provisioning network for boot images. The crew must reconcile every remaining exception before rollout.</p>`
    let node=null
    task.querySelectorAll('[data-canary]').forEach(b=>b.onclick=()=>{
      node=Number(b.dataset.canary)
      task.querySelectorAll('[data-canary]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)))
    })
    button('startCanary','Test one boot and rollback →',()=>submit({node,network:el('bootPath').value}),true)
  } else if(s.stage===3) {
    title.textContent='Batch one stalled at 63 GPUs'
    task.innerHTML=`<p>Node ${lab.tag(s.canary)} passed its rollback drill. The crew cleared the other inventory exceptions and reimaged the first eight servers. Inspect their simulated GPU inventories. Choose the host to service before expanding.</p>
      <div class="hostGrid">${lab.diagnostics(s).map((n,i)=>`<button data-host="${i+1}" ${n.online?'aria-pressed="false"':'disabled'}><small>${lab.tag(i+1)}</small><strong>${n.online?n.gpus+'/8':'—'}</strong></button>`).join('')}</div>
      <p>Visible GPUs / expected · Dash indicates a pending batch.</p>
      <div class="task" id="hostReport" aria-live="polite">Select a host to inspect its record.</div>`
    let node=null
    task.querySelectorAll('[data-host]').forEach(b=>b.onclick=()=>{
      node=Number(b.dataset.host)
      const n=lab.diagnostics(s)[node-1]
      task.querySelectorAll('[data-host]:enabled').forEach(v=>v.setAttribute('aria-pressed',String(v===b)))
      el('hostReport').textContent=n.id+' · '+slot(n.location)+' · image matches · '+n.gpus+' GPUs enumerated. '+(n.gpus<8?'Cause undetermined. Preserve the logs for service.':'Inventory matches.')
    })
    button('isolate','Isolate selected host, service and retest →',()=>submit({node,action:'isolate'}),true)
    button('expand','Continue with 63 GPUs',()=>submit({node,action:'expand'}))
  } else if(s.stage===4) {
    title.textContent='Does Kite have enough evidence?'
    const w=s.tested.windows
    task.innerHTML=`<p>All 32 nodes report eight GPUs. Inspect both reports for ${s.key}. Kite requires every one-minute interval to reach 100% of target after recovery under uplink loss.</p>
      <div class="task"><small>Tenant access · ${s.access.key}</small>
      ${lab.access.map(k=>'<div class="row"><span>'+k+'</span><em>'+(s.access[k]===true?'Pass':'Hold')+'</em></div>').join('')}</div>
      <div class="task"><small>Training · 256 GPUs · ${s.tested.key} · Run ${s.attempts+1}</small>
      <h3>${(w.reduce((n,x)=>n+x,0)/3).toFixed(1)}% average</h3>
      <p>After recovery · One uplink unavailable</p>
      ${w.map((n,i)=>`<div class="interval"><span>Min ${i+1}</span><i><b style="width:${n/1.2}%"></b></i><strong>${n}%</strong></div>`).join('')}
      <small>Vertical marker · 100% target</small></div>`
    button('qualifyLab','Recommend technical acceptance →',()=>submit('qualify'),true)
    button('retestLab','Investigate and rerun all windows',()=>submit('retest'))
  } else {
    title.textContent='Technical review complete'
    task.innerHTML=`<p>Both current reports meet Kite’s requirements. Ask the CEO to check the buyer’s signature date before forecasting first service.</p>
      <div class="task"><small>${s.key} · Simulated evidence</small>
      <h3>768 connections · 32 nodes · 256 GPUs</h3>
      <p>Four access checks passed. Training windows reached ${s.tested.windows.join('%, ')}% of target.</p></div>
      <p>${labBrief(s)}</p>`
    button('briefCEO','Review with CEO →',guide?guide.brief:handToCEO,true)
    if (!guide && !s.repeat) button('repeatLab','Try a different field report',()=>openCommission(true))
  }
  if(s.stage<5) button('holdLab','Hold and brief CEO',guide?guide.brief:handToCEO)
  el('labFeedback').textContent=s.issue
  title.focus({preventScroll:true})
  root.scrollIntoView({block:'start'})
}
