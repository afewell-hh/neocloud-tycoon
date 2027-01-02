const {desk,H,M,launch,quote}=require('./handover.cjs')
const {project}=require('./account.cjs')
const fs=require('node:fs')
const money=n=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:n%100?2:0})
const stamp=t=>new Date(t).toISOString().slice(5,16).replace('T',' ')+' UTC'
const currency=s=>money(Number((s.remainder+18000000n)/36000000n))
function build(){
  let now=launch
  let d=desk(()=>now)
  const states={}
  const send=id=>d.command({id,revision:d.read().revision})
  function screen(id,day,title,body,links) {
    const s=project(d.read(),now)
    const price=quote(now)
    const paid=s.postings.some(p=>p.kind==='receipt')
    const invoice=s.postings.find(p=>p.kind==='invoice')
    const installed=s.postings.some(p=>p.kind==='cost')
    const log={installation:'Installation evidence checked. No order placed.',
      provision:'Tenant network provisioned.',accept:'Access and isolation checks passed.',
      sign:'Kite signed. Rental service began.'}
    const events=s.commands.filter(c=>log[c.id]).map(c=>[c.at,log[c.id]])
    for(const p of s.postings){
      const label={cost:'Hall purchase',invoice:'Kite invoice issued',receipt:'Kite payment received'}[p.kind]
      events.push([p.at,label+' · '+money(p.cents)])
    }
    states[id]={day,time:stamp(now),title,body,installed:installed?32:0,earning:s.start===null?0:32,
      cash:money(s.cash),accrued:currency(s),invoice:invoice&&!paid?money(invoice.cents):'$0',
      quote:installed?'Purchased':price?money(price.cents):'Expired',
      actions:links.map(([label,to])=>({label,to})),
      entries:events.reverse().sort((a,b)=>b[0]-a[0]).map(([t,text])=>stamp(t)+' · '+text)}
  }
  screen('start',0,'Build Northstar’s first cluster.',
    'Kite Robotics needs 256 GPUs. Rehearse a 90-day installation, then decide whether to buy 32 staged B300 servers. The market runs at real speed. Only the preview lets you jump ahead.',
    [['Begin installation','plan'],['Use prior training','credit']])
  screen('plan',45,'The crew is wiring both planes.',
    'Your team traces the scale-out links for all 32 servers. Day 45 belongs to the story. Northstar still has its $25 million, and no equipment is reserved.',
    [['Complete the handover exercise','ready']])
  send('installation')
  const options=[['Review today’s offer','a'],['Let one market hour pass','stale']]
  screen('ready',90,'The handover checks passed.',
    'The crew’s report covers the installation. The supplier still owns the cluster. Its current offer expires at 13:00 UTC. Buy now or see what happens if you wait.',options)
  screen('credit',90,'Your prior training counts.',
    'A verified installation exercise satisfies the same requirement. You still need to buy the equipment and bring Kite online. Your earlier practice earned no rent.',options)
  now+=H
  let refused=false
  try{send('buy-a')}catch(e){if(!/quote/.test(e.message)) throw e;refused=true}
  if(!refused) throw Error('stale terms accepted')
  screen('stale',90,'The old price expired.',
    'The supplier now asks $250,000 more. Your previous quote bought nothing. Confirm the new terms or wait another market hour.',
    [['Review new offer','b'],['Wait one more hour','gone']])
  now+=H
  screen('gone',90,'That allocation is gone.',
    'Your training remains valid. The supplier has no stock left in this window. Keep your cash and look for the next allocation. A lesson replay cannot restore an expired quote.',
    [['Restart practice','start']])
  for(const k of ['a','b']){
    now=launch
    d=desk(()=>now)
    send('installation')
    if(k==='b') now+=H
    const cents=quote(now).cents
    screen(k,90,'Buy Hall 01?',
      'Pay '+money(cents)+' for the staged cluster. Cash falls from $25,000,000 to '+money(2500000000-cents)+'. No rent until Kite signs. The quote expires at '+(k==='a'?'13':'14')+':00 UTC.',
      [['Buy for '+money(cents),k+'installed'],['Wait one market hour',k==='a'?'stale':'gone']])
    send('buy-'+k)
    now+=60000
    screen(k+'installed',90,'32 installed. None earning.',
      'Northstar owns the hardware. Kite still needs a private network. The next step simulates creating its VPC and attaching the hosts. The installation exercise alone cannot authorize service.',
      [['Provision Kite’s network',k+'tenant']])
    send('provision')
    now+=60000
    screen(k+'tenant',90,'Can Kite reach only its servers?',
      'The attachment exists. Check permitted traffic and confirm that a neighboring tenant cannot cross into Kite’s network. Both results are required.',
      [['Verify access and isolation',k+'verified'],['See a missing result',k+'hold']])
    screen(k+'hold',90,'Hold the handover.',
      'Kite reached its servers. The neighboring tenant test has no result. That leaves isolation unproven and the cluster idle.',
      [['Run both checks',k+'verified']])
    send('accept')
    now+=60000
    screen(k+'verified',90,'Kite is ready to sign.',
      'Access works and the neighbor was denied. Kite offers $8.50 per billed GPU-hour at 85% billed share. All 32 hosts will earn a combined $1,849.60 per service hour before expenses.',
      [['Accept and start service',k+'active']])
    send('sign')
    screen(k+'active',90,'The first rental hour starts now.',
      'The installation story covers 90 days. Kite owes nothing for them. Rehearse a second 90-day project or return after one market hour.',
      [['Rehearse a managed service',k+'service'],['Return in one hour',k+'hour']])
    screen(k+'service',180,'Another 90 days. Same lease.',
      'Your service plan is ready for a future bid. Kite still holds all 32 servers. Rehearsing the new product cannot sell the same capacity twice or move the invoice date.',
      [['Return in one hour',k+'servicehour']])
    for(const extra of [false,true]){
      const base=k+(extra?'service':'')
      const day=extra?180:90
      const start=d.read().start
      now=start+H
      screen(base+'hour',day,'One real hour of rent.',
        'Kite has accrued $1,849.60. Your bank balance stays unchanged. Jump ahead in this preview to see what a weekend away would look like.',
        [['Return at 72 hours',base+'weekend']])
      now=start+72*H
      screen(base+'weekend',day,'Your cluster kept working.',
        'The full 72 hours earned $133,171.20 before expenses. The first bill closes after 730 hours of service. You get the same result whether you check every hour or only once.',
        [['Close the first bill',base+'close']])
      now=start+M
      screen(base+'close',day,'Kite owes $1,350,208.',
        'The first invoice has closed. Cash has not arrived. This timing exercise omits operating expenses, taxes and financing.',
        [['Confirm payment one hour later',base+'paid']])
      now=start+M+H
      // Capture the same settled account on both independent story views.
      if(!extra) {
        const before=d
        d=desk(()=>now)
        for(const c of before.read().commands){now=c.at;send(c.id)}
        now=start+M+H
        send('settle')
        screen(base+'paid',day,'Your first payment cleared.',
          'Kite paid the invoice once. The next billing period already has an hour of unbilled service. The cash shown excludes running costs.',
          [['Compare another run','start']])
        d=before
      } else states[base+'paid']={...states[k+'paid'],day}
    }
  }
  return states
}

function embedded(){
  return '<script id="case-data">const states='+JSON.stringify(build()).replaceAll('<','\\u003c')+'</script>'
}
if(require.main===module){
  const file=require('node:path').join(__dirname,'../../docs/discovery/handover.html')
  const html=fs.readFileSync(file,'utf8')
  const marker=/<!--HANDOVER_DATA-->|<script id="case-data">.*?<\/script>/
  if(!marker.test(html)) throw Error('missing data block')
  fs.writeFileSync(file,html.replace(marker,()=>embedded()))
}
module.exports={build,embedded}
