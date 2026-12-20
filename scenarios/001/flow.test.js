// Exercise the scripted decision paths. This small DOM substitute does not test browser layout.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function start() {
  const fields = {};
  const document = {
    querySelector(id) {
      return fields[id] ??= {focus() {}, reportValidity() {}, value: ''};
    }
  };
  const context = vm.createContext({document, window: {scrollTo() {}}});
  const source = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const script = source.split('<script>')[1].split('</script>')[0];
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'model.js'), 'utf8'), context);
  vm.runInContext(script, context);
  const screen = () => fields['#content'].innerHTML;
  function click(label) {
    const buttons = Array.from(screen().matchAll(/onclick="([^"]+)">([^<]+)<\/button>/g));
    const match = buttons.find(button => button[2].startsWith(label));
    assert.ok(match, 'Missing action ' + label);
    vm.runInContext(match[1], context);
  }
  function select(value) {
    const handler = screen().match(/onchange="([^"]+)"/)[1];
    fields['#contract'].value = value;
    vm.runInContext('(function(){' + handler + '}).call(document.querySelector("#contract"))', context);
  }
  return {fields, screen, click, select};
}

for (const role of ['Engineering', 'CEO']) {
  for (const [contract, slot, revenue, net] of [
    ['fixed', 2, '$344,064', '$320,064'],
    ['fixed', 5, '$307,200', '$307,200'],
    ['rolling', 2, '$368,640', '$344,640'],
    ['rolling', 5, '$368,640', '$368,640']
  ]) {
    test(role + ', ' + contract + ', day ' + slot + ' signs only after retest', () => {
      const {fields, screen, click, select} = start();
      if (role === 'Engineering') {
        click('Lead the engineering');
        click('Compare');
        assert.equal(fields['#memo'].required, true);
        fields['#memo'].value = 'Hold billing. <evidence>';
        click('Compare');
        assert.equal(fields['#answer'].textContent, 'Hold billing. <evidence>');
        assert.ok(!screen().includes('<evidence>'));
        click('Revise');
        assert.equal(fields['#memo'].value, 'Hold billing. <evidence>');
        click('Compare');
        click('Brief the CEO');
      } else click('Decide as CEO');
      select(contract);
      click('Book day ' + slot);
      click('Request signature');
      assert.match(fields['#reason'].innerHTML, /below target/);
      click('Withhold acceptance');
      click('Review the next');
      click('Withhold acceptance');
      assert.match(fields['#reason'].innerHTML, /meet the threshold/);
      click('Request signature');
      assert.equal(fields['#cash'].textContent, '$0');
      click('Receive customer');
      assert.equal(fields['#cash'].textContent, revenue);
      assert.ok(screen().includes('Billings less premium<b>' + net));
      assert.equal(screen().includes('Your choice yielded'), (contract === 'fixed') === (slot === 2));
      click('Play the other');
      assert.equal(fields['#cash'].textContent, '$0');
      assert.equal(fields['#contract'].value, contract === 'fixed' ? 'rolling' : 'fixed');
    });
  }
}
