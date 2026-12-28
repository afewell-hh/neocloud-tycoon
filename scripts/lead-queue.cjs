'use strict'
const fs=require('node:fs')
const {execFileSync}=require('node:child_process')

// Render only controlled values. The issue itself remains the authority record.
function summary(items) {
  const rows=items.filter(i=>!i.pull_request).map(i=>{
    const labels=i.labels.map(l=>l.name)
    const states=labels.filter(l=>l.startsWith('state:'))
    const topics=labels.filter(l=>l.startsWith('topic:'))
    const state=states.length===1 && /^state:(active|proposed|review|blocked|intake|done)$/.test(states[0])?states[0]:null
    const topic=topics.length===1 && /^topic:(practice|campaign|discovery|simulation)$/.test(topics[0])?topics[0]:null
    const key=(i.body||'').match(/^### Work key\s*\n([a-z0-9-]{1,60})\r?$/m)?.[1]
    return {number:i.number,state,topic,key,active:states.includes('state:active')}
  })
  const lines=['## Lead review','Read #5 for handoff status. Verify current grants and overlapping PRs before claiming work.']
  if(!rows.length) lines.push('No open issues.')
  if(rows.filter(i=>i.active).length>1) lines.push('Multiple active claims. Reconcile before dispatch.')
  for(const r of rows) {
    const duplicates=rows.filter(i=>r.key && r.key===i.key && r.number!==i.number)
    const label=r.state && r.topic && r.state!=='state:done'?r.state+' · '+r.topic:'needs triage'
    lines.push('- #'+r.number+' · '+label+(duplicates.length?' · same key as '+duplicates.map(i=>'#'+i.number).join(', '):''))
  }
  return lines.join('\n')+'\n'
}
if(require.main===module) {
  const data=execFileSync('gh',['api','--paginate','--slurp','repos/{owner}/{repo}/issues?state=open&per_page=100'],
    {encoding:'utf8',maxBuffer:16*1024*1024})
  const report=summary(JSON.parse(data).flat())
  if(process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,report)
  else process.stdout.write(report)
}
module.exports={summary}
