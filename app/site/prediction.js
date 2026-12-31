// The threshold is a design requirement, independent of any missing as-built counts.
function predictionCases(reverse){
  const spine=reverse?2:1
  const split={plane:'B',corrected:false,spine}
  const incomplete={plane:'A',corrected:false,spine}
  const balanced={plane:'B',corrected:true,spine:3-spine}
  return reverse?[incomplete,balanced,split]:[split,incomplete,balanced]
}

function predictOutage(sheet,plane,spine){
  const rows=sheet.rows.filter(row=>row.leaf[0]===plane)
  const survivors=planeState(sheet,plane,{device:plane+'S'+spine})
  const weak=survivors.filter(l=>l.active!==null && l.active<sheet.each)
  const missing=survivors.find(l=>l.active===null)
  const prediction=weak.length?weak[0].leaf:missing?'unknown':'none'
  const diagnosis=rows.some(row=>inspectLeaf(sheet,row)==='request')?'missing':
    rows.some(row=>inspectLeaf(sheet,row)==='repair')?'split':'balanced'
  const remedy={missing:'ask',split:'move',balanced:'test'}[diagnosis]
  const reference=(sheet.each*0.8).toFixed(1)+' Tb/s'
  const why=missing?'The missing A4 count is on the surviving spine. You cannot confirm its capacity.':
    weak.length?weak[0].leaf+' has '+weak[0].active+' surviving links × 0.8 Tb/s = '+(weak[0].active*0.8).toFixed(1)+' Tb/s. The other leaves still meet the reference.':
    'Every leaf retains '+sheet.each+' links ('+reference+'). '+(diagnosis==='missing'?'The missing count is on the failed spine, so it cannot affect this outage calculation.':'Each leaf meets the reference exactly.')
  const fix={
    split:'B2 and B3 have opposite errors. Move one B2 link from S1 to S2 and one B3 link from S2 to S1. Each leaf then has '+sheet.each+' links to each spine.',
    missing:'Request the A4 → S2 count before clearing the worksheet. A missing value cannot be treated as zero.',
    balanced:'The split is balanced. Keep the plan and verify link operation and workload recovery on hardware.'
  }[diagnosis]
  return {prediction,diagnosis,remedy,why,fix}
}

function startPrediction(full,cages,render,leave){
  let reverse=false,round=0,score=0
  const box=el('predictionBody')
  function show(){
    const {plane,corrected,spine}=predictionCases(reverse)[round]
    const sheet=supplierSheet(full,cages,corrected)
    const leaves=sheet.rows.filter(row=>row.leaf[0]===plane)
    const answers=[
      ['prediction','Which leaf will fall below the reference?',[
        ...leaves.map(row=>[row.leaf,row.leaf]),['none','None'],['unknown','Cannot tell']]],
      ['diagnosis','What does this drawing show before failure?',[
        ['balanced','Equal splits on every leaf'],['split','Uneven splits'],['missing','An unreported link count']]],
      ['remedy','What should the team do next?',[
        ['ask','Request the missing count'],['test','Keep the split and test on hardware'],['move','Rebalance the affected uplinks']]]
    ]
    const key={plane,corrected,spine}
    render(key,false)
    el('netTitle').textContent='Plane '+plane+' · What if S'+spine+' fails?'
    el('netBrief').textContent='Each leaf needs at least '+sheet.each+' surviving links ('+(sheet.each*0.8).toFixed(1)+' Tb/s), half of its design capacity. Use the drawing before the outage.'
    const progress=()=>'<small class="tag">Round '+(round+1)+' / 3 · '+score+' / 9 points</small>'
    box.innerHTML=progress()+'<form id="predictForm">'+answers.map(([id,label,options])=>
      '<label>'+label+'<select required id="answer-'+id+'"><option value="">Choose…</option>'+
      options.map(([value,name])=>'<option value="'+value+'">'+name+'</option>').join('')+'</select></label>'
    ).join('')+'<button class="primary">Run the outage</button></form><p class="note">One point per correct decision. You can leave at any time.</p>'
    el('predictForm').onsubmit=e=>{
      e.preventDefault()
      const result=predictOutage(sheet,plane,spine)
      const feedback=answers.map(([id,,options],i)=>{
        const choice=el('answer-'+id)
        const correct=choice.value===result[id]
        if(correct) score++
        const expected=options.find(([value])=>value===result[id])[1]
        return '<div class="verdict"><strong class="'+(correct?'right':'review')+'">'+
          ['Prediction','Diagnosis','Action'][i]+' · '+(correct?'Correct':'Review')+'</strong><p>'+
          (correct?'':'You chose “'+choice.selectedOptions[0].textContent+'”. ')+expected+'</p></div>'
      }).join('')
      render(key,true)
      const last=round===2
      el('netTitle').textContent='Plane '+plane+' · S'+spine+' offline'
      el('netBrief').textContent=result.why
      box.innerHTML=progress()+feedback+'<p>'+result.fix+'</p>'+
        '<button class="primary" id="nextOutage">'+(last?'Replay · Swap failed spines':'Next outage →')+'</button>'+
        (last?'<p class="note">Practice complete. This score does not clear the supplier worksheet or certify a deployment.</p>':'')
      el('nextOutage').onclick=()=>{
        if(last){reverse=!reverse;round=0;score=0}
        else round++
        show()
      }
      focusTitle()
    }
    focusTitle()
  }
  function focusTitle(){
    el('netTitle').focus({preventScroll:true})
    el('networkLab').scrollTop=0
  }
  el('predictionExit').onclick=leave
  show()
}
