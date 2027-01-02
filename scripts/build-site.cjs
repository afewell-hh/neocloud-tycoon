// Assemble the static site from editable Tycoon files and two Studio inputs.
// No VCS operations, downloads, or existing destination. The manifest contains hashes only.
const fs = require('node:fs')
const path = require('node:path')
const {tmpdir} = require('node:os')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const inputs = require('../app/inputs.json')
const release = require('../app/release.json')
const root = path.resolve(__dirname, '..')
const digest = data => createHash('sha256').update(data).digest('hex')

function relative(name) {
  assert.match(name, /^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/)
  assert(!name.split('/').some(part => part === '.' || part === '..'), name)
  return name
}

function read(dir, name) {
  const file = path.resolve(dir, relative(name))
  assert.equal(fs.realpathSync(file), path.join(fs.realpathSync(dir),name), 'Link in '+name)
  assert(fs.lstatSync(file).isFile(), 'Not a regular file '+name)
  return fs.readFileSync(file)
}

function walk(dir, prefix = '') {
  const names = []
  for (const entry of fs.readdirSync(path.join(dir,prefix),{withFileTypes:true})) {
    const name = prefix + entry.name
    if (entry.isDirectory()) names.push(...walk(dir, name+'/'))
    else {
      assert(entry.isFile(), 'Unexpected input '+name)
      names.push(name)
    }
  }
  return names.sort()
}

function assemble(studioDist, companion) {
  const files = new Map()
  function add(name, data) {
    assert(!files.has(relative(name)), 'Duplicate output '+name)
    files.set(name, Buffer.from(data))
  }
  for (const [name,source] of Object.entries(inputs.public)) add(name, read(root,source))
  const sourceText = name => read(root,name).toString('utf8')
  add('duty-desk/index.html',require('../app/modules/duty/render.cjs')(sourceText))
  add('supply.js',require('../app/modules/supply.cjs')(sourceText))
  for (const [name,source] of Object.entries(inputs.companion)) {
    let content = read(companion,source)
    if (name === 'turnover/engineer/index.html') {
      const parts = content.toString().split('</main>')
      assert.equal(parts.length,2,'Expected one handoff exit')
      content = parts.join('</main>\n  <p><a href="../../index.html#operations">Next shift · Check the old worker →</a></p>')
    }
    add(name,content)
  }
  for (const name of walk(studioDist)) add('engineering/'+name,read(studioDist,name))
  add('engineering/studio-version.txt',release.astro+'\n')
  return files
}

function fingerprints(files) {
  return Object.fromEntries([...files.keys()].sort().map(name=>[name,digest(files.get(name))]))
}

function verify(files, expected) {
  const actual = fingerprints(files)
  const drift = [...new Set([...Object.keys(expected), ...Object.keys(actual)])]
    .filter(name => actual[name] !== expected[name])
  assert.equal(drift.length,0,'Unreviewed file changes: '+drift.join(', '))
}

function build(studioDist, companion) {
  const files = assemble(studioDist,companion)
  const approved = require('../app/releases/'+relative(release.manifest)+'.json')
  verify(files,approved)
  const dir = fs.mkdtempSync(path.join(tmpdir(),'northstar-site-'))
  try {
    for (const [name,data] of files) {
      const dest = path.join(dir,name)
      fs.mkdirSync(path.dirname(dest),{recursive:true})
      fs.writeFileSync(dest,data,{flag:'wx'})
    }
    return dir
  } catch (error) {
    fs.rmSync(dir,{recursive:true,force:true})
    throw error
  }
}

if (require.main === module) {
  const [dist, companion, mode] = process.argv.slice(2)
  assert(dist && companion && process.argv.length<=5 && (!mode || mode==='--manifest'),
    'Usage: node scripts/build-site.cjs STUDIO_DIST STUDIO_COMPANION_ROOT [--manifest]')
  // A candidate manifest goes to stdout for review. No site or approval is written.
  if (mode) console.log(JSON.stringify(fingerprints(assemble(dist,companion)),null,2))
  else console.log(build(dist,companion))
}
module.exports = {assemble,build,fingerprints,verify}
