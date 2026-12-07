import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRigDiagnostics,captureRigDiagnostics,diagnosticPlan} from '../packages/intake-check/rig-diagnostics.mjs';
import {exampleTrace} from '../packages/intake-check/rig-diagnostics-fixtures.mjs';
const exec=(...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../packages/intake-check/rig-diagnostics-cli.mjs',import.meta.url)),...args],{encoding:'utf8'});

test('checks both hands, opposition, and combinations; declared toes are explicit',async()=>{
 const r=analyzeRigDiagnostics(await exampleTrace({toes:['left','right']}));
 assert.equal(r.status,'pass');
 assert.equal(r.planned,18);
 assert.equal(r.measured,18);
 assert.deepEqual(r.scope.toes,['left','right']);
 assert.equal(r.results.find(run=>run.id==='left-triple').active.length,3);
 assert.equal(r.results.find(run=>run.id==='right-pair').active.length,2);
 assert(r.results.some(run=>run.id==='right-toe-flex'));
 assert.equal(diagnosticPlan().sweeps.length,16);
});

test('detects observed cross-talk, no motion, and failure to return to neutral',async()=>{
 const r=analyzeRigDiagnostics(await exampleTrace({fault:true}));
 assert.equal(r.status,'fail');
 assert.deepEqual(r.findings.map(f=>[f.code,f.id,f.region]),[
  ['DIAGNOSTIC_CROSS_TALK','left-index-curl','left.middle'],
  ['DIAGNOSTIC_NO_MOTION','right-ring-curl','right.ring'],
  ['DIAGNOSTIC_RESET','right-thumb-opposition','right.thumb']
 ]);
});

test('incomplete or malformed observations do not pass',async()=>{
 const t=await exampleTrace();
 t.runs.pop();
 assert.equal(analyzeRigDiagnostics(t).findings.at(-1).code,'DIAGNOSTIC_SWEEP_MISSING');
 const malformed=JSON.parse(JSON.stringify(t));
 malformed.runs[0].sweep[0]['left.thumb'][0][0]=NaN;
 assert.throws(()=>analyzeRigDiagnostics(malformed),/invalid landmarks/);
 assert.throws(()=>analyzeRigDiagnostics({...t,units:'cm'}),/units/);
 assert.throws(()=>analyzeRigDiagnostics(t,{maxReset:0}),/positive/);
});

test('capture snapshots do not follow mutable buffers; the adapter is reset on failure',async()=>{
 const {regions}=diagnosticPlan();
 const f=Object.fromEntries(regions.map(k=>[k,[[0,0,0],[.01,0,0]]]));
 const reset=()=>{for(const p of Object.values(f)) p[0][1]=0;};
 const adapter={reset,observe:()=>f,pose:(id,amt,keys)=>{for(const k of keys)f[k][0][1]=amt*.01;}};
 const trace=await captureRigDiagnostics(adapter);
 assert.equal(trace.runs[0].sweep[2]['left.thumb'][0][1],.01);
 assert.equal(trace.runs[0].reset['left.thumb'][0][1],0);
 let restored=0;
 await assert.rejects(()=>captureRigDiagnostics({...adapter,reset:()=>{restored++;reset();},pose:()=>{throw Error('pose aborted');}}),/pose aborted/);
 assert.equal(restored,2);
});

test('standalone CLI marks its source and returns distinct pass, fail and invalid statuses',()=>{
 const p=exec('--json');
 assert.equal(p.status,0,p.stderr);
 assert.equal(JSON.parse(p.stdout).source,'fixture:clean');
 const f=exec('--fixture','regression','--json');
 assert.equal(f.status,1,f.stderr);
 assert.equal(JSON.parse(f.stdout).findings.length,3);
 const i=exec('--fixture','other','--json');
 assert.equal(i.status,2,i.stderr);
 assert.equal(JSON.parse(i.stdout).status,'invalid');
});
