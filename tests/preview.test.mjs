import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,inspect} from '../rig.mjs';
import {jointPositions} from '../preview.mjs';
const d=decode(readFileSync(new URL('../fixtures/mannequin.glb',import.meta.url))), r=inspect(d), nodes=d.gltf.nodes, lookup=name=>nodes.findIndex(n=>n.name===name);
test('probe moves only joint descendants and resets exactly',()=>{
 const index=lookup('LeftHandIndex1'),child=lookup('LeftHandIndex2'),pinky=lookup('LeftHandPinky2'),thumb=lookup('LeftHandThumb2'), other=lookup('RightHandIndex2');
 const rest=jointPositions(nodes,r.parent,-1,0), moved=jointPositions(nodes,r.parent,index,.9);
 assert.notDeepEqual(moved[child],rest[child]);
 const wrist=lookup('LeftHand'), hand=jointPositions(nodes,r.parent,wrist,.9);
 assert.notDeepEqual(hand[child],rest[child]);assert.deepEqual(hand[other],rest[other]);assert.deepEqual(moved[thumb],rest[thumb]);assert.deepEqual(moved[pinky],rest[pinky]);
 assert.deepEqual(jointPositions(nodes,r.parent,index,0),rest);
});
