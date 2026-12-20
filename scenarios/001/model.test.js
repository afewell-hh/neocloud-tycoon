const test = require('node:test');
const assert = require('node:assert/strict');
const {settle} = require('./model.js');
const report = {day:2, hardware:true, gpus:256, uplinkOut:true, protocolMatched:true, intervals:[102,100,105]};
const normal = {expedited:false, fixedEnd:true, report:{...report,day:5}};
const early = {...normal, report, expedited:true};

test('A rehearsal or missing report never authorizes billing', () => {
  for (const record of [undefined, null, {...report, hardware:false}, {...report,gpus:128},
      {...report,protocolMatched:false}, {...report,uplinkOut:false}]) {
    const result = settle({...early,report:record});
    assert.equal(result.pass,false);
    assert.equal(result.revenue,0);
    assert.equal(result.net,-24000);
    assert.throws(() => settle({...early,report:record,signatureDay:2}), RangeError);
  }
});
test('Each interval counts, including the 103% average counterexample', () => {
  for (const intervals of [[112,89,108],[101,100],[101,,102],['100',101,101],[101,Infinity,102], [100,100,100,100]])
    assert.equal(settle({...normal,report:{...normal.report,intervals}}).pass,false);
});
test('Customer signature is separate from a qualifying report', () => {
  assert.equal(settle(normal).pass,true);
  assert.equal(settle(normal).revenue,0);
  for (const signatureDay of [4,5.1,'5',NaN])
    assert.throws(() => settle({...normal,signatureDay}), RangeError);
});
test('Fixed end, same-day signatures. Three extra days outweigh the fee', () => {
  const a = settle({...early,signatureDay:2});
  const b = settle({...normal,signatureDay:5});
  assert.deepEqual([a.days,a.revenue,b.days,b.revenue,a.net-b.net],[29,356352,26,319488,12864]);
  assert.equal(settle({...normal,signatureDay:6}).revenue,307200);
  assert.equal(settle({...normal,signatureDay:30}).days,1);
  assert.equal(settle({...normal,signatureDay:31}).days,0);
});
test('With a rolling term, three days shift the dates and the fee still applies', () => {
  const a = settle({...early,fixedEnd:false,signatureDay:2});
  const b = settle({...normal,fixedEnd:false,signatureDay:5});
  assert.deepEqual([a.revenue,b.revenue,a.net-b.net],[368640,368640,-24000]);
  const later = settle({...normal,fixedEnd:false,signatureDay:6});
  assert.equal(later.revenue,b.revenue);
  assert.deepEqual([b.start,later.start],[5,6]);
});
test('If only one billable day is gained the premium costs more than that day', () => {
  const a = settle({...early,signatureDay:4});
  assert.equal(a.net - settle({...normal,signatureDay:5}).net,-11712);
});
test('Report may arrive after the slot, but cannot postdate acceptance', () => {
  const next = {...early,report:{...report,day:3,intervals:[100,100,100]}};
  assert.throws(() => settle({...next,signatureDay:2}),RangeError);
  assert.throws(() => settle({...next,report:{...report,day:1}}),RangeError);
  assert.throws(() => settle({...next,report:{...report,day:null}}),RangeError);
  assert.equal(settle({...next,signatureDay:3}).revenue,344064);
});
test('The two retest paths in the case settle to the displayed amounts', () => {
  for(const [expedited,day,fixedNet,rollingNet] of [[true,3,320064,344640],[false,6,307200,368640]]) {
    const scenario = {expedited,report:{...report,day},signatureDay:day};
    assert.equal(settle({...scenario,fixedEnd:true}).net,fixedNet);
    assert.equal(settle({...scenario,fixedEnd:false}).net,rollingNet);
  }
});
