// Standalone alternative histories. Nothing here can sign the commissioning record.
function closeFile(file, retry=false) {
  if(!['A','B'].includes(file) || (retry && file!=='A')) throw new RangeError('Unknown close scenario')
  const access=file==='A'?55:45
  const signatures=retry?[50,58]:[50]
  // All times are minutes after 17:00 on the last day of M3.
  const accepted=signatures.find(t=>t>access && t<=60)
  const events=[[30,'All other checks passed'],[access,'Final access check passed'],
    ...signatures.map(t=>[t,t===accepted?'Valid Kite signature':'Kite signed before qualification'])]
  return {access,accepted,events:events.sort(([a],[b])=>a-b),service:accepted?4:null,cash:0}
}

function openAcceptance() {
  const dialog=document.getElementById('closeReview')
  const body=document.getElementById('closeBody')
  dialog.querySelector('.tag').textContent='Northstar / CEO · Simulated M3 close'
  const choices={
    schedule:'Schedule M4 service · Collect nothing yet',
    hold:'Hold service · Reopen terms with Kite',
    collect:'Count the first month’s rent now'
  }
  function display(file,action,retry=false) {
    const record=closeFile(file,retry)
    const valid=record.service!==null
    const correct=action===(valid?'schedule':'hold')
    const other=file==='A'?'B':'A'
    const evidence=action?
      `<small>Event record · M3</small><ol>${record.events.map(([t,label])=>
        `<li><time>17:${t}</time><span>${label}</span></li>`).join('')}
        <li><time>18:00</time><span>Offer closed</span></li></ol>`:
      `<small>Engineering handoff · 256 GPUs</small>
       <h3>All checks now pass</h3>
       <p>Kite signed at <time>17:50</time>. The final access check passed at <time>17:${record.access}</time>. All other checks passed at <time>17:30</time>. There are no other signatures.</p>
       <h3>Contract terms</h3>
       <p>All checks must pass before Kite signs. The offer expires at 18:00 today. Service starts the month after valid acceptance. First gross rent of $1,350,208 requires delivery and settlement.</p>`
    const outcome=valid?
      `The 17:${record.accepted} signature followed the last check at 17:${record.access}. Schedule M${record.service} service. That leaves ${37-record.service} selling months through M36.`:
      'The cluster was ready at 17:55. The 17:50 signature came too early. The offer expired without acceptance. Seek new terms before promising a date.'
    body.innerHTML=`
      <h2 id="closeTitle" tabindex="-1">${retry?'What if you called Kite?':action?'Your decision at close':'Can you promise service?'}</h2>
      <p>File ${file} · Month 3, 18:00 · Independent scenario. Your bid and rehearsal stay unchanged.</p>
      <div class="closeGrid">
        <section>${evidence}</section>
        <section>${action?`
          <small>${retry?'Alternate history':'Your call'}</small>
          <h3>${retry?'You called at 17:56 and Kite signed again.':choices[action]}</h3>
          <p class="${correct||retry?'':'warning'}">${retry?'':correct?'Correct. ':'Reconsider. '}${outcome}</p>
          <hr><div class="gross">$${record.cash} collected</div>
          <p>${valid?'The first $1,350,208 is potential gross rent. Northstar still owes a month of service before invoicing and collection.':'No service or invoice under this offer.'}</p>`:`
          <small>CEO decision</small>
          <h3>What do you tell the team?</h3>
          <div class="choices">${Object.entries(choices).map(([key,label])=>
            `<button data-call="${key}">${label}</button>`).join('')}</div>`}
        </section>
      </div>
      ${action?`<div class="actions">
        ${!valid?'<button class="primary" id="callKite">Rewind to 17:56 · Ask Kite to sign again</button>':''}
        ${valid?'<button id="fundClose" class="primary">Plan M4 working capital →</button>':''}
        <button id="nextRevision">Next · Inspect a wiring change →</button>
        <button id="otherFile">Review file ${other} →</button>
        <button id="resetFile">Retry original file</button>
      </div>`:''}`
    body.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>display(file,b.dataset.call))
    if(action) {
      if(valid) body.querySelector('#fundClose').onclick=()=>openCapital(record.service)
      body.querySelector('#nextRevision').onclick=()=>openRevision()
      if(!valid) body.querySelector('#callKite').onclick=()=>display(file,action,true)
      body.querySelector('#otherFile').onclick=()=>display(other)
      body.querySelector('#resetFile').onclick=()=>display(file)
    }
    if(!dialog.open) dialog.showModal()
    body.querySelector('h2').focus({preventScroll:true})
    dialog.scrollTop=0
  }
  display('A')
}

if(typeof module!=='undefined') module.exports=closeFile
else {
  document.getElementById('tryClose').onclick=openAcceptance
  function openScenario() {
    if(location.hash==='#close') openAcceptance()
    else if(location.hash==='#revision') openRevision()
    else if(location.hash==='#capital') openCapital()
    else if(location.hash==='#collection') openCapital(undefined,true)
    else if(location.hash==='#reserve') openCapital(undefined,true,true)
    else if(location.hash==='#receivables') openCapital(undefined,true,true,true)
    else document.getElementById('closeReview').close()
  }
  openScenario()
  window.addEventListener('hashchange',openScenario)
}
