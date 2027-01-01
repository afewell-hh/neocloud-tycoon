var e=`server-17--unbundled--leaf-03`,t=`leaf-03`,n=`leaf-03/E1/12`,r=[{name:t,time:`2026-12-30T12:09:30Z`,interfaces:{"E1/11":`down`,"E1/12":`up`}},{name:t,time:`2026-12-30T12:06:30Z`,interfaces:{"E1/11":`down`,"E1/12":`up`}},{name:t,time:`2026-12-30T12:09:30Z`,interfaces:{"E1/11":`up`,"E1/12":`down`}}];function i(e){return typeof e!=`string`||!/^2026-12-30T12:[0-5]\d:[0-5]\dZ$/.test(e)?NaN:(Date.parse(`2026-12-30T12:10:00Z`)-Date.parse(e))/1e3}function a(e){let t=i(e);return t>=0&&t<=180}var o={host:`server-17`,iface:`enp2s1`},s=o.host+`/`+o.iface,c={...o,time:`2026-12-30T12:09:45Z`,carrier:0},l=[{...c,carrier:1},{...c,iface:`enp2s2`,carrier:1},c,{...c,time:`2026-12-30T12:06:59Z`}];function u(e){let t=`Please supply a fresh carrier reading for `+s+` with its time.`;if(e?.host!==o.host||e?.iface!==o.iface)return{call:`port`,hint:`Compare `+e?.host+`/`+e?.iface+` with `+s+`. A different interface can have its own link.`,note:`The reply covers `+e?.host+`/`+e?.iface+`. `+t};if(!a(e.time))return{call:`time`,hint:`Check the time against 12:07:00 through 12:10:00 UTC before using the digit.`,note:(i(e.time)>180?`The reading at `+e.time.slice(11,19)+` UTC is too old. `:`No usable timestamp. `)+t};if(![0,1].includes(e.carrier))return{call:`unknown`,note:`No usable carrier value. `+t};let n=e.carrier?`up`:`down`;return{call:n,hint:`The worker port and time match the request. Read the digit under the command. A carrier of 1 means up and 0 means down.`,note:s+` reported `+n+` at `+e.time.slice(11,19)+` UTC (carrier `+e.carrier+`).`}}var d={new:`Please get a fresh port observation for `+n+` with its timestamp.`,up:`Record this link observation in the maintenance ticket. No repeat reading needed.`,down:`Please check the read-only link status of `+s+` and share its timestamp so we can compare both ends.`};function f(e){let r=i(e?.time),o=e?.interfaces?.[`E1/12`];if(e?.name!==t||![`up`,`down`].includes(o)||!(r>=0))return{call:`new`,report:`No usable dated observation for `+n+`.`,action:d.new};let s=a(e.time)?o:`new`;return{call:s,report:`The Agent reported the link `+o+` at `+e.time.slice(11,19)+` UTC. That was `+function(e){let t=Math.floor(e/60),n=e%60;return[t&&t+` minute`+(t===1?``:`s`),(!t||n)&&n+` second`+(n===1?``:`s`)].filter(Boolean).join(` `)}(r)+` ago, `+(s===`new`?`outside`:`within`)+` the requested window.`,action:d[s]}}function p(e){return`kind: Agent
metadata:
  name: ${e.name}
status:
  lastHeartbeat: "${e.time}"
  state:
    interfaces:
${Object.entries(e.interfaces).map(([e,t])=>`      ${e}:
        admin: up
        oper: ${t}`).join(`
`)}`}function m(e){return e.trim().replace(/[ \t]+/g,` `)}function h(e,t){return m(e)===t}function g(e,t){let[n,r,i,a,...o]=m(e).split(` `),[,,s,c]=t.split(` `);return n!==`kubectl`||r!==`get`?`Start with kubectl get to read one record.`:i===s?a===c?o.join(` `)===`-o yaml`?``:`Finish with exactly -o yaml (lowercase letter o). Remove any extra text.`:s===`connection`?`Copy the full connection name from the attachment. Keep the double hyphens on both sides of unbundled.`:s===`agent`?`Use only the switch name before the first slash in the switch port.`:`Use kite-worker as the attachment name, including the hyphen.`:`Use the type `+s+` immediately after get.`}var _=[{title:`Find the worker assignment`,command:`kubectl get vpcattachment kite-worker -o yaml`,task:`The work order names the attachment kite-worker. Use vpcattachment as the type and kite-worker as the name.`,yaml:`kind: VPCAttachment
metadata:
  name: kite-worker
spec:
  connection: ${e}
  subnet: kite-practice/workers`,read:`Under spec, subnet names the network segment for Kite’s workers. The highlighted value is one connection name. Keep both pairs of hyphens when you copy it.`},{title:`Follow the planned cable`,command:`kubectl get connection ${e} -o yaml`,task:`Use connection as the type. For the name, copy the full value after connection above.`,yaml:`kind: Connection
metadata:
  name: ${e}
spec:
  unbundled:
    link:
      server:
        port: ${s}
      switch:
        port: ${n}`,read:`Unbundled means one link here. Follow the indentation. The port under server belongs to the worker. The port under switch gives the switch name before the first slash and its socket after it. For example, leaf-02/E1/5 means socket E1/5 on leaf-02.`},{title:`Read the switch report`,command:`kubectl get agent leaf-03 -o yaml`,task:`The Agent reports what the switch saw. Use agent as the type and just the switch name from the planned cable above.`,yaml:p(r[0]),read:`Match the socket under interfaces to the plan. Read its own pair of lines. The neighboring socket can have a different link state.`}];export{e as a,n as c,s as d,l as f,u as i,_ as l,p as n,g as o,f as r,a as s,h as t,r as u};