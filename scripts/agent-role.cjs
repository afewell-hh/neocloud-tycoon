'use strict'
const fs = require('node:fs')

// Tycoon adaptation of Genaissance 7dd4ad3. Only repository-owned text enters CLI options.
const roles = {
  planner:'Name the next player decision, the smallest test and one thing to defer.',
  operator:'Compare the supplier promises with cash, delivery and staffing constraints. Name one missing condition.',
  engineer:'Check capacity, fault evidence and acceptance scope. Give a pass, a failure and a misleading near pass.',
  designer:'Trace a choice through its consequence. Compare a cheaper alternative and a valid reason to leave.',
  evaluator:'Separate simulated judgments, learning and voluntary return. Challenge one denominator and propose a falsifier.',
  challenger:'Find one counterexample that would change the proposed investment. State a fair test.',
  steward:'Reconcile versions, ownership, allowances and holds. Report the next permitted action.',
  reviewer:'Derive expectations from original inputs. Check the candidate revision and report defects, reproductions and missing evidence.'
}

function route(name, event, attempt) {
  const owner=event.repository?.owner?.login
  const review=name==='pull_request_review'
  const issueEvent=name==='issue_comment'
  const message=review?event.review:event.comment
  if (!['issue_comment','pull_request_review_comment','pull_request_review'].includes(name) ||
      !owner || attempt!==1 || event.sender?.type!=='User' || event.sender.login!==owner ||
      message?.user?.login!==owner || event.action!==(review?'submitted':'created') ||
      (issueEvent?event.issue:event.pull_request)?.state!=='open') return null

  const body=message.body
  if(typeof body!=='string' || (body.match(/@claude/gi)||[]).length!==1) return null
  let role='reviewer'
  const markers=(body.match(/\brole\s*:/gi)||[]).length
  if(issueEvent && !event.issue.pull_request) {
    const command=/^@claude role:([a-z]+)\r?\n([\s\S]+)$/.exec(body)
    if(!command || markers!==1 || !command[2].trim() || !Object.hasOwn(roles,command[1])) return null
    role=command[1]
  } else if(markers || !body.startsWith('@claude ') || !body.slice(8).trim()) return null

  const prompt='NeoCloud Tycoon '+role+'. '+roles[role]+
    ' Read AGENTS.md and CLAUDE.md. Advisory only. Return one reply with role, evidence, gaps and next owner. No edits, dispatch, approval, contact or merge.'
  if(!/^[a-zA-Z0-9 .,-]+$/.test(prompt)) throw Error('Check the fixed role contract')
  const deny=['Agent','Task','Edit','Write','MultiEdit','NotebookEdit','Bash','PowerShell',
    'mcp__github_file_ops__commit_files','mcp__github_file_ops__delete_files']
  return {role,args:'--append-system-prompt "'+prompt+'" --disallowedTools "'+deny.join(',')+'"'}
}

if(require.main===module) {
  const result=route(process.env.GITHUB_EVENT_NAME, JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')),
    Number(process.env.GITHUB_RUN_ATTEMPT))
  fs.appendFileSync(process.env.GITHUB_OUTPUT,result?'selected=true\nargs='+result.args+'\n':'selected=false\n')
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,result?
    'Selected **'+result.role+'**. Verify the actual reply before counting delivery.\n':
    'No hosted request selected. See docs/practice/README.md.\n')
}
module.exports={route,roles}
