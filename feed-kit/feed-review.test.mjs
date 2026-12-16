import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
const workflow = read('./feed-review.n8n.json');
const node = name => workflow.nodes.find(n => n.name === name);
const execute = (name,items=[]) => new Function('$input',node(name).parameters.jsCode)({
  all:()=>items,first:()=>items[0]
});
const sample = () => execute('Six fictional decisions')[0].json;
const check = batch => execute('Check one complete run',[{json:batch}])[0].json;
const summarize = body => ({
  ...sample(),body,summary:{schemaVersion:1,demo:false,alerts:body.filter(d=>d.notify).length,
    counts:body.reduce((c,d)=>({...c,[d.status]:(c[d.status]??0)+1}),{})}
});

test('manual import only, with no external calls or delivery nodes',()=>{
  assert.equal(workflow.active,false);
  assert.equal(workflow.nodes.filter(n=>n.type.endsWith('.manualTrigger')).length,1);
  for (const n of workflow.nodes) {
    assert.ok(/^n8n-nodes-base\.(manualTrigger|code|stickyNote|convertToFile)$/.test(n.type));
    assert.ok(!n.credentials);
    if(n.type.endsWith('.code')) assert.doesNotMatch(n.parameters.jsCode,/\b(fetch|require|process|import|httpRequest|eval)\b/);
  }
  assert.equal(node('Download shortlist').parameters.operation,'xlsx');
  assert.deepEqual(workflow.connections['Check one complete run'].main[0].map(t=>t.node),
    ['Editor shortlist','Daily metrics','Manual checks']);
});

test('newsletter example keeps 101, 102 and 106, holds 103 and counts all six',()=>{
  const result=check(sample());
  const branch = name => execute(name,[{json:result}]).map(i=>i.json);
  assert.deepEqual(branch('Editor shortlist').map(r=>r.jobId),['101','102','106']);
  assert.deepEqual(branch('Manual checks').map(r=>r.issues),['COUNTRY_UNCONFIRMED']);
  assert.deepEqual(branch('Daily metrics'),[{
    snapshotDay:'2026-12-16',example:true,decisions:6,eligible:4,outside:1,unknown:1,
    baseline:0,newMatches:1,newlyEligible:2,noLongerEligible:1,unchanged:1,
    newOutside:0,review:1,candidates:3,holds:1,duplicateCopies:0
  }]);
});

test('baseline, quiet repeat, unknown eligibility and zero rows stay quiet',()=>{
  for(const status of ['BASELINE','UNCHANGED','REVIEW']) {
    const r={...sample().body[0],status,notify:false,notificationKey:null};
    const report=check(summarize([r]));
    assert.equal(report.candidates.length,0);
    assert.equal(report.holds.length,status==='REVIEW'?1:0);
    assert.equal(report.daily.eligible,1);
  }
  const empty=check(summarize([]));
  assert.equal(empty.daily.decisions,0);
  assert.deepEqual(execute('Editor shortlist',[{json:empty}]),[]);
});

test('same candidate twice counts once, conflicting keys fail',()=>{
  const batch=sample();
  batch.body.push({...batch.body[0]});
  const report=check(batch);
  assert.equal(report.daily.duplicateCopies,1);
  assert.equal(report.daily.candidates,3);
  assert.equal(report.daily.decisions,6);
  batch.body.at(-1).title='Another role';
  assert.throws(()=>check(batch),/Conflicting/);
});

test('invalid, partial or mixed batches fail before exporting any candidates',()=>{
  for(const corrupt of [
    b=>b.runStatus='FAILED', b=>b.snapshotDay='2026-02-31', b=>b.summary.demo=true,
    b=>b.summary.builtInSource='Jobicy', b=>b.summary.schemaVersion=2,
    b=>b.summary.alerts=0, b=>b.summary.counts.REVIEW=5, b=>b.body.splice(3,1),
    b=>b.body[0].notificationKey='', b=>b.body[0].notify='true', b=>b.body[0].status='REVIEW',
    b=>b.body[0].eligibility='unknown', b=>b.body[0].filterIssues=['PAY_UNCONFIRMED']
  ]) {
    const batch=sample();
    corrupt(batch);
    assert.throws(()=>check(batch));
  }
  assert.throws(()=>execute('Check one complete run',[{json:sample()},{json:sample()}]));
});

test('spreadsheet text is guarded, risky links are omitted',()=>{
  const batch=sample();
  Object.assign(batch.body[0],{
    title:'\t=2+2',company:'\u200B+1',id:'-1',source:'@test',changes:['＝10'],
    url:'https://example.org/job?key=value'
  });
  const row=check(batch).candidates[0];
  for(const key of ['role','company','jobId','source','evidence']) assert.ok(row[key].startsWith("'"));
  assert.equal(row.listing,'');
  for (const url of ['javascript:1','https://user@example.org/path','https://127.0.0.1/p']) {
    batch.body[0].url=url;
    assert.equal(check(batch).candidates[0].listing,'');
  }
});

test('1,000 decisions fit, larger input stops',()=>{
  const row=sample().body[0];
  const rows=Array.from({length:1000},(_,i)=>({...row,id:String(i),notificationKey:i.toString(16).padStart(64,'0')}));
  const batch=summarize(rows);
  delete batch.sample;
  const report=check(batch);
  assert.equal(report.candidates.length,1000);
  assert.equal(report.daily.example,false);
  assert.throws(()=>check(summarize([...rows,row])),/1,000/);
});
