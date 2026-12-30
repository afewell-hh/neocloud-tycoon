'use strict'
const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')

function inventory(root) {
  if (!fs.lstatSync(root).isDirectory()) throw new Error('Expected an extracted directory')
  const files = []
  function visit(dir) {
    for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes: true})) {
      const name = path.posix.join(dir, entry.name)
      if (entry.isDirectory()) visit(name)
      else if (entry.isFile()) files.push(name)
      else throw new Error('Unexpected non-file: ' + name)
    }
  }
  visit('')
  return Object.fromEntries(files.sort().map(name => [
    name, createHash('sha256').update(fs.readFileSync(path.join(root, name))).digest('hex')
  ]))
}

function compare(root, {files, studio}) {
  const actual = inventory(root)
  const errors = []
  const marker = 'engineering/studio-version.txt'
  if (actual[marker] && fs.readFileSync(path.join(root, marker), 'utf8').trim() !== studio) {
    errors.push('wrong Studio edition')
  }
  for (const [name, digest] of Object.entries(files)) {
    if (!Object.hasOwn(actual, name)) errors.push('missing ' + name)
    else if (actual[name] !== digest) errors.push('changed ' + name)
  }
  for (const name of Object.keys(actual)) {
    if (!Object.hasOwn(files, name)) errors.push('unexpected ' + name)
  }
  return errors
}

module.exports = {inventory, compare}
if (require.main === module) {
  if (process.argv.length !== 3) throw new Error('Usage: node scripts/preview-inputs.cjs EXTRACTED_DIRECTORY')
  const reference = require('../docs/discovery/preview-inputs.json')
  const errors = compare(process.argv[2], reference)
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
  } else {
    console.log('Output matches Pages', reference.pages, 'and Studio marker', reference.studio)
    console.log(Object.keys(reference.files).length, 'files. Source rebuild remains unverified.')
  }
}
