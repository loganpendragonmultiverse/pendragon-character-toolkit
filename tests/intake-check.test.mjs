import {test} from 'node:test';
import {equal,deepEqual,match,ok} from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {syntheticQuadruped} from '../packages/animal-gait-check/samples.mjs';
const cli=fileURLToPath(new URL('../packages/intake-check/cli.mjs',import.meta.url));
const fixture=name=>fileURLToPath(new URL('../fixtures/'+name,import.meta.url));
const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
test('clean fixture passes from any working directory',()=>{
 const result=run('--json');
 equal(result.status,0,result.stdout+result.stderr);
 const report=JSON.parse(result.stdout);
 equal(report.status,'pass');
 deepEqual(report.checks.map(({id})=>id),['rig','gait','shape','contact']);
 ok(report.checks.every(({source})=>source.startsWith('fixture:')));
});
test('planted failures report actionable codes and exit 1',()=>{
 const result=run('--fixture','regression','--json');
 equal(result.status,1,result.stdout+result.stderr);
 const report=JSON.parse(result.stdout);
 equal(report.status,'fail');
 const codes=report.checks.flatMap(x=>x.findings.map(y=>y.code));
 for(const code of ['CHAIN','GAIT_STANCE_SLIP','SHAPE_ISOLATION','SHAPE_RESET','CONTACT_UNREACHABLE']) ok(codes.includes(code),code);
 ok(report.checks.every(x=>x.findings.every(y=>y.action)));
 match(run('--fixture','regression').stdout,/GAIT_STANCE_SLIP/);
});
test('checks local GLB and trace, distinguishing failed checks and invalid input',()=>{
 const dir=mkdtempSync(join(tmpdir(),'pendragon-intake-'));
 try{
  const trace=join(dir,'gait.json'), malformed=join(dir,'not-a-model.glb');
  writeFileSync(trace,JSON.stringify(syntheticQuadruped()));
  writeFileSync(malformed,'bad header');
  const good=run('--glb',fixture('mannequin.glb'),'--gait',trace,'--json');
  equal(good.status,0,good.stdout+good.stderr);
  equal(JSON.parse(good.stdout).checks[1].source,trace);
  const bad=run('--glb',fixture('bad-weights.glb'),'--json');
  equal(bad.status,1,bad.stdout+bad.stderr);
  match(bad.stdout,/WEIGHT_SUM|INVALID_WEIGHT|VERTEX_JOINT_INDEX/);
  const invalid=run('--glb',malformed,'--json');
  equal(invalid.status,2);
  equal(JSON.parse(invalid.stdout).error.code,'INVALID_GLB');
  writeFileSync(trace,'[]');
  const invalidGait=run('--gait',trace,'--json');
  equal(invalidGait.status,2);
  equal(JSON.parse(invalidGait.stdout).error.code,'INVALID_GAIT');
  equal(run('--gait',join(dir,'missing.json')).status,2);
  equal(run('--nonexistent-option').status,2);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
