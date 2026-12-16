import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const workflow = file => JSON.parse(readFileSync(new URL(file + '.n8n.json', import.meta.url), 'utf8'));
const w = workflow('alerts-with-excel');
const node = name => w.nodes.find(x => x.name === name);
const next = name => w.connections[name].main.flat().map(p => p.node);
const execute = (name, ...items) => new Function('$input',node(name).parameters.jsCode)({
  all: () => items.map(json => ({json}))
}).map(row => row.json);
const profile = Object.fromEntries(node('My filters').parameters.assignments.assignments.map(x=>[x.name,x.value]));
const payload = fields => execute('Validate filters', {...profile,...fields})[0];

test('inactive import with one bounded POST, no redirects, retries, pinned results or credentials', () => {
  assert.equal(w.active,false);
  assert.deepEqual(w.pinData,{});
  assert.equal(new Set(w.nodes.map(n => n.id)).size, w.nodes.length);
  const http = w.nodes.filter(n=>n.type.endsWith('httpRequest'));
  assert.equal(http.length,3);
  assert.equal(http.filter(n=>n.parameters.method==='POST').length,1);
  assert.ok(w.nodes.every(n=>!n.credentials && !n.retryOnFail));
  assert.ok(http.every(n=>n.parameters.options.redirect.redirect.followRedirects===false));
  const run = node('Run Actor').parameters;
  assert.equal(run.url,'https://api.apify.com/v2/actors/kiolabs~remote-job-match-alerts/runs');
  assert.equal(run.jsonBody,'={{ JSON.stringify($json) }}');
  assert.equal(run.queryParameters.parameters.find(x=>x.name==='maxTotalChargeUsd').value,'0.05');
});
test('both triggers use one profile, both outputs reuse the same response', () => {
  for (const name of ['Manual trigger','Every 8 hours']) assert.deepEqual(next(name),['My filters']);
  assert.deepEqual(next('My filters'),['Validate filters']);
  assert.deepEqual(next('Validate filters'),['Run Actor']);
  assert.deepEqual(next('Read decisions'),['Build digest','Prepare shortlist']);
  assert.deepEqual(next('Prepare shortlist'),['Download Excel']);
  assert.equal(node('Download Excel').parameters.operation,'xlsx');
  assert.deepEqual(node('Build digest').parameters,workflow('remote-job-alerts').nodes.find(n=>n.name==='Build digest').parameters);
});
test('blank optional values stay omitted and unrelated input is never forwarded',()=>{
  assert.deepEqual(payload({}),{builtInSource:true,country:'US'});
  assert.deepEqual(payload({'Work country':' bg ',url:'untrusted',demoMode:true}),{builtInSource:true,country:'BG'});
  assert.deepEqual(payload({'Title contains':' Analyst ','Minimum USD per year':'100000'}),{
    builtInSource:true,country:'US',keyword:'Analyst',minSalary:100000,currency:'USD',period:'year'
  });
});
test('invalid format or multiple profiles fail before the POST',()=>{
  for (const country of ['','USA','EU','UK','US;GB']) assert.throws(()=>payload({'Work country':country}));
  for (const amount of ['-1','1e9','$100000','100,000','10.00','1000000000']) assert.throws(()=>payload({'Minimum USD per year':amount}));
  assert.throws(()=>execute('Validate filters',profile,profile));
  assert.throws(()=>payload({'Title contains':'x'.repeat(301)}));
});
test('Excel shows filter details, guards formula-like text and drops unwanted links',()=>{
  const base={status:'BASELINE',eligibility:'in',notify:false,title:'Designer',fitDetail:'Passes selected filters'};
  const rows=execute('Prepare shortlist',{body:[base,{...base,status:'REVIEW',eligibility:'unknown',fitDetail:'=test',url:'https://example.com'}, {...base,notify:true,status:'NOW_MATCHES'}]});
  assert.deepEqual(rows.map(r=>r.Bucket),['New alert','Current match','Check manually']);
  assert.equal(rows[1]['Filter details'],base.fitDetail);
  assert.equal(rows[2]['Filter details'],"'=test");
  assert.equal(rows[2]['Jobicy URL'],'');
  assert.equal(execute('Prepare shortlist',{body:[]})[0].Bucket,'No matches or reviews');
});
