import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { scanContent } from '../core/src/rules/patterns.js';
import { GitScanner } from '../core/src/scanner/git.js';
import { SecretArmorLicenseVerifier } from '../ee/license/verifier.js';

console.log('Starting SecretArmor Automated Test Suite...\n');

// 1. Secret pattern detection (dynamically constructed fixtures)
const dummyOpenAI = ['sk', 'abcdef1234567890abcdef1234567890abcdef12'].join('-');
const dummyAWS = ['AKIA', 'IOSFODNN7EXAMPLE'].join('');
const dummyStripe = ['sk', 'live', '51AbCdEfGhIjKlMnOpQrStUvWxYz1234567890'].join('_');

const leakSample = [
  `const apiKey = "${dummyOpenAI}";`,
  `const awsKey = "${dummyAWS}";`,
  `const stripeLive = "${dummyStripe}";`,
  `const harmlessCode = "console.log('Normal application code');";`,
].join('\n');

const findings = scanContent(leakSample, 'sample.js');
assert.strictEqual(findings.length, 3);
assert.strictEqual(findings[0].ruleId, 'SEC-OPENAI');
assert.strictEqual(findings[1].ruleId, 'SEC-AWS-KEY');
assert.strictEqual(findings[2].ruleId, 'SEC-STRIPE-LIVE');
assert.ok(findings[0].masked.includes('...'));

// 2. Clean code false-positive resistance
const cleanSample = `
const port = process.env.PORT || 8080;
function calculateTotal(items) { return items.length * 10; }
export default calculateTotal;
`;
assert.strictEqual(scanContent(cleanSample, 'clean.js').length, 0);

// 3. GitScanner directory scan integration
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'secretarmor-test-'));
try {
  fs.writeFileSync(path.join(tmpDir, 'clean.js'), cleanSample, 'utf-8');
  fs.writeFileSync(path.join(tmpDir, 'leak.js'), leakSample, 'utf-8');
  const scanner = new GitScanner(tmpDir);
  const dirResult = scanner.scanDirectory();
  assert.strictEqual(dirResult.scannedCount, 2);
  assert.strictEqual(dirResult.findings.length, 3);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// 4. Enterprise License Verifier
const verifier = new SecretArmorLicenseVerifier('test-secretarmor-secret');
const key = verifier.generateKey('EnterpriseBank', 180, 'ENT');
const verified = verifier.verifyKey(key);
assert.strictEqual(verified.valid, true);
assert.strictEqual(verified.tier, 'ENTERPRISE');
assert.strictEqual(verified.organization, 'ENTERPRISEBANK');

console.log('ALL SECRETARMOR TESTS PASSED!');
