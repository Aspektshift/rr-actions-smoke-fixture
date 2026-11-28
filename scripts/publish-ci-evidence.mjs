import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
const {GITHUB_REPOSITORY: projectId, GITHUB_REF_NAME: branch, GITHUB_SHA: commit, RR_TEST_OUTCOME: outcome} = process.env;
if (!projectId || !branch || !/^[a-f0-9]{40}$/.test(commit) || !['success','failure'].includes(outcome)) {
  throw new Error('Expected GitHub Actions metadata and a completed synthetic test.');
}
const environment = 'github-actions';
const requirementId = 'CI-TESTS';
const passed = outcome === 'success';
const time = new Date().toISOString();
const payload = {schemaVersion: 2, requirementId, requirementVersion: 1, commit, environment,
  testVersion: '1', expected: true, actual: passed, status: passed ? 'PASS' : 'FAIL',
  reason: passed ? 'Observation matches criterion' : 'Observation differs from criterion',
  startedAt: time, finishedAt: time};
const sorted = Object.fromEntries(Object.entries(payload).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0));
const evidenceDigest = createHash('sha256').update(JSON.stringify(sorted)).digest('hex');
const snapshot = {projectId, commit, environment,
  requirements: [{projectId, id: requirementId, version: 1, title: 'Synthetic repository test suite',
    acceptanceCriteria: 'The demo test passes.'}],
  receipts: [{projectId, receipt: {...payload, evidenceDigest}}],
  resume: {branch, verificationCommand: 'npm test'}};
await writeFile('release-receipt.json', JSON.stringify(snapshot) + '\n', {flag: 'wx'});
