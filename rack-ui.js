// Shared by the sample, the engineering report and the CEO's review.
let layout = null
let rackQuote = null
const rackRevision = ()=> work?.selected==='revised' ? work.c.id : ''
const usd = n=>'$'+n.toLocaleString('en-US')
const unitName = id=>id.startsWith('compute') ? 'Node '+id.slice(-3) :
  id[9].toUpperCase()+' '+(id.includes('spine')?'spine ':'leaf ')+id.slice(-2)
function clearQuote() { rackQuote = null; invalidateLab() }
function quoteToCEO() {
  if (!rackQuote || rackQuote.revision!==rackRevision()) return
  const p = rackQuote
  const target = el('rackHandoff')
  target.className='task'
  target.innerHTML=`
    <small>Alternative estimate · ${p.revision||'OPG-256'} · ${p.sample?'Sample':'Checked sheet'}</small>
    <h3>${usd(p.total)} to build · ${usd(p.cash)} left</h3>
    <p>Replaces the earlier backend switch and media allowances. ${p.offer.units} switches quoted, 12 installed in the plan. Longest run ${(p.longest/1000).toFixed(3)} m. The reserve clears by ${usd(p.cash-3600000)}. Confirm placement, media, power, pricing and acceptance before purchase.</p>`
}
function openRacks() {
  if (!layout) layout=rehearsal ? lab.sampleLayout() : rackStudy.initial()
  const {servers,switches,offers,plan,move}=rackStudy
  const root=el('rackBoard')
  let device=switches[9]
  let focusRoute=0
  let current
  for(const id of ['workbench','intro','job','shortcut','commission']) el(id).hidden=true
  el('finance').setAttribute('aria-pressed','false')
  el('build').setAttribute('aria-pressed','true')
  el('prompt').textContent='Switch roles to review the same bid'
  root.hidden=false
  const revision=rackRevision()
  const sample=completed<4
  root.innerHTML=`
    <div class="row">
      <div><div class="tag">Kite Robotics · 32 B300 nodes · ${revision||'OPG-256'} · ${sample?'Sample plan':'Checked cut sheet'}</div>
      <h2 tabindex="-1" id="rackTitle">Fit the fabric into Hall 01</h2></div>
      <button id="resetRack">Restore opening layout</button>
    </div>
    <p>Separate each plane’s spines, fit the cable runs and keep $3.6M for commissioning. Choose a device and destination, then move it. Nothing is ordered.</p>
    <div class="rackGrid">
    <section>
      <div class="row"><strong>Rack elevations</strong><small>42U · 70 kW per rack · Fictional limits</small></div>
      <div class="legend"><span>▤ B300 · 8U</span><em>■ Plane A</em><span class="blue">■ Plane B</span><span>L leaf · S spine</span></div>
      <p class="compact" id="nextFix"></p>
      <div class="rackFields">
        <label>Equipment<select id="machine">${[...switches,...servers].map(s=>'<option value="'+s+'">'+unitName(s)+'</option>').join('')}</select></label>
        <label id="targetLabel">Destination<select id="destination"></select></label>
        <button class="primary" id="moveDevice">Move switch</button>
      </div>
      <p id="position"></p>
      <div id="elevations"></div>
      <div id="portPanel" class="task">
        <small>Trace a route</small>
        <h3 id="capacity"></h3>
        <label>Connection on selected equipment<select id="trace"></select></label>
        <div id="pathText"></div>
        <button id="longestRoute">Trace the longest run</button>
      </div>
      <details><summary>Rack and route assumptions</summary>
        <p>Four 8U servers per rack use 16 kW each in this exercise. Each 2U switch uses 2 kW. Servers exchange reserved slots. Switches stack from U42 down in fixed inventory order. U1 is at the bottom. Only the backend is placed.</p>
        <p>Runs go up to an overhead tray and back down. Count 45 mm per U from each device midpoint, 1.25 m per rack gap and 1.5 m routing allowance. Round up to 5, 10 or 15 m. Verify actual paths, cable assemblies, connector polarity, power and cooling separately.</p>
      </details>
    </section>
    <aside>
      <div class="tag">Procurement · Planning only</div>
      <h2 id="checkCount"></h2>
      <div id="checks" aria-live="polite"></div>
      <label>Switch package<select id="offer">${Object.entries(offers).map(([k,v])=>'<option value="'+k+'">'+v.label+'</option>').join('')}</select></label>
      <label>Available cable lengths<select id="reach"><option value="10">5 and 10 m</option><option value="15">5, 10 and 15 m</option></select></label>
      <div class="task" id="estimateBox"></div>
      <div class="actions">
        <button class="primary" id="submitRack">Take estimate to CEO →</button>
        <button id="commissionRack">Rehearse commissioning →</button>
        <button id="exportRack">Download 768 routes ↓</button>
      </div>
      <details open><summary>Media · Illustrative USD per link</summary>
      <table><thead><tr><th>Rate</th><th>Stock</th><th>Qty</th><th>Each</th><th>Cost</th></tr></thead><tbody id="media"></tbody></table>
      <p>One allowance per link includes both ends and cable. Shared breakout costs are apportioned. Rates are fictional. All required lengths are priced even when unavailable.</p></details>
      <hr><p>${platform}. This estimate includes no software savings. The earlier backend allowance is replaced once.</p>
    </aside></div>
    <div class="actions"><button id="toBid">Back to engineering</button><button id="toWire">Open the wiring workbench →</button></div>`
  const location = x=>'R'+x.rack+' · U'+x.low+'–'+x.high
  function draw() {
    current=plan(layout,revision)
    const p=current
    el('offer').value=layout.offer
    el('reach').value=layout.reach
    el('machine').value=device
    el('elevations').replaceChildren()
    for(const r of p.racks) {
      const column=document.createElement('div')
      const blocked=r.kw>70||r.used>42
      column.className='column'+(blocked?' over':'')
      column.innerHTML='<strong>R'+r.rack+'</strong><div class="cabinet"></div><small>'+r.kw+' kW</small><small>'+r.used+'U</small>'
      const cabinet=column.querySelector('.cabinet')
      for (const id of [...r.devices,...r.nodes.slice().reverse()]) {
        const pos=p.locations[id]
        const node=servers.includes(id)
        const btn=document.createElement('button')
        btn.className=node?'blade':(id.includes('plane-a')?'planeA':'planeB')
        btn.textContent=node?id.slice(-3):id[9].toUpperCase()+(id.includes('leaf')?'L':'S')+id.slice(-1)
        btn.setAttribute('aria-label',unitName(id)+' · '+location(pos))
        btn.tabIndex=-1
        btn.title=btn.getAttribute('aria-label')
        btn.setAttribute('aria-pressed',String(device===id))
        btn.style.gridRow=(43-pos.high)+' / span '+(node?8:2)
        btn.onclick=()=>{
          device=id
          focusRoute=0
          draw()
          el('destination').focus()
        }
        cabinet.append(btn)
      }
      el('elevations').append(column)
    }
    const node=servers.includes(device)
    const place=p.locations[device]
    const dest=el('destination')
    dest.replaceChildren()
    const source=node?layout.slots.indexOf(device)+1:place.rack
    for(let j=1;j<=(node?32:8);j++) {
      const text=node ? location(p.locations[layout.slots[j-1]])+' · '+unitName(layout.slots[j-1]) : 'R'+j
      const option=new Option(text,j)
      if (!node && j!==source && p.racks[j-1].used>=42) option.disabled=true
      dest.add(option)
    }
    dest.value=source
    el('moveDevice').textContent=node?'Swap servers':'Move switch'
    el('moveDevice').disabled=true
    dest.onchange=()=>{el('moveDevice').disabled=Number(dest.value)===source}
    el('position').textContent=unitName(device)+' · '+location(place)+' · '+(node?'Choose a server to exchange slots.':'Choose a different rack. Switch positions repack automatically.')
    const routes=p.routes.filter(r=>r.a===device || r.b===device)
    el('capacity').textContent=node?'16 × 400G legs · Two per GPU':(device.includes('leaf')?
      '32 split cages + 32 uplinks':'64 uplinks from four leaves')+' · '+p.offer.ports+' cages available'
    const trace=el('trace')
    trace.replaceChildren()
    for (const [i,r] of routes.entries()) {
      const local=r.a===device
      trace.add(new Option((local?r.from:r.to)+' → '+unitName(local?r.b:r.a)+' · '+r.speed+'G',i))
    }
    trace.value=focusRoute
    function routeDetail() {
      const r=routes[focusRoute]
      el('pathText').innerHTML=`<div><code>${r.a} / ${r.from}</code> · ${location(r.src)}</div>
        <div>↳ <code>${r.b} / ${r.to}</code> · ${location(r.dst)}</div>
        <strong>${(r.mm/1000).toFixed(3)} m → ${r.length} m · ${r.length>layout.reach?'Unavailable':'In planning stock'}</strong>`
    }
    trace.onchange=()=>{focusRoute=Number(trace.value);routeDetail()}
    routeDetail()
    const ok=!p.blockers.length
    el('nextFix').textContent=ok?'Planning checks passed. Review the estimate below.':p.blockers[0]
    el('checkCount').textContent=ok?'Ready for cost review':p.blockers.length+' open check'+(p.blockers.length===1?'':'s')
    el('checks').innerHTML=ok?'<em>Planning checks passed. Physical qualification still required.</em>':
      p.blockers.map(reason=>'<p>'+reason+'</p>').join('')
    el('media').innerHTML=p.groups.map(g=>`<tr><td>${g.speed}G</td><td>${g.m} m</td><td>${g.qty}</td><td>${usd(g.price)}</td><td>${usd(g.qty*g.price)}</td></tr>`).join('')
    const line=(name,value)=>'<div class="row"><span>'+name+'</span><strong>'+usd(value)+'</strong></div>'
    el('estimateBox').innerHTML='<small>'+(ok?'Estimate':'Blocked draft')+' · Fictional USD</small>'+
      line('Common costs',20360000)+line(p.offer.units+' × '+usd(p.offer.price),p.hardware)+
      line('768 links',p.media)+'<hr>'+line('Purchase',p.total)+line('Cash left',p.cash)+
      '<p>Longest run '+(p.longest/1000).toFixed(3)+' m · '+p.short+' beyond stock</p>'
    el('commissionRack').disabled=el('submitRack').disabled=el('exportRack').disabled=!ok
  }
  function revise(){clearQuote();draw()}
  el('machine').onchange=e=>{device=e.target.value;focusRoute=0;draw()}
  el('moveDevice').onclick=()=>{move(layout,device,Number(el('destination').value));revise();el('machine').focus({preventScroll:true})}
  el('longestRoute').onclick=()=>{
    const run=current.routes.find(r=>r.mm===current.longest)
    device=run.a
    focusRoute=current.routes.filter(r=>r.a===device || r.b===device).indexOf(run)
    draw()
    el('trace').focus()
  }
  el('offer').onchange=e=>{layout.offer=e.target.value;revise()}
  el('reach').onchange=e=>{layout.reach=Number(e.target.value);revise()}
  el('resetRack').onclick=()=>{layout=rackStudy.initial();device=switches[9];focusRoute=0;revise()}
  el('commissionRack').onclick=openCommission
  el('toBid').onclick=()=>show('engineer')
  el('toWire').onclick=openBench
  el('submitRack').onclick=()=>{
    if (current.blockers.length) return
    rackQuote={...current,sample}
    show('ceo')
    el('rackHandoff').scrollIntoView({block:'center'})
  }
  el('exportRack').onclick=()=>{
    const url=URL.createObjectURL(new Blob([rackStudy.csv(layout,revision)],{type:'text/csv'}))
    const link=document.createElement('a')
    link.href=url
    link.download='kite-'+(revision||'OPG-256')+'-racks-DESIGN-HOLD.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  draw()
  el('rackTitle').focus({preventScroll:true})
  root.scrollIntoView({block:'start'})
}
