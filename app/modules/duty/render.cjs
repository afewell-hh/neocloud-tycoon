const {readFileSync} = require('node:fs')
const {join} = require('node:path')

const read = name => readFileSync(join(__dirname, name), 'utf8')

function insert(source, marker, value) {
  const parts = source.split(marker)
  if (parts.length !== 2) throw new Error('Expected one duty desk marker ' + marker)
  return parts.join(value)
}

// Keep the shift and its shadow DOM report together for offline use.
module.exports = function render() {
  const report = JSON.stringify(read('report.html')).replace(/<\/script/gi, '<\\/script')
  const desk = insert(read('desk.html'), "'__REPORT_HTML__'", report)
  const data = read('../../../docs/discovery/reconnect-data.js')
  return insert(desk, '/* reconnect-data.js */', data.trimEnd())
}
