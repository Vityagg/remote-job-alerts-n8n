import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {digest} from './logic.mjs';
const w=JSON.parse(fs.readFileSync('remote-job-alerts.n8n.json','utf8'));
const s={schemaVersion:1,demo:false,builtInSource:'Jobicy',alerts:1};
const row={notify:true,eligibility:'in',status:'NEW_MATCH',notificationKey:'a'.repeat(64),title:'Designer',company:'Synthetic company',url:'https://jobicy.com/jobs/123-example'};
test('template inactive, three authenticated HTTP nodes, no secret or retry',()=>{assert.equal(w.active,false);const nodes=w.nodes.filter(n=>n.type.endsWith('httpRequest'));assert.equal(nodes.length,3);for(const n of nodes){assert.equal(n.parameters.genericAuthType,'httpHeaderAuth');assert.equal(n.credentials,undefined);assert.equal(n.retryOnFail,undefined);assert.equal(n.parameters.options.redirect.redirect.followRedirects,false)}assert.equal(nodes[0].parameters.queryParameters.parameters.find(x=>x.name==='maxTotalChargeUsd').value,'0.05')});
test('all connections refer to unique nodes',()=>{const n=new Set(w.nodes.map(n=>n.name));assert.equal(n.size,w.nodes.length);for(const [a,c] of Object.entries(w.connections)){assert.ok(n.has(a));for(const x of c.main.flat())assert.ok(n.has(x.node))}});
test('normal match',()=>assert.equal(digest(s,[row]).total,1));
test('baseline silent',()=>assert.equal(digest({...s,alerts:0},[{...row,notify:false,status:'BASELINE'}]).total,0));
test('failed or demo summary rejected',()=>assert.throws(()=>digest({...s,demo:true},[row])));
test('mismatched count rejected',()=>assert.throws(()=>digest({...s,alerts:2},[row])));
test('duplicate rejected',()=>assert.throws(()=>digest({...s,alerts:2},[row,row])));
test('unsafe links rejected',()=>assert.throws(()=>digest(s,[{...row,url:'https://evil.example/jobs/123'}])));
test('not eligible rejected',()=>assert.throws(()=>digest(s,[{...row,eligibility:'out'}])));
test('embedded digest executes against fixtures',()=>{const code=w.nodes.find(n=>n.name==='Build digest').parameters.jsCode;const fn=new Function('$input','$',code);assert.equal(fn({first:()=>({json:{body:[row]}})},()=>({first:()=>({json:s})}))[0].json.total,1);assert.deepEqual(fn({first:()=>({json:{body:[]}})},()=>({first:()=>({json:{...s,alerts:0}})})),[])});
test('run guard rejects unfinished run',()=>{const code=w.nodes.find(n=>n.name==='Check successful run').parameters.jsCode;const fn=new Function('$input',code);assert.throws(()=>fn({first:()=>({json:{data:{status:'RUNNING'}}})}));assert.equal(fn({first:()=>({json:{data:{status:'SUCCEEDED',defaultDatasetId:'dataset1',defaultKeyValueStoreId:'store1'}}})})[0].json.defaultDatasetId,'dataset1')});


test('canonical source validator works without URL global and rejects hostile variants',()=>{const code=w.nodes.find(n=>n.name==='Build digest').parameters.jsCode;const fn=new Function('$input','$','URL',code);assert.equal(fn({first:()=>({json:{body:[row]}})},()=>({first:()=>({json:s})}),undefined)[0].json.total,1);for(const url of ['https://jobicy.com.evil.example/jobs/123','https://jobicy.com@evil.example/jobs/123','https://jobicy.com/jobs/123?token=x','https://jobicy.com/jobs/123-%2Fbad','https://jobicy.com/jobs/123/../evil'])assert.throws(()=>digest(s,[{...row,url}]))});
