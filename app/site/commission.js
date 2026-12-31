// Offline fixtures only. A valid plan can seed a rehearsal, never a ledger event.
const commissioning = (() => {
  const racks = typeof module === 'undefined' ? rackStudy : require('./racks.js')
  const names = ['Trace the cables','Check fabric intent','Choose a canary','Verify the rollout','Test the workload','Brief the CEO']
  const access = ['Normal access','Tenant isolation','Switch A loss','Switch B loss']
  const tag = n=>String(n).padStart(3,'0')
  let counter=0
  function newRun() {
    return globalThis.crypto?.randomUUID?.() ?? Date.now()+'-'+(++counter)
  }
  function current(s,record) {
    return Boolean(s.runId && record?.runId===s.runId && record.key===s.key)
  }
  function sampleLayout() {
    const source=racks.initial()
    racks.move(source,'be-plane-a-spine-02',2)
    source.reach=15
    return source
  }
  function begin(layout,revision='',checked=false,repeat=false) {
    const source=layout || sampleLayout()
    const plan=racks.plan(source,revision)
    if (plan.blockers.length) return {blocked:plan.blockers}
    const code=revision||'OPG-256'
    // Each pair uses the same leaf and the same 400G breakout number.
    const left=repeat?10:revision==='A03'?6:17, right=repeat?28:revision==='A03'?29:24
    const port=repeat?6:revision==='A03'?8:1
    const indices=[left-1,left,left+1,right-2,right,right+2].map(n=>(n-1)*16+port)
    const expected=plan.routes.map(r=>r.b+'/'+r.to)
    const observed=expected.slice()
    const x=indices[repeat?0:1],y=indices[repeat?3:4]
    ;[observed[x],observed[y]]=[observed[y],observed[x]]
    const key=code+(repeat?'-T2':'-T1')
    return {runId:newRun(),key,code,sample:!layout||!checked,repeat,history:[],stage:0,plan,indices,observed,expected,
      selected:[],log:[],tested:null,access:null,canary:null,installed:0,incident:repeat?7:5,
      sent:false,signature:null,issue:'',attempts:0}
  }
  function differences(s) {
    return s.expected.flatMap((target,i)=>s.observed[i]===target?[]:[i])
  }
  function inventory(s) {
    return [1,2,3].map(n=>{
      const id=tag(n)
      const canary=s.repeat?3:2
      return {node:n,serial:'NS-'+id,registered:n===1?'NS-099':'NS-'+id,boot:'PX-'+id,
        recovery:n===canary||n===1,location:s.plan.locations['compute-'+id]}
    })
  }
  function diagnostics(s) {
    return racks.servers.map((id,i)=>({
      id,location:s.plan.locations[id],online:i<s.installed,
      gpus:i>=s.installed?0:i+1===s.incident && s.stage===3?7:8
    }))
  }
  function evaluate(s) {
    if (s.blocked || s.stage<4) return 'Complete the installation checks first.'
    if (differences(s).length || s.installed!==32 || diagnostics(s).some(n=>n.gpus!==8))
      return 'Reconcile every installed endpoint and GPU.'
    if (!current(s,s.access) || !access.every(k=>s.access[k]===true)) return 'Missing, stale or failed access report.'
    const t=s.tested
    if (!current(s,t) || t.gpus!==256 || t.recovered!==true || t.loss!=='uplink' ||
        !Array.isArray(t.windows) || t.windows.length!==3)
      return 'Obtain a current, complete 256-GPU test under uplink loss after recovery.'
    for (let i=0;i<3;i++) if (!Number.isFinite(t.windows[i]) || t.windows[i]<100)
      return 'Minute '+(i+1)+' is missing or below target. The average cannot qualify the run.'
    return ''
  }
  function advance(s,entry) {
    s.log.push(entry)
    s.issue=''
    s.sent=false
    s.stage++
  }
  function run(s,task,input) {
    if (s.blocked || task!==s.stage) return
    s.issue=''
    if (task===0) {
      const bad=differences(s)
      if (s.selected.length!==2 || !bad.every(i=>s.selected.includes(i))) {
        s.issue='Hold. Compare each observed switch and breakout with the cut sheet. Select both mismatched records.'
        return
      }
      s.repairs=bad.map(i=>({source:s.plan.routes[i].a+'/'+s.plan.routes[i].from,
        previous:s.observed[i],corrected:s.expected[i]}))
      for (const i of bad) s.observed[i]=s.expected[i]
      advance(s,'Repatch simulated. All 768 routes match the new survey.')
    } else if (task===1) {
      const r=s.plan.routes[s.indices[s.repeat?0:1]]
      if (input?.mode!=='2x400G' || input?.target!==r.b+'/'+r.to) {
        s.issue='The switch cage must split into two 400G legs. Match the exact leaf, cage and breakout to the corrected survey.'
        return
      }
      s.config={platform:'Hedgehog · https://hedgehog.cloud · https://github.com/githedgehog',
        mode:input.mode,serverPort:r.a+'/'+r.from,switchPort:input.target}
      advance(s,'Intent reconciled against the corrected survey. No live fabric change.')
    } else if (task===2) {
      const n=inventory(s).find(row=>row.node===input?.node)
      if (!n || n.serial!==n.registered || !n.recovery || input.network!=='provisioning') {
        s.issue='Stop before imaging. Confirm the boot interface belongs to the chassis, rollback is ready and the provisioning network is selected.'
        return
      }
      s.canary=n.node
      s.installed=8
      advance(s,'Node '+tag(n.node)+' booted and rolled back in rehearsal. Identity and recovery exceptions cleared before batch one.')
    } else if (task===3) {
      if (input?.node!==s.incident || input.action!=='isolate') {
        s.issue='Rollout paused. Find the host with fewer than eight GPUs and isolate it for service before expanding.'
        return
      }
      s.serviced=s.incident
      s.installed=32
      s.access={key:s.key,runId:s.runId,...Object.fromEntries(access.map(name=>[name,true]))}
      s.tested={key:s.key,runId:s.runId,gpus:256,loss:'uplink',recovered:true,windows:s.repeat?[101,100,104]:[112,89,108]}
      advance(s,'Service and recheck simulated. Four batches of eight hosts complete. All 256 GPUs present.')
    } else if (task===4) {
      const reason=evaluate(s)
      if (input==='retest') {
        if (!reason) { s.issue='The current report already meets every window. Review it before requesting more testing.'; return }
        const windows=s.tested?.windows
        const low=Array.isArray(windows)?windows.findIndex(n=>Number.isFinite(n)&&n<100):-1
        const finding=low<0?reason:`Minute ${low+1} reached ${windows[low]}% of target.`
        s.history.push(s.tested)
        s.attempts++
        s.tested={key:s.key,runId:s.runId,gpus:256,loss:'uplink',recovered:true,windows:[100,100,100]}
        s.issue=`Run ${s.attempts} · ${finding} After investigation, the crew repeated the full test. Review Run ${s.attempts+1} before deciding.`
        s.sent=false
        return
      }
      if (input!=='qualify' || reason) { s.issue=reason||'Review the current reports.'; return }
      advance(s,'Current access and 256-GPU training reports meet the fictional contract.')
    }
  }
  function service(s) {
    if (!s.sent || s.stage!==5 || evaluate(s) || !current(s,s.signature) || s.signature.kind!=='signed') return null
    if (s.signature.month===2) return 3
    if (s.signature.month===3) return 4
    return null
  }
  function sign(s,month) {
    if (!s.sent || s.stage!==5 || evaluate(s) || s.signature || ![2,3,4].includes(month)) return
    s.signature=month===4 ? {key:s.key,runId:s.runId,kind:'expired',month:null} : {key:s.key,runId:s.runId,kind:'signed',month}
  }
  function receipt(s) {
    const start=service(s)
    return {
      exercise:'Kite commissioning · SIMULATED ONLY · no deployment or billing authority',
      plan:s.key,runId:s.runId,origin:s.sample?'Sample':'Checked design',step:names[s.stage],
      rackPositions:s.plan.locations,repairedRoutes:s.repairs||[],intentCheck:s.config||null,
      servicedHost:s.serviced||null,handoff:s.sent,records:s.log.slice(),unresolvedRoutes:differences(s).map(i=>({
        host:s.plan.routes[i].a,nic:s.plan.routes[i].from,expected:s.expected[i],observed:s.observed[i]
      })),
      canary:s.canary,nodesInBatchOrComplete:s.installed,
      visibleGPUs:diagnostics(s).reduce((sum,n)=>sum+n.gpus,0),
      access:s.access,previousRuns:s.history,currentRun:s.tested,
      technicalHold:evaluate(s)|| (s.stage<5?'Review required':null),
      simulatedBuyerResponse:s.signature,firstServiceMonth:start,paidMonthsIfDelivered:start?37-start:0,
      cashPostedUSD:0
    }
  }
  return {sampleLayout,receipt,begin,differences,inventory,diagnostics,run,evaluate,sign,service,names,access,tag}
})()
if(typeof module!=='undefined') module.exports=commissioning
