import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const w = JSON.parse(readFileSync(new URL('./job-shortlist.n8n.json', import.meta.url), 'utf8'));
const code = name => w.nodes.find(n => n.name === name).parameters.jsCode;
const run = (name, data) => new Function('$input', code(name))({all: () => data.map(json => ({json}))}).map(x => x.json);
const preview = (...data) => run('Prepare shortlist', data);
const sample = run('Four sample decisions', [])[0];
const first = sample.body[0];

test('no account, schedule, pinned data or network nodes', () => {
  assert.equal(w.active, false);
  assert.deepEqual(w.pinData, {});
  assert.deepEqual(w.nodes.map(n => n.type.split('.').pop()), ['manualTrigger', 'code', 'code', 'convertToFile', 'stickyNote', 'stickyNote']);
  assert.ok(w.nodes.every(n => !n.credentials));
  assert.equal(w.nodes[3].parameters.operation, 'xlsx');
  assert.doesNotMatch(code('Prepare shortlist') + code('Four sample decisions'), /fetch\(|require\(|\$env|\.httpRequest/);
});
test('four fictional jobs yield two current and one review without alerts', () => {
  assert.equal(sample.body.length, 4);
  const rows = preview(sample);
  assert.deepEqual(rows.map(x => x.Bucket), ['Current match','Current match','Check manually']);
  assert.ok(rows.every(x => x.Role !== 'UX Writer' && !x['Jobicy URL']));
  assert.deepEqual(rows, preview(...sample.body));
});
test('newly eligible jobs sort first, review wins over current eligibility', () => {
  const match = {...first, status:'NOW_MATCHES', notify:true, url:'https://jobicy.com/jobs/123-example'};
  const rows = preview(first, {...first,status:'REVIEW'}, match);
  assert.equal(rows[0]['Jobicy URL'], match.url);
  assert.deepEqual(rows.map(x=>x.Bucket), ['New alert','Current match','Check manually']);
});
test('no eligible jobs yields a visible status row', () => {
  for (const body of [[], [sample.body[2]]]) assert.equal(preview({body})[0].Bucket, 'No matches or reviews');
});
test('unexpected or partial responses and inconsistent flags stop', () => {
  for (const bad of [null, {}, {status:'FAILED'}, {...first,notify:'true'}, {...first,notify:true}, {body:Array(1001).fill(first)}]) assert.throws(() => preview(bad));
});
test('untrusted cells stay text and arbitrary links and keys are omitted', () => {
  const [x] = preview({...first,title:'\t=1+1',company:'\r@x',url:'https://jobicy.com.evil.example/jobs/123',notificationKey:'omit'});
  assert.equal(x.Role, "'=1+1");
  assert.equal(x.Company, "'@x");
  assert.equal(x['Jobicy URL'], '');
  assert.ok(!JSON.stringify(x).includes('omit'));
});
