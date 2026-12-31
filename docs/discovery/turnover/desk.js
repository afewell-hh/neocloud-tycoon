'use strict'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const incoming=params.get('crew')==='standard'?'standard':'priority'
const nameOf=crew=>crew==='priority'?'Priority':'Standard'
const money=n=>(n<0?'−$':'$')+(Math.abs(n)/100).toLocaleString('en-US',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2})
const row=(label,n)=>`<div class="row"><span>${label}</span><b>${money(n)}</b></div>`
const original=[$('title').textContent,$('intro').textContent]
let tab='clear',booked=null
if(params.get('term')==='short')document.querySelector('[value="short"]').checked=true
function link(crew,term){
  $('handoff').href='engineer/index.html?crew='+crew+'&term='+term
  $('handoff').textContent='Take the '+crew+' shift ↗'
}
function lane(label,q,minimum){
  const ok=q.hours>0
  const retest=q.start-q.target
  const width=h=>100*h/36+'%'
  return `<div class="lane">
    <div class="pair"><b>${label} · Hour ${q.start}</b>
      <strong class="${ok?'good':'warn'}">${ok?q.hours+'h sold':q.available+'h left · Lost'}</strong>
    </div>
    <div class="track" aria-hidden="true">
      <span style="width:${width(q.target)}"></span>
      <span class="delay" style="width:${width(retest)}"></span>
      <span class="${ok?'service':'miss'}" style="width:${width(q.available)}"></span>
      <span class="limit" style="left:${width(36-minimum)}"></span>
    </div>
    <div class="pair hint"><span>${money(q.rent)} rent − ${money(q.fee)} fee</span><b>${money(q.net)}</b></div>
  </div>`
}
function draw(q){
  $('deadline').textContent='Latest start · Hour '+(36-q.minimum)
  $('schedule').innerHTML=lane('Standard',q.standard,q.minimum)+lane('Priority',q.priority,q.minimum)
  $('timelineNote').textContent='White line = latest start. '+(q.delay?'Blue stripes add six hours for a retest. ':'')+
    'Green shows billable hours. Amber marks a missed booking.'
}
function preview(){
  if(booked)return
  const term=document.querySelector('[name=term]:checked').value
  const risk=Number($('risk').value)
  const f=turnover.forecast(term,risk)
  if(risk===100)tab='retest'
  if(risk===0)tab='clear'
  $('clear').disabled=risk===100
  $('retest').disabled=risk===0
  $('previewNote').textContent=risk===100?'At 100% risk the retest is certain.':risk===0?'At 0% risk the first check always passes.':'Preview either schedule. Your risk setting determines the odds when you book.'
  for(const id of ['clear','retest'])$(id).setAttribute('aria-pressed',id===tab)
  $('odds').textContent=risk+'%'
  $('risk').setAttribute('aria-valuetext',risk+' percent')
  draw(f[tab])
  const feeLimit=f.expectedEdge+300000
  $('signal').innerHTML=`<small>Average rent after crew fee</small>
    ${row('Standard',f.normal)}${row('Priority',f.early)}
    <p class="hint">At ${risk}% risk, ${f.expectedEdge>0?'priority':'standard'} leads by ${money(Math.abs(f.expectedEdge))} on average.</p>`
  $('math').innerHTML=`<p>A quicker start is worth the extra rent it protects. When both options can sell, the extra six hours bring in only $2,688. When the standard crew misses the deadline, the entire booking is at stake.</p>
    ${row('Extra rent if the first check passes',f.clear.edge+300000)}
    ${row('Extra rent if a retest is needed',f.retest.edge+300000)}
    ${row('Break-even fee at '+risk+'% retest risk',feeLimit)}
    <p>Weight the first amount by ${100-risk}% and the second by ${risk}%. The priority quote is ${money(Math.abs(f.expectedEdge))} ${f.expectedEdge>0?'below':'above'} that average. ${term==='full'?'A retest costs both crews this job.':'A retest pushes only the standard crew past the cutoff.'}</p>`
  link(incoming,term)
}
function topOfDesk(){
  $('title').focus({preventScroll:true})
  window.scrollTo(0,0)
}
function order(crew){
  if(booked)return
  const term=document.querySelector('[name=term]:checked').value
  booked=turnover.play(term,Number($('risk').value),crew,Math.random())
  const q=booked,s=q.selected
  const diff=crew==='priority'?q.edge:-q.edge
  const expected=crew==='priority'?q.expectedEdge:-q.expectedEdge
  $('time').textContent='Hour 36 · Job closed'
  $('title').textContent=s.hours?'Lark rented all 64 GPUs for '+s.hours+' hours.':'Lark went elsewhere.'
  $('intro').textContent=nameOf(crew)+' crew · '+q.minimum+'h minimum · '+q.risk+'% retest risk. '+
    (q.delay?'The first check failed. A retest took six hours. ':'The first check passed. ')+
    'Northstar cleared service at hour '+s.start+', leaving '+s.available+' hours before the cutoff at hour 36.'
  $('previewNote').hidden=$('decision').hidden=$('contract').hidden=$('inspect').hidden=true
  $('result').hidden=$('comparison').hidden=false
  $('result').innerHTML=`<div class="eyebrow">01 &nbsp; / &nbsp; Your decision</div><h2>${nameOf(crew)} crew</h2>
    ${row('Gross rent · '+s.hours+'h × $448',s.rent)}
    ${row('Crew fee paid at booking',s.cash)}
    ${row('Rent less fee',s.net)}
    ${row('Cash change by hour 36',s.cash)}
    <p class="hint">No rent has been collected. ${s.fee?'The priority fee is nonrefundable.':'The standard crew had no extra fee.'}</p>
    <div class="outcome"><small>Compared with the other crew</small>
      <strong class="${diff>=0?'good':'warn'}">${diff===0?'Same result':money(Math.abs(diff))+(diff>0?' ahead':' behind')}</strong>
      <p>Both crews face the same ${q.delay?'six-hour delay':'first-pass result'}. Only your selected crew was booked.</p></div>`
  draw(q)
  $('comparison').innerHTML=`<b>${expected>0?'You chose the higher average.':'You chose the lower average.'}</b>
    <p>The forecast favored ${q.expectedEdge>0?'priority':'standard'} by ${money(Math.abs(expected))}. ${diff===0?'Both crews missed the window.':expected*diff<0?'This shift went the other way.':'This shift went as the averages suggested.'}</p>
    <button id="again">Change the terms and try again →</button>`
  $('again').onclick=reset
  link(crew,term)
  topOfDesk()
}
function reset(){
  booked=null
  $('time').textContent='Hour 0 of 36'
  $('title').textContent=original[0]
  $('intro').textContent=original[1]
  $('previewNote').hidden=$('decision').hidden=$('contract').hidden=$('inspect').hidden=false
  $('result').hidden=$('comparison').hidden=true
  $('comparison').replaceChildren()
  tab='clear'
  preview()
  topOfDesk()
}
for(const id of ['standard','priority'])$(id).onclick=()=>order(id)
for(const id of ['clear','retest'])$(id).onclick=()=>{tab=id;preview()}
$('risk').oninput=preview
for(const radio of document.querySelectorAll('[name=term]'))radio.onchange=preview
if(params.has('crew'))$('intro').textContent='Fresh forecast · '+nameOf(incoming)+' crew in the engineering exercise. Try either quote below. Retest risk starts at 25%. Any earlier result stays in its original tab.'
preview()
$('app').hidden=false
