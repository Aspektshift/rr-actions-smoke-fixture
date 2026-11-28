import { readFile } from 'node:fs/promises';

const {RR_GITHUB_SYNC_KEY: key, GITHUB_RUN_ID: runId, GITHUB_RUN_ATTEMPT: attempt} = process.env;
if (!/^rrgh_[a-f0-9]{64}$/.test(key ?? '')) throw new Error('Configure RR_GITHUB_SYNC_KEY.');
const snapshot = JSON.parse(await readFile('release-receipt.json', 'utf8'));
const result = await fetch('https://releasereceipt.dev/api/github-sync', {
  method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
  headers: {Authorization: 'Bearer ' + key, 'Content-Type': 'application/json'},
  body: JSON.stringify({snapshot, runId, attempt: Number(attempt)})
});
if (!result.ok) throw new Error('Release Receipt sync did not accept this run (HTTP ' + result.status + ').');
console.log('Evidence saved in Release Receipt.');
