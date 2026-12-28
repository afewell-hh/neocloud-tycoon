'use strict'
const assert = require('node:assert/strict')
const test = require('node:test')
const fs = require('node:fs')
const { route, roles } = require('../scripts/agent-role.cjs')
const { summary } = require('../scripts/lead-queue.cjs')
const owner = { login:'owner', type:'User' }
function request(body, pr=false) {
  return {repository:{owner}, sender:owner, action:'created',
    issue:{state:'open', ...(pr?{pull_request:{}}:{})}, comment:{user:owner,body}}
}
const ask = e => route('issue_comment',e,1)
test('each approved specialty has one fixed contract independent of comment content',()=>{
  const guide=fs.readFileSync('docs/practice/README.md','utf8')
  assert.ok(Object.keys(roles).length>=6)
  for (const [role, contract] of Object.entries(roles)) {
    assert.ok(guide.includes('| '+role+' |'))
    const result=ask(request('@claude role:'+role+'\r\nCheck my example'))
    assert.equal(result.role,role)
    assert.ok(result.args.includes(contract))
    assert.ok(!result.args.includes('my example'))
    for (const denied of ['Agent','Task','Edit','Write','Bash','PowerShell','commit_files','delete_files'])
      assert.ok(result.args.includes(denied))
  }
})
test('fresh open owner requests only, never assignment, edits, quotes or retries',()=>{
  const body='@claude role:planner\nQuestion'
  const e=request(body)
  for (const change of [{sender:{login:'other',type:'User'}},{sender:{...owner,type:'Bot'}},
    {issue:{state:'closed'}},{action:'edited'},{action:'assigned'},{action:'opened'},
    {comment:{user:{login:'other'},body}},{repository:{}}]) assert.equal(ask({...e,...change}),null)
  assert.equal(route('issue_comment',e,2),null)
  assert.equal(route('issues',e,1),null)
  for(const text of ['hello','@claude question','Example '+body,body+' @claude',body+' role:editor',
    '@claude role:planner\n  ','@claude role:builder\nCode','@claude role:constructor\nWhat?'])
    assert.equal(ask(request(text)),null)
})
test('PR conversation, inline and review requests stay distinct from issue roles',()=>{
  const command='@claude Review these inputs'
  assert.equal(ask(request(command,true)).role,'reviewer')
  for(const text of ['@claude role:planner\nQuestion','Discuss '+command,'@claude   ',command+' @claude','@claude Role:editor\nQuestion'])
    assert.equal(ask(request(text,true)),null)
  const e={...request(command),pull_request:{state:'open'}}
  delete e.issue
  assert.equal(route('pull_request_review_comment',e,1).role,'reviewer')
  assert.equal(route('pull_request_review',{...e,review:e.comment,action:'submitted'},1).role,'reviewer')
  assert.equal(route('pull_request_review_comment',{...e,pull_request:{state:'closed'}},1),null)
})
test('queue flags overlapping active claims, missing labels and duplicate work keys without publishing issue text',()=>{
  const row={number:1,labels:[{name:'state:active'},{name:'topic:campaign'}],body:'### Work key\r\n\r\nlaunch-test\r\nprivate detail'}
  const result=summary([row,{...row,number:2},{number:3,labels:[]},{number:4,pull_request:{}}])
  assert.match(result,/multiple active/i)
  assert.match(result,/same key/i)
  assert.match(result,/#3.*triage/)
  assert.doesNotMatch(result,/private detail|#4/)
  assert.match(summary([]),/No open issues/)
})
