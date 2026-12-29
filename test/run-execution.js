'use strict';
/**
 * Executes every documented test case in cases.js against src/checkout.js
 * and writes:
 *   test-cases.csv        - the documented manual test cases
 *   execution-results.csv - actual result + Pass/Fail per case
 * Run: node test/run-execution.js
 */
const fs = require('fs');
const path = require('path');
const checkout = require('../src/checkout');
const { cases } = require('./cases');

const root = path.join(__dirname, '..');

function csvCell(value) {
  const s = String(value === undefined || value === null ? '' : value);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function toCsv(rows) {
  return rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}

// 1. Documented test cases
const caseRows = [['Test ID', 'Module', 'Scenario', 'Preconditions', 'Steps', 'Expected Result', 'Priority', 'Type']];
for (const tc of cases) {
  caseRows.push([tc.id, tc.module, tc.scenario, tc.pre, tc.steps, tc.expected, tc.priority, tc.type]);
}
fs.writeFileSync(path.join(root, 'test-cases.csv'), toCsv(caseRows));

// 2. Execute
const resultRows = [['Test ID', 'Module', 'Priority', 'Type', 'Actual Result', 'Status', 'Defect ID']];
let pass = 0;
const failures = [];
for (const tc of cases) {
  try {
    const actual = tc.run(checkout);
    resultRows.push([tc.id, tc.module, tc.priority, tc.type, actual, 'Pass', '']);
    pass += 1;
  } catch (err) {
    resultRows.push([tc.id, tc.module, tc.priority, tc.type, err.message, 'Fail', '']);
    failures.push({ id: tc.id, message: err.message });
  }
}
fs.writeFileSync(path.join(root, 'execution-results.csv'), toCsv(resultRows));

const total = cases.length;
console.log(`Executed ${total} test cases: ${pass} Pass, ${total - pass} Fail, 0 Blocked`);
console.log(`Pass rate: ${((pass / total) * 100).toFixed(1)}%`);
if (failures.length) {
  console.log('\nFailures (deviations to log as defects):');
  for (const f of failures) console.log(`  ${f.id}: ${f.message}`);
  process.exitCode = 1;
} else {
  console.log('All cases passed.');
}
