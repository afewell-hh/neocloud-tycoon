import{s as e}from"./trace.C_k3eFFd.js";function t(e,t,n){return{worker:e,leaf:t,port:n,connection:e+`--unbundled--`+t}}var n=[t(`server-12`,`leaf-01`,`E1/9`),t(`server-26`,`leaf-04`,`E1/8`),t(`server-17`,`leaf-03`,`E1/12`),t(`server-08`,`leaf-02`,`E1/6`)],r=`kite-practice/workers`,i=[{name:`kite-worker`,connection:n[2].connection},{name:`kite-worker-26`,connection:n[1].connection}],a={"leaf-01":`2026-12-30T12:09:30Z`,"leaf-04":`2026-12-30T12:06:59Z`,"leaf-03":`2026-12-30T12:07:00Z`,"leaf-02":`2026-12-30T12:09:45Z`},o=`Error from server (Timeout) while listing VPCAttachments`,s=e=>e.worker===`server-08`?null:i;function c(e,t,n,r,i){return{id:e,label:t,command:`kubectl get `+n+` -o yaml`,yaml:`# Simulated excerpt
`+r,compact:i}}function l(e){let{worker:t,leaf:n,port:i,connection:l}=e,u=s(e),d=a[n],f=t+`/enp2s1`,p=n+`/`+i;return[{id:`context`,label:`Context`,command:`kubectl config current-context`,yaml:`hall-01`,compact:`hall-01`},c(`vpc`,`VPC`,`vpc kite-practice`,`kind: VPC
metadata:
  name: kite-practice
  namespace: default
spec:
  subnets:
    workers:
      subnet: 10.10.20.0/24`,`default · `+r+` · 10.10.20.0/24`),u?c(`attachments`,`Attachments`,`vpcattachment`,`# Complete list in default
kind: List
items:
${u.map(e=>`  - kind: VPCAttachment
    metadata:
      name: ${e.name}
      namespace: default
    spec:
      connection: ${e.connection}
      subnet: ${r}`).join(`
`)}`,`Complete list in default
`+u.map(e=>e.name+` · `+e.connection+` · kite-practice/workers`).join(`
`)):{id:`attachments`,label:`Attachments`,command:`kubectl get vpcattachment -o yaml`,yaml:o,compact:o},c(`connection`,`Connection`,`connection `+l,`kind: Connection
metadata:
  name: ${l}
  namespace: default
spec:
  unbundled:
    link:
      server:
        port: ${f}
      switch:
        port: ${p}`,l+`
`+f+` → `+p),c(`agent`,`Agent`,`agent `+n,`kind: Agent
metadata:
  name: ${n}
  namespace: default
  generation: 42
status:
  lastAppliedGen: 42
  lastHeartbeat: "${d}"
  state:
    interfaces:
      ${i}:
        admin: up
        oper: up`,n+` · requested 42 · applied 42
Heartbeat `+d+`
`+i+` · admin up · oper up`)]}function u(e){return{ok:!1,hint:e,report:``}}function d(t,i,o){if(!n.some(e=>e.worker===t?.worker&&e.connection===t.connection&&e.leaf===t.leaf&&e.port===t.port))return u(`Choose one of the four worker tickets.`);let{worker:c,connection:l,leaf:d,port:f}=t,p=s(t),m=a[d],h=d+`/`+f;function g(e){return{ok:!0,hint:``,report:`Kite · ${c} · hall-01/default · 30 Dec 2026, 12:10 UTC. ${e} Tenant traffic and isolation remain unverified.`}}if(!i.has(`context`))return u(`Check which cluster will answer your reads.`);if(!i.has(`attachments`))return u(`Read the attachment list. Check whether the request succeeded before comparing entries.`);if(!p)return o===`retry`?g(`The attachment list timed out. Assignment is unknown. The shift operator should repeat the read before deciding.`):u(`A timeout returned no list. Which action would give you evidence about the assignment?`);if(!i.has(`vpc`))return u(`Read the VPC to confirm the target subnet.`);if(!i.has(`connection`))return u(`Read the Connection to check which cable belongs to this worker.`);if(!p.some(e=>e.connection===l))return o===`missing`?g(`The complete list has no attachment for `+l+` on kite-practice/workers. Hold for the fabric owner to review the assignment.`):u(`Compare the full Connection name with every entry for `+r+`. A shared subnet alone cannot identify this worker.`);if(!i.has(`agent`))return u(`Read the Agent for the switch named in the Connection. Check the heartbeat and that port’s state.`);let _=l+` is attached to kite-practice/workers. `+h+` reported up/up at `+m.slice(11,19)+` UTC with generation 42 applied.`;return e(m)?o===`test`?g(_+` The report is exactly 180 seconds old, within the limit. The tenant test team can check Kite access and isolation.`):u(`The window includes 12:07:00 UTC. Compare the generations and both port states. Which check is still ahead?`):o===`stale`?g(_+` The report exceeds 180 seconds. Hold and ask the switch operator for a fresh report.`):u(`Compare the heartbeat with 12:07:00 UTC. Even an up link needs a recent observation.`)}var f=e=>document.getElementById(e),p=f(`command`),m=f(`guide`),h=0,g=!1,_=l(n[h]),v,y=new Set,b={context:`Confirm hall-01. The simulated context uses the default namespace.`,vpc:`Find workers under subnets. The VPC name and subnet name form kite-practice/workers.`,attachments:`Match the whole Connection name and the target subnet in the same entry. Check whether this read completed.`,connection:`Follow the server and switch fields to the two ends of the planned cable.`,agent:`Each simulated heartbeat includes a new port sample. Compare the heartbeat with the 12:07 cutoff, then compare generations and port states.`};function x(){f(`ticket`).focus({preventScroll:!0}),f(`ticket`).scrollIntoView({block:`start`})}function S(){let e=n[h];_=l(e),v=void 0,y.clear(),p.value=``;for(let e of[`error`,`hint`,`output`,`note`])f(e).textContent=``;f(`record`).hidden=f(`handoff`).hidden=!0,f(`choices`).hidden=!1,f(`number`).textContent=`Ticket `+(h+1)+` of `+n.length+` · hall-01 / default`,f(`worker`).textContent=f(`host`).textContent=e.worker,f(`port`).textContent=e.leaf+` / `+e.port,f(`connection`).textContent=e.connection,f(`count`).textContent=`0 of `+_.length+` attempted`,f(`target`).textContent=e.worker+` → `+e.leaf+`/`+e.port+` · kite-practice/workers`,_.forEach(e=>{let t=document.querySelector(`[data-read="`+e.id+`"]`);t.removeAttribute(`data-tried`),t.setAttribute(`aria-label`,e.label),t.onclick=()=>{p.value=e.command,C(),matchMedia(`(pointer: coarse)`).matches||p.focus({preventScroll:!0}),f(`run`).scrollIntoView({block:`nearest`})}})}function C(){f(`record`).hidden=!0,f(`error`).textContent=f(`hint`).textContent=``}function w(){v&&(f(`label`).textContent=v.label+` · Simulated`,f(`output`).textContent=g?v.compact:v.yaml,f(`explain`).textContent=b[v.id],f(`yaml`).setAttribute(`aria-pressed`,String(!g)),f(`compact`).setAttribute(`aria-pressed`,String(g)),f(`record`).hidden=!1,f(`output`).scrollTop=0)}p.oninput=C,f(`yaml`).onclick=()=>{g=!1,w()},f(`compact`).onclick=()=>{g=!0,w()};var T=e=>e.trim().replace(/[ \t]+/g,` `);p.onkeydown=e=>{e.key===`Enter`&&!e.isComposing&&(e.preventDefault(),f(`terminal`).requestSubmit())},f(`terminal`).onsubmit=e=>{e.preventDefault();let t=T(p.value);if(v=_.find(e=>T(e.command)===t),f(`hint`).textContent=``,!v){f(`record`).hidden=!0,f(`error`).textContent=`This rehearsal supports the five lookups above in hall-01, default namespace. Choose a record to fill its command. Nothing ran.`;return}f(`error`).textContent=``,y.add(v.id),f(`count`).textContent=y.size+` of `+_.length+` attempted`;let n=document.querySelector(`[data-read="`+v.id+`"]`);n.dataset.tried=`yes`,n.setAttribute(`aria-label`,v.label+` · attempted`),w(),f(`output`).focus({preventScroll:!0}),f(`record`).scrollIntoView({block:`nearest`})};for(let e of document.querySelectorAll(`[data-action]`))e.onclick=()=>{let t=e.dataset.action,r=d(n[h],y,t);r.ok?(f(`choices`).hidden=!0,f(`handoff`).hidden=!1,f(`note`).textContent=r.report,f(`serviceTest`).hidden=t!==`test`,f(`finish`).hidden=h<n.length-1,f(`next`).hidden=!f(`finish`).hidden,f(`handoff`).focus()):(f(`hint`).textContent=r.hint,f(`hint`).scrollIntoView({block:`nearest`}))};f(`again`).onclick=()=>{f(`menu`).querySelector(`button`).focus({preventScroll:!0}),f(`menu`).scrollIntoView({block:`start`})},f(`start`).onclick=()=>{m.open=!1,x()},f(`next`).onclick=()=>{h++,S(),x()},S();