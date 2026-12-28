// Logical server ends only. See kite.md for the pinned OPG-256 profile.
function endpoint(index) {
  const node = Math.floor(index / 16) + 1
  const gpu = Math.floor(index / 2) % 8
  const port = index % 2
  const plane = port ? 'b' : 'a'
  const leaf = Math.floor(gpu / 2) + 1
  const lane = gpu % 2 + 1
  return {
    server: 'compute-' + String(node).padStart(3, '0'),
    nic: 'be-gpu' + gpu + '-port' + port,
    device: 'be-plane-' + plane + '-leaf-0' + leaf,
    iface: 'E1/' + node + '/' + lane
  }
}
function sheet() {
  return Array.from({length:512}, (_, i) => endpoint(i))
}
function audit(rows) {
  if (rows.length !== 512) return 'Expected 512 server legs. Check the node count and both planes.'
  const destinations = new Map()
  for (const [i, row] of rows.entries()) {
    const expected = endpoint(i)
    if (row.server !== expected.server || row.nic !== expected.nic) return 'Missing or out-of-order server interface at line ' + (i+1)
    const key = row.device + ' ' + row.iface
    if (destinations.has(key)) return 'Collision at ' + key + '. Lines ' + destinations.get(key) + ' and ' + (i+1) + ' claim the same breakout.'
    destinations.set(key, i+1)
  }
  for (const [i, row] of rows.entries()) {
    const expected = endpoint(i)
    if (row.device !== expected.device) return 'Line ' + (i+1) + ' violates the plane or GPU pair assignment. Check both legs.'
    if (row.iface !== expected.iface) return 'Line ' + (i+1) + ' uses the wrong cage or breakout for this node and GPU.'
  }
  return ''
}
function exportPlan(rows) {
  if (audit(rows)) throw Error('Unresolved logical wiring')
  return ['server,interface,leaf,breakout,rate_Gbps,release',
    ...rows.map(r=>[r.server,r.nic,r.device,r.iface,400,'DESIGN_HOLD'].join(','))].join('\r\n')
}
if (typeof module !== 'undefined') module.exports = {sheet, audit, exportPlan}
