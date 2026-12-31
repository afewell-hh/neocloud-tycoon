'use strict'
const $=id=>document.getElementById(id)
const cash=cents=>'$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2})
const row=(label,value)=>`<div class="row"><span>${label}</span><b>${value}</b></div>`
const initial=[$('title').textContent,$('intro').textContent,$('context').textContent]
function focusTitle(){
  $('title').focus({preventScroll:true})
  window.scrollTo(0,0)
}
function fleet(served){
  $('rack').innerHTML='<b></b>'.repeat(24)+('<b class="'+(served?'sold':'free')+'"></b>').repeat(8)
  $('allocation').classList.toggle('served',served)
}
function settings(){
  return [Number($('chance').value),Number(document.querySelector('input[name=start]:checked').value)]
}
function preview(){
  const f=market.forecast(...settings())
  $('pct').textContent=f.pct+'%'
  $('chance').setAttribute('aria-valuetext',f.pct+' percent chance of a bid')
  $('duration').textContent='The later lease ends at hour 36 either way. A start at hour '+f.start+' gives you '+f.duration+' billable hours.'
  $('odds').innerHTML=`<div class="oddsBar" aria-hidden="true"><span style="width:${f.pct*.75}%"></span><span style="width:${f.pct*.25}%"></span></div>
    ${row('High · $7 × '+f.duration+'h · '+f.pct*.75+'%',cash(f.high))}
    ${row('Low · $3 × '+f.duration+'h · '+f.pct*.25+'%',cash(f.low))}
    ${row('No buyer · '+(100-f.pct)+'%','$0')}`
  $('average').textContent=$('forecastAmount').textContent=cash(f.expected)
  $('explain').textContent='Average if you wait · '+f.duration+'h if booked · '+(100-f.pct)+'% chance of $0'
  $('sensitivity').innerHTML=`
    <p>Eight servers × eight GPUs give you 64 GPUs. Selling now earns 64 × 24 hours × $5. The later rate averages $6 when a buyer appears.</p>
    <p>Waiting averages 64 × ${f.duration} hours × $6 × ${f.pct}% = <b>${cash(f.expected)}</b>. That’s ${cash(Math.abs(f.edge))} ${f.edge>0?'more':'less'} than taking today’s deal.</p>
    <p>${f.start===12?'Waiting wins on average above 83⅓% arrival. Try 83% and 84%.':'With only 18 hours, even a guaranteed arrival averages $6,912. A $7 offer can still win this round.'}</p>`
}
function timeline(title,from,hours,amount,first){
  const bar=hours?`<b style="margin-left:${100*from/48}%;width:${100*hours/48}%"></b>`:'No service'
  return `<div class="pair"><strong>${title} · ${hours}h</strong><b>${cash(amount)}</b></div>
    <div class="track ${first?'first':''} ${hours?'':'empty'}" aria-hidden="true">${bar}</div>`
}
function show(q){
  const sold=q.choice==='sell'
  const won=q.delta>0
  const expectedBetter=sold?q.edge<0:q.edge>0
  const rate=q.offer==='high'?7:3
  const bid=q.offer==='none'?'No buyer appeared at hour 12.':
    'At hour 12 the broker found a $'+rate+' bid per GPU-hour. Service would run from hour '+q.start+' to 36.'
  $('decision').hidden=$('forecast').hidden=true
  $('ledger').hidden=$('result').hidden=false
  $('clock').textContent='Hour 48 · Closed'
  $('title').textContent=(sold?'Booking now':'Waiting')+' earned '+cash(Math.abs(q.delta))+(won?' more.':' less.')
  $('intro').textContent=bid+' '+(sold?'Your first buyer already had those eight servers.':q.wait?'You took that bid as agreed.':'Your eight servers stayed idle.')
  $('allocation').textContent=q.hours?'8 booked for '+q.hours+'h':'8 stayed idle'
  fleet(!!q.hours)
  $('context').textContent='The original 24 served all 48 hours. Your last eight spent '+(48-q.hours)+' hours idle. No extra sales were possible in this scenario.'
  $('ledger').innerHTML='<h2>Hall statement</h2>'+
    row('24 × 8 GPUs × 48h × $6',cash(q.fixed))+row('Last eight servers',cash(q.block))+
    row('Gross rent earned',cash(q.total))+row('Cash received',cash(q.cash))+
    '<p class="hint">All rent is still unpaid. Costs are excluded. The campaign bank stays unchanged.</p>'
  const now=timeline(sold?'You booked now':'Book now',0,24,q.certain,sold)
  const later=timeline(sold?'Wait':'You waited',q.start,q.wait?q.duration:0,q.wait,!sold)
  const expected=sold?q.certain:q.expected
  $('result').innerHTML=`
    <h2>What if you’d chosen differently?</h2>
    <p class="hint">Compare the last eight servers only. Your choice is first. The other line shows what you passed up.</p>
    ${sold?now+later:later+now}
    <div class="axis" aria-hidden="true"><span>0h</span><span>12</span><span>24</span><span>36</span><span>48h</span></div>
    <div class="verdict">
      <strong class="${expectedBetter?'good':'warn'}">${expectedBetter?(won?'The odds and the outcome agreed.':'The better average lost this round.'):(won?'The lower average won this round.':'You took the lower average and lost.')}</strong>
      <p>Your choice averaged ${cash(expected)} before the offer was revealed. At ${q.pct}% arrival and a start at hour ${q.start}, ${q.edge>0?'waiting':'booking now'} had a ${cash(Math.abs(q.edge))} advantage on average.</p>
    </div>
    <details><summary>See every possible result</summary>
      <p class="hint">Higher or lower rent from waiting compared with booking now, using the same start time.</p>
      ${[['$7 bid',q.pct*.75,q.high],['$3 bid',q.pct*.25,q.low],['No buyer',100-q.pct,0]].map(([label,chance,amount])=>
        row(label+' · '+chance+'%',chance?(amount>q.certain?'+':'−')+cash(Math.abs(amount-q.certain)):'Unavailable')).join('')}
    </details>
    <button id="again">Try another forecast →</button>`
  $('again').onclick=reset
  focusTitle()
}
function reset(){
  $('decision').hidden=$('forecast').hidden=false
  $('ledger').hidden=$('result').hidden=true
  $('result').replaceChildren()
  $('clock').textContent='Hour 0'
  $('title').textContent=initial[0]
  $('intro').textContent=initial[1]
  $('context').textContent=initial[2]
  $('allocation').textContent='8 open · 64 GPUs'
  fleet(false)
  preview()
  focusTitle()
}
for(const id of ['sell','wait'])$(id).onclick=()=>{
  if($('decision').hidden)return
  const [pct,start]=settings()
  show(market.settle(id,pct,start,market.draw(pct,Math.random())))
}
$('chance').oninput=preview
for(const r of document.querySelectorAll('[name=start]'))r.onchange=preview
if(window.parent!==window && window.name==='northstar-leasing'){
  $('exit').hidden=true
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')
      window.frameElement?.closest('dialog')?.close()
  })
}
reset()
if($('loading'))$('loading').hidden=true
document.querySelector('.layout').removeAttribute('inert')
