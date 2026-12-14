#!/usr/bin/env node
import {readFile,stat} from 'node:fs/promises';
import {parseArgs} from 'node:util';
import {analyzeRigDiagnostics} from './rig-diagnostics.mjs';
import {exampleTrace} from './rig-diagnostics-fixtures.mjs';

const usage='Usage: node packages/intake-check/rig-diagnostics-cli.mjs [--trace TRACE.json | --fixture clean|regression] [--json]';
const actions={
 DIAGNOSTIC_SWEEP_MISSING:'Capture this control on the target rig; an unmeasured control does not pass.',
 DIAGNOSTIC_NO_MOTION:'Check the active driver, skin binding, and landmark assignment.',
 DIAGNOSTIC_CROSS_TALK:'Inspect shared vertex influences, parent chains, and unrelated motion drivers.',
 DIAGNOSTIC_RESET:'Check that reset restores the original pose, weights, and any procedural offsets.'
};
function emit(report,json){
 if(json){console.log(JSON.stringify(report,null,2));return;}
 console.log('Rig diagnostics '+report.status.toUpperCase()+(report.source?' ['+report.source+']':''));
 if(report.error){console.error(report.error);return;}
 console.log(report.measured+'/'+report.planned+' measured sweeps. Observed landmarks only; visual mesh QA is separate.');
 for(const f of report.findings) console.log('  '+f.code+': '+f.id+(f.region?' / '+f.region:'')+' — '+f.action);
}
async function main(){
 let json=process.argv.includes('--json');
 try{
  const {values}=parseArgs({options:{trace:{type:'string'},fixture:{type:'string'},json:{type:'boolean'},help:{type:'boolean'}}});
  if(values.help){console.log(usage);return 0;}
  if(values.trace&&values.fixture) throw Error('Choose an input trace or a fixture, not both.');
  const fixture=values.fixture??'clean';
  if(!['clean','regression'].includes(fixture)) throw Error('Expected --fixture clean or regression.');
  if(values.trace&&(await stat(values.trace)).size>32*1024*1024) throw Error('Trace exceeds 32 MiB.');
  const trace=values.trace?JSON.parse(await readFile(values.trace,'utf8')):await exampleTrace({fault:fixture==='regression'});
  const report=analyzeRigDiagnostics(trace);
  emit({...report,source:values.trace??'fixture:'+fixture,findings:report.findings.map(f=>({...f,action:actions[f.code]}))},json);
  return report.status==='pass'?0:1;
 }catch(e){emit({status:'invalid',error:e.message},json);return 2;}
}
process.exitCode=await main();
