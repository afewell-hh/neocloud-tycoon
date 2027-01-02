'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {inventory, compare} = require('../scripts/preview-inputs.cjs')
const pinned = require('../docs/discovery/preview-inputs.json')

test('intact, missing, stale and mismatched editions are distinguishable', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-test-'))
  t.after(() => fs.rmSync(root, {recursive: true, force: true}))
  const write = (file, text) => fs.writeFileSync(path.join(root, file), text)
  fs.mkdirSync(path.join(root, 'engineering'))
  write('index.html', 'campaign')
  write('engineering/index.html', 'course')
  write('engineering/studio-version.txt', pinned.studio + '\n')
  const reference = {studio: pinned.studio, files: inventory(root)}
  assert.deepEqual(compare(root, reference), [])
  fs.unlinkSync(path.join(root, 'engineering/index.html'))
  write('index.html', 'previous campaign')
  write('old.css', 'left behind')
  write('engineering/studio-version.txt', 'different\n')
  const findings = compare(root, reference)
  for (const error of ['missing engineering/index.html', 'changed index.html',
    'unexpected old.css', 'wrong Studio edition']) assert.ok(findings.includes(error), error)
  fs.symlinkSync('index.html', path.join(root, 'alias'))
  assert.throws(() => inventory(root), /non-file/)
})

test('the pinned output includes both role entry points and all five duplicate pairs', () => {
  const files = pinned.files
  assert.equal(Object.keys(files).length, 68)
  assert.equal(Object.keys(files).filter(name => name.startsWith('engineering/')).length, 15)
  for (const name of ['index.html', 'engineering/index.html', 'engineering/studio-version.txt',
    'engineering/inspect/index.html', 'founder/index.html', 'duty-desk/index.html']) assert.ok(files[name])
  for (const name of ['play.js', 'scene.js', 'style.css', 'figures.js']) {
    assert.ok(files[name])
    assert.equal(files[name], files['founder/' + name])
  }
  assert.ok(files['campus.svg'])
  assert.equal(files['campus.svg'], files['engineering/campus.svg'])
})

test('unexpected files inside and outside Engineering are both reported', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-test-'))
  t.after(() => fs.rmSync(root, {recursive: true, force: true}))
  fs.mkdirSync(path.join(root, 'engineering'))
  fs.writeFileSync(path.join(root, 'engineering/studio-version.txt'), pinned.studio + '\n')
  const reference = {studio: pinned.studio, files: inventory(root)}
  fs.writeFileSync(path.join(root, 'engineering/old.css'), 'prior hashed asset')
  fs.writeFileSync(path.join(root, 'campaign.js'), 'unexpected replacement')
  assert.deepEqual(compare(root, reference), ['unexpected campaign.js', 'unexpected engineering/old.css'])
})
