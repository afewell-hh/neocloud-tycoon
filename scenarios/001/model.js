// Scenario 001. The two contracts have different end dates. All money is whole USD.
function settle({ expedited, fixedEnd, report, signatureDay }) {
  if (typeof expedited !== 'boolean' || typeof fixedEnd !== 'boolean') throw new TypeError('Select a slot and contract');
  const slot = expedited ? 2 : 5;
  const fee = expedited ? 24000 : 0;
  const daily = 32 * 8 * 24 * 2;
  if (report != null && (!Number.isSafeInteger(report.day) || report.day < slot))
    throw new RangeError('A dated report must be on or after the reserved slot');
  const pass = report != null && report.hardware === true && report.gpus === 256 &&
    report.uplinkOut === true && report.protocolMatched === true &&
    Array.isArray(report.intervals) && report.intervals.length === 3 &&
    Array.from(report.intervals).every(p => Number.isFinite(p) && p >= 100);
  if (signatureDay != null && (!pass || !Number.isSafeInteger(signatureDay) || signatureDay < report.day))
    throw new RangeError('Acceptance needs a passing physical report and a valid customer signature day');
  const start = signatureDay ?? null;
  const days = start === null ? 0 : fixedEnd ? Math.max(0, 31 - start) : 30;
  const revenue = daily * days;
  return {slot, fee, daily, pass, start, days, revenue, net: revenue - fee};
}
if (typeof module !== 'undefined') module.exports = {settle};
