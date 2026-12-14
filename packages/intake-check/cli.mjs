#!/usr/bin/env node
import {readFile} from 'node:fs/promises';
import {parseArgs} from 'node:util';
import {decode,inspect} from '../../rig.mjs';
import {analyzeGait} from '../animal-gait-check/gait.mjs';
import {syntheticQuadruped} from '../animal-gait-check/samples.mjs';
import {contactScene,fits} from '../contact-examples/scenes.mjs';
import {createSliderRig,bindNamedMorphs} from '../shape-sliders/sliders.mjs';
import {mannequinProfile} from '../shape-sliders/profile.mjs';

const usage = 'Usage: intake [--glb MODEL.glb] [--gait TRACE.json] [--fixture clean|regression] [--json]\nExit 0: passed; 1: findings; 2: invalid or unreadable input.';
const fixes = {
 RIG_FINGER_MISSING:'Confirm the expected finger role names and add missing finger joints before exporting.',
 CHAIN:'Review the joint hierarchy and reparent the affected chain before exporting.',
 NO_SKIN:'Export the rigged mesh with its skin.', NO_JOINTS:'Attach the intended joints to the skin.',
 NO_SKINNED_MESH:'Attach the expected skinned mesh to this skin.',
 UNTESTED_PRIMITIVE:'Check paired JOINTS/WEIGHTS attributes and exporter support; do not treat this skin as validated.',
 VERTEX_JOINT_INDEX:'Rebind invalid influences to joints in the skin.', INVALID_WEIGHT:'Remove nonfinite or invalid skin weights.',
 WEIGHT_SUM:'Normalize the weights on the flagged vertices and re-export.',
 GAIT_STANCE_SLIP:'Check planted-foot locking and root motion in this interval.',
 GAIT_GAP:'Sample the trace at a steady interval of at most 0.25 seconds.',
 GAIT_UNMEASURED_STANCE:'Include at least two adjacent samples during a planted step for this foot.',
 SHAPE_ISOLATION:'Check slider target naming and adapter bindings for cross-talk.',
 SHAPE_RESET:'Restore all morph values and drivers to their original values on reset.',
 CONTACT_UNREACHABLE:'Move the contact target or adjust spacing and reach for the rig; do not drag hands off the target.'
};
const finding = (code,message,level='error',extra={}) => ({
 code,message,level,action:fixes[code] ?? 'Inspect the affected rig or input before relying on this result.',...extra
});
function shapeCheck(regression){
 const names=['abdomen','upperStomach','waist','chest','hips'];
 const mesh={morphTargetDictionary:Object.fromEntries(names.map((x,i)=>[x,i])),
  morphTargetInfluences:[.2,.1,.3,.25,.1]};
 const baseline=[...mesh.morphTargetInfluences];
 let height=1;
 const adapter=bindNamedMorphs(mesh);
 const rig=createSliderRig(mannequinProfile,{
  morph:{read:(target)=>adapter.read(target),write:(target,value)=>{
   if(regression && target==='abdomen'){
    mesh.morphTargetInfluences[2]=.95;
    if(value===baseline[0]) return;
   }
   adapter.write(target,value);
  }},
  driver:{read:()=>height,write:(_,value)=>{height=value;}}
 });
 const findings=[];
 for(const value of [-1.4,1.8]){
  rig.set('abdomen',value);
  if(mesh.morphTargetInfluences[2]!==baseline[2] || mesh.morphTargetInfluences[3]!==baseline[3] ||
     mesh.morphTargetInfluences[4]!==baseline[4] || height!==1 ||
     mesh.morphTargetInfluences[0]===baseline[0] || mesh.morphTargetInfluences[1]===baseline[1]){
   findings.push(finding('SHAPE_ISOLATION','Abdomen did not change in isolation at '+value+'.'));
  }
 }
 rig.set('height',1.14);
 rig.reset();
 if(mesh.morphTargetInfluences.some((v,i)=>v!==baseline[i]) || height!==1)
  findings.push(finding('SHAPE_RESET','Morphs or height did not return to the original baseline.'));
 return {findings};
}
function contactCheck(regression){
 const findings=[];
 for(const fit of fits) for(const mode of ['meet','door']){
  for(let frame=0;frame<=24;frame++){
   const sample=contactScene(fit,mode,frame*.125,{outOfReach:regression});
   if(sample.arms.some(({wrist})=>Math.hypot(...sample.target.map((v,i)=>v-wrist[i]))>1e-5)){
    findings.push(finding('CONTACT_UNREACHABLE',fit.id+' '+mode+' missed the target at '+(frame*.125)+'s.'));
    break;
   }
  }
 }
 return {findings};
}
function rigCheck(bytes){
 const result=inspect(decode(bytes));
 const findings=result.findings.map(({code,message,level})=>
  finding(code,message,['CHAIN','UNTESTED_PRIMITIVE','NO_SKINNED_MESH','UNMAPPED_ROLE','AMBIGUOUS_ROLE'].includes(code)?'error':level));
 for(const skin of result.skins) for(const role of skin.optionalMissing)
  if(/thumb|index|middle|ring|pinky/.test(role))
   findings.push(finding('RIG_FINGER_MISSING','Skin '+skin.skin+' has no recognized '+role+'.'));
 return {findings,skins:result.skins};
}
function gaitCheck(trace){
 const result=analyzeGait(trace);
 const findings=[];
 for(const foot of result.feet){
  if(!foot.measuredStanceTime) findings.push(finding('GAIT_UNMEASURED_STANCE',foot.foot+' has no measured planted interval.'));
  for(const stance of foot.stances) if(stance.flagged)
   findings.push(finding('GAIT_STANCE_SLIP',foot.foot+' slipped '+stance.distance.toFixed(3)+' units during stance.', 'error',
    {foot:foot.foot,start:stance.start,end:stance.end,distance:stance.distance}));
 }
 for(const gap of result.gaps) findings.push(finding('GAIT_GAP','Sampling gap: '+gap.duration.toFixed(3)+'s.', 'error',gap));
 return {findings,slideWarning:result.slideWarning,feet:result.feet.map(({foot,flagged,measuredStanceTime})=>({foot,flagged,measuredStanceTime}))};
}
function emit(report,json){
 if(json){console.log(JSON.stringify(report,null,2));return;}
 console.log('Character intake: '+report.status.toUpperCase());
 if(report.error) console.error(report.error.code+': '+report.error.message+'\n'+usage);
 for(const check of report.checks){
  console.log(check.id+' ['+check.source+']: '+check.status.toUpperCase());
  for(const {code,message,action} of check.findings) console.log('  '+code+': '+message+' '+action);
 }
}
async function main(){
 let fileKind='USAGE',json=process.argv.slice(2).includes('--json');
 try{
  const {values}=parseArgs({options:{
   glb:{type:'string'},gait:{type:'string'},fixture:{type:'string',default:'clean'},json:{type:'boolean'},help:{type:'boolean'}
  }});
  if(values.help){console.log(usage);return 0;}
  if(!['clean','regression'].includes(values.fixture)) throw Error('Expected --fixture clean or regression.');
  const planted=values.fixture==='regression';
  const checks=[];
  const add=(id,source,result)=>checks.push({id,source,status:result.findings.some(({level})=>level==='error')?'fail':'pass',...result});
  fileKind='INVALID_GLB';
  const bundledGlb=planted?'detached-thumb.glb':'mannequin.glb';
  add('rig',values.glb??'fixture:'+bundledGlb,
   rigCheck(await readFile(values.glb??new URL('../../fixtures/'+bundledGlb,import.meta.url))));
  fileKind='INVALID_GAIT';
  add('gait',values.gait??'fixture:'+values.fixture,
   gaitCheck(values.gait?JSON.parse(await readFile(values.gait,'utf8')):syntheticQuadruped({sliding:planted})));
  fileKind='SELF_CHECK_ERROR';
  add('shape','fixture:'+values.fixture,shapeCheck(planted));
  add('contact','fixture:'+values.fixture,contactCheck(planted));
  const failed=checks.some(({status})=>status==='fail');
  emit({status:failed?'fail':'pass',checks},json);
  return failed?1:0;
 }catch(e){
  emit({status:'invalid',error:{code:fileKind,message:e.message},checks:[]},json);
  return 2;
 }
}
process.exitCode=await main();
