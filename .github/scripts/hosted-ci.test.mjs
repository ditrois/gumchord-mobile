import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../workflows/checks.yml',import.meta.url),'utf8');
test('public PRs always use read-only hosted CI without standing secrets',()=>{
 assert.deepEqual([...source.matchAll(/^\s+runs-on: (.+)$/gm)].map(x=>x[1]),['ubuntu-latest']);
 assert.match(source,/permissions:\n  contents: read/);
 assert.match(source,/persist-credentials: false/);
 assert.doesNotMatch(source,/self-hosted|ditrois-ci-ovh|secrets\.|pull_request_target/);
 for(const use of source.matchAll(/uses: [^\s]+@([^\s]+)/g))assert.match(use[1],/^[a-f0-9]{40}$/);
});
test('application checks and dependency audit are retained',()=>{
 for(const command of ['npm ci','npm audit','npm run check','npx expo-doctor','npm run export'])assert.ok(source.includes(command),command);
 assert.doesNotMatch(source,/continue-on-error|npm audit.*\|\|/);
});
