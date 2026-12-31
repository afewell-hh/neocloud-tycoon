// One hypothetical fault. Never infer a missing link count or an acceptance outcome.
function planeState(sheet,plane,fault){
  const leaves=sheet.rows.filter(row=>row.leaf.startsWith(plane)).map(row=>{
    const paths=[row.s1,row.s2].map((count,i)=>{
      const spine=plane+'S'+(i+1)
      const down=fault?.device===spine || fault?.device===row.leaf
      const lost=fault?.leaf===row.leaf && fault.spine===spine && fault.link<=count
      const active=down?0:count===null?null:count-Number(lost)
      return {spine,count,active,down,lost}
    })
    const active=paths.some(p=>p.active===null)?null:paths[0].active+paths[1].active
    return {leaf:row.leaf,paths,active}
  })
  return leaves
}

function openTopology(context,challenge=false){
  const modal=el('networkLab')
  const sample=!context
  const full=context?.full??false
  const cages=context?.draft.cages??32
  const {nodes}=lumen.terms(full)
  let corrected=!!context?.reviewed
  let plane='B',selected='B2',fault=null
  const pathName=path=>path.spine.slice(1)
  const capacity=n=>n===null?'Unknown':(n*0.8).toFixed(1)+' Tb/s'
  const count=n=>n===null?'?':n
  modal.innerHTML=`
    <div class="netHead"><small class="tag">Hall 02 · ${sample?'Sample pilot':'Your draft'} · ${nodes} nodes</small>
      <form method="dialog"><button autofocus>Close lab</button></form></div>
    <div class="netBody">
      <div class="labModes"><button id="predictStart">Take the 3-round challenge →</button><button id="predictionExit" hidden>Exit to free exploration</button></div>
      <h2 tabindex="-1" id="netTitle">Which leaf loses the most capacity?</h2>
      <p id="netBrief">Try taking spine S1 offline in plane B. Compare the supplier’s R1 with the corrected R2. Each line groups parallel 800G links.</p>
      <div class="netBar">
        <div role="group" aria-label="Network plane"><button id="planeA">Plane A</button><button id="planeB">Plane B</button></div>
        <div role="group" aria-label="Supplier revision"><button id="netR1">R1 · Original</button><button id="netR2">R2 · Revised</button></div>
      </div>
      <div class="netGrid">
        <div class="netMap">
          <div id="netGraph"></div>
          <div id="netFault" role="status"></div>
          <button id="restoreNet">Restore network</button>
        </div>
        <div id="predictionBody" class="netInspect" hidden></div>
        <div class="netInspect" id="freeInspector">
          <small>Switch inspector</small><div id="netDetail"></div>
        </div>
      </div>
      <div id="netImpact"></div>
      <p class="note">Simulated drawing · Nominal one-way uplink capacity. Actual throughput, failover and customer acceptance require physical tests. This lab leaves your plan and review unchanged.</p>
    </div>`
  const choose=(id,callback)=>{
    el(id).onclick=()=>{
      const before=fault
      callback()
      draw(id)
      if(before!==fault && matchMedia('(max-width:840px)').matches){
        el('netGraph').scrollIntoView({block:'start'})
      }
    }
  }
  for(const name of ['A','B']) choose('plane'+name,()=>{
    selected=name+selected.slice(1)
    plane=name
  })
  for(const rev of [1,2]) choose('netR'+rev,()=>{
    if(corrected!==(rev===2) && fault?.link) fault=null
    corrected=rev===2
  })
  choose('restoreNet',()=>{fault=null})
  function draw(focus,practice=false){
    const sheet=supplierSheet(full,cages,corrected)
    const leaves=planeState(sheet,plane,fault)
    const active=id=>selected===id
    const missing=leaves.filter(l=>l.active===null)
    const weak=leaves.filter(l=>l.active!==null && l.active<sheet.each)
    const device=(id,label,value,extra)=>`<button id="net${id}" aria-pressed="${active(id)}" class="${fault?.device===id?'offline':''}">
      <b>${label}</b><span>${value}</span><span>${extra}</span></button>`
    const sum=paths=>paths.some(p=>p.active===null)?null:paths.reduce((s,p)=>s+p.active,0)
    const spines=[0,1].map(i=>{
      const paths=leaves.map(l=>l.paths[i])
      const id=paths[0].spine
      return device(id,'Spine '+pathName(paths[0]),count(sum(paths))+' links',capacity(sum(paths)))
    })
    const routes=leaves.map((leaf,i)=>leaf.paths.map((p,j)=>{
      const x=100+200*j,y=50+100*i
      const mode=p.down?'cut':p.count===null?'unknown':p.lost?'loss':active(p.spine)||active(leaf.leaf)?'lit':''
      return `<path class="${mode}" d="M${x} 0 C${x} 48 ${y+(j?12:-12)} 62 ${y+(j?12:-12)} 120"/>`
    }).join('')).join('')
    el('netGraph').innerHTML=`
      <div class="netSpines">${spines.join('')}</div>
      <svg viewBox="0 0 400 120" aria-hidden="true">${routes}</svg>
      <div class="netLeaves">${leaves.map(l=>device(l.leaf,l.leaf,l.paths.map(p=>count(p.active)).join(' + '),capacity(l.active))).join('')}</div>
      <p>Leaf counts show active links to S1 + S2. A ? means the supplier omitted a count.</p>`
    if(practice){
      for(const b of el('netGraph').querySelectorAll('button')) b.disabled=true
      return
    }
    for(const button of el('netGraph').querySelectorAll('button')) choose(button.id,()=>{selected=button.id.slice(3)})
    for(const id of ['planeA','planeB','netR1','netR2']) el(id).setAttribute('aria-pressed',String(id==='plane'+plane || id===(corrected?'netR2':'netR1')))
    const faultName=fault?.device?.replace('S',' · S')??(fault?fault.leaf+' → '+fault.spine.slice(1)+' · link '+fault.link:'')
    el('netFault').innerHTML=`<strong>${fault?'Offline · '+faultName:'All documented links in service'}</strong>
      <p>Half of design capacity per leaf · ${capacity(sheet.each)}</p>
      <p>Plane ${plane} below half · ${weak.map(l=>l.leaf).join(', ')||'None confirmed'}${missing.length?' · Unknown for '+missing.map(l=>l.leaf).join(', '):''}</p>`
    const leaf=leaves.find(l=>active(l.leaf))
    const paths=leaf?leaf.paths:leaves.flatMap(l=>l.paths.filter(p=>active(p.spine)))
    const down=fault?.device===selected
    el('netDetail').innerHTML=`
      <h3>Plane ${plane} · ${leaf?'Leaf '+selected:'Spine '+selected.slice(1)}</h3>
      <p>${count(sum(paths))} active 800G uplinks · ${cages} cages${leaf?' including '+nodes+' server cages':''}</p>
      <button id="toggleSwitch">${down?'Restore':'Take'} ${leaf?selected:selected.slice(1)}${down?'':' offline'}</button>
      <p>${leaf?'Select a numbered link to interrupt it. Numbers are logical labels.':'Choose a connected leaf to inspect its links.'}</p>
      ${leaf?paths.map(p=>`<div class="netLinks"><strong>To ${pathName(p)} · ${count(p.active)} / ${count(p.count)} active</strong>
        ${p.count===null?'<p>Request the missing count.</p>':Array.from({length:p.count},(_,index)=>{
          const off=p.lost&&fault.link===index+1
          return `<button id="wire${p.spine}-${index+1}" aria-label="${off?'Restore':'Interrupt'} ${selected} to ${pathName(p)} link ${index+1}" aria-pressed="${off}" ${p.down?'disabled':''}>${index+1}</button>`
        }).join('')}</div>`).join(''):paths.map((p,i)=>`<button id="peer${i}">${leaves[i].leaf} · ${count(p.active)} links</button>`).join('')}
      <p class="note">One outage at a time. A new fault replaces the last. Changing revisions resets individual link outages.</p>`
    choose('toggleSwitch',()=>{fault=down?null:{device:selected}})
    if(leaf){
      for(const path of paths) for(let n=1;n<=path.count;n++){
        choose('wire'+path.spine+'-'+n,()=>{fault=path.lost&&fault.link===n?null:{leaf:selected,spine:path.spine,link:n}})
      }
    }else leaves.forEach((l,i)=>choose('peer'+i,()=>{selected=l.leaf}))
    if(focus && !el(focus)) focus='net'+selected
    if(focus) el(focus).focus({preventScroll:true})
  }
  el('netImpact').innerHTML='<strong>If acceptance fails</strong><p>Switch loss alone does not trigger a refund. A missed service date does.</p>'
  if(context){
    const {draft,plan,floor,shocks}=context
    const stress=projectRunway(full,plan.cash,floor,{...shocks,retest:true},draft.prepay)
    el('netImpact').innerHTML+=`<p>With one failed test and your other delays, service starts in M${stress.start}. ${stress.refund?'Refund '+dollars(stress.refund)+' at M'+stress.target+' opening.':'Standard billing · No advance to refund.'} ${dollars(Math.abs(stress.margin))} ${stress.breach?'short of':'above'} the cash floor.</p>`
  }else el('netImpact').innerHTML+='<p>In the campaign, a missed M12 pilot start returns the $128,000 advance if you took it. The $16,000 discount stays.</p>'
  const title=el('netTitle').textContent
  const brief=el('netBrief').textContent
  function mode(playing){
    modal.classList.toggle('predicting',playing)
    for(const id of ['predictStart','freeInspector','netFault','restoreNet','netImpact']) el(id).hidden=playing
    modal.querySelector('.netBar').hidden=playing
    el('predictionBody').hidden=el('predictionExit').hidden=!playing
  }
  el('predictStart').onclick=()=>{
    const prior={corrected,plane,selected,fault}
    mode(true)
    startPrediction(full,cages,(scenario,reveal)=>{
      plane=scenario.plane
      corrected=scenario.corrected
      selected=''
      fault=reveal?{device:plane+'S'+scenario.spine}:null
      draw(null,true)
      el('netDetail').replaceChildren()
      el('netFault').replaceChildren()
    },()=>{
      mode(false)
      ;({corrected,plane,selected,fault}=prior)
      el('netTitle').textContent=title
      el('netBrief').textContent=brief
      el('predictionBody').replaceChildren()
      draw('predictStart')
      modal.scrollTop=0
    })
  }
  mode(false)
  draw()
  modal.showModal()
  if(challenge) el('predictStart').click()
  modal.scrollTop=0
}
el('tryTopology').onclick=()=>openTopology()
function networkShortcut(){
  if(['#network','#challenge'].includes(location.hash) && !el('networkLab').open && !el('opening').hidden)
    openTopology(null,location.hash==='#challenge')
}
window.addEventListener('hashchange',networkShortcut)
el('networkLab').onclose=()=>{
  if(['#network','#challenge'].includes(location.hash)) history.replaceState(null,'',location.pathname+location.search)
}
networkShortcut()
